import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { getPost, posts } from "@/lib/data/posts";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.title} — BoostGeek` : "Post not found — BoostGeek" },
      {
        name: "description",
        content: loaderData?.excerpt ?? "This blog post could not be found.",
      },
      { property: "og:title", content: loaderData?.title ?? "Post not found" },
      {
        property: "og:description",
        content: loaderData?.excerpt ?? "This blog post could not be found.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
    ],
  }),
  component: BlogPost,
  notFoundComponent: PostNotFound,
});

function PostNotFound() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-24 text-center">
      <h1 className="font-display font-expanded text-3xl font-black uppercase tracking-tight text-foreground">
        Post not found
      </h1>
      <p className="mt-4 text-muted-foreground">
        That article doesn&apos;t exist — it may have been moved.
      </p>
      <Link
        to="/blog"
        className="mt-8 inline-flex items-center gap-3 bg-primary px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <ArrowLeft className="size-4" /> All posts
      </Link>
    </div>
  );
}

function BlogPost() {
  const post = Route.useLoaderData();
  const morePosts = posts.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <article>
      <div className="mx-auto max-w-3xl px-6 pt-16 md:pt-24">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> All posts
        </Link>
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
          {post.category}
          <span className="ml-3 font-normal normal-case tracking-normal text-muted-foreground">
            {post.date} · {post.readTime}
          </span>
        </p>
        <h1 className="mt-4 font-display font-expanded text-3xl font-black uppercase leading-[1.05] tracking-tight text-foreground md:text-5xl">
          {post.title}
        </h1>
      </div>

      <div className="mx-auto max-w-5xl px-6 pt-12">
        <img
          src={post.image}
          alt={post.imageAlt}
          width={1280}
          height={800}
          fetchPriority="high"
          className="aspect-[8/5] w-full object-cover"
        />
      </div>

      <div className="mx-auto max-w-3xl px-6 py-14">
        {post.content.map((paragraph: string, i: number) => (
          <p
            key={i}
            className={
              i === 0
                ? "text-lg leading-relaxed text-foreground"
                : "mt-6 leading-relaxed text-muted-foreground"
            }
          >
            {paragraph}
          </p>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <h2 className="font-display font-expanded text-2xl font-black uppercase tracking-tight text-foreground">
            Keep reading
          </h2>
          <div className="mt-10 grid gap-px border border-border bg-border md:grid-cols-2">
            {morePosts.map((other) => (
              <Link
                key={other.slug}
                to="/blog/$slug"
                params={{ slug: other.slug }}
                className="group bg-background"
              >
                <div className="overflow-hidden">
                  <img
                    src={other.image}
                    alt={other.imageAlt}
                    width={1280}
                    height={800}
                    loading="lazy"
                    className="aspect-[8/5] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                    {other.category}
                    <span className="ml-3 font-normal normal-case tracking-normal text-muted-foreground">
                      {other.date}
                    </span>
                  </p>
                  <h3 className="mt-3 font-display font-expanded text-lg font-bold uppercase leading-snug tracking-tight text-foreground">
                    {other.title}
                  </h3>
                  <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                    Read the post
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
