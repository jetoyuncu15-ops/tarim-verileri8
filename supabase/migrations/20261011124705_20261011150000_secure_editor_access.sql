/*
# Restrict FoodEcon editorial publishing to approved developers

1. New Tables
- `public.editor_members`
- `email`: approved developer email address, normalized to lowercase.
- `is_active`: whether the developer may publish.
- `created_at`: enrollment timestamp.

2. Security Changes
- Row level security is enabled on `editor_members` with no public read/write policies.
- Published articles remain publicly readable.
- Creating, updating, and deleting articles now requires an authenticated session whose email is present in the active developer list.
- Author identity is derived from the authenticated session by the application and cannot be authorized by the browser alone.

3. Important Notes
- The initial approved address is the platform contact address already shown in the footer.
- Additional Tarım&Finans developers can be enrolled by an authorized database administrator without opening publishing to all registered users.
*/

CREATE TABLE IF NOT EXISTS public.editor_members (
  email text PRIMARY KEY CHECK (email = lower(email)),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.editor_members ENABLE ROW LEVEL SECURITY;

INSERT INTO public.editor_members (email)
VALUES ('tarimfinans@kladogram.com')
ON CONFLICT (email) DO NOTHING;

DROP POLICY IF EXISTS "Authenticated can create articles" ON public.editor_articles;
CREATE POLICY "Approved developers can create articles"
ON public.editor_articles FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.editor_members
    WHERE editor_members.email = lower(auth.jwt() ->> 'email')
      AND editor_members.is_active = true
  )
);

DROP POLICY IF EXISTS "Authenticated can update articles" ON public.editor_articles;
CREATE POLICY "Approved developers can update articles"
ON public.editor_articles FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.editor_members
    WHERE editor_members.email = lower(auth.jwt() ->> 'email')
      AND editor_members.is_active = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.editor_members
    WHERE editor_members.email = lower(auth.jwt() ->> 'email')
      AND editor_members.is_active = true
  )
);

DROP POLICY IF EXISTS "Authenticated can delete articles" ON public.editor_articles;
CREATE POLICY "Approved developers can delete articles"
ON public.editor_articles FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.editor_members
    WHERE editor_members.email = lower(auth.jwt() ->> 'email')
      AND editor_members.is_active = true
  )
);
