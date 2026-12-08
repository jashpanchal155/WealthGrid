import { NextResponse, type NextRequest } from "next/server";
import { WEALTHGRID_GUEST_COOKIE } from "@/lib/auth/guest";
import { createClient } from "@/lib/supabase/server";

function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return "/";
  }
  return rawNext;
}

function resolveBaseOrigin(request: NextRequest, fallbackOrigin: string): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocalEnv = process.env.NODE_ENV === "development";

  if (isLocalEnv || !forwardedHost) {
    return fallbackOrigin;
  }

  const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https";
  return `${forwardedProto}://${forwardedHost}`;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = getSafeNextPath(searchParams.get("next"));
  const baseOrigin = resolveBaseOrigin(request, origin);

  if (code) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);

      if (!error) {
        const response = NextResponse.redirect(`${baseOrigin}${next}`);
        response.cookies.set(WEALTHGRID_GUEST_COOKIE, "", {
          path: "/",
          maxAge: 0,
          sameSite: "lax",
        });
        return response;
      }
    } catch {
      // Fall through cleanly to the auth error redirect below.
    }
  }

  return NextResponse.redirect(`${baseOrigin}/login?error=auth_callback_failed`);
}
