import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";

import { fetchEntry, formatDate, imageUrl, readTime } from "@/lib/journal";

export const Route = createFileRoute("/blog/entry/$slug")({
  head: () => ({
    meta: [
      { title: "Journal Entry — BoostGeek" },
      {
        name: "description",
        content: "A shop-floor journal entry from the BoostGeek workshop: cars, parts, and notes.",
      },
      { property: "og:title", content: "Journal Entry — BoostGeek" },
      {
        property: "og:description",
        content: "A shop-floor journal entry from the BoostGeek workshop.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EntryPage,
});

function EntryPage() {
  const { slug } = Route.useParams();

  const { data, isLoading } = useQuery({
    queryKey: ["journal-entry", slug],
    queryFn: async () => {
      const entry = await fetchEntry(slug);
      if (!entry) return null;
      return { entry, image: await imageUrl(entry.thumbnail_path) };
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-display font-expanded text-2xl font-black uppercase tracking-tight text-foreground">
          Entry not found
        </h1>
        <Link
          to="/blog"
          className="mt-8 inline-flex items-center gap-3 bg-primary px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground"
        >
          <ArrowLeft className="size-4" /> Back to the journal
        </Link>
      </div>
    );
  }

  const { entry, image } = data;
  const paragraphs = entry.body.split(/\n{2,}/).filter((p) => p.trim().length > 0);

  return (
    <article>
      <div className="mx-auto max-w-3xl px-6 pt-16 md:pt-24">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Journal
        </Link>
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
          {entry.category}
          <span className="ml-3 font-normal normal-case tracking-normal text-muted-foreground">
            {formatDate(entry.created_at)} · {readTime(entry.body)}
          </span>
        </p>
        <h1 className="mt-4 font-display font-expanded text-3xl font-black uppercase leading-[1.05] tracking-tight text-foreground md:text-5xl">
          {entry.title}
        </h1>
        {entry.car && (
          <p className="mt-5 border-l-2 border-primary pl-4 text-sm font-semibold uppercase tracking-[0.2em] text-foreground">
            {entry.car}
          </p>
        )}
      </div>

      {image && (
        <div className="mx-auto max-w-5xl px-6 pt-12">
          <img
            src={image}
            alt={entry.car ? `${entry.car} — ${entry.title}` : entry.title}
            className="aspect-[8/5] w-full object-cover"
          />
        </div>
      )}

      <div className="mx-auto max-w-3xl px-6 py-14">
        {entry.summary && (
          <p className="text-lg leading-relaxed text-foreground">{entry.summary}</p>
        )}
        {paragraphs.map((paragraph, i) => (
          <p key={i} className="mt-6 whitespace-pre-line leading-relaxed text-muted-foreground">
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  );
}
