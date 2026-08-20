import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Author Sign In — BoostGeek" },
      {
        name: "description",
        content:
          "Sign in to the BoostGeek shop journal to publish build notes, car write-ups, and photos.",
      },
      { property: "og:title", content: "Author Sign In — BoostGeek" },
      {
        property: "og:description",
        content: "Sign in to the BoostGeek shop journal to publish build notes and photos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (session) void navigate({ to: "/blog" });
  }, [session, navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);

    if (mode === "signup") {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/blog` },
      });
      if (signUpError) setError(signUpError.message);
      else setMessage("Account created. Check your email if confirmation is required.");
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) setError(signInError.message);
    }
    setBusy(false);
  }

  async function onGoogle() {
    setError(null);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setError("Google sign-in failed. Try again.");
      return;
    }
  }

  return (
    <section className="mx-auto max-w-md px-6 py-20 md:py-28">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
        Shop journal access
      </p>
      <h1 className="mt-5 font-display font-expanded text-3xl font-black uppercase leading-tight tracking-tight text-foreground">
        {mode === "signin" ? "Sign in" : "Create account"}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Publishing is limited to authorized shop accounts. Anyone can read the journal.
      </p>

      <button
        type="button"
        onClick={onGoogle}
        className="mt-8 w-full border border-border bg-background px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-foreground transition-colors hover:bg-accent"
      >
        Continue with Google
      </button>

      <div className="my-8 flex items-center gap-4">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
          or
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="block text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
          />
        </div>
        <div>
          <label
            htmlFor="password"
            className="block text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
          />
        </div>

        {error && <p className="text-sm text-primary">{error}</p>}
        {message && <p className="text-sm text-muted-foreground">{message}</p>}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 bg-primary px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          {busy && <Loader2 className="size-4 animate-spin" />}
          {mode === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>

      <button
        type="button"
        onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
        className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
      >
        {mode === "signin" ? "Need an account?" : "Already have an account?"}
      </button>

      <div className="mt-10">
        <Link
          to="/blog"
          className="text-xs font-semibold uppercase tracking-[0.2em] text-primary hover:underline"
        >
          Back to the journal
        </Link>
      </div>
    </section>
  );
}
