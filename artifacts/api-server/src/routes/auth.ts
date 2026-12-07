import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
import { Router, type IRouter } from "express";
import { GetAuthStatusResponse, GetCurrentUserResponse, LogoutResponse } from "@workspace/api-zod";
import { googleClient, isGoogleConfigured, publicOrigin } from "../lib/auth-config";
import { findGoogleUser, LoginRefused, recordGoogleLogin } from "../lib/identities";
import { getSessionUser } from "../middlewares/authorization";
import { getActiveLegalDocuments, hasBothActiveLegalDocuments, legalConsentIsRequired } from "../lib/legal-consent";
import { isAdminEmail } from "../lib/auth-config";

export const authApiRouter: IRouter = Router();
export const googleAuthRouter: IRouter = Router();

const safeProviderErrors = new Set([
  "access_denied",
  "invalid_client",
  "invalid_grant",
  "invalid_request",
  "redirect_uri_mismatch",
  "unauthorized_client",
]);

function safeOAuthProviderError(error: unknown): string | undefined {
  if (!error || typeof error !== "object" || !("response" in error)) return undefined;
  const response = error.response;
  if (!response || typeof response !== "object" || !("data" in response)) return undefined;
  const data = response.data;
  if (!data || typeof data !== "object" || !("error" in data) || typeof data.error !== "string") return undefined;
  return safeProviderErrors.has(data.error) ? data.error : undefined;
}

authApiRouter.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

authApiRouter.get("/status", (_req, res) => {
  const configured = isGoogleConfigured();
  res.json(GetAuthStatusResponse.parse({
    configured, loginUrl: "/auth/google",
    message: configured ? "Sign in with your Google account." : "Google sign-in is not configured yet",
  }));
});

authApiRouter.get("/me", async (req, res): Promise<void> => {
  const pendingIdentity = req.session?.pendingIdentity;
  if (pendingIdentity && Date.now() - pendingIdentity.createdAt >= 30 * 60 * 1000) {
    delete req.session?.pendingIdentity;
    delete req.session?.consentRequired;
    delete req.session?.consentDeclined;
  }
  const user = await getSessionUser(req);
  const activeDocuments = await getActiveLegalDocuments();
  const latestPnVersion = activeDocuments.find((document) => document.docType === "privacy_notice")?.version ?? null;
  const latestTcVersion = activeDocuments.find((document) => document.docType === "terms_conditions")?.version ?? null;
  const consentRequired = req.session?.consentRequired === true;
  const canAccess = user?.status === "approved" && !consentRequired;
  res.json(GetCurrentUserResponse.parse({
    user: user ? {
      id: user.id, email: user.email, name: user.name, avatarUrl: user.avatarUrl,
      role: user.role, status: user.status, isServiceAccount: user.isServiceAccount,
      createdAt: user.createdAt.toISOString(), lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
      pnVersion: user.pnVersion, pnAcceptedAt: user.pnAcceptedAt?.toISOString() ?? null,
      tcVersion: user.tcVersion, tcAcceptedAt: user.tcAcceptedAt?.toISOString() ?? null,
    } : null,
    canAccess,
    consentRequired,
    consentDeclined: req.session?.consentDeclined === true,
    pnVersion: user?.pnVersion ?? null,
    pnAcceptedAt: user?.pnAcceptedAt?.toISOString() ?? null,
    tcVersion: user?.tcVersion ?? null,
    tcAcceptedAt: user?.tcAcceptedAt?.toISOString() ?? null,
    latestPnVersion,
    latestTcVersion,
    message: consentRequired ? "Review and accept the latest legal documents to continue."
      : !user ? "Sign in to continue." : user.status === "blocked" ? "Your account is blocked. Contact your administrator."
      : user.status === "pending" ? "Your account is awaiting administrator approval." : "Your account is approved.",
  }));
});

authApiRouter.post("/logout", (req, res, next) => {
  // Reject cross-site POSTs, including form-based CSRF. Same-origin fetch sends
  // Origin or Fetch Metadata; non-browser clients may omit both.
  const origin = req.get("origin");
  if ((origin && origin !== publicOrigin(req)) || req.get("sec-fetch-site") === "cross-site") {
    res.status(403).json({ error: "Cross-site request refused" }); return;
  }
  const clear = () => {
    res.clearCookie("__Host-competitor-lens.sid", { httpOnly: true, secure: true, sameSite: "lax", path: "/" });
    res.json(LogoutResponse.parse({ success: true }));
  };
  if (!req.session) { clear(); return; }
  req.session.destroy((err) => { if (err) { next(err); return; } clear(); });
});

googleAuthRouter.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

