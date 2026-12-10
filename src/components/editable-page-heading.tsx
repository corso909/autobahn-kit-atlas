import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { SITE_ASSETS_BUCKET, useSiteSettings } from "@/lib/site-settings";

export function StoredImage({ path, alt, className }: { path: string; alt: string; className?: string }) {
  const { data } = useQuery({
    queryKey: ["stored-site-image", path],
    queryFn: async () => {
      const { data, error } = await supabase.storage.from(SITE_ASSETS_BUCKET).createSignedUrl(path, 3600);
      if (error) throw error;
      return data.signedUrl;
    },
  });
  return data ? <img src={data} alt={alt} className={className} /> : null;
}

export function EditablePageHeading({ page }: { page: string }) {
  const { settings } = useSiteSettings();
  const content = settings.page_content[page];
  if (!content) return null;
  return <div className="min-w-0 flex-1">
    {content.eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">{content.eyebrow}</p>}
    <h1 className="mt-5 break-words font-display font-expanded text-4xl font-black uppercase leading-tight text-foreground md:text-6xl">{content.title}</h1>
    {content.description && <p className="mt-6 max-w-2xl whitespace-pre-line text-base leading-relaxed text-muted-foreground">{content.description}</p>}
    {content.image_path && <StoredImage path={content.image_path} alt={content.title} className="mt-8 max-h-128 w-full object-cover" />}
  </div>;
}
