import { createFileRoute } from "@tanstack/react-router";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";

import { useSiteSettings } from "@/lib/site-settings";

export const Route = createFileRoute("/info")({
  head: () => ({
    meta: [
      { title: "Info — BoostGeek Knowledge Base" },
      {
        name: "description",
        content:
          "Maintenance schedules, fluid specs, common issues, tuning stages, and buying guides for Audi, Porsche, and European performance cars.",
      },
      { property: "og:title", content: "Info — BoostGeek Knowledge Base" },
      {
        property: "og:description",
        content:
          "Maintenance schedules, fluid specs, common issues, tuning stages, and buying guides for European performance cars.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InfoPage,
});

function InfoPage() {
  const { settings } = useSiteSettings();

  return (
    <section>
      <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
          Knowledge base
        </p>
        <h1 className="mt-6 max-w-3xl font-display font-expanded text-4xl font-black uppercase leading-[0.95] tracking-tight text-foreground md:text-6xl">
          The shop notes, open to everyone.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
          Intervals, specs, failure patterns, and tuning fundamentals — the
          reference material we work from, organized by category. Pick a
          section and dig in.
        </p>

        <Accordion.Root type="single" collapsible className="mt-14 border-t border-border">
          {settings.info_categories.map((category) => (
            <Accordion.Item
              key={category.id}
              value={category.id}
              className="border-b border-border"
            >
              <Accordion.Header>
                <Accordion.Trigger className="group flex w-full items-center justify-between gap-6 py-6 text-left">
                  <span className="font-display font-expanded text-xl font-black uppercase tracking-tight text-foreground transition-colors group-hover:text-primary md:text-2xl">
                    {category.title}
                  </span>
                  <ChevronDown
                    className="size-5 shrink-0 text-primary transition-transform duration-200 group-data-[state=open]:rotate-180"
                    aria-hidden="true"
                  />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="pb-10 data-[state=closed]:hidden">
                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {category.blurb}
                </p>
                <dl className="mt-6 divide-y divide-border border-y border-border">
                  {category.entries.map((entry) => (
                    <div
                      key={entry.term}
                      className="grid gap-1.5 py-4 md:grid-cols-[260px_1fr] md:gap-8"
                    >
                      <dt className="text-sm font-semibold uppercase tracking-wide text-foreground">
                        {entry.term}
                      </dt>
                      <dd className="text-sm leading-relaxed text-muted-foreground">
                        {entry.detail}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}
