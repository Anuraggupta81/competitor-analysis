import { Router, type IRouter } from "express";
import {
  GetActiveLegalDocumentsResponse,
  ListAdminConsentEventsQueryParams,
  ListAdminConsentEventsResponse,
  ListAdminLegalDocumentsResponse,
  PublishAdminLegalDocumentBody,
  PublishAdminLegalDocumentResponse,
  SubmitLegalConsentBody,
  SubmitLegalConsentResponse,
} from "@workspace/api-zod";
import { recordGoogleLogin } from "../lib/identities";
import {
  getActiveLegalDocuments,
  listConsentEvents,
  listLegalDocumentHistory,
  parseLegalDocType,
  publishLegalDocument,
  recordPendingDecline,
  recordSignedInConsent,
  StaleLegalVersionsError,
} from "../lib/legal-consent";
import { authenticatedUser, getSessionUser, requireAdmin, requireApprovedUser, requireSignedIn } from "../middlewares/authorization";
import { LoginRefused } from "../lib/identities";

const router: IRouter = Router();
router.use("/admin", requireSignedIn, requireApprovedUser, requireAdmin);

const PENDING_IDENTITY_LIFETIME_MS = 30 * 60 * 1000;

function serializeLegalDocument(document: {
  id?: number;
  docType: "privacy_notice" | "terms_conditions";
  version: number;
  content: string;
  status?: "active" | "inactive";
  createdAt: Date;
  createdByEmail?: string;
}) {
  return {
    ...(document.id === undefined ? {} : { id: document.id }),
    type: document.docType,
    version: document.version,
    content: document.content,
    ...(document.status === undefined ? {} : { status: document.status }),
    createdAt: document.createdAt.toISOString(),
    ...(document.createdByEmail === undefined ? {} : { createdByEmail: document.createdByEmail }),
  };
}

function isPendingIdentityValid(value: { createdAt: number } | undefined): boolean {
  if (!value || typeof value !== "object") return false;
  return Date.now() - value.createdAt < PENDING_IDENTITY_LIFETIME_MS;
}

router.get("/legal/active", async (_req, res): Promise<void> => {
  const documents = await getActiveLegalDocuments();
  res.json(GetActiveLegalDocumentsResponse.parse({
    documents: documents.map((document) => ({
      type: document.docType,
      version: document.version,
      content: document.content,
      createdAt: document.createdAt.toISOString(),
    })),
  }));
});

router.post("/legal/consent", async (req, res): Promise<void> => {
  const parsed = SubmitLegalConsentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Choose a valid consent decision and document versions." });
    return;
  }
  const { decision, pnVersion, tcVersion } = parsed.data;
  const versions = { pnVersion, tcVersion };
  const pendingIdentity = req.session?.pendingIdentity;

  if (pendingIdentity && !isPendingIdentityValid(pendingIdentity)) {
    delete req.session.pendingIdentity;
    delete req.session.consentRequired;
    delete req.session.consentDeclined;
    res.status(401).json({ error: "Your verified sign-in expired. Please sign in again." });
    return;
  }

  try {
    if (pendingIdentity) {
      const identity = {
        googleId: pendingIdentity.googleId,
        email: pendingIdentity.email,
        name: pendingIdentity.name,
        avatarUrl: pendingIdentity.avatarUrl,
      };
      if (decision === "accept") {
        const user = await recordGoogleLogin(identity, versions);
        await new Promise<void>((resolve, reject) => req.session?.regenerate((err) =>
          err ? reject(err) : resolve()));
        req.session!.userId = user.id;
        req.session!.consentRequired = false;
        delete req.session!.pendingIdentity;
        delete req.session!.consentDeclined;
        await new Promise<void>((resolve, reject) => req.session!.save((err) => err ? reject(err) : resolve()));
        const redirectTo = user.status === "pending" ? "/pending" : user.status === "blocked" ? "/blocked" : "/";
        res.json(SubmitLegalConsentResponse.parse({ success: true, decision, redirectTo }));
        return;
      }
      await recordPendingDecline(pendingIdentity.email, versions);
      req.session!.consentRequired = true;
      req.session!.consentDeclined = true;
      await new Promise<void>((resolve, reject) => req.session!.save((err) => err ? reject(err) : resolve()));
      res.json(SubmitLegalConsentResponse.parse({ success: true, decision, redirectTo: "/consent" }));
      return;
    }

    const user = await getSessionUser(req);
    if (!user || !req.session?.consentRequired) {
      res.status(401).json({ error: "A verified sign-in requiring consent is required." });
      return;
    }
    await recordSignedInConsent(user.id, decision, versions);
    if (decision === "accept") {
      req.session.consentRequired = false;
      delete req.session.consentDeclined;
      await new Promise<void>((resolve, reject) => req.session!.save((err) => err ? reject(err) : resolve()));
      const redirectTo = user.status === "pending" ? "/pending" : user.status === "blocked" ? "/blocked" : "/";
      res.json(SubmitLegalConsentResponse.parse({ success: true, decision, redirectTo }));
      return;
    }
    req.session.consentRequired = true;
    req.session.consentDeclined = true;
    await new Promise<void>((resolve, reject) => req.session!.save((err) => err ? reject(err) : resolve()));
    res.json(SubmitLegalConsentResponse.parse({ success: true, decision, redirectTo: "/consent" }));
  } catch (error) {
    if (error instanceof StaleLegalVersionsError) {
      res.status(409).json({ error: error.message });
      return;
    }
    if (error instanceof LoginRefused) {
      res.status(403).json({ error: "This account cannot sign in to the application." });
      return;
    }
    throw error;
  }
});

router.get("/admin/legal-documents", async (req, res): Promise<void> => {
  const admin = authenticatedUser(res);
  const documents = await listLegalDocumentHistory(admin.id);
  res.json(ListAdminLegalDocumentsResponse.parse({
    documents: documents.map(serializeLegalDocument),
  }));
});

router.post("/admin/legal-documents", async (req, res): Promise<void> => {
  const parsed = PublishAdminLegalDocumentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Provide a document type and non-empty Markdown content." });
    return;
  }
  const admin = authenticatedUser(res);
  const docType = parseLegalDocType(parsed.data.docType);
  if (!docType || !admin.email || admin.role !== "admin") {
    res.status(403).json({ error: "Administrator access required." });
    return;
  }
  const document = await publishLegalDocument(admin.id, docType, parsed.data.content, admin.email);
  res.status(201).json(PublishAdminLegalDocumentResponse.parse({
    document: serializeLegalDocument(document),
  }));
});

router.get("/admin/consent-events", async (req, res): Promise<void> => {
  const parsed = ListAdminConsentEventsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid consent event filters." });
    return;
  }
  const admin = authenticatedUser(res);
  const result = await listConsentEvents(admin.id, parsed.data);
  res.json(ListAdminConsentEventsResponse.parse({
    items: result.items.map((event) => ({
      ...event,
      createdAt: event.createdAt.toISOString(),
    })),
    total: result.total,
    limit: parsed.data.limit,
    offset: parsed.data.offset,
  }));
});

export default router;
