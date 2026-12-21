import type { User } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import {
  adminPathFromPublicPath,
  adminPublicUrl,
  customerPublicUrl,
  getHostKind,
  publicPathFromAdminPath,
} from "@/config/hosts";
import { isAdminUser } from "@/lib/auth/admin-client";
import { createMiddlewareClient } from "@/lib/supabase/middleware";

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

export async function middleware(request: NextRequest) {
  const hostKind = getHostKind(request);
  const { pathname } = request.nextUrl;

  if (pathname === "/api/supabase/health") {
    return NextResponse.next({ request });
  }

  if (hostKind === "customer") {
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
