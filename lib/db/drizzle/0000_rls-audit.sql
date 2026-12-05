CREATE TYPE "public"."user_role" AS ENUM('admin', 'user', 'service');--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('pending', 'approved', 'blocked');--> statement-breakpoint
CREATE TYPE "public"."comparison_input_type" AS ENUM('url', 'text');--> statement-breakpoint
CREATE TYPE "public"."comparison_status" AS ENUM('running', 'done', 'failed');--> statement-breakpoint
CREATE TYPE "public"."ai_action" AS ENUM('find_competitors', 'scrape', 'compare', 'swot', 'save_result');--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"google_id" text,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"avatar_url" text,
	"role" "user_role" DEFAULT 'user' NOT NULL,
	"status" "user_status" DEFAULT 'pending' NOT NULL,
	"is_service_account" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_login_at" timestamp with time zone,
	CONSTRAINT "users_google_id_unique" UNIQUE("google_id"),
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_service_identity" CHECK (("users"."role" = 'service') = "users"."is_service_account")
);
--> statement-breakpoint
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "comparisons" (
	"id" serial PRIMARY KEY NOT NULL,
	"owner_user_id" integer NOT NULL,
	"input_type" "comparison_input_type" NOT NULL,
	"input_value" text NOT NULL,
	"ai_provider" text,
	"status" "comparison_status" DEFAULT 'running' NOT NULL,
	"progress_step" integer DEFAULT 0 NOT NULL,
	"competitors" jsonb,
	"comparison" jsonb,
	"swot" jsonb,
	"summary" text,
	"error" text,
	"processed_by_email" text,
	"processed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "comparisons_progress_nonnegative" CHECK ("comparisons"."progress_step" >= 0)
);
--> statement-breakpoint
ALTER TABLE "comparisons" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "scrape_cache" (
	"url" text PRIMARY KEY NOT NULL,
	"page_text" text NOT NULL,
	"fetched_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "scrape_cache" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "ai_actor_mappings" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"user_email" text NOT NULL,
	"ai_actor_email" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"assigned_by" text DEFAULT 'system:google_login' NOT NULL,
	"assigned_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ai_actor_mappings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "ai_audit_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"comparison_id" integer NOT NULL,
	"on_behalf_of_user_id" integer NOT NULL,
	"actor_email" text NOT NULL,
	"action" "ai_action" NOT NULL,
	"provider" text,
	"model" text,
	"input_tokens" integer,
	"output_tokens" integer,
	"duration_ms" integer,
	"success" boolean NOT NULL,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ai_audit_nonnegative_metrics" CHECK (("ai_audit_log"."input_tokens" IS NULL OR "ai_audit_log"."input_tokens" >= 0) AND ("ai_audit_log"."output_tokens" IS NULL OR "ai_audit_log"."output_tokens" >= 0) AND ("ai_audit_log"."duration_ms" IS NULL OR "ai_audit_log"."duration_ms" >= 0))
);
--> statement-breakpoint
ALTER TABLE "ai_audit_log" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "sessions" (
	"sid" varchar PRIMARY KEY NOT NULL,
	"sess" json NOT NULL,
	"expire" timestamp (6) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "comparisons" ADD CONSTRAINT "comparisons_owner_user_id_users_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_actor_mappings" ADD CONSTRAINT "ai_actor_mappings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_audit_log" ADD CONSTRAINT "ai_audit_log_comparison_id_comparisons_id_fk" FOREIGN KEY ("comparison_id") REFERENCES "public"."comparisons"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_audit_log" ADD CONSTRAINT "ai_audit_log_on_behalf_of_user_id_users_id_fk" FOREIGN KEY ("on_behalf_of_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_case_insensitive" ON "users" USING btree (lower("email"));--> statement-breakpoint
CREATE INDEX "comparisons_owner_created_desc" ON "comparisons" USING btree ("owner_user_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "ai_actor_mappings_one_active_per_user" ON "ai_actor_mappings" USING btree ("user_id") WHERE "ai_actor_mappings"."active" = true;--> statement-breakpoint
CREATE INDEX "ai_audit_comparison_created" ON "ai_audit_log" USING btree ("comparison_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "sessions_expire_idx" ON "sessions" USING btree ("expire");--> statement-breakpoint
CREATE POLICY "users_context_read" ON "users" AS PERMISSIVE FOR SELECT TO public USING (current_setting('app.context_set', true) = 'true' AND (
      "users"."id"::text = current_setting('app.current_user_id', true)
      OR current_setting('app.current_role', true) = 'admin'
      OR current_setting('app.auth_callback', true) = 'true'
    ));--> statement-breakpoint
CREATE POLICY "users_google_callback_insert" ON "users" AS PERMISSIVE FOR INSERT TO public WITH CHECK (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.auth_callback', true) = 'true'
      AND "users"."role" <> 'service' AND "users"."is_service_account" = false);--> statement-breakpoint
CREATE POLICY "users_google_callback_update" ON "users" AS PERMISSIVE FOR UPDATE TO public USING (current_setting('app.context_set', true) = 'true' AND current_setting('app.auth_callback', true) = 'true' AND "users"."is_service_account" = false) WITH CHECK (current_setting('app.context_set', true) = 'true' AND current_setting('app.auth_callback', true) = 'true' AND "users"."is_service_account" = false AND "users"."role" <> 'service');--> statement-breakpoint
CREATE POLICY "users_admin_update" ON "users" AS PERMISSIVE FOR UPDATE TO public USING (current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) = 'admin' AND "users"."is_service_account" = false) WITH CHECK (current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) = 'admin' AND "users"."is_service_account" = false AND "users"."role" <> 'service');--> statement-breakpoint
CREATE POLICY "comparisons_scoped_read" ON "comparisons" AS PERMISSIVE FOR SELECT TO public USING (current_setting('app.context_set', true) = 'true' AND (
      "comparisons"."owner_user_id"::text = current_setting('app.current_user_id', true)
      OR current_setting('app.current_role', true) = 'admin'
      OR (current_setting('app.current_role', true) = 'service'
        AND "comparisons"."id"::text = current_setting('app.comparison_id', true)
        AND "comparisons"."owner_user_id"::text = current_setting('app.acting_for_user_id', true))
    ));--> statement-breakpoint
CREATE POLICY "comparisons_owner_insert" ON "comparisons" AS PERMISSIVE FOR INSERT TO public WITH CHECK (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) IN ('user','admin')
      AND "comparisons"."owner_user_id"::text = current_setting('app.current_user_id', true));--> statement-breakpoint
