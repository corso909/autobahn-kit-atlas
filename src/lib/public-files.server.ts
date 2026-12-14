import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { isPublicFileBucket, isReferencedSiteAsset } from "./public-files";

export async function servePublicFile(request: Request): Promise<Response> {
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  const params = new URL(request.url).searchParams;
  const bucket = params.get("bucket") ?? "";
  const path = params.get("path") ?? "";
  if (!isPublicFileBucket(bucket) || !path || path.length > 1024 || path.split("/").some((part) => part === "..") || /[\x00-\x1f]/.test(path)) {
    return new Response("Not found", { status: 404, headers });
  }
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) return new Response("File unavailable", { status: 503, headers });
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const outgoing = new Headers(init?.headers);
      if (key.startsWith("sb_") && outgoing.get("Authorization") === `Bearer ${key}`) outgoing.delete("Authorization");
      outgoing.set("apikey", key);
      return fetch(input, { ...init, headers: outgoing });
    } },
  });
  let referenced = false;
  if (bucket === "journal-images") {
    const result = await client.from("journal_entries").select("id").eq("thumbnail_path", path).limit(1);
    if (result.error) return new Response("File unavailable", { status: 503, headers });
    referenced = Boolean(result.data.length);
  } else if (bucket === "journal-documents") {
    const result = await client.from("journal_attachments").select("id").eq("file_path", path).limit(1);
    if (result.error) return new Response("File unavailable", { status: 503, headers });
    referenced = Boolean(result.data.length);
  } else {
    const result = await client.from("site_settings").select("logo_path,hero_path,page_content,services").eq("id", true).maybeSingle();
    if (result.error) return new Response("File unavailable", { status: 503, headers });
    referenced = isReferencedSiteAsset(result.data, path);
    if (!referenced) {
      const kits = await client.from("kits").select("id").eq("thumbnail_path", path).eq("is_published", true).limit(1);
      if (kits.error) return new Response("File unavailable", { status: 503, headers });
      referenced = Boolean(kits.data.length);
    }
  }
  if (!referenced) return new Response("Not found", { status: 404, headers });
  // Only a current public reference permits a privileged download. Never expose its signed URL.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const signed = await supabaseAdmin.storage.from(bucket).createSignedUrl(path, 30);
  if (signed.error) return new Response("Not found", { status: 404, headers });
  const file = await fetch(signed.data.signedUrl);
  if (!file.ok) return new Response("Not found", { status: 404, headers });
  const contentType = file.headers.get("content-type") ?? "application/octet-stream";
  const safeInline = contentType === "application/pdf" || /^image\/(png|jpeg|webp|gif|avif)(;|$)/i.test(contentType);
  return new Response(file.body, { headers: {
    ...headers,
    "Content-Type": contentType,
    "Content-Disposition": safeInline ? "inline" : "attachment",
    "Content-Security-Policy": "sandbox",
  } });
}