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
export const PDF_BUCKET = "journal-documents";
export const MAX_PDF_SIZE = 25 * 1024 * 1024;

export interface JournalAttachment {
  id: string;
  entry_id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  created_at: string;
}

export function validatePdf(file: Pick<File, "name" | "type" | "size">): string | null {
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    return "Choose a PDF file.";
  }
  if (file.size <= 0 || file.size > MAX_PDF_SIZE) {
    return "PDFs must be smaller than 25 MB.";
  }
  return null;
}

export function formatFileSize(bytes: number): string {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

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

export async function fetchAttachments(entryId: string): Promise<JournalAttachment[]> {
  const { data, error } = await supabase
    .from("journal_attachments")
    .select("id, entry_id, file_name, file_path, file_size, created_at")
    .eq("entry_id", entryId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function attachmentUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from(PDF_BUCKET)
    .createSignedUrl(path, 60 * 60);
  if (error) throw error;
  return data.signedUrl;
}
