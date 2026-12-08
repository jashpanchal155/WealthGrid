"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "cn";
import { WealthGridLoader } from "@/components/layout/WealthGridLoader";

interface RouteObserverProps {
  onRouteChange: () => void;
}

function RouteObserver({ onRouteChange }: RouteObserverProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const prevRouteRef = React.useRef(routeKey);

  React.useEffect(() => {
    if (prevRouteRef.current === routeKey) {
      return;
    }
    prevRouteRef.current = routeKey;
    onRouteChange();
  }, [onRouteChange, routeKey]);

  return null;
}

export interface RouteTransitionProviderProps {
  children: React.ReactNode;
}

const INITIAL_HOLD_MS = 450;
const MIN_CLICK_HOLD_MS = 320;
const PROGRAMMATIC_HOLD_MS = 350;
const SAFETY_TIMEOUT_MS = 3500;

export function RouteTransitionProvider({
  children,
}: RouteTransitionProviderProps) {
  const [visible, setVisible] = React.useState(true);
  const [hasCompletedFirstLoad, setHasCompletedFirstLoad] =
    React.useState(false);

  const visibleRef = React.useRef(true);
  const activatedAtRef = React.useRef<number | null>(null);
  const hideTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const programmaticTimerRef = React.useRef<ReturnType<
    typeof setTimeout
  > | null>(null);

  const clearTimers = React.useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    if (programmaticTimerRef.current) {
      clearTimeout(programmaticTimerRef.current);
      programmaticTimerRef.current = null;
    }
  }, []);

  const hideLoader = React.useCallback(() => {
    clearTimers();
    visibleRef.current = false;
    activatedAtRef.current = null;
    setVisible(false);
    setHasCompletedFirstLoad(true);
  }, [clearTimers]);

  const activateLoader = React.useCallback(() => {
    clearTimers();
    visibleRef.current = true;
    activatedAtRef.current = Date.now();
    setVisible(true);
    safetyTimerRef.current = setTimeout(hideLoader, SAFETY_TIMEOUT_MS);
  }, [clearTimers, hideLoader]);

  // Initial page load / hard refresh reveal
  React.useEffect(() => {
    activatedAtRef.current = Date.now();
    hideTimerRef.current = setTimeout(hideLoader, INITIAL_HOLD_MS);
    safetyTimerRef.current = setTimeout(hideLoader, SAFETY_TIMEOUT_MS);

    return () => {
      clearTimers();
    };
  }, [clearTimers, hideLoader]);

  // Capture-phase click listener for internal <Link> / <a> navigation
  React.useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as Element | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("javascript:")
      ) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;

        const currentPathAndQuery =
          window.location.pathname + window.location.search;
        const nextPathAndQuery = nextUrl.pathname + nextUrl.search;

        // Same route (or same-page hash) must never trigger loader
        if (nextPathAndQuery === currentPathAndQuery) return;

        activateLoader();
      } catch {
        // Ignore malformed URLs
      }
    }

    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
    };
  }, [activateLoader]);

  // Handles navigation completion (after <Link> click) & programmatic/back/forward navigation
  const handleRouteChange = React.useCallback(() => {
    if (visibleRef.current) {
      const elapsed = activatedAtRef.current
        ? Date.now() - activatedAtRef.current
        : 0;
      const remaining = Math.max(0, MIN_CLICK_HOLD_MS - elapsed);

      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
      }
      hideTimerRef.current = setTimeout(hideLoader, remaining);
      return;
    }

    if (programmaticTimerRef.current) {
      clearTimeout(programmaticTimerRef.current);
    }
    programmaticTimerRef.current = setTimeout(() => {
      activateLoader();
      hideTimerRef.current = setTimeout(hideLoader, PROGRAMMATIC_HOLD_MS);
    }, 0);
  }, [activateLoader, hideLoader]);

  return (
    <>
      <React.Suspense fallback={null}>
        <RouteObserver onRouteChange={handleRouteChange} />
      </React.Suspense>
      <WealthGridLoader visible={visible} />
      <div
        className={cn(
          "flex min-h-full flex-1 flex-col",
          !visible && hasCompletedFirstLoad && "wg-page-enter"
        )}
      >
        {children}
      </div>
    </>
  );
}
