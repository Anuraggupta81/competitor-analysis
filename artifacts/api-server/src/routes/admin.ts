import { and, count, desc, eq, gte, ilike, isNotNull, or } from "drizzle-orm";
import { Router, type IRouter } from "express";
import {
  ListAdminAiActivityResponse,
  ListAdminComparisonsResponse,
  ListAdminVendorFailuresResponse,
  ListAdminUsersResponse,
  GetAdminComparisonParams,
  GetAdminComparisonResponse,
  ListAdminAiActivityQueryParams,
  ListAdminComparisonsQueryParams,
  ListAdminVendorFailuresQueryParams,
  UpdateAdminUserBody,
  UpdateAdminUserResponse,
} from "@workspace/api-zod";
import {
  aiActorMappingsTable, aiAuditLogTable, comparisonsTable, usersTable, withUserContext,
} from "@workspace/db";
import { authenticatedUser, requireAdmin, requireApprovedUser, requireSignedIn } from "../middlewares/authorization";

const router: IRouter = Router();
router.use("/admin", requireSignedIn, requireApprovedUser, requireAdmin);

const VENDOR_FAILURE_SPIKE_THRESHOLD = 5;
const VENDOR_FAILURE_SPIKE_WINDOW_HOURS = 24;

function dateString(value: Date | null): string | null {
  return value?.toISOString() ?? null;
}

function parseUnavailableVendors(error: string): Array<{ vendorName: string; site: string; reason: string }> {
  const prefix = "Vendor website evidence unavailable or incomplete: ";
  if (!error.startsWith(prefix)) return [];

  return error.slice(prefix.length).split(" | ").flatMap((entry) => {
    const match = entry.match(/^(.+?) \((https?:\/\/[^)\s]+)\)(?: — (.*))?$/);
    if (!match) return [];
    try {
      const url = new URL(match[2]!);
      const hostname = url.hostname.toLowerCase().replace(/^www\./, "");
      if (!hostname) return [];
      return [{
        vendorName: match[1]!,
        site: `https://${hostname}`,
        reason: match[3]?.trim() || "No page-level failure reason was recorded.",
      }];
    } catch {
      return [];
    }
  });
}

router.get("/admin/users", async (req, res): Promise<void> => {
  const actor = authenticatedUser(res);
  const users = await withUserContext(actor.id, async (tx) => tx
    .select({
      id: usersTable.id, email: usersTable.email, name: usersTable.name,
      avatarUrl: usersTable.avatarUrl, role: usersTable.role, status: usersTable.status,
      isServiceAccount: usersTable.isServiceAccount, createdAt: usersTable.createdAt,
      lastLoginAt: usersTable.lastLoginAt, activeAiEmail: aiActorMappingsTable.aiActorEmail,
    })
    .from(usersTable)
    .leftJoin(aiActorMappingsTable, and(
      eq(aiActorMappingsTable.userId, usersTable.id),
      eq(aiActorMappingsTable.active, true),
    ))
    .orderBy(desc(usersTable.createdAt), usersTable.id));
  res.json(ListAdminUsersResponse.parse({
    users: users.map((u: { createdAt: Date; lastLoginAt: Date | null }) => ({
      ...u, createdAt: u.createdAt.toISOString(), lastLoginAt: dateString(u.lastLoginAt),
    })),
  }));
});

router.patch("/admin/users/:userId", async (req, res): Promise<void> => {
  const actor = authenticatedUser(res);
  const userId = Number(req.params.userId);
  const parsed = UpdateAdminUserBody.safeParse(req.body);
  if (!Number.isSafeInteger(userId) || userId <= 0 || !parsed.success) {
    res.status(400).json({ error: "Invalid user action." }); return;
  }
  const changes = parsed.data;
  if (!changes.role && !changes.status) {
    res.status(400).json({ error: "Choose an access change." }); return;
  }
  if (userId === actor.id && (changes.role === "user" || changes.status === "blocked" || changes.status === "pending")) {
    res.status(403).json({ error: "You cannot demote or block your own administrator account." }); return;
  }
  try {
    const result = await withUserContext(actor.id, async (tx) => {
      const [target] = await tx.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
      if (!target) return { kind: "missing" as const };
      if (target.isServiceAccount || target.role === "service") return { kind: "service" as const };
      if (changes.role || changes.status) {
        const patch = {
          ...(changes.role ? { role: changes.role } : {}),
          ...(changes.status ? { status: changes.status } : {}),
        };
        await tx.update(usersTable).set(patch).where(eq(usersTable.id, userId));
      }
      const [updated] = await tx.select({
        id: usersTable.id, email: usersTable.email, name: usersTable.name,
        avatarUrl: usersTable.avatarUrl, role: usersTable.role, status: usersTable.status,
        isServiceAccount: usersTable.isServiceAccount, createdAt: usersTable.createdAt,
        lastLoginAt: usersTable.lastLoginAt, activeAiEmail: aiActorMappingsTable.aiActorEmail,
      }).from(usersTable).leftJoin(aiActorMappingsTable, and(
        eq(aiActorMappingsTable.userId, usersTable.id), eq(aiActorMappingsTable.active, true),
      )).where(eq(usersTable.id, userId)).limit(1);
      return { kind: "ok" as const, user: updated };
    });
    if (result.kind === "missing") { res.status(404).json({ error: "User not found." }); return; }
    if (result.kind === "service") { res.status(403).json({ error: "The service account is read-only." }); return; }
    res.json(UpdateAdminUserResponse.parse({
      ...result.user, createdAt: result.user.createdAt.toISOString(), lastLoginAt: dateString(result.user.lastLoginAt),
    }));
  } catch (error) {
    req.log.error("Administrator user update failed");
    res.status(500).json({ error: "The user change could not be saved." });
  }
});

