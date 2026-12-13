import { createFileRoute, Link } from "@tanstack/react-router";
import { History, Loader2, ShieldX } from "lucide-react";

import { Button } from "@/components/ui/button";

import { KitManager } from "@/components/admin/kit-manager";
import { AccessManager } from "@/components/admin/access-manager";
import { SiteContentEditor } from "@/components/admin/site-content-editor";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Site Administration — BoostGeek" },
      { name: "description", content: "Manage BoostGeek author access and site content." },
      { property: "og:title", content: "Site Administration — BoostGeek" },
      { property: "og:description", content: "Manage BoostGeek author access and site content." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { session, loading, isAdmin, isTopAdmin, canViewActivity } = useAuth();

  if (loading || !session) {
    return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>;
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <ShieldX className="mx-auto size-10 text-primary" />
        <h1 className="mt-6 font-display font-expanded text-3xl font-black uppercase tracking-tight text-foreground">Admin access required</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Your account can use its assigned journal permissions, but only an administrator can manage authors or change the site.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-14 md:py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">BoostGeek control room</p>
      <h1 className="mt-5 font-display font-expanded text-4xl font-black uppercase leading-none tracking-tight text-foreground md:text-6xl">Site administration</h1>
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">Choose who can publish, then update the site’s wording, branding, services, knowledge base, and contact details.</p>
      {canViewActivity && (
        <Button asChild variant="outline" className="mt-6 inline-flex items-center gap-2">
          <Link to="/activity"><History className="size-4" /> Open activity log</Link>
        </Button>
      )}
      <div className="mt-14 space-y-20">
        <AccessManager currentUserId={session.user.id} isTopAdmin={isTopAdmin} />
        <KitManager />
        <SiteContentEditor />
      </div>
    </div>
  );
}
