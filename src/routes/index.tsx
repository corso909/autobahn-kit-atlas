import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/lib/site-settings";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "BoostGeek — Kits & Journal" },
    { name: "description", content: "BoostGeek automotive kits and workshop journal." },
    { property: "og:title", content: "BoostGeek — Kits & Journal" },
    { property: "og:description", content: "BoostGeek automotive kits and workshop journal." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }), component: Home,
});
function Home() {
  const { settings, heroUrl } = useSiteSettings();
  const { isAdmin } = useAuth();
  return <>
    <section className="border-b border-border">
      <div className="mx-auto max-w-7xl px-6 py-20 md:py-28">
        {settings.home_eyebrow && <p className="text-xs uppercase tracking-[0.25em] text-primary">{settings.home_eyebrow}</p>}
        <h1 className="mt-5 break-words font-display font-expanded text-4xl font-black uppercase leading-tight sm:text-5xl md:text-7xl">{settings.home_title}</h1>
        {settings.home_description && <p className="mt-6 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-muted-foreground">{settings.home_description}</p>}
        <div className="mt-10 flex flex-wrap gap-4">
          {settings.primary_cta_label && <Button asChild className="h-auto rounded-none px-8 py-4"><Link to="/shop">{settings.primary_cta_label}<ArrowRight /></Link></Button>}
          {settings.secondary_cta_label && <Button variant="outline" asChild className="h-auto rounded-none px-8 py-4"><Link to="/blog">{settings.secondary_cta_label}</Link></Button>}
          {isAdmin && <Button variant="ghost" asChild><Link to="/admin">Edit site</Link></Button>}
        </div>
        {heroUrl && <img src={heroUrl} alt={settings.home_title} className="mt-12 max-h-160 w-full object-cover" />}
      </div>
    </section>
    {settings.cta_title && <section className="bg-primary text-primary-foreground"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-6 py-16"><h2 className="font-display text-3xl font-black uppercase">{settings.cta_title}</h2>{settings.cta_button_label && <Button variant="outline" asChild><Link to="/shop">{settings.cta_button_label}</Link></Button>}</div></section>}
  </>;
}
