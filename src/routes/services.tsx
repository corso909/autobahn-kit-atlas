import { createFileRoute } from "@tanstack/react-router";

import { EditablePageHeading, StoredImage } from "@/components/editable-page-heading";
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
          <EditablePageHeading page="services" />
        </div>
      </section>

      {services.map((service, index) => (
        <section key={service.id} className="border-b border-border">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-14 md:py-20 lg:grid-cols-2 lg:gap-16">
            <div className={index % 2 === 1 ? "lg:order-2" : undefined}>
              {service.image && <StoredImage path={service.image} alt={service.imageAlt} className="aspect-[8/5] w-full object-cover" />}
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

      {alsoInShop.length > 0 && <section className="bg-foreground text-background">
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
      </section>}
    </>
  );
}
