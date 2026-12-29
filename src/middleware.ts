import type { User } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import {
  adminPathFromPublicPath,
  adminPublicUrl,
  customerPublicUrl,
  getHostKind,
  normalizeHostname,
  publicPathFromAdminPath,
} from "@/config/hosts";
import { isAdminUser } from "@/lib/auth/admin-client";
import { createMiddlewareClient } from "@/lib/supabase/middleware";
import { isMissingCatalogueDetailPath } from "@/lib/seo/catalogue-slug-guard-edge";
import { redirectCatalogueListingUrl } from "@/lib/seo/listing-middleware";

const ADMIN_PUBLIC_PREFIX = "/admin";
const CUSTOMER_BLOCKED_PREFIX = "/admin";

function redirectToAdminHost(request: NextRequest, path: string) {
  const url = new URL(path, adminPublicUrl());
  return NextResponse.redirect(url);
}

function redirectToCustomerHost(request: NextRequest, path: string) {
  const url = new URL(path, customerPublicUrl());
  return NextResponse.redirect(url);
}

/** Netlify preview hostnames keep the platform favicon in Google if indexed — redirect to canonical. */
function redirectNetlifyHostToCanonical(request: NextRequest): NextResponse | null {
  if (process.env.NODE_ENV !== "production") return null;
  const host = normalizeHostname(request.headers.get("host"));
  if (!host.endsWith(".netlify.app")) return null;

  const fallback = "https://www.giftscornerchennai.in";
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || fallback;
  try {
    const target = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    const url = request.nextUrl.clone();
    url.protocol = target.protocol;
    url.host = target.host;
    return NextResponse.redirect(url, 301);
  } catch {
    const url = new URL(request.nextUrl.pathname + request.nextUrl.search, fallback);
    return NextResponse.redirect(url, 301);
  }
}

export async function middleware(request: NextRequest) {
  const hostKind = getHostKind(request);
  const { pathname } = request.nextUrl;

  if (pathname === "/api/supabase/health") {
    return NextResponse.next({ request });
  }

  const netlifyRedirect = redirectNetlifyHostToCanonical(request);
  if (netlifyRedirect) return netlifyRedirect;

  if (hostKind === "customer") {
    const listingRedirect = redirectCatalogueListingUrl(request);
    if (listingRedirect) return listingRedirect;

    if (request.method === "GET" || request.method === "HEAD") {
      let missingDetail = false;
      try {
        missingDetail = await isMissingCatalogueDetailPath(pathname);
      } catch {
        missingDetail = false;
      }
      if (missingDetail) {
        const url = request.nextUrl.clone();
        url.pathname = "/_not-found";
        url.search = "";
        return NextResponse.rewrite(url, { status: 404 });
      }
    }

    if (pathname.startsWith(CUSTOMER_BLOCKED_PREFIX)) {
      const publicPath = publicPathFromAdminPath(pathname);
      return redirectToAdminHost(request, publicPath);
    }
    return NextResponse.next({ request });
  }

  const responseRef = { current: NextResponse.next({ request }) };
  const supabase = createMiddlewareClient(request, responseRef);

  let user: User | null = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    user = null;
  }

  if (hostKind === "admin") {
    if (
      pathname === "/catalog" ||
      pathname.startsWith("/catalog/")
    ) {
      return redirectToCustomerHost(request, pathname);
    }

    const isLogin = pathname === "/login";
    const isAuthCallback = pathname.startsWith("/auth/");

    if (!pathname.startsWith(ADMIN_PUBLIC_PREFIX)) {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = adminPathFromPublicPath(pathname);
      responseRef.current = NextResponse.rewrite(rewriteUrl);
    }

    const effectivePath = pathname.startsWith(ADMIN_PUBLIC_PREFIX)
      ? pathname
      : adminPathFromPublicPath(pathname);

    const isAdminLogin =
      effectivePath === `${ADMIN_PUBLIC_PREFIX}/login` || isLogin;

    if (!user && !isAdminLogin && !isAuthCallback) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      return NextResponse.redirect(loginUrl);
    }

    if (user && !isAdminUser(user) && !isAuthCallback) {
      await supabase.auth.signOut();
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(loginUrl);
    }

    if (user && isAdminLogin) {
      const dashboard = request.nextUrl.clone();
      dashboard.pathname = "/";
      return NextResponse.redirect(dashboard);
    }

    return responseRef.current;
  }

  return responseRef.current;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
