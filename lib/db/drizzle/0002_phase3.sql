CREATE TABLE "app_settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" text NOT NULL,
	"description" text NOT NULL,
	"updated_by_email" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "app_settings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "comparisons" ADD COLUMN "competitor_count_used" integer;--> statement-breakpoint
ALTER TABLE "comparisons" ADD CONSTRAINT "comparisons_competitor_count_used_range" CHECK ("comparisons"."competitor_count_used" IS NULL OR "comparisons"."competitor_count_used" BETWEEN 1 AND 10);--> statement-breakpoint
CREATE POLICY "app_settings_scoped_read" ON "app_settings" AS PERMISSIVE FOR SELECT TO public USING (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) IN ('user','admin','service'));--> statement-breakpoint
CREATE POLICY "app_settings_admin_update" ON "app_settings" AS PERMISSIVE FOR UPDATE TO public USING (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin') WITH CHECK (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin');