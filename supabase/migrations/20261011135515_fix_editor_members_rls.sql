/*
# Fix editor_members RLS and article visibility

## Problem
The `editor_members` table has RLS enabled but NO policies, making it a "deny all" table.
The `editor_articles` RLS policies reference `editor_members` in a subquery to check editor status,
but because `editor_members` has no SELECT policy, the subquery always returns empty —
so no authenticated user can INSERT/UPDATE/DELETE articles, even if they're in editor_members.

## Fix
1. Add a SELECT policy on `editor_members` allowing authenticated users to read the table
   (needed for the RLS subquery in editor_articles policies to work).
2. Keep INSERT/UPDATE/DELETE restricted — only service role manages editor_members.

## Security Notes
- editor_members is a lookup table; authenticated users need to read it so RLS subqueries work.
- The email column only contains editor emails, no sensitive data.
- Write access to editor_members remains service-role only (no INSERT/UPDATE/DELETE policies = denied).
*/

-- Allow authenticated users to read editor_members (needed for RLS subqueries)
DROP POLICY IF EXISTS "Authenticated can read editor_members" ON editor_members;
CREATE POLICY "Authenticated can read editor_members"
ON editor_members FOR SELECT
TO authenticated
USING (true);
