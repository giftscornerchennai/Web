import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Badge } from "@/components/ui/Badge";

type AdminNavProps = {
  onSignOut?: () => void;
};

export function AdminNav({ onSignOut }: AdminNavProps) {
  return (
    <header className="border-b border-brand-border bg-brand-primary text-white shadow-brand-soft">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-1">
          <Badge variant="accent" className="w-fit border-white/20 bg-white/15 text-white">
            Admin
          </Badge>
          <Link
            href="/"
            className="text-lg font-semibold text-white hover:text-white/90"
          >
            {siteConfig.name}
          </Link>
        </div>
        <nav aria-label="Admin">
          <ul className="flex flex-wrap items-center gap-2">
            {siteConfig.adminNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={onSignOut}
                className="rounded-lg px-3 py-2 text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white"
              >
                Sign out
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
