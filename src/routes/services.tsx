import { createFileRoute } from "@tanstack/react-router";

import { useSiteSettings } from "@/lib/site-settings";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — BoostGeek European Auto Specialists" },
      {
        name: "description",
        content:
          "Performance tuning, factory-scheduled maintenance, diagnostics, and chassis work for Audi, Porsche, and European cars at BoostGeek.",
      },
      { property: "og:title", content: "Services — BoostGeek" },
      {
        property: "og:description",
        content:
          "Performance tuning, factory-scheduled maintenance, diagnostics, and chassis work for Audi, Porsche, and European cars.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  const { settings } = useSiteSettings();
  const { services, also_in_shop: alsoInShop } = settings;

  return (
    <>
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            The shop
          </p>
          <h1 className="mt-6 max-w-3xl font-display font-expanded text-4xl font-black uppercase leading-[0.95] tracking-tight text-foreground md:text-6xl">
            Service for cars we&apos;d drive ourselves.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            We specialize in Audi and Porsche, and we service every European
            marque — Volkswagen, BMW, Mercedes-Benz, and MINI included. Four
            disciplines, one standard: done right, documented, and explained in
            plain language.
          </p>
        </div>
      </section>

      {services.map((service, index) => (
        <section key={service.id} className="border-b border-border">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-14 md:py-20 lg:grid-cols-2 lg:gap-16">
            <div className={index % 2 === 1 ? "lg:order-2" : undefined}>
              <img
                src={service.image}
                alt={service.imageAlt}
                width={1280}
                height={800}
                loading="lazy"
                className="aspect-[8/5] w-full object-cover"
              />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h2 className="mt-4 font-display font-expanded text-2xl font-black uppercase tracking-tight text-foreground md:text-4xl">
                {service.title}
              </h2>
              <p className="mt-5 leading-relaxed text-muted-foreground">
                {service.description}
              </p>
              <ul className="mt-8 divide-y divide-border border-y border-border">
                {service.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-3 py-3.5 text-sm text-foreground"
                  >
                    <span className="size-1.5 shrink-0 bg-primary" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ))}

      <section className="bg-foreground text-background">
        <div className="mx-auto max-w-7xl px-6 py-14 md:py-16">
          <h2 className="font-display font-expanded text-xl font-black uppercase tracking-tight md:text-2xl">
            Also in the shop
          </h2>
          <ul className="mt-8 grid gap-x-12 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {alsoInShop.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 text-sm text-background/80"
              >
                <span className="size-1.5 shrink-0 bg-primary" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
