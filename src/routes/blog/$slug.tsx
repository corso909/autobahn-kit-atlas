import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/blog/$slug")({
  beforeLoad: ({ params }) => { throw redirect({ to: "/blog/entry/$slug", params: { slug: params.slug } }); },
  head: () => ({ meta: [
    { title: "Journal — BoostGeek" },
    { name: "description", content: "BoostGeek journal entry." },
    { property: "og:title", content: "Journal — BoostGeek" },
    { property: "og:description", content: "BoostGeek journal entry." },
    { property: "og:type", content: "article" },
    { name: "twitter:card", content: "summary" },
  ] }),
});
