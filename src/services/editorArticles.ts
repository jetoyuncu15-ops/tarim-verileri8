import { supabase } from '@/lib/supabase';

export interface EditorArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  author_name: string;
  category: string;
  tags: string[];
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export async function fetchPublishedArticles(): Promise<EditorArticle[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('editor_articles')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .limit(100);
  if (error || !data) return [];
  return data as EditorArticle[];
}

export async function fetchAllArticles(): Promise<EditorArticle[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('editor_articles')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data as EditorArticle[];
}

export async function createArticle(article: Omit<EditorArticle, 'id' | 'created_at' | 'updated_at'>): Promise<EditorArticle | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('editor_articles')
    .insert({
      ...article,
      published_at: article.is_published ? new Date().toISOString() : null,
    })
    .select()
    .maybeSingle();
  if (error || !data) return null;
  return data as EditorArticle;
}

export async function updateArticle(id: string, article: Partial<EditorArticle>): Promise<boolean> {
  if (!supabase) return false;
  const body: Record<string, unknown> = { ...article, updated_at: new Date().toISOString() };
  if (article.is_published && !article.published_at) body.published_at = new Date().toISOString();
  const { error } = await supabase.from('editor_articles').update(body).eq('id', id);
  return !error;
}

export async function deleteArticle(id: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('editor_articles').delete().eq('id', id);
  return !error;
}
