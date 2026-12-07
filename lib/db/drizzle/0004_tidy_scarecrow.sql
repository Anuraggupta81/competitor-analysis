CREATE TYPE "public"."legal_doc_status" AS ENUM('active', 'inactive');--> statement-breakpoint
CREATE TYPE "public"."legal_doc_type" AS ENUM('privacy_notice', 'terms_conditions');--> statement-breakpoint
CREATE TYPE "public"."consent_action" AS ENUM('accepted', 'declined');--> statement-breakpoint
CREATE TABLE "legal_documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"doc_type" "legal_doc_type" NOT NULL,
	"version" integer NOT NULL,
	"content" text NOT NULL,
	"status" "legal_doc_status" DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by_email" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "legal_documents" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "consent_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer,
	"email" text NOT NULL,
	"doc_type" "legal_doc_type" NOT NULL,
	"version" integer NOT NULL,
	"action" "consent_action" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "consent_events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "pn_version" integer;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "pn_accepted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "tc_version" integer;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "tc_accepted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "consent_events" ADD CONSTRAINT "consent_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "legal_documents_type_version_unique" ON "legal_documents" USING btree ("doc_type","version");--> statement-breakpoint
CREATE UNIQUE INDEX "legal_documents_one_active_per_type" ON "legal_documents" USING btree ("doc_type") WHERE "legal_documents"."status" = 'active';--> statement-breakpoint
CREATE POLICY "users_self_consent_update" ON "users" AS PERMISSIVE FOR UPDATE TO public USING (current_setting('app.context_set', true) = 'true'
      AND "users"."id"::text = current_setting('app.current_user_id', true)
      AND current_setting('app.current_role', true) IN ('user', 'admin')
      AND current_setting('app.consent_write', true) = 'true'
      AND "users"."is_service_account" = false) WITH CHECK (current_setting('app.context_set', true) = 'true'
      AND "users"."id"::text = current_setting('app.current_user_id', true)
      AND current_setting('app.current_role', true) IN ('user', 'admin')
      AND current_setting('app.consent_write', true) = 'true'
      AND "users"."is_service_account" = false AND "users"."role" <> 'service');--> statement-breakpoint
CREATE POLICY "legal_documents_active_or_admin_read" ON "legal_documents" AS PERMISSIVE FOR SELECT TO public USING (current_setting('app.context_set', true) = 'true'
      AND ("legal_documents"."status" = 'active' OR current_setting('app.current_role', true) = 'admin'));--> statement-breakpoint
