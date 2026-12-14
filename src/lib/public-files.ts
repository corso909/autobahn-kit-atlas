export const PUBLIC_FILE_BUCKETS = ["journal-images", "journal-documents", "site-assets"] as const;
export type PublicFileBucket = (typeof PUBLIC_FILE_BUCKETS)[number];

export function isPublicFileBucket(value: string): value is PublicFileBucket {
  return PUBLIC_FILE_BUCKETS.some((bucket) => bucket === value);
}

export function publicFileUrl(bucket: PublicFileBucket, path: string): string {
  return `/api/files?${new URLSearchParams({ bucket, path }).toString()}`;
}

export function isReferencedSiteAsset(settings: unknown, path: string): boolean {
  if (!settings || typeof settings !== "object" || Array.isArray(settings)) return false;
  const record = settings as Record<string, unknown>;
  if (record["logo_path"] === path || record["hero_path"] === path) return true;
  const pages = record["page_content"];
  if (pages && typeof pages === "object" && !Array.isArray(pages)) {
    if (Object.values(pages).some((page: unknown) => page && typeof page === "object" && "image_path" in page && page.image_path === path)) return true;
  }
  const services = record["services"];
  return Array.isArray(services) && services.some((service: unknown) => service && typeof service === "object" && "image" in service && service.image === path);
}