router.get("/admin/comparisons", async (req, res): Promise<void> => {
  const actor = authenticatedUser(res);
  const parsed = ListAdminComparisonsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid comparison filters." }); return; }
  const { userId, search, limit = 25, offset = 0 } = parsed.data;
  const conditions = [
    ...(userId ? [eq(comparisonsTable.ownerUserId, userId)] : []),
    ...(search ? [or(ilike(comparisonsTable.inputValue, `%${search}%`), ilike(usersTable.email, `%${search}%`))!] : []),
  ];
  const where = conditions.length ? and(...conditions) : undefined;
  const result = await withUserContext(actor.id, async (tx) => {
    const [totalRow] = await tx.select({ total: count() }).from(comparisonsTable)
      .innerJoin(usersTable, eq(comparisonsTable.ownerUserId, usersTable.id)).where(where);
    const items = await tx.select({
      id: comparisonsTable.id, ownerEmail: usersTable.email, inputType: comparisonsTable.inputType,
      inputValue: comparisonsTable.inputValue, provider: comparisonsTable.aiProvider,
      status: comparisonsTable.status, createdAt: comparisonsTable.createdAt,
    }).from(comparisonsTable).innerJoin(usersTable, eq(comparisonsTable.ownerUserId, usersTable.id))
      .where(where).orderBy(desc(comparisonsTable.createdAt)).limit(limit).offset(offset);
    return { items, total: Number(totalRow?.total ?? 0) };
  });
  res.json(ListAdminComparisonsResponse.parse({
    ...result, items: result.items.map((item: { createdAt: Date }) => ({ ...item, createdAt: item.createdAt.toISOString() })),
    limit, offset,
  }));
});

router.get("/admin/comparisons/:comparisonId", async (req, res): Promise<void> => {
  const actor = authenticatedUser(res);
  const params = GetAdminComparisonParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: "Invalid comparison id." }); return; }
  const comparisons: any[] = await withUserContext(actor.id, (tx) => tx.select({
    id: comparisonsTable.id, ownerEmail: usersTable.email, inputType: comparisonsTable.inputType,
    inputValue: comparisonsTable.inputValue, provider: comparisonsTable.aiProvider, status: comparisonsTable.status,
    createdAt: comparisonsTable.createdAt, progressStep: comparisonsTable.progressStep,
    competitors: comparisonsTable.competitors, comparison: comparisonsTable.comparison, swot: comparisonsTable.swot,
    summary: comparisonsTable.summary, error: comparisonsTable.error,
    processedByEmail: comparisonsTable.processedByEmail, processedAt: comparisonsTable.processedAt,
  }).from(comparisonsTable).innerJoin(usersTable, eq(comparisonsTable.ownerUserId, usersTable.id))
    .where(eq(comparisonsTable.id, params.data.comparisonId)).limit(1));
  const [comparison] = comparisons;
  if (!comparison) { res.status(404).json({ error: "Comparison not found." }); return; }
  res.json(GetAdminComparisonResponse.parse({
    ...comparison, createdAt: comparison.createdAt.toISOString(), processedAt: dateString(comparison.processedAt),
  }));
});