CREATE POLICY "comparisons_owner_update" ON "comparisons" AS PERMISSIVE FOR UPDATE TO public USING (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) IN ('user','admin')
      AND "comparisons"."owner_user_id"::text = current_setting('app.current_user_id', true)) WITH CHECK (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) IN ('user','admin')
      AND "comparisons"."owner_user_id"::text = current_setting('app.current_user_id', true));--> statement-breakpoint
CREATE POLICY "comparisons_service_process_one" ON "comparisons" AS PERMISSIVE FOR UPDATE TO public USING (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'service'
      AND "comparisons"."id"::text = current_setting('app.comparison_id', true)
      AND "comparisons"."owner_user_id"::text = current_setting('app.acting_for_user_id', true)) WITH CHECK (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'service'
      AND "comparisons"."id"::text = current_setting('app.comparison_id', true)
      AND "comparisons"."owner_user_id"::text = current_setting('app.acting_for_user_id', true));--> statement-breakpoint
CREATE POLICY "scrape_cache_signed_in_read" ON "scrape_cache" AS PERMISSIVE FOR SELECT TO public USING (current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) IN ('user','admin','service'));--> statement-breakpoint
CREATE POLICY "scrape_cache_service_insert" ON "scrape_cache" AS PERMISSIVE FOR INSERT TO public WITH CHECK (current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) = 'service');--> statement-breakpoint
CREATE POLICY "scrape_cache_service_update" ON "scrape_cache" AS PERMISSIVE FOR UPDATE TO public USING (current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) = 'service') WITH CHECK (current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) = 'service');--> statement-breakpoint
CREATE POLICY "ai_mappings_scoped_read" ON "ai_actor_mappings" AS PERMISSIVE FOR SELECT TO public USING (current_setting('app.context_set', true) = 'true' AND (
      "ai_actor_mappings"."user_id"::text = current_setting('app.current_user_id', true)
      OR current_setting('app.current_role', true) = 'admin'
      OR (current_setting('app.current_role', true) = 'service'
        AND "ai_actor_mappings"."user_id"::text = current_setting('app.acting_for_user_id', true)
        AND lower("ai_actor_mappings"."ai_actor_email") = lower(current_setting('app.ai_actor_email', true)))
    ));--> statement-breakpoint
CREATE POLICY "ai_mappings_login_insert" ON "ai_actor_mappings" AS PERMISSIVE FOR INSERT TO public WITH CHECK (current_setting('app.context_set', true) = 'true' AND (
      current_setting('app.auth_callback', true) = 'true'
      OR current_setting('app.current_role', true) = 'admin'
    ));--> statement-breakpoint
CREATE POLICY "ai_mappings_admin_deactivate" ON "ai_actor_mappings" AS PERMISSIVE FOR UPDATE TO public USING (current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) = 'admin' AND "ai_actor_mappings"."active" = true) WITH CHECK (current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) = 'admin' AND "ai_actor_mappings"."active" = false);--> statement-breakpoint
CREATE POLICY "ai_audit_admin_read" ON "ai_audit_log" AS PERMISSIVE FOR SELECT TO public USING (current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) = 'admin');--> statement-breakpoint
CREATE POLICY "ai_audit_service_insert" ON "ai_audit_log" AS PERMISSIVE FOR INSERT TO public WITH CHECK (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'service'
      AND "ai_audit_log"."on_behalf_of_user_id"::text = current_setting('app.acting_for_user_id', true)
      AND lower("ai_audit_log"."actor_email") = lower(current_setting('app.ai_actor_email', true)));