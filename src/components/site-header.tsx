import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/lib/site-settings";
import { SiteBrand } from "@/components/site-brand";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/info", label: "Info" },
  { to: "/blog", label: "Journal" },
  { to: "/shop", label: "Kits" },
] as const;

export function SiteHeader() {
  const { settings } = useSiteSettings();
  const visibleLinks = navLinks.filter((link) => link.to === "/" || settings.page_content[link.to.slice(1)]?.visible !== false);
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { session, isAdmin, canViewActivity } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    setOpen(false);
    navigate({ to: "/auth", replace: true });
  }


  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 md:h-20">
        <Link
          to="/"
          aria-label="BoostGeek home"
          className="flex items-center gap-3"
          onClick={() => setOpen(false)}
        >
          <SiteBrand />
        </Link>

        <nav className="hidden items-center gap-10 md:flex" aria-label="Primary">
          {visibleLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeOptions={{ exact: link.to === "/" }}
              className="text-xs font-semibold uppercase tracking-[0.25em] transition-colors hover:text-foreground"
              activeProps={{ className: "text-primary" }}
              inactiveProps={{ className: "text-muted-foreground" }}
            >
              {link.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              className="text-xs font-semibold uppercase tracking-[0.25em] transition-colors hover:text-foreground"
              activeProps={{ className: "text-primary" }}
              inactiveProps={{ className: "text-muted-foreground" }}
            >
              Admin
            </Link>
          )}
          {canViewActivity && !isAdmin && (
            <Link
              to="/activity"
              className="text-xs font-semibold uppercase tracking-[0.25em] transition-colors hover:text-foreground"
              activeProps={{ className: "text-primary" }}
              inactiveProps={{ className: "text-muted-foreground" }}
            >
              Activity
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost"
            type="button"
            onClick={toggle}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex items-center justify-center border border-border p-2 text-foreground transition-colors hover:bg-accent"
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>

          {session ? (
            <Button variant="ghost"
              type="button"
              onClick={handleSignOut}
              className="hidden border border-border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-foreground transition-colors hover:bg-accent md:inline-flex"
            >
              Sign out
            </Button>
          ) : (
            <Link
              to="/auth"
              className="hidden border border-border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-foreground transition-colors hover:bg-accent md:inline-flex"
            >
              Sign in
            </Link>
          )}

          <Button variant="ghost"
            type="button"
            className="inline-flex items-center justify-center p-2 text-foreground md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </Button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-border bg-background md:hidden" aria-label="Mobile">
          {visibleLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              activeOptions={{ exact: link.to === "/" }}
              className="block border-b border-border px-6 py-4 text-xs font-semibold uppercase tracking-[0.25em]"
              activeProps={{ className: "text-primary" }}
              inactiveProps={{ className: "text-foreground" }}
            >
              {link.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setOpen(false)}
              className="block border-b border-border px-6 py-4 text-xs font-semibold uppercase tracking-[0.25em] text-foreground"
              activeProps={{ className: "text-primary" }}
            >
              Admin
            </Link>
          )}
          {canViewActivity && !isAdmin && (
            <Link
              to="/activity"
              onClick={() => setOpen(false)}
              className="block border-b border-border px-6 py-4 text-xs font-semibold uppercase tracking-[0.25em] text-foreground"
              activeProps={{ className: "text-primary" }}
            >
              Activity
            </Link>
          )}
          {session ? (
            <Button variant="ghost"
              type="button"
              onClick={handleSignOut}
              className="block w-full border-b border-border px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.25em] text-foreground"
            >
              Sign out
            </Button>
          ) : (
            <Link
              to="/auth"
              onClick={() => setOpen(false)}
              className="block border-b border-border px-6 py-4 text-xs font-semibold uppercase tracking-[0.25em] text-foreground"
            >
              Sign in
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
