import { supabase } from '@/lib/supabase';

export type EditorContentType = 'news' | 'calendar' | 'risk';

export interface EditorContentItem {
  id: string;
  content_type: EditorContentType;
  title: string;
  summary: string;
  data: Record<string, unknown>;
  tags: string[];
  author_name: string;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export async function fetchPublishedContent(contentType?: EditorContentType): Promise<EditorContentItem[]> {
  if (!supabase) return [];
  let query = supabase
    .from('editor_content')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .limit(100);
  if (contentType) query = query.eq('content_type', contentType);
  const { data, error } = await query;
  if (error || !data) return [];
  return data as EditorContentItem[];
}

export async function fetchAllContent(contentType?: EditorContentType): Promise<EditorContentItem[]> {
  if (!supabase) return [];
  let query = supabase
    .from('editor_content')
    .select('*')
    .order('created_at', { ascending: false });
  if (contentType) query = query.eq('content_type', contentType);
  const { data, error } = await query;
  if (error || !data) return [];
  return data as EditorContentItem[];
}

export async function createContent(item: Omit<EditorContentItem, 'id' | 'created_at' | 'updated_at'>): Promise<EditorContentItem | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('editor_content')
    .insert({
      ...item,
      published_at: item.is_published ? new Date().toISOString() : null,
    })
    .select()
    .maybeSingle();
  if (error || !data) return null;
  return data as EditorContentItem;
}

export async function updateContent(id: string, item: Partial<EditorContentItem>): Promise<boolean> {
  if (!supabase) return false;
  const body: Record<string, unknown> = { ...item, updated_at: new Date().toISOString() };
  if (item.is_published && !item.published_at) body.published_at = new Date().toISOString();
  const { error } = await supabase.from('editor_content').update(body).eq('id', id);
  return !error;
}

export async function deleteContent(id: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('editor_content').delete().eq('id', id);
  return !error;
}
