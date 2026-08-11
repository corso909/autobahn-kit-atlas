import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { posts } from "@/lib/data/posts";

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
  const [featured, ...rest] = posts;

  return (
    <section>
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          From the shop floor
        </p>
        <h1 className="mt-6 max-w-3xl font-display font-expanded text-4xl font-black uppercase leading-[0.95] tracking-tight text-foreground md:text-6xl">
          The BoostGeek blog
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
          What we&apos;re tuning, fixing, and arguing about — written by the
          people turning the wrenches.
        </p>

        {featured && (
          <Link
            to="/blog/$slug"
            params={{ slug: featured.slug }}
            className="group mt-14 grid gap-8 border border-border lg:grid-cols-2"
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
              <h2 className="mt-4 font-display font-expanded text-2xl font-black uppercase leading-tight tracking-tight text-foreground md:text-3xl">
                {featured.title}
              </h2>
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
                <h2 className="mt-3 font-display font-expanded text-xl font-bold uppercase leading-snug tracking-tight text-foreground">
                  {post.title}
                </h2>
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
