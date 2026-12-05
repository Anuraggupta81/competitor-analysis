ALTER TABLE "ai_audit_log" DROP CONSTRAINT "ai_audit_nonnegative_metrics";--> statement-breakpoint
ALTER TABLE "ai_audit_log" ADD COLUMN "pages_fetched" integer;--> statement-breakpoint
ALTER TABLE "ai_audit_log" ADD COLUMN "pages_failed" integer;--> statement-breakpoint
ALTER TABLE "ai_audit_log" ADD CONSTRAINT "ai_audit_nonnegative_metrics" CHECK (("ai_audit_log"."input_tokens" IS NULL OR "ai_audit_log"."input_tokens" >= 0) AND ("ai_audit_log"."output_tokens" IS NULL OR "ai_audit_log"."output_tokens" >= 0) AND ("ai_audit_log"."duration_ms" IS NULL OR "ai_audit_log"."duration_ms" >= 0) AND ("ai_audit_log"."pages_fetched" IS NULL OR "ai_audit_log"."pages_fetched" >= 0) AND ("ai_audit_log"."pages_failed" IS NULL OR "ai_audit_log"."pages_failed" >= 0));--> statement-breakpoint
DROP POLICY "ai_mappings_admin_deactivate" ON "ai_actor_mappings" CASCADE;--> statement-breakpoint
ALTER POLICY "comparisons_scoped_read" ON "comparisons" TO public USING (current_setting('app.context_set', true) = 'true' AND (
      "comparisons"."owner_user_id"::text = current_setting('app.current_user_id', true)
      OR current_setting('app.current_role', true) = 'admin'
      OR (current_setting('app.current_role', true) = 'service'
        AND "comparisons"."id"::text = current_setting('app.comparison_id', true)
        AND "comparisons"."owner_user_id"::text = current_setting('app.acting_for_user_id', true))
      OR (current_setting('app.current_role', true) = 'service_maintenance'
        AND "comparisons"."status" = 'running'
        AND "comparisons"."created_at" < now() - interval '10 minutes')
    ));--> statement-breakpoint
ALTER POLICY "ai_mappings_login_insert" ON "ai_actor_mappings" TO public WITH CHECK (current_setting('app.context_set', true) = 'true' AND (
      current_setting('app.auth_callback', true) = 'true'
    ));