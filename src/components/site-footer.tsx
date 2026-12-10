import { Link } from "@tanstack/react-router";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

import { SiteBrand } from "@/components/site-brand";
import { useSiteSettings } from "@/lib/site-settings";

const footerLinks = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/info", label: "Info" },
  { to: "/blog", label: "Journal" },
  { to: "/shop", label: "Kits" },
] as const;

export function SiteFooter() {
  const { settings } = useSiteSettings();
  const contactItems = [
    { value: settings.contact_phone, icon: Phone, href: settings.contact_phone ? `tel:${settings.contact_phone}` : null, label: "Phone" },
    { value: settings.contact_email, icon: Mail, href: settings.contact_email ? `mailto:${settings.contact_email}` : null, label: "Email" },
    { value: settings.contact_address, icon: MapPin, href: null, label: "Address" },
    { value: settings.contact_hours, icon: Clock, href: null, label: "Hours" },
  ].filter((item) => item.value);

  return (
    <footer className="bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-6 py-14 md:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <SiteBrand footer />
            </div>
            <p className="mt-5 text-sm leading-relaxed text-background/60">
              {settings.footer_text}
            </p>
          </div>

          <nav className="grid grid-cols-2 gap-x-16 gap-y-3" aria-label="Footer">
            {footerLinks.filter((link) => link.to === "/" || settings.page_content[link.to.slice(1)]?.visible !== false).map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-xs font-semibold uppercase tracking-[0.25em] text-background/70 transition-colors hover:text-background"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {contactItems.length > 0 && (
            <address className="grid max-w-xs gap-3 not-italic">
              {contactItems.map(({ value, icon: Icon, href, label }) => (
                <div key={label} className="flex items-start gap-3 text-xs leading-relaxed text-background/70">
                  <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  {href ? <a href={href} className="transition-colors hover:text-background">{value}</a> : <span>{value}</span>}
                </div>
              ))}
            </address>
          )}
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-background/15 pt-6 md:flex-row">
          <p className="text-xs text-background/40">
            © 2026 {settings.site_name}. All rights reserved.
          </p>
          <p className="text-xs text-background/40">
            {settings.site_name} is an independent shop and is not affiliated with Audi AG,
            Porsche AG, or Volkswagen Group.
          </p>
        </div>
      </div>
    </footer>
  );
}
