"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  clearGuestCookie,
  hasGuestCookieClient,
  hasGuestTabSession,
} from "@/lib/auth/guest";
import { createClient } from "@/lib/supabase/client";

const PUBLIC_PATHS = new Set([
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
]);

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_PATHS.has(pathname) || pathname.startsWith("/auth/callback");
}

function clearRedirectMask() {
  if (typeof document !== "undefined") {
    document.documentElement.classList.remove("wg-guest-redirecting");
  }
}

export function GuestSessionGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const validateTabSession = React.useCallback(async () => {
    if (isPublicRoute(pathname)) {
      clearRedirectMask();
      return;
    }

    if (!hasGuestCookieClient() || hasGuestTabSession()) {
      clearRedirectMask();
      return;
    }

    // Stale wealthgrid_guest=1 cookie detected without a tab-scoped flag.
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        clearGuestCookie();
        clearRedirectMask();
        return;
      }
    } catch {
      // Treat failed/missing Supabase session lookup as unauthenticated.
    }

    clearGuestCookie();
    window.location.replace("/login");
  }, [pathname]);

  React.useEffect(() => {
    void validateTabSession();
  }, [validateTabSession]);

  React.useEffect(() => {
    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        void validateTabSession();
      }
    }

    window.addEventListener("pageshow", handlePageShow);
    return () => {
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [validateTabSession]);

  return <>{children}</>;
}
