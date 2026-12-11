import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { EditablePageHeading, StoredImage } from "@/components/editable-page-heading";
import { fetchKits, formatKitPrice } from "@/lib/kits";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/shop")({ head: () => ({ meta: [
  { title: "Kits — BoostGeek" }, { name: "description", content: "Browse automotive kits from BoostGeek." },
  { property: "og:title", content: "Kits — BoostGeek" }, { property: "og:description", content: "Browse automotive kits from BoostGeek." },
  { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
] }), component: Shop });
function Shop() {
  const { isAdmin } = useAuth();
  const query = useQuery({ queryKey: ["kits"], queryFn: () => fetchKits() });
  return <section className="mx-auto max-w-7xl px-6 py-16 md:py-24">
    <div className="flex flex-wrap items-end justify-between gap-6"><EditablePageHeading page="shop" />{isAdmin && <Button asChild variant="outline"><Link to="/admin">Manage kits</Link></Button>}</div>
    {query.isLoading && <p className="mt-12 text-sm text-muted-foreground">Loading kits…</p>}
    {query.isError && <p role="alert" className="mt-12 text-primary">Could not load kits. Please refresh and try again.</p>}
    {!query.isLoading && !query.isError && query.data?.length === 0 && <p className="mt-12 border-t border-border py-8 text-sm text-muted-foreground">No kits listed yet.</p>}
    <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">{(query.data ?? []).map((kit) => <article key={kit.id} className="min-w-0 border border-border">
      {kit.thumbnail_path && <StoredImage path={kit.thumbnail_path} alt={kit.title} className="aspect-[4/3] w-full object-contain" />}
      <div className="p-6"><p className="text-xs uppercase tracking-wide text-primary">{kit.fitment}</p><h2 className="mt-3 break-words font-display text-xl font-black uppercase">{kit.title}</h2><p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{kit.description}</p><p className="mt-6 text-lg font-semibold">{formatKitPrice(kit)}</p><p className="mt-2 text-xs text-muted-foreground">{kit.available ? "Available" : "Unavailable"}</p><p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">Online checkout is not enabled.</p></div>
    </article>)}</div>
  </section>;
}