googleAuthRouter.get("/google", async (req, res): Promise<void> => {
  if (!isGoogleConfigured() || !req.session) {
    res.redirect("/login?error=not_configured"); return;
  }
  if (!req.secure) { res.status(400).send("Google sign-in requires HTTPS."); return; }
  await new Promise<void>((resolve, reject) => req.session.regenerate((err) => err ? reject(err) : resolve()));
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const nonce = randomBytes(32).toString("base64url");
  const redirectUri = `${publicOrigin(req)}/auth/google/callback`;
  req.session.oauth = { state, verifier, nonce, redirectUri, createdAt: Date.now() };
  await new Promise<void>((resolve, reject) => req.session.save((err) => err ? reject(err) : resolve()));
  const client = googleClient(redirectUri);
  const url = client.generateAuthUrl({
    scope: ["openid", "email", "profile"], state, nonce,
    prompt: "select_account",
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256" as import("google-auth-library").CodeChallengeMethod,
  });
  res.redirect(url);
});

googleAuthRouter.get("/google/callback", async (req, res): Promise<void> => {
  if (!isGoogleConfigured() || !req.session) {
    res.redirect("/login?error=not_configured"); return;
  }
  const attempt = req.session.oauth;
  delete req.session.oauth;
  // Consume state before any remote request so a callback cannot be replayed.
  await new Promise<void>((resolve, reject) => req.session.save((err) => err ? reject(err) : resolve()));
  const state = typeof req.query.state === "string" ? req.query.state : "";
  const code = typeof req.query.code === "string" ? req.query.code : "";
  const stateBytes = Buffer.from(state);
  const expectedBytes = Buffer.from(attempt?.state ?? "");
  if (!attempt || Date.now() - attempt.createdAt > 10 * 60 * 1000 ||
    stateBytes.length !== expectedBytes.length || !timingSafeEqual(stateBytes, expectedBytes)) {
    res.redirect("/login?error=invalid_state"); return;
  }
  if (req.query.error || !code) { res.redirect("/login?error=oauth_failed"); return; }
  let stage = "token_exchange";
  try {
    const client = googleClient(attempt.redirectUri);
    const { tokens } = await client.getToken({ code, codeVerifier: attempt.verifier, redirect_uri: attempt.redirectUri });
    if (!tokens.id_token) throw new Error("Google did not return an identity token");
    stage = "identity_verification";
    const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: process.env.GOOGLE_CLIENT_ID });
    const profile = ticket.getPayload();
    if (!profile?.sub || !profile.email || !profile.email_verified ||
      (profile as unknown as { nonce?: string }).nonce !== attempt.nonce) {
      throw new Error("Google identity could not be verified");
    }
    const identity = {
      googleId: profile.sub, email: profile.email, name: profile.name || profile.email,
      avatarUrl: profile.picture || null,
    };
    stage = "legal_documents";
    const existingUser = await findGoogleUser(identity);
    const activeDocuments = await getActiveLegalDocuments();
    const bothDocumentsAreActive = hasBothActiveLegalDocuments(activeDocuments);

    if (!bothDocumentsAreActive) {
      const canPublishInitialDocuments = existingUser?.role === "admin" || isAdminEmail(identity.email);
      if (!existingUser && !canPublishInitialDocuments) {
        res.redirect("/login?error=legal_unavailable"); return;
      }
      stage = "user_record";
      const user = await recordGoogleLogin(identity);
      if (user.role !== "admin") {
        res.redirect("/login?error=legal_unavailable"); return;
      }
      await new Promise<void>((resolve, reject) => req.session.regenerate((err) => err ? reject(err) : resolve()));
      req.session.userId = user.id;
      await new Promise<void>((resolve, reject) => req.session.save((err) => err ? reject(err) : resolve()));
      res.redirect("/admin");
      return;
    }

    if (!existingUser) {
      await new Promise<void>((resolve, reject) => req.session.regenerate((err) => err ? reject(err) : resolve()));
      req.session.pendingIdentity = {
        ...identity,
        createdAt: Date.now(),
      };
      req.session.consentRequired = true;
      await new Promise<void>((resolve, reject) => req.session.save((err) => err ? reject(err) : resolve()));
      res.redirect("/consent");
      return;
    }

    stage = "user_record";
    const user = await recordGoogleLogin(identity);
    const consentRequired = legalConsentIsRequired(user, activeDocuments);
    stage = "session_save";
    await new Promise<void>((resolve, reject) => req.session.regenerate((err) => err ? reject(err) : resolve()));
    req.session.userId = user.id;
    req.session.consentRequired = consentRequired;
    await new Promise<void>((resolve, reject) => req.session.save((err) => err ? reject(err) : resolve()));
    res.redirect(consentRequired ? "/consent" : "/");
  } catch (err) {
    const failure = err instanceof LoginRefused ? err.reason : stage;
    const providerError = safeOAuthProviderError(err);
    req.log.warn({ failure, ...(providerError ? { providerError } : {}) }, "Google login failed or was refused");
    res.redirect(`/login?error=${err instanceof LoginRefused ? err.reason : "oauth_failed"}`);
  }
});
