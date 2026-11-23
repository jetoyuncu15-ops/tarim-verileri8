/*
# Create advertising inquiries

1. New Tables
- `advertising_inquiries`
- `id`: unique inquiry identifier.
- `name`: advertiser contact name.
- `email`: advertiser contact email.
- `brand_name`: advertised brand or company.
- `message`: campaign request and details.
- `created_at`: submission timestamp.

2. Security
- Row level security is enabled.
- Anonymous and signed-in visitors may submit a contact form.
- Reading, editing, and deleting inquiries are not exposed to the public application.

3. Important Notes
- This table stores only contact requests; no payment or card information is collected.
- Public submission is intentional because the advertising form is available without requiring an account.
*/

CREATE TABLE IF NOT EXISTS public.advertising_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(email) BETWEEN 5 AND 254),
  brand_name text NOT NULL CHECK (char_length(brand_name) BETWEEN 2 AND 160),
  message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 4000),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.advertising_inquiries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can submit advertising inquiries" ON public.advertising_inquiries;
CREATE POLICY "Public can submit advertising inquiries"
ON public.advertising_inquiries FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Only trusted roles can read advertising inquiries" ON public.advertising_inquiries;
CREATE POLICY "Only trusted roles can read advertising inquiries"
ON public.advertising_inquiries FOR SELECT
TO authenticated
USING (false);

DROP POLICY IF EXISTS "Only trusted roles can update advertising inquiries" ON public.advertising_inquiries;
CREATE POLICY "Only trusted roles can update advertising inquiries"
ON public.advertising_inquiries FOR UPDATE
TO authenticated
USING (false)
WITH CHECK (false);

DROP POLICY IF EXISTS "Only trusted roles can delete advertising inquiries" ON public.advertising_inquiries;
CREATE POLICY "Only trusted roles can delete advertising inquiries"
ON public.advertising_inquiries FOR DELETE
TO authenticated
USING (false);
