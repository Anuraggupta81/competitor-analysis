ALTER POLICY "users_admin_update" ON "users" TO public USING (current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) = 'admin' AND "users"."is_service_account" = false) WITH CHECK (current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin'
      AND "users"."is_service_account" = false AND "users"."role" <> 'service'
      AND NOT ("users"."id"::text = current_setting('app.current_user_id', true)
        AND ("users"."role" <> 'admin' OR "users"."status" = 'blocked')));