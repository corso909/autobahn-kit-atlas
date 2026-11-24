import defaultLogo from "@/assets/logo.png";
import { useSiteSettings } from "@/lib/site-settings";

export function SiteBrand({ footer = false }: { footer?: boolean }) {
  const { settings, logoUrl } = useSiteSettings();
  const isDefaultName = settings.site_name === "BoostGeek";

  return (
    <>
      <img
        src={logoUrl ?? defaultLogo}
        alt={`${settings.site_name} logo`}
        width={512}
        height={512}
        className={footer ? "h-9 w-auto" : "h-9 w-auto md:h-10"}
        loading={footer ? "lazy" : undefined}
      />
      <span className="font-display font-expanded text-lg font-black uppercase italic tracking-tight text-inherit">
        {isDefaultName ? <>Boost<span className="text-primary">Geek</span></> : settings.site_name}
      </span>
    </>
  );
}