CREATE POLICY "legal_documents_admin_insert" ON "legal_documents" AS PERMISSIVE FOR INSERT TO public WITH CHECK (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin');--> statement-breakpoint
CREATE POLICY "legal_documents_admin_deactivate" ON "legal_documents" AS PERMISSIVE FOR UPDATE TO public USING (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin'
      AND "legal_documents"."status" = 'active') WITH CHECK (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin'
      AND "legal_documents"."status" = 'inactive');--> statement-breakpoint
CREATE POLICY "consent_events_owner_or_admin_read" ON "consent_events" AS PERMISSIVE FOR SELECT TO public USING (current_setting('app.context_set', true) = 'true'
      AND (
        current_setting('app.current_role', true) = 'admin'
        OR ("consent_events"."user_id"::text = current_setting('app.current_user_id', true))
        OR ("consent_events"."user_id" IS NULL
          AND lower("consent_events"."email") = lower(current_setting('app.pending_email', true)))
      ));--> statement-breakpoint
CREATE POLICY "consent_events_scoped_insert" ON "consent_events" AS PERMISSIVE FOR INSERT TO public WITH CHECK (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.consent_write', true) = 'true'
      AND EXISTS (
        SELECT 1 FROM "legal_documents" AS active_doc
        WHERE active_doc.doc_type = "consent_events"."doc_type"
          AND active_doc.version = "consent_events"."version"
          AND active_doc.status = 'active'
      )
      AND (
        (
          "consent_events"."user_id" IS NOT NULL
          AND "consent_events"."user_id"::text = current_setting('app.current_user_id', true)
          AND lower("consent_events"."email") = lower(current_setting('app.current_user_email', true))
          AND current_setting('app.current_role', true) IN ('user', 'admin')
        )
        OR (
          "consent_events"."user_id" IS NULL
          AND "consent_events"."action" = 'declined'
          AND current_setting('app.current_role', true) = 'legal_consent'
          AND lower("consent_events"."email") = lower(current_setting('app.pending_email', true))
        )
      ));--> statement-breakpoint
ALTER POLICY "users_google_callback_update" ON "users" TO public USING (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.auth_callback', true) = 'true'
      AND current_setting('app.consent_write', true) IS DISTINCT FROM 'true'
      AND "users"."is_service_account" = false) WITH CHECK (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.auth_callback', true) = 'true'
      AND current_setting('app.consent_write', true) IS DISTINCT FROM 'true'
      AND "users"."is_service_account" = false AND "users"."role" <> 'service');--> statement-breakpoint
ALTER POLICY "users_admin_update" ON "users" TO public USING (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin'
      AND current_setting('app.consent_write', true) IS DISTINCT FROM 'true'
      AND "users"."is_service_account" = false) WITH CHECK (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin'
      AND current_setting('app.consent_write', true) IS DISTINCT FROM 'true'
      AND "users"."is_service_account" = false AND "users"."role" <> 'service'
      AND NOT ("users"."id"::text = current_setting('app.current_user_id', true)
        AND ("users"."role" <> 'admin' OR "users"."status" = 'blocked')));--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.guard_legal_document_immutability()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'Legal documents cannot be deleted' USING ERRCODE = '42501';
  END IF;
  IF OLD.doc_type IS DISTINCT FROM NEW.doc_type
    OR OLD.version IS DISTINCT FROM NEW.version
    OR OLD.content IS DISTINCT FROM NEW.content
    OR OLD.created_at IS DISTINCT FROM NEW.created_at
    OR OLD.created_by_email IS DISTINCT FROM NEW.created_by_email THEN
    RAISE EXCEPTION 'Published legal document content and identity are immutable' USING ERRCODE = '42501';
  END IF;
  IF OLD.status <> 'active' OR NEW.status <> 'inactive' THEN
    RAISE EXCEPTION 'The only legal document update allowed is active to inactive' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE TRIGGER legal_documents_immutability
BEFORE UPDATE OR DELETE ON public.legal_documents
FOR EACH ROW EXECUTE FUNCTION public.guard_legal_document_immutability();--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.guard_users_consent_columns()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  consent_write boolean := current_setting('app.consent_write', true) = 'true';
  scoped_user_id text := current_setting('app.current_user_id', true);
BEGIN
  IF consent_write THEN
    IF OLD.id::text IS DISTINCT FROM scoped_user_id
      OR OLD.id IS DISTINCT FROM NEW.id
      OR OLD.google_id IS DISTINCT FROM NEW.google_id
      OR OLD.email IS DISTINCT FROM NEW.email
      OR OLD.name IS DISTINCT FROM NEW.name
      OR OLD.avatar_url IS DISTINCT FROM NEW.avatar_url
      OR OLD.role IS DISTINCT FROM NEW.role
      OR OLD.status IS DISTINCT FROM NEW.status
      OR OLD.is_service_account IS DISTINCT FROM NEW.is_service_account
      OR OLD.created_at IS DISTINCT FROM NEW.created_at
      OR OLD.last_login_at IS DISTINCT FROM NEW.last_login_at THEN
      RAISE EXCEPTION 'Consent requests may update only consent fields on the signed-in user row' USING ERRCODE = '42501';
    END IF;
  ELSIF OLD.pn_version IS DISTINCT FROM NEW.pn_version
    OR OLD.pn_accepted_at IS DISTINCT FROM NEW.pn_accepted_at
    OR OLD.tc_version IS DISTINCT FROM NEW.tc_version
    OR OLD.tc_accepted_at IS DISTINCT FROM NEW.tc_accepted_at THEN
    RAISE EXCEPTION 'Consent fields can only be changed in the consent context' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE TRIGGER users_consent_column_scope
BEFORE UPDATE ON public.users
FOR EACH ROW EXECUTE FUNCTION public.guard_users_consent_columns();