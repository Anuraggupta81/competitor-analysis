import pg from "pg";

const { Pool } = pg;
if (!process.env.APP_DATABASE_URL) throw new Error("APP_DATABASE_URL is required.");
const pool = new Pool({ connectionString: process.env.APP_DATABASE_URL, max: 1 });
const client = await pool.connect();
const results = [];
let stage = "initialize restricted database session";

function assert(condition, message) {
  const line = `${condition ? "PASS" : "FAIL"} ${message}`;
  results.push(line);
  process.stdout.write(`${line}\n`);
  if (!condition) throw new Error(`RLS test failed: ${message}`);
}

async function context({
  userId = 0, role = "anonymous", actingForUserId = "", comparisonId = "",
  aiActorEmail = "", authCallback = false, consentWrite = false,
  currentUserEmail = "", pendingEmail = "",
} = {}) {
  await client.query(
    `SELECT set_config('app.context_set',$1,true), set_config('app.current_user_id',$2,true),
      set_config('app.current_role',$3,true), set_config('app.auth_callback',$4,true),
      set_config('app.acting_for_user_id',$5,true), set_config('app.comparison_id',$6,true),
      set_config('app.ai_actor_email',$7,true), set_config('app.consent_write',$8,true),
      set_config('app.current_user_email',$9,true), set_config('app.pending_email',$10,true)`,
    [
      "true", String(userId), role, String(authCallback), String(actingForUserId),
      String(comparisonId), aiActorEmail, String(consentWrite), currentUserEmail, pendingEmail,
    ],
  );
}

