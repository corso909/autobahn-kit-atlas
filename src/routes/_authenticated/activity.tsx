import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { History, Loader2, RefreshCw, ShieldX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import type { Database } from "@/integrations/supabase/types";
import { listActivityLog } from "@/lib/admin.functions";

type ActivityLogRow = Database["public"]["Tables"]["activity_logs"]["Row"];

export const Route = createFileRoute("/_authenticated/activity")({
  head: () => ({
    meta: [
      { title: "Admin Activity Log — BoostGeek" },
      { name: "description", content: "Review BoostGeek access changes, site updates, and journal activity." },
      { property: "og:title", content: "Admin Activity Log — BoostGeek" },
      { property: "og:description", content: "Review BoostGeek access changes, site updates, and journal activity." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: ActivityPage,
});

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function activityDetails(details: ActivityLogRow["details"]): string[] {
  if (!details || typeof details !== "object" || Array.isArray(details)) return [];
  const record = details as Record<string, unknown>;
  const items: string[] = [];
  if (typeof record["target_email"] === "string") items.push(`Account: ${record["target_email"]}`);
  if (typeof record["title"] === "string") items.push(`Entry: ${record["title"]}`);
  if (Array.isArray(record["changed_fields"])) {
    const fields = record["changed_fields"].filter((field): field is string => typeof field === "string");
    if (fields.length > 0) items.push(`Changed: ${fields.join(", ")}`);
  }
  return items;
}

function ActivityPage() {
  const { session, loading, canViewActivity } = useAuth();
  const fetchActivity = useServerFn(listActivityLog);
  const activityQuery = useQuery({
    queryKey: ["admin-activity-log"],
    queryFn: () => fetchActivity(),
    enabled: Boolean(session && canViewActivity),
  });

  if (loading || !session) {
    return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="size-6 animate-spin text-muted-foreground" /></div>;
  }

  if (!canViewActivity) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <ShieldX className="mx-auto size-10 text-primary" />
        <h1 className="mt-6 font-display font-expanded text-3xl font-black uppercase tracking-tight text-foreground">Activity log access required</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Only the top admin and accounts explicitly approved by the top admin can view this page.</p>
      </div>
    );
  }

  const entries = activityQuery.data ?? [];

  return (
    <div className="mx-auto max-w-6xl px-6 py-14 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Private audit trail</p>
          <h1 className="mt-5 font-display font-expanded text-4xl font-black uppercase leading-none tracking-tight text-foreground md:text-6xl">Activity log</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">Access changes, saved site updates, and journal creates, edits, and deletions appear here.</p>
        </div>
        <Button
          type="button"
          onClick={() => void activityQuery.refetch()}
          className="inline-flex items-center gap-2 border border-border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-foreground hover:border-primary"
        >
          <RefreshCw className="size-4" /> Refresh
        </Button>
      </div>

      <div className="mt-12 border border-border">
        {activityQuery.isLoading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-sm text-muted-foreground"><Loader2 className="size-5 animate-spin" /> Loading activity</div>
        ) : activityQuery.isError ? (
          <p role="alert" className="p-6 text-sm text-primary">Could not load the activity log. Your access may have changed; try refreshing.</p>
        ) : entries.length === 0 ? (
          <div className="p-12 text-center">
            <History className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-4 text-sm text-muted-foreground">No activity recorded yet.</p>
          </div>
        ) : (
          <ol className="divide-y divide-border">
            {entries.map((entry) => {
              const details = activityDetails(entry.details);
              return (
                <li key={entry.id} className="grid gap-4 p-5 md:grid-cols-[180px_1fr] md:p-6">
                  <time dateTime={entry.created_at} className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
                    {formatTimestamp(entry.created_at)}
                  </time>
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="bg-primary px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-foreground">{entry.action}</span>
                      <h2 className="font-display text-lg font-bold uppercase tracking-tight text-foreground">{entry.summary}</h2>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">By {entry.actor_email ?? "System"}</p>
                    {details.length > 0 && (
                      <ul className="mt-3 space-y-1 text-xs leading-relaxed text-muted-foreground">
                        {details.map((detail) => <li key={detail}>{detail}</li>)}
                      </ul>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </div>
  );
}
