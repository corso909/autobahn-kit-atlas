import { Link } from "@tanstack/react-router";

import logo from "@/assets/logo.png";

const footerLinks = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/info", label: "Info" },
  { to: "/blog", label: "Blog" },
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-6 py-14 md:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <img
                src={logo}
                alt="BoostGeek logo"
                width={512}
                height={512}
                className="h-9 w-auto"
                loading="lazy"
              />
              <span className="font-display font-expanded text-lg font-black uppercase italic tracking-tight">
                Boost<span className="text-primary">Geek</span>
              </span>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-background/60">
              Independent European auto specialists. Factory-level service, honest
              diagnostics, and dyno-proven performance for Audi, Porsche, and every
              German marque.
            </p>
          </div>

          <nav className="grid grid-cols-2 gap-x-16 gap-y-3" aria-label="Footer">
            {footerLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-xs font-semibold uppercase tracking-[0.25em] text-background/70 transition-colors hover:text-background"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-background/15 pt-6 md:flex-row">
          <p className="text-xs text-background/40">
            © 2026 BoostGeek. All rights reserved.
          </p>
          <p className="text-xs text-background/40">
            BoostGeek is an independent shop and is not affiliated with Audi AG,
            Porsche AG, or Volkswagen Group.
          </p>
        </div>
      </div>
    </footer>
  );
}
