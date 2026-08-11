import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import hero from "@/assets/hero.jpg";
import { services } from "@/lib/data/services";
import { posts } from "@/lib/data/posts";
import { infoCategories } from "@/lib/data/info";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BoostGeek — European Auto Specialists for Audi & Porsche" },
      {
        name: "description",
        content:
          "BoostGeek is an independent European auto shop: factory-level service, diagnostics, and dyno-proven tuning for Audi, Porsche, VW, BMW, and more.",
      },
      { property: "og:title", content: "BoostGeek — European Auto Specialists" },
      {
        property: "og:description",
        content:
          "Factory-level service, diagnostics, and dyno-proven tuning for Audi, Porsche, VW, BMW, and more.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const brands = ["Audi", "Porsche", "Volkswagen", "BMW", "Mercedes-Benz", "MINI"];

function Index() {
  const [featured, ...restPosts] = posts;

  return (
    <>
      {/* Hero */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-6 pb-10 pt-16 md:pb-14 md:pt-24">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            European auto specialists
          </p>
          <h1 className="mt-6 max-w-4xl font-display font-expanded text-5xl font-black uppercase leading-[0.95] tracking-tight text-foreground md:text-7xl">
            Obsessed with German engineering.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
            BoostGeek is the independent shop for European performance —
            factory-level service, honest diagnostics, and dyno-proven tuning
            for the cars we love as much as you do.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to="/services"
              className="inline-flex items-center gap-3 bg-primary px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Explore services <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/blog"
              className="inline-flex items-center gap-3 border border-foreground/20 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-foreground transition-colors hover:border-foreground"
            >
              Read the blog
            </Link>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-6 pb-16 md:pb-20">
          <img
            src={hero}
            alt="Black German performance wagon in a bright white studio"
            width={1600}
            height={900}
            fetchPriority="high"
            className="w-full"
          />
        </div>
      </section>

      {/* Brand strip */}
      <section className="border-b border-border" aria-label="Marques we service">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-12 gap-y-4 px-6 py-8 md:justify-between">
          {brands.map((brand) => (
            <span
              key={brand}
              className="font-display font-expanded text-sm font-bold uppercase tracking-[0.25em] text-muted-foreground"
            >
              {brand}
            </span>
          ))}
        </div>
      </section>

      {/* Services preview */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
                What we do
              </p>
              <h2 className="mt-4 font-display font-expanded text-3xl font-black uppercase tracking-tight text-foreground md:text-5xl">
                Service &amp; performance
              </h2>
            </div>
            <Link
              to="/services"
              className="hidden items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-foreground transition-colors hover:text-primary md:inline-flex"
            >
              All services <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <Link
                key={service.id}
                to="/services"
                className="group bg-background"
              >
                <div className="overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.imageAlt}
                    width={1280}
                    height={800}
                    loading="lazy"
                    className="aspect-[8/5] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-display font-expanded text-base font-bold uppercase tracking-tight text-foreground">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {service.tagline}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                    Learn more
                    <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Info / knowledge base band */}
      <section className="bg-foreground text-background">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:py-24 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
              Knowledge base
            </p>
            <h2 className="mt-4 font-display font-expanded text-3xl font-black uppercase tracking-tight md:text-5xl">
              Everything we know, dumped in one place.
            </h2>
            <p className="mt-6 max-w-md leading-relaxed text-background/70">
              Service intervals, fluid specs, common failures, tuning stages —
              the notes we keep in the shop, organized by category and free to
              browse.
            </p>
            <Link
              to="/info"
              className="mt-10 inline-flex items-center gap-3 border border-background/30 px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-background transition-colors hover:bg-background hover:text-foreground"
            >
              Browse the info <ArrowRight className="size-4" />
            </Link>
          </div>
          <ul className="divide-y divide-background/15 border-y border-background/15 self-center">
            {infoCategories.map((category) => (
              <li key={category.id}>
                <Link
                  to="/info"
                  className="group flex items-center justify-between gap-6 py-5"
                >
                  <span className="font-display font-expanded text-lg font-bold uppercase tracking-tight transition-colors group-hover:text-primary">
                    {category.title}
                  </span>
                  <span className="shrink-0 text-xs uppercase tracking-[0.2em] text-background/50">
                    {category.entries.length} topics
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Blog teaser */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
                From the shop floor
              </p>
              <h2 className="mt-4 font-display font-expanded text-3xl font-black uppercase tracking-tight text-foreground md:text-5xl">
                The blog
              </h2>
            </div>
            <Link
              to="/blog"
              className="hidden items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-foreground transition-colors hover:text-primary md:inline-flex"
            >
              All posts <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-px md:border md:border-border md:bg-border">
            {[featured, ...restPosts].filter(Boolean).map((post) => (
              <article key={post!.slug} className="group bg-background md:p-6">
                <Link to="/blog/$slug" params={{ slug: post!.slug }}>
                  <div className="overflow-hidden">
                    <img
                      src={post!.image}
                      alt={post!.imageAlt}
                      width={1280}
                      height={800}
                      loading="lazy"
                      className="aspect-[8/5] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                    {post!.category}
                    <span className="ml-3 font-normal normal-case tracking-normal text-muted-foreground">
                      {post!.date}
                    </span>
                  </p>
                  <h3 className="mt-3 font-display font-expanded text-lg font-bold uppercase leading-snug tracking-tight text-foreground">
                    {post!.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {post!.excerpt}
                  </p>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-6 py-16 md:flex-row md:items-center md:py-20">
          <h2 className="max-w-2xl font-display font-expanded text-3xl font-black uppercase tracking-tight md:text-5xl">
            Your RS deserves a specialist.
          </h2>
          <Link
            to="/services"
            className="inline-flex shrink-0 items-center gap-3 bg-background px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-foreground transition-colors hover:bg-background/90"
          >
            See the services <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
