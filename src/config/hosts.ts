import type { NextRequest } from "next/server";

export function normalizeHostname(hostHeader: string | null): string {
  if (!hostHeader) return "";
  return hostHeader.split(":")[0]?.toLowerCase() ?? "";
}

function configuredAdminHostname(): string {
  const fromEnv = process.env.ADMIN_HOST?.trim();
  if (fromEnv) return fromEnv.toLowerCase();
  try {
    const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL;
    if (adminUrl) return new URL(adminUrl).hostname.toLowerCase();
  } catch {
    /* ignore */
  }
  return "admin.localhost";
}

function configuredCustomerHostnames(): string[] {
  const hosts = new Set<string>();
  const custom = process.env.CUSTOMER_HOST?.trim().toLowerCase();
  if (custom) hosts.add(custom);
  try {
    const customerUrl = process.env.NEXT_PUBLIC_CUSTOMER_URL;
    if (customerUrl) {
      hosts.add(new URL(customerUrl).hostname.toLowerCase());
    }
  } catch {
    /* ignore */
  }
  hosts.add("localhost");
  hosts.add("127.0.0.1");
  return [...hosts];
}

export function isAdminHostname(hostname: string): boolean {
  const h = hostname.toLowerCase();
  const configured = configuredAdminHostname();
  if (h === configured) return true;
  if (h.startsWith("admin.")) return true;
  return false;
}

export function isCustomerHostname(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (isAdminHostname(h)) return false;
  const allowed = configuredCustomerHostnames();
  return allowed.includes(h) || h.endsWith(".localhost");
}

export function getHostKind(
  request: NextRequest,
): "admin" | "customer" | "unknown" {
  const host = normalizeHostname(request.headers.get("host"));
  if (isAdminHostname(host)) return "admin";
  if (isCustomerHostname(host)) return "customer";
  return "unknown";
}

export function adminPublicUrl(): string {
  return process.env.NEXT_PUBLIC_ADMIN_URL ?? "http://admin.localhost:3000";
}

export function customerPublicUrl(): string {
  return process.env.NEXT_PUBLIC_CUSTOMER_URL ?? "http://localhost:3000";
}

export function adminPathFromPublicPath(publicPathname: string): string {
  const path = publicPathname === "/" ? "" : publicPathname;
  return `/admin${path}`;
}

export function publicPathFromAdminPath(adminPathname: string): string {
  if (adminPathname === "/admin" || adminPathname === "/admin/") return "/";
  if (adminPathname.startsWith("/admin/")) {
    return adminPathname.slice("/admin".length) || "/";
  }
  return adminPathname;
}
