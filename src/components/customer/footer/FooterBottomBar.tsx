import { siteConfig } from "@/config/site";
import { footerServiceStrip, type FooterServiceItem } from "@/config/footer";

function ServiceIcon({ icon }: { icon: FooterServiceItem["icon"] }) {
  const common = "h-5 w-5 shrink-0 text-brand-primary";

  if (icon === "shipping") {
    return (
      <svg aria-hidden className={common} viewBox="0 0 24 24" fill="none">
        <path
          d="M3 8h12v9H3V8zm12 3h3l2 2v4h-5v-6z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="7" cy="19" r="1.5" fill="currentColor" />
        <circle cx="17" cy="19" r="1.5" fill="currentColor" />
      </svg>
    );
  }
  if (icon === "packing") {
    return (
      <svg aria-hidden className={common} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg aria-hidden className={common} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3v3m6.4 1.6-2.1 2.1M21 12h-3m-1.6 6.4-2.1-2.1M12 18v3m-4.9-1.6 2.1-2.1M6 12H3m1.6-6.4 2.1 2.1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function FooterBottomBar() {
  const year = new Date().getFullYear();

  return (
    <div className="border-t border-brand-border bg-brand-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <ul className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center lg:justify-between">
          {footerServiceStrip.map((item) => (
            <li
              key={item.label}
              className="flex items-center justify-center gap-2 text-sm text-brand-text sm:justify-start"
            >
              <ServiceIcon icon={item.icon} />
              <span>{item.label}</span>
            </li>
          ))}
        </ul>

        <p className="mt-6 border-t border-brand-border pt-6 text-center text-xs text-brand-text-muted">
          © {year} {siteConfig.legalName} · Made with care in Chennai · Serving Pan-India
        </p>
      </div>
    </div>
  );
}