import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  WEALTHGRID_GUEST_COOKIE,
  WEALTHGRID_GUEST_COOKIE_VALUE,
} from "@/lib/auth/guest";

const PUBLIC_ROUTES = new Set([
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
]);

const AUTH_REDIRECT_ROUTES = new Set(["/login", "/signup"]);

function isPublicPath(pathname: string): boolean {
  return PUBLIC_ROUTES.has(pathname) || pathname.startsWith("/auth/callback");
}

function isConfiguredKey(key: string | undefined): key is string {
  if (!key) return false;
  const trimmed = key.trim();
  return (
    trimmed.length > 0 &&
    trimmed !== "your-publishable-or-anon-key-here" &&
    !trimmed.startsWith("your-")
  );
}

function buildRedirectWithCookies(
  request: NextRequest,
  pathname: string,
  sourceResponse: NextResponse
): NextResponse {
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = pathname;
  redirectUrl.search = "";

  const redirectResponse = NextResponse.redirect(redirectUrl);
  redirectResponse.headers.set("Cache-Control", "no-store, must-revalidate");
  sourceResponse.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });

  return redirectResponse;
}

/**
 * Refreshes the Supabase auth session and enforces route protection.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  if (
    !url ||
    (!url.startsWith("http://") && !url.startsWith("https://")) ||
    !isConfiguredKey(key)
  ) {
    return supabaseResponse;
  }

  let user = null;

  try {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    });

    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    user = null;
  }

  const { pathname } = request.nextUrl;
  const isGuestSession =
    request.cookies.get(WEALTHGRID_GUEST_COOKIE)?.value ===
    WEALTHGRID_GUEST_COOKIE_VALUE;

  // Clear leftover guest cookie automatically whenever an authenticated user exists.
  if (user && isGuestSession) {
    supabaseResponse.cookies.set(WEALTHGRID_GUEST_COOKIE, "", {
      path: "/",
      maxAge: 0,
      sameSite: "lax",
    });
  }

  if (!user && !isGuestSession && !isPublicPath(pathname)) {
    return buildRedirectWithCookies(request, "/login", supabaseResponse);
  }

  if (user && AUTH_REDIRECT_ROUTES.has(pathname)) {
    return buildRedirectWithCookies(request, "/", supabaseResponse);
  }

  if (!isPublicPath(pathname)) {
    supabaseResponse.headers.set("Cache-Control", "no-store, must-revalidate");
  }

  return supabaseResponse;
}
