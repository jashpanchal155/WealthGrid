import * as React from "react";
import Image from "next/image";
import { cn } from "cn";
import { Navbar } from "@/components/layout/navbar";
import { NavbarServer } from "@/components/layout/navbar-server";
import { SiteFooter } from "@/components/layout/SiteFooter";

interface AuthenticatedPageShellProps {
  children: React.ReactNode;
  hideFooter?: boolean;
  withHubBackground?: boolean;
}

export function AuthenticatedPageShell({
  children,
  hideFooter = false,
  withHubBackground = false,
}: AuthenticatedPageShellProps) {
  return (
    <div
      className={cn(
        "flex min-h-screen flex-col bg-[#F8FAFC] dark:bg-[#0B1422]",
        withHubBackground && "relative isolate w-full overflow-hidden"
      )}
    >
      {withHubBackground ? (
        <>
          <Image
            src="/images/auth-bg-light.png"
            alt=""
            fill
            priority
            unoptimized
            className="-z-20 pointer-events-none select-none object-cover object-center dark:invert dark:hue-rotate-180 dark:opacity-30"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_62%_56%_at_50%_52%,rgba(248,250,252,0.95)_45%,rgba(248,250,252,0.72)_70%,transparent_100%)] dark:bg-[radial-gradient(ellipse_62%_56%_at_50%_52%,rgba(11,20,34,0.92)_45%,rgba(11,20,34,0.72)_70%,transparent_100%)]"
          />
        </>
      ) : null}

      <React.Suspense fallback={<Navbar />}>
        <NavbarServer />
      </React.Suspense>

      {children}

      {!hideFooter ? <SiteFooter /> : null}
    </div>
  );
}