router.get("/admin/ai-activity", async (req, res): Promise<void> => {
  const actor = authenticatedUser(res);
  const parsed = ListAdminAiActivityQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: "Invalid AI activity page." }); return; }
  const { limit = 25, offset = 0 } = parsed.data;
  const result = await withUserContext(actor.id, async (tx) => {
    const [totalRow] = await tx.select({ total: count() }).from(aiAuditLogTable);
    const items = await tx.select({
      id: aiAuditLogTable.id, comparisonId: aiAuditLogTable.comparisonId,
      actorEmail: aiAuditLogTable.actorEmail, userEmail: usersTable.email,
      action: aiAuditLogTable.action, provider: aiAuditLogTable.provider, model: aiAuditLogTable.model,
      inputTokens: aiAuditLogTable.inputTokens, outputTokens: aiAuditLogTable.outputTokens,
       durationMs: aiAuditLogTable.durationMs, pagesFetched: aiAuditLogTable.pagesFetched,
       pagesFailed: aiAuditLogTable.pagesFailed, success: aiAuditLogTable.success,
      error: aiAuditLogTable.error, createdAt: aiAuditLogTable.createdAt,
    }).from(aiAuditLogTable).innerJoin(usersTable, eq(aiAuditLogTable.onBehalfOfUserId, usersTable.id))
      .orderBy(desc(aiAuditLogTable.createdAt)).limit(limit).offset(offset);
    return { items, total: Number(totalRow?.total ?? 0) };
  });
  res.json(ListAdminAiActivityResponse.parse({
    ...result, items: result.items.map((item: { createdAt: Date }) => ({ ...item, createdAt: item.createdAt.toISOString() })),
    limit, offset,
  }));
});

router.get("/admin/vendor-failures", async (req, res): Promise<void> => {
  const actor = authenticatedUser(res);
  const parsed = ListAdminVendorFailuresQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid vendor failure period." });
    return;
  }
  const period = parsed.data.period ?? "all";
  const periodDays = period === "7d" ? 7 : period === "30d" ? 30 : period === "90d" ? 90 : null;
  const periodStart = periodDays === null ? null : new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000);
  const spikeWindowStart = new Date(Date.now() - VENDOR_FAILURE_SPIKE_WINDOW_HOURS * 60 * 60 * 1000);
  const failures = await withUserContext(actor.id, async (tx) => tx.select({
    id: aiAuditLogTable.id,
    comparisonId: aiAuditLogTable.comparisonId,
    error: aiAuditLogTable.error,
    createdAt: aiAuditLogTable.createdAt,
  }).from(aiAuditLogTable)
    .where(and(
      eq(aiAuditLogTable.action, "scrape"),
      isNotNull(aiAuditLogTable.error),
      ...(periodStart ? [gte(aiAuditLogTable.createdAt, periodStart)] : []),
    ))
    .orderBy(desc(aiAuditLogTable.createdAt), desc(aiAuditLogTable.id)));

  const grouped = new Map<string, {
    vendorName: string;
    site: string;
    comparisonIds: Set<number>;
    latestFailureReason: string;
    latestFailureAt: Date;
    latestAuditId: number;
  }>();
  let recentFailureCount = 0;
  for (const audit of failures) {
    if (!audit.error) continue;
    const unavailableVendors = parseUnavailableVendors(audit.error);
    if (unavailableVendors.length > 0 && audit.createdAt >= spikeWindowStart) recentFailureCount += 1;
    for (const vendor of unavailableVendors) {
      const existing = grouped.get(vendor.site);
      if (existing) {
        existing.comparisonIds.add(audit.comparisonId);
        if (audit.createdAt > existing.latestFailureAt ||
          (audit.createdAt.getTime() === existing.latestFailureAt.getTime() && audit.id > existing.latestAuditId)) {
          existing.vendorName = vendor.vendorName;
          existing.latestFailureReason = vendor.reason;
          existing.latestFailureAt = audit.createdAt;
          existing.latestAuditId = audit.id;
        }
      } else {
        grouped.set(vendor.site, {
          vendorName: vendor.vendorName,
          site: vendor.site,
          comparisonIds: new Set([audit.comparisonId]),
          latestFailureReason: vendor.reason,
          latestFailureAt: audit.createdAt,
          latestAuditId: audit.id,
        });
      }
    }
  }

  const allVendors = [...grouped.values()].sort((left, right) =>
    right.comparisonIds.size - left.comparisonIds.size ||
    right.latestFailureAt.getTime() - left.latestFailureAt.getTime() ||
    left.site.localeCompare(right.site));
  res.json(ListAdminVendorFailuresResponse.parse({
    vendors: allVendors.slice(0, 100).map((vendor) => ({
      site: vendor.site,
      vendorName: vendor.vendorName,
      affectedComparisonCount: vendor.comparisonIds.size,
      latestFailureReason: vendor.latestFailureReason,
      latestFailureAt: vendor.latestFailureAt.toISOString(),
    })),
    total: allVendors.length,
    spike: {
      recentFailureCount,
      threshold: VENDOR_FAILURE_SPIKE_THRESHOLD,
      windowHours: VENDOR_FAILURE_SPIKE_WINDOW_HOURS,
      triggered: recentFailureCount >= VENDOR_FAILURE_SPIKE_THRESHOLD,
    },
  }));
});

export default router;
