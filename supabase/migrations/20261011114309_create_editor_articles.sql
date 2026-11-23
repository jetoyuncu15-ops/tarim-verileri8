/*
# Create editor articles table for FoodEcon

1. New Tables
- `editor_articles`
- `id`: unique article identifier (uuid)
- `title`: article headline
- `summary`: short excerpt shown in feeds
- `content`: full article body (markdown/plain text)
- `author_name`: editor/author display name
- `category`: article category (e.g. "Gıda", "Tarım", "Ekonomi")
- `tags`: array of tag strings
- `is_published`: whether the article is visible to the public
- `published_at`: publication timestamp
- `created_at`: creation timestamp
- `updated_at`: last modification timestamp

2. Security
- Row level security is enabled.
- Public (anon + authenticated) can read published articles.
- Only authenticated users can create, update, or delete articles (editor access).
- No user_id ownership model — this is an editorial publishing table, not user-generated content.

3. Important Notes
- This table stores editorial articles published by the FoodEcon editor team.
- Unpublished drafts are not visible to the public.
- The app has a sign-in screen, so authenticated users with editor access can publish.
*/

CREATE TABLE IF NOT EXISTS public.editor_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 300),
  summary text NOT NULL CHECK (char_length(summary) BETWEEN 10 AND 500),
  content text NOT NULL CHECK (char_length(content) BETWEEN 10 AND 50000),
  author_name text NOT NULL DEFAULT 'FoodEcon Editör',
  category text NOT NULL DEFAULT 'Gıda',
  tags text[] NOT NULL DEFAULT '{}',
  is_published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.editor_articles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published articles" ON public.editor_articles;
CREATE POLICY "Public can read published articles"
ON public.editor_articles FOR SELECT
TO anon, authenticated
USING (is_published = true);

DROP POLICY IF EXISTS "Authenticated can create articles" ON public.editor_articles;
CREATE POLICY "Authenticated can create articles"
ON public.editor_articles FOR INSERT
TO authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated can update articles" ON public.editor_articles;
CREATE POLICY "Authenticated can update articles"
ON public.editor_articles FOR UPDATE
TO authenticated
USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated can delete articles" ON public.editor_articles;
CREATE POLICY "Authenticated can delete articles"
ON public.editor_articles FOR DELETE
TO authenticated
USING (true);

CREATE INDEX IF NOT EXISTS idx_editor_articles_published ON public.editor_articles (is_published, published_at DESC);