try {
  await client.query("BEGIN");
  const role = await client.query(
    "SELECT current_user AS name, rolsuper, rolbypassrls, rolcreaterole, rolcreatedb FROM pg_roles WHERE rolname=current_user",
  );
  assert(role.rows[0]?.name === "app_runtime" && !role.rows[0].rolsuper &&
    !role.rows[0].rolbypassrls && !role.rows[0].rolcreaterole && !role.rows[0].rolcreatedb,
  "restricted runtime login is not privileged");

  // No configured identity context must return no tenant rows.
  const noContext = await client.query("SELECT id FROM public.comparisons");
  assert(noContext.rowCount === 0, "no context sees zero comparisons");
  const noSettingsContext = await client.query("SELECT key FROM public.app_settings");
  assert(noSettingsContext.rowCount === 0, "no context sees zero application settings");
  const noScrapeContext = await client.query("SELECT url FROM public.scrape_cache");
  assert(noScrapeContext.rowCount === 0, "no context sees zero website cache entries");
  const noLegalContext = await client.query("SELECT id FROM public.legal_documents");
  assert(noLegalContext.rowCount === 0, "no context sees zero legal documents");
  const noConsentContext = await client.query("SELECT id FROM public.consent_events");
  assert(noConsentContext.rowCount === 0, "no context sees zero consent events");

  await context({ role: "oauth", authCallback: true });
  stage = "create fixture users under the callback context";
  const a = await client.query("INSERT INTO public.users (email,name,role,status,is_service_account) VALUES ('rls-a@example.invalid','RLS A','user','approved',false) RETURNING id");
  const b = await client.query("INSERT INTO public.users (email,name,role,status,is_service_account) VALUES ('rls-b@example.invalid','RLS B','user','approved',false) RETURNING id");
  const admin = await client.query("INSERT INTO public.users (email,name,role,status,is_service_account) VALUES ('rls-admin@example.invalid','RLS Admin','admin','approved',false) RETURNING id");
  const aId = a.rows[0].id;
  const bId = b.rows[0].id;
  const adminId = admin.rows[0].id;

  stage = "create initial legal document fixtures";
  await context({ userId: adminId, role: "admin" });
  const legalMaxVersions = await client.query(
    "SELECT doc_type,COALESCE(MAX(version),0)::int AS max_version FROM public.legal_documents GROUP BY doc_type",
  );
  const versionByType = new Map(legalMaxVersions.rows.map((row) => [row.doc_type, Number(row.max_version)]));
  const pnVersion = (versionByType.get("privacy_notice") ?? 0) + 1;
  const tcVersion = (versionByType.get("terms_conditions") ?? 0) + 1;
  await client.query("UPDATE public.legal_documents SET status='inactive' WHERE status='active'");
  await client.query(
    "INSERT INTO public.legal_documents (doc_type,version,content,status,created_by_email) VALUES ('privacy_notice',$1,'Privacy test fixture','active','rls-admin@example.invalid'),('terms_conditions',$2,'Terms test fixture','active','rls-admin@example.invalid')",
    [pnVersion, tcVersion],
  );
  await context({ role: "public" });
  const publicLegal = await client.query("SELECT doc_type,version FROM public.legal_documents WHERE status='active'");
  assert(publicLegal.rowCount === 2, "signed-out context can read both active legal documents");
  await context({ userId: aId, role: "user" });
  const userLegal = await client.query("SELECT id FROM public.legal_documents WHERE status='active'");
  assert(userLegal.rowCount === 2, "signed-in user can read active legal documents");

  await context({ userId: aId, role: "user" });
  const userSettings = await client.query("SELECT key,value FROM public.app_settings WHERE key IN ('competitor_count','competitor_count_default')");
  assert(userSettings.rowCount === 2, "signed-in user can read maximum and default competitor settings");
  const userUpdateSettings = await client.query(
    "UPDATE public.app_settings SET value='9' WHERE key='competitor_count' RETURNING key",
  );
  assert(userUpdateSettings.rowCount === 0, "regular user cannot update application settings");
  const userUpdateDefault = await client.query(
    "UPDATE public.app_settings SET value='9' WHERE key='competitor_count_default' RETURNING key",
  );
  assert(userUpdateDefault.rowCount === 0, "regular user cannot update default competitor setting");

  stage = "create A's comparison";
  await context({ userId: aId, role: "user" });
  const aComparison = await client.query(
    "INSERT INTO public.comparisons (owner_user_id,input_type,input_value,status) VALUES ($1,'text','A private sample','done') RETURNING id",
    [aId],
  );
  stage = "create B's comparison";
  await context({ userId: bId, role: "user" });
  const bComparison = await client.query(
    "INSERT INTO public.comparisons (owner_user_id,input_type,input_value,status) VALUES ($1,'text','B private sample','done') RETURNING id",
    [bId],
  );
  const aComparisonId = aComparison.rows[0].id;
  const bComparisonId = bComparison.rows[0].id;
  assert(Boolean(aComparisonId && bComparisonId), "each test user can create their own comparison");

  stage = "check A's comparison visibility";
  await context({ userId: aId, role: "user" });
  const aRows = await client.query("SELECT id FROM public.comparisons");
  assert(aRows.rowCount === 1 && aRows.rows[0].id === aComparisonId, "user A sees only A's comparison");
  stage = "check B's comparison visibility";
  await context({ userId: bId, role: "user" });
  const bRows = await client.query("SELECT id FROM public.comparisons");
  assert(bRows.rowCount === 1 && bRows.rows[0].id === bComparisonId, "user B sees only B's comparison");
  stage = "check administrator comparison visibility";
  await context({ userId: adminId, role: "admin" });
  const allRows = await client.query(
    "SELECT id FROM public.comparisons WHERE id IN ($1,$2) ORDER BY id",
    [aComparisonId, bComparisonId],
  );
  assert(allRows.rowCount === 2, "admin sees both users' comparisons");

  stage = "create a stale running comparison";
  await context({ userId: aId, role: "user" });
  const staleComparison = await client.query(
    "INSERT INTO public.comparisons (owner_user_id,input_type,input_value,status,created_at) VALUES ($1,'text','Stale fixture','running',now() - interval '11 minutes') RETURNING id",
    [aId],
  );
  const staleComparisonId = staleComparison.rows[0].id;
  await context({ role: "service_maintenance" });
  const maintenanceRows = await client.query(
    "SELECT id FROM public.comparisons WHERE id=$1",
    [staleComparisonId],
  );
  assert(maintenanceRows.rowCount === 1 && maintenanceRows.rows[0].id === staleComparisonId,
    "maintenance context can discover only stale running comparisons");
  const maintenanceUpdate = await client.query(
    "UPDATE public.comparisons SET status='failed' WHERE id=$1 RETURNING id",
    [staleComparisonId],
  );
  assert(maintenanceUpdate.rowCount === 0, "maintenance discovery context cannot update comparisons");

  stage = "check DELETE is blocked";
  await context({ userId: adminId, role: "admin" });
  await client.query("SAVEPOINT delete_check");
  let deleteRejected = false;
  try {
    await client.query("DELETE FROM public.comparisons WHERE id=$1", [aComparisonId]);
  } catch (error) {
    deleteRejected = error.code === "42501";
    await client.query("ROLLBACK TO SAVEPOINT delete_check");
  }
  assert(deleteRejected, "runtime DELETE is rejected by PostgreSQL privileges");
  const stillThere = await client.query("SELECT id FROM public.comparisons WHERE id=$1", [aComparisonId]);
  assert(stillThere.rowCount === 1, "rejected DELETE leaves the comparison unchanged");

  stage = "check service processing scope";
  await context({ role: "service", actingForUserId: aId, comparisonId: aComparisonId, aiActorEmail: "adminaibatch6@gmail.com" });
  const serviceRows = await client.query("SELECT id FROM public.comparisons");
  assert(serviceRows.rowCount === 1 && serviceRows.rows[0].id === aComparisonId,
    "service context sees only A's comparison being processed");
  const serviceUpdated = await client.query(
    "UPDATE public.comparisons SET progress_step=1 WHERE id=$1 RETURNING id",
    [aComparisonId],
  );
  assert(serviceUpdated.rowCount === 1, "service context can update its one processing comparison");
  stage = "check service website cache access";
  await client.query(
    "INSERT INTO public.scrape_cache (url,page_text) VALUES ('https://rls-test.example','public website evidence')",
  );
  const serviceCache = await client.query(
    "SELECT page_text FROM public.scrape_cache WHERE url='https://rls-test.example'",
  );
  assert(serviceCache.rowCount === 1, "AI service context can read and write website cache entries");
  await context({ userId: aId, role: "user" });
  const userCache = await client.query(
    "SELECT page_text FROM public.scrape_cache WHERE url='https://rls-test.example'",
  );
  assert(userCache.rowCount === 1, "signed-in user can read shared website cache entries");
  await client.query("SAVEPOINT cache_insert_check");
  let cacheInsertRejected = false;
  try {
    await client.query(
      "INSERT INTO public.scrape_cache (url,page_text) VALUES ('https://user-write.example','not allowed')",
    );
  } catch (error) {
    cacheInsertRejected = error.code === "42501";
    await client.query("ROLLBACK TO SAVEPOINT cache_insert_check");
  }
  assert(cacheInsertRejected, "signed-in user cannot write website cache entries");

  stage = "create test AI mappings";
  await context({ role: "oauth", authCallback: true });
  const callbackContext = await client.query(
    "SELECT current_setting('app.context_set',true) AS context_set,current_setting('app.auth_callback',true) AS auth_callback",
  );
  assert(callbackContext.rows[0]?.context_set === "true" && callbackContext.rows[0]?.auth_callback === "true",
    "Google callback context is set for mapping creation");
  stage = "insert A's test AI mapping";
  const mappingA = await client.query(
    "INSERT INTO public.ai_actor_mappings (user_id,user_email,ai_actor_email,assigned_by) VALUES ($1,'rls-a@example.invalid','adminaibatch6@gmail.com','test')",
    [aId],
  );
  assert(mappingA.rowCount === 1, "Google callback can insert A's AI mapping");
  stage = "insert B's test AI mapping";
  await client.query(
    "INSERT INTO public.ai_actor_mappings (user_id,user_email,ai_actor_email,assigned_by) VALUES ($1,'rls-b@example.invalid','adminaibatch6@gmail.com','test')",
    [bId],
  );
  stage = "check resolved Google callback mapping visibility";
  await context({ userId: aId, role: "oauth", authCallback: true });
  const callbackMappings = await client.query("SELECT user_id FROM public.ai_actor_mappings");
  assert(callbackMappings.rowCount === 1 && callbackMappings.rows[0].user_id === aId,
    "Google callback can read only the resolved user's existing AI mapping");
  stage = "check user mapping isolation";
  await context({ userId: aId, role: "user" });
  const ownMapping = await client.query("SELECT id FROM public.ai_actor_mappings");
  assert(mappingA.rowCount === 1 && ownMapping.rowCount === 1,
    "user A cannot read user B's AI mapping");

  stage = "check runtime mapping immutability for users and admins";
  async function assertMappingUpdateDenied(role, userId, savepointName, message) {
    await context({ userId, role });
    await client.query(`SAVEPOINT ${savepointName}`);
    let denied = false;
    try {
      const result = await client.query(
        "UPDATE public.ai_actor_mappings SET active=false WHERE user_id=$1 AND active=true RETURNING id",
        [aId],
      );
      denied = result.rowCount === 0;
    } catch (error) {
      denied = error.code === "42501";
      await client.query(`ROLLBACK TO SAVEPOINT ${savepointName}`);
    }
    await client.query(`RELEASE SAVEPOINT ${savepointName}`);
    assert(denied, message);
  }
  await assertMappingUpdateDenied("user", aId, "mapping_user_update_check",
    "regular user cannot change an AI mapping through runtime login");
  await assertMappingUpdateDenied("admin", adminId, "mapping_admin_update_check",
    "admin cannot change an AI mapping through runtime login");
  await context({ userId: aId, role: "user" });
  const mappingUnchanged = await client.query(
    "SELECT active,ai_actor_email FROM public.ai_actor_mappings WHERE user_id=$1 AND active=true",
    [aId],
  );
  assert(mappingUnchanged.rowCount === 1 && mappingUnchanged.rows[0].ai_actor_email === "adminaibatch6@gmail.com",
    "mapping history remains unchanged after denied runtime updates");

  stage = "insert test AI audit entry";
  await context({ role: "service", actingForUserId: aId, comparisonId: aComparisonId, aiActorEmail: "adminaibatch6@gmail.com" });
  const serviceSettings = await client.query("SELECT key FROM public.app_settings WHERE key IN ('competitor_count','competitor_count_default')");
  assert(serviceSettings.rowCount === 2, "AI service context can read both competitor settings");
  await client.query(
    "INSERT INTO public.ai_audit_log (comparison_id,on_behalf_of_user_id,actor_email,action,success) VALUES ($1,$2,'adminaibatch6@gmail.com','compare',true)",
    [aComparisonId, aId],
  );
  stage = "check audit visibility for regular user";
  await context({ userId: aId, role: "user" });
  const userAudit = await client.query("SELECT id FROM public.ai_audit_log");
  assert(userAudit.rowCount === 0, "non-admin cannot read AI audit entries");
  stage = "check audit visibility for admin";
  await context({ userId: adminId, role: "admin" });
  const adminAudit = await client.query(
    "SELECT id FROM public.ai_audit_log WHERE comparison_id=$1",
    [aComparisonId],
  );
  assert(adminAudit.rowCount === 1, "admin can read AI audit entries");

  stage = "record user A legal consent";
  await context({
    userId: aId, role: "user", consentWrite: true,
    currentUserEmail: "rls-a@example.invalid",
  });
  const acceptedUser = await client.query(
    "UPDATE public.users SET pn_version=$2,pn_accepted_at=now(),tc_version=$3,tc_accepted_at=now() WHERE id=$1 RETURNING id",
    [aId, pnVersion, tcVersion],
  );
  assert(acceptedUser.rowCount === 1, "user can update only their consent fields in consent context");
  await client.query(
    "INSERT INTO public.consent_events (user_id,email,doc_type,version,action) VALUES ($1,'rls-a@example.invalid','privacy_notice',$2,'accepted'),($1,'rls-a@example.invalid','terms_conditions',$3,'accepted')",
    [aId, pnVersion, tcVersion],
  );
  const ownConsent = await client.query("SELECT id FROM public.consent_events");
  assert(ownConsent.rowCount === 2, "user can read their own consent events");
  await client.query("SAVEPOINT consent_other_user_check");
  const otherConsentUpdate = await client.query(
    "UPDATE public.users SET pn_version=1 WHERE id=$1 RETURNING id",
    [bId],
  );
  assert(otherConsentUpdate.rowCount === 0, "user cannot update another user's consent fields");
  await client.query("SAVEPOINT consent_profile_guard");
  let profileUpdateRejected = false;
  try {
    await client.query("UPDATE public.users SET name='Tampered' WHERE id=$1", [aId]);
  } catch (error) {
    profileUpdateRejected = error.code === "42501";
    await client.query("ROLLBACK TO SAVEPOINT consent_profile_guard");
  }
  await client.query("RELEASE SAVEPOINT consent_profile_guard");
  assert(profileUpdateRejected, "consent context cannot change any other users column");

  stage = "record first-time declined consent";
  await context({
    role: "legal_consent", consentWrite: true,
    pendingEmail: "rls-new@example.invalid",
  });
  await client.query(
    "INSERT INTO public.consent_events (user_id,email,doc_type,version,action) VALUES (NULL,'rls-new@example.invalid','privacy_notice',$1,'declined'),(NULL,'rls-new@example.invalid','terms_conditions',$2,'declined')",
    [pnVersion, tcVersion],
  );
  const pendingConsent = await client.query("SELECT id FROM public.consent_events");
  assert(pendingConsent.rowCount === 2, "verified pending identity can record declined consent without a user row");

  stage = "publish legal version two";
  await context({ userId: adminId, role: "admin" });
  const nextPnVersion = pnVersion + 1;
  await client.query("UPDATE public.legal_documents SET status='inactive' WHERE doc_type='privacy_notice' AND version=$1", [pnVersion]);
  await client.query(
    "INSERT INTO public.legal_documents (doc_type,version,content,status,created_by_email) VALUES ('privacy_notice',$1,'Privacy version two','active','rls-admin@example.invalid')",
    [nextPnVersion],
  );
  const activePrivacy = await client.query(
    "SELECT version FROM public.legal_documents WHERE doc_type='privacy_notice' AND status='active'",
  );
  assert(activePrivacy.rowCount === 1 && activePrivacy.rows[0].version === nextPnVersion,
    "publishing a legal version leaves exactly one active row per type");
  await client.query("SAVEPOINT legal_content_guard");
  let legalContentRejected = false;
  try {
    await client.query("UPDATE public.legal_documents SET content='changed' WHERE doc_type='privacy_notice' AND version=$1", [nextPnVersion]);
  } catch (error) {
    legalContentRejected = error.code === "42501";
    await client.query("ROLLBACK TO SAVEPOINT legal_content_guard");
  }
  await client.query("RELEASE SAVEPOINT legal_content_guard");
  assert(legalContentRejected, "admin cannot change published legal document content");

  await context({ userId: aId, role: "user" });
  const userDocumentUpdate = await client.query(
    "UPDATE public.legal_documents SET status='inactive' WHERE doc_type='terms_conditions' AND status='active' RETURNING id",
  );
  assert(userDocumentUpdate.rowCount === 0, "regular user cannot set a legal document inactive");
  const userConsentRead = await client.query("SELECT id FROM public.consent_events");
  assert(userConsentRead.rowCount === 2, "user cannot read another user's or pending consent events");
  await context({ userId: adminId, role: "admin" });
  const adminConsentRead = await client.query("SELECT id FROM public.consent_events");
  assert(adminConsentRead.rowCount === 4, "admin can read all consent events");
  await client.query("SAVEPOINT consent_update_check");
  let consentUpdateRejected = false;
  try {
    await client.query("UPDATE public.consent_events SET action='declined' WHERE id=(SELECT MIN(id) FROM public.consent_events) RETURNING id");
  } catch (error) {
    consentUpdateRejected = error.code === "42501";
    await client.query("ROLLBACK TO SAVEPOINT consent_update_check");
  }
  await client.query("RELEASE SAVEPOINT consent_update_check");
  assert(consentUpdateRejected, "runtime cannot update append-only consent events");

  await client.query("SAVEPOINT legal_delete_check");
  let legalDeleteRejected = false;
  try {
    await client.query("DELETE FROM public.legal_documents");
  } catch (error) {
    legalDeleteRejected = error.code === "42501";
    await client.query("ROLLBACK TO SAVEPOINT legal_delete_check");
  }
  assert(legalDeleteRejected, "runtime DELETE is rejected for legal documents");
  await client.query("SAVEPOINT consent_delete_check");
  let consentDeleteRejected = false;
  try {
    await client.query("DELETE FROM public.consent_events");
  } catch (error) {
    consentDeleteRejected = error.code === "42501";
    await client.query("ROLLBACK TO SAVEPOINT consent_delete_check");
  }
  assert(consentDeleteRejected, "runtime DELETE is rejected for consent events");

  const updatedSettings = await client.query(
    "UPDATE public.app_settings SET value='9',updated_by_email='rls-admin@example.invalid' WHERE key='competitor_count' RETURNING value",
  );
  assert(updatedSettings.rowCount === 1 && updatedSettings.rows[0].value === "9",
    "admin can update maximum competitor setting");
  const updatedDefault = await client.query(
    "UPDATE public.app_settings SET value='3',updated_by_email='rls-admin@example.invalid' WHERE key='competitor_count_default' RETURNING value",
  );
  assert(updatedDefault.rowCount === 1 && updatedDefault.rows[0].value === "3",
    "admin can update default competitor setting");

  await client.query("SAVEPOINT settings_delete_check");
  let settingsDeleteRejected = false;
  try {
    await client.query("DELETE FROM public.app_settings WHERE key IN ('competitor_count','competitor_count_default')");
  } catch (error) {
    settingsDeleteRejected = error.code === "42501";
    await client.query("ROLLBACK TO SAVEPOINT settings_delete_check");
  }
  assert(settingsDeleteRejected, "runtime DELETE is rejected for application settings");

  await client.query("SAVEPOINT settings_insert_check");
  let settingsInsertRejected = false;
  try {
    await client.query(
      "INSERT INTO public.app_settings (key,value,description) VALUES ('rls-test','1','not allowed')",
    );
  } catch (error) {
    settingsInsertRejected = error.code === "42501";
    await client.query("ROLLBACK TO SAVEPOINT settings_insert_check");
  }
  assert(settingsInsertRejected, "runtime INSERT is rejected for application settings");

  await client.query("ROLLBACK");
  process.stdout.write(`All ${results.length} restricted-login RLS checks passed; test data rolled back.\n`);
} catch (error) {
  await client.query("ROLLBACK").catch(() => undefined);
  if (!results.some((line) => line.startsWith("FAIL "))) process.stdout.write(`FAIL ${stage}\n`);
  process.stderr.write(`${error instanceof Error ? error.message : "RLS test failed"}\n`);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
