import { Router, type IRouter } from "express";
import {
  GetComparisonSettingsResponse,
  GetAdminSettingsResponse,
  UpdateAdminSettingsBody,
} from "@workspace/api-zod";
import { appSettingsTable, withUserContext } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import {
  COMPETITOR_COUNT_DESCRIPTION,
  COMPETITOR_COUNT_KEY,
  COMPETITOR_COUNT_DEFAULT_DESCRIPTION,
  COMPETITOR_COUNT_DEFAULT_KEY,
  publicSettingsSnapshot,
} from "../lib/application-settings";
import {
  authenticatedUser,
  requireAdmin,
  requireApprovedUser,
  requireSignedIn,
} from "../middlewares/authorization";

const router: IRouter = Router();

router.get("/settings", requireSignedIn, requireApprovedUser, async (_req, res): Promise<void> => {
  const actor = authenticatedUser(res);
  const settings = await withUserContext(actor.id, (tx) => publicSettingsSnapshot(tx, actor.id));
  res.json(GetComparisonSettingsResponse.parse(settings));
});

router.get("/admin/settings", requireSignedIn, requireApprovedUser, requireAdmin, async (_req, res): Promise<void> => {
  const actor = authenticatedUser(res);
  const settings = await withUserContext(actor.id, async (tx) => {
    const records = await tx.select({
      key: appSettingsTable.key,
      description: appSettingsTable.description,
      updatedByEmail: appSettingsTable.updatedByEmail,
      updatedAt: appSettingsTable.updatedAt,
    }).from(appSettingsTable).where(inArray(appSettingsTable.key, [COMPETITOR_COUNT_KEY, COMPETITOR_COUNT_DEFAULT_KEY]));
    const record = records.find((item: { key: string }) => item.key === COMPETITOR_COUNT_KEY);
    const defaultRecord = records.find((item: { key: string }) => item.key === COMPETITOR_COUNT_DEFAULT_KEY);
    if (!record || !defaultRecord) throw new Error("Competitor settings have not been seeded.");
    const runtime = await publicSettingsSnapshot(tx, actor.id);
    return { ...runtime, description: record.description, updatedByEmail: record.updatedByEmail, updatedAt: record.updatedAt.toISOString() };
  });
  res.json(GetAdminSettingsResponse.parse(settings));
});

router.patch("/admin/settings", requireSignedIn, requireApprovedUser, requireAdmin, async (req, res): Promise<void> => {
  const parsed = UpdateAdminSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Maximum and default competitors must be whole numbers from 1 to 10." });
    return;
  }
  if (parsed.data.defaultCompetitors > parsed.data.maxCompetitors) {
    res.status(400).json({ error: "Default competitors cannot exceed the maximum." });
    return;
  }
  const actor = authenticatedUser(res);
  const updated = await withUserContext(actor.id, async (tx) => {
    const updatedAt = new Date();
    const updateValues = [
      {
        key: COMPETITOR_COUNT_KEY,
        value: String(parsed.data.maxCompetitors),
        description: COMPETITOR_COUNT_DESCRIPTION,
      },
      {
        key: COMPETITOR_COUNT_DEFAULT_KEY,
        value: String(parsed.data.defaultCompetitors),
        description: COMPETITOR_COUNT_DEFAULT_DESCRIPTION,
      },
    ];
    for (const setting of updateValues) {
      const [record] = await tx.update(appSettingsTable).set({
        value: setting.value,
        description: setting.description,
        updatedByEmail: actor.email,
        updatedAt,
      }).where(eq(appSettingsTable.key, setting.key)).returning({ key: appSettingsTable.key });
      if (!record) throw new Error("Competitor settings have not been seeded.");
    }
    const runtime = await publicSettingsSnapshot(tx, actor.id);
    return {
      ...runtime,
      description: COMPETITOR_COUNT_DESCRIPTION,
      updatedByEmail: actor.email,
      updatedAt: updatedAt.toISOString(),
    };
  });
  res.json(GetAdminSettingsResponse.parse(updated));
});

export default router;
