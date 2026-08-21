import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Plus } from "lucide-react";

import { posts } from "@/lib/data/posts";
import { useAuth } from "@/hooks/use-auth";
import { fetchEntries, formatDate, imageUrls, readTime } from "@/lib/journal";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Blog — BoostGeek" },
      {
        name: "description",
        content:
          "Notes from the BoostGeek shop floor: tuning guides, maintenance deep-dives, and suspension setup for Audi, Porsche, and European performance cars.",
      },
      { property: "og:title", content: "Blog — BoostGeek" },
      {
        property: "og:description",
        content:
          "Tuning guides, maintenance deep-dives, and suspension setup for Audi, Porsche, and European performance cars.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const { canPublish } = useAuth();
  const [featured, ...rest] = posts;

  const entriesQuery = useQuery({
    queryKey: ["journal-entries"],
    queryFn: fetchEntries,
  });

  const entries = entriesQuery.data ?? [];

  const thumbsQuery = useQuery({
    queryKey: ["journal-thumbs", entries.map((e) => e.thumbnail_path).join(",")],
    queryFn: () => imageUrls(entries.map((e) => e.thumbnail_path)),
    enabled: entries.length > 0,
  });
  const thumbs = thumbsQuery.data ?? {};

  return (
    <section>
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          From the shop floor
        </p>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <h1 className="max-w-3xl font-display font-expanded text-4xl font-black uppercase leading-[0.95] tracking-tight text-foreground md:text-6xl">
            The BoostGeek journal
          </h1>
          {canPublish && (
            <Link
              to="/blog/new"
              className="inline-flex items-center gap-2 bg-primary px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Plus className="size-4" />
              New entry
            </Link>
          )}
        </div>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
          What we&apos;re tuning, fixing, and arguing about — written by the
          people turning the wrenches.
        </p>

        {entries.length > 0 && (
          <div className="mt-14 grid gap-px border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
            {entries.map((entry) => {
              const thumb = entry.thumbnail_path ? thumbs[entry.thumbnail_path] : null;
              return (
                <Link
                  key={entry.id}
                  to="/blog/entry/$slug"
                  params={{ slug: entry.slug }}
                  className="group flex flex-col bg-background"
                >
                  <div className="overflow-hidden bg-muted">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={entry.title}
                        loading="lazy"
                        className="aspect-[8/5] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex aspect-[8/5] w-full items-center justify-center">
                        <span className="font-display font-expanded text-2xl font-black uppercase italic text-border">
                          BG
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-8">
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                      {entry.category}
                      <span className="ml-3 font-normal normal-case tracking-normal text-muted-foreground">
                        {formatDate(entry.created_at)} · {readTime(entry.body)}
                      </span>
                    </p>
                    <h2 className="mt-3 font-display font-expanded text-xl font-bold uppercase leading-snug tracking-tight text-foreground">
                      {entry.title}
                    </h2>
                    {entry.car && (
                      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                        {entry.car}
                      </p>
                    )}
                    {entry.summary && (
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {entry.summary}
                      </p>
                    )}
                    <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                      Read the entry
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <h2 className="mt-20 font-display font-expanded text-2xl font-black uppercase tracking-tight text-foreground">
          Featured articles
        </h2>

        {featured && (
          <Link
            to="/blog/$slug"
            params={{ slug: featured.slug }}
            className="group mt-8 grid gap-8 border border-border lg:grid-cols-2"
          >
            <div className="overflow-hidden">
              <img
                src={featured.image}
                alt={featured.imageAlt}
                width={1280}
                height={800}
                className="aspect-[8/5] h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-col justify-center p-8 lg:p-12">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                {featured.category}
                <span className="ml-3 font-normal normal-case tracking-normal text-muted-foreground">
                  {featured.date} · {featured.readTime}
                </span>
              </p>
              <h3 className="mt-4 font-display font-expanded text-2xl font-black uppercase leading-tight tracking-tight text-foreground md:text-3xl">
                {featured.title}
              </h3>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                {featured.excerpt}
              </p>
              <span className="mt-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Read the post
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        )}

        <div className="mt-10 grid gap-px border border-border bg-border md:grid-cols-2">
          {rest.map((post) => (
            <Link
              key={post.slug}
              to="/blog/$slug"
              params={{ slug: post.slug }}
              className="group bg-background"
            >
              <div className="overflow-hidden">
                <img
                  src={post.image}
                  alt={post.imageAlt}
                  width={1280}
                  height={800}
                  loading="lazy"
                  className="aspect-[8/5] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                  {post.category}
                  <span className="ml-3 font-normal normal-case tracking-normal text-muted-foreground">
                    {post.date} · {post.readTime}
                  </span>
                </p>
                <h3 className="mt-3 font-display font-expanded text-xl font-bold uppercase leading-snug tracking-tight text-foreground">
                  {post.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {post.excerpt}
                </p>
                <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                  Read the post
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
