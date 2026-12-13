-- =============================================================================
-- Template: Billing User Read, Service-Role Write
-- Use case: SaaS billing/subscriptions. Authenticated users can read their own
--           billing rows, while all INSERT/UPDATE/DELETE mutations are denied
--           for client roles and handled exclusively by service_role (webhooks).
--
-- Required table structure:
--   CREATE TABLE YOUR_TABLE_NAME (
--     id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
--     YOUR_OWNER_COLUMN uuid REFERENCES auth.users(id) NOT NULL,
--     stripe_customer_id text,
--     status text NOT NULL DEFAULT 'inactive'
--   );
--
-- Placeholders (replace before applying):
--   YOUR_TABLE_NAME   → your actual table name (e.g. subscriptions)
--   YOUR_OWNER_COLUMN → the column that stores the owner's user ID (e.g. user_id)
-- =============================================================================

ALTER TABLE YOUR_TABLE_NAME ENABLE ROW LEVEL SECURITY;

-- Users can only read their own billing/subscription rows
CREATE POLICY "Users can view own billing rows"
  ON YOUR_TABLE_NAME
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = YOUR_OWNER_COLUMN);

-- Intentionally no INSERT, UPDATE, or DELETE policies for authenticated/anon.
-- Postgres RLS denies all writes by default, keeping mutations restricted to
-- server-side webhooks using service_role (which bypasses RLS).
