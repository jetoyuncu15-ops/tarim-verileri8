/*
# Create editor_content table for editor-published news, calendar events, and risk entries

## Purpose
Editors currently can only publish articles. This table lets them also publish
news items, calendar events, and risk map entries — all stored with a `content_type`
discriminator and a JSONB `data` column holding type-specific fields.

## New Table: editor_content
- id (uuid PK)
- content_type (text: 'news' | 'calendar' | 'risk')
- title (text)
- summary (text)
- data (jsonb — type-specific fields like region, impact, commodity, etc.)
- tags (text[])
- author_name (text, default 'FoodEcon Editör')
- is_published (boolean, default false)
- published_at (timestamptz, nullable)
- created_at (timestamptz, default now())
- updated_at (timestamptz, default now())

## Security (RLS)
- Public (anon + authenticated) can read published content.
- Only approved editors (checked via editor_members) can insert/update/delete.
- Same editor-membership pattern as editor_articles.
*/

CREATE TABLE IF NOT EXISTS editor_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type text NOT NULL CHECK (content_type IN ('news', 'calendar', 'risk')),
  title text NOT NULL CHECK (char_length(title) >= 3 AND char_length(title) <= 300),
  summary text NOT NULL CHECK (char_length(summary) >= 10 AND char_length(summary) <= 1000),
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  tags text[] NOT NULL DEFAULT '{}'::text[],
  author_name text NOT NULL DEFAULT 'FoodEcon Editör',
  is_published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE editor_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published editor_content" ON editor_content;
CREATE POLICY "Public can read published editor_content"
ON editor_content FOR SELECT
TO anon, authenticated
USING (is_published = true);

DROP POLICY IF EXISTS "Approved editors can create editor_content" ON editor_content;
CREATE POLICY "Approved editors can create editor_content"
ON editor_content FOR INSERT
TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM editor_members WHERE editor_members.email = lower((auth.jwt() ->> 'email'::text)) AND editor_members.is_active = true));

DROP POLICY IF EXISTS "Approved editors can update editor_content" ON editor_content;
CREATE POLICY "Approved editors can update editor_content"
ON editor_content FOR UPDATE
TO authenticated
USING (EXISTS (SELECT 1 FROM editor_members WHERE editor_members.email = lower((auth.jwt() ->> 'email'::text)) AND editor_members.is_active = true))
WITH CHECK (EXISTS (SELECT 1 FROM editor_members WHERE editor_members.email = lower((auth.jwt() ->> 'email'::text)) AND editor_members.is_active = true));

DROP POLICY IF EXISTS "Approved editors can delete editor_content" ON editor_content;
CREATE POLICY "Approved editors can delete editor_content"
ON editor_content FOR DELETE
TO authenticated
USING (EXISTS (SELECT 1 FROM editor_members WHERE editor_members.email = lower((auth.jwt() ->> 'email'::text)) AND editor_members.is_active = true));
