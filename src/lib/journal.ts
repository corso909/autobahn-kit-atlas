import { supabase } from "@/integrations/supabase/client";

export interface JournalEntry {
  id: string;
  slug: string;
  title: string;
  car: string | null;
  category: string;
  summary: string | null;
  body: string;
  thumbnail_path: string | null;
  created_at: string;
}

export const BUCKET = "journal-images";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function readTime(body: string): string {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

export async function fetchEntries(): Promise<JournalEntry[]> {
  const { data, error } = await supabase
    .from("journal_entries")
    .select("id, slug, title, car, category, summary, body, thumbnail_path, created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function fetchEntry(slug: string): Promise<JournalEntry | null> {
  const { data, error } = await supabase
    .from("journal_entries")
    .select("id, slug, title, car, category, summary, body, thumbnail_path, created_at")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** Signed URL for a thumbnail stored in the private journal bucket. */
export async function imageUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  const { data } = await supabase.storage.from(BUCKET).createSignedUrl(path, 60 * 60 * 24 * 7);
  return data?.signedUrl ?? null;
}

export async function imageUrls(paths: (string | null)[]): Promise<Record<string, string>> {
  const unique = [...new Set(paths.filter((p): p is string => Boolean(p)))];
  if (unique.length === 0) return {};
  const { data } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(unique, 60 * 60 * 24 * 7);
  const map: Record<string, string> = {};
  for (const item of data ?? []) {
    if (item.path && item.signedUrl) map[item.path] = item.signedUrl;
  }
  return map;
}
