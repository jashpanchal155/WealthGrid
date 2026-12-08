import Image from "next/image";
import Link from "next/link";
import { CircularGrowthLogo, CircularGrowthMark } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/layout/ThemeProvider";

interface AuthShellProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
}

export function AuthShell({ title, description, children }: AuthShellProps) {
  const hasHeaderCopy = Boolean(title || description);

  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-[#F8FAFC] dark:bg-[#0B1422]">
      {/* Signature WealthGrid Navy Top Bar matching main Navbar */}
      <header className="sticky top-0 z-40 w-full shrink-0 border-b border-[#1F3A5F] bg-[#284B7B] text-white dark:border-[#1E324F] dark:bg-[#0E1B2E] dark:text-slate-100">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/login"
            className="inline-flex items-center gap-2.5 rounded-full py-1 pr-2 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/95 p-0.5 shadow-xs">
              <CircularGrowthMark className="size-6.5" />
            </span>
            <span className="text-base font-bold tracking-tight">
              <span className="text-white">Wealth</span>
              <span className="text-[#22C55E] dark:text-[#34D399]">Grid</span>
            </span>
          </Link>

          <ThemeToggle />
        </div>
      </header>

      {/* Seamless Isometric Hero & Centered Auth Card */}
      <main className="relative isolate flex w-full flex-1 items-center justify-center overflow-hidden px-4 py-6">
        <Image
          src="/images/auth-bg-light.png"
          alt=""
          fill
          priority
          unoptimized
          className="pointer-events-none -z-20 h-full w-full -translate-x-[2.5%] scale-[1.06] select-none object-cover object-center dark:invert dark:hue-rotate-180 dark:opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_360px_440px_at_50%_50%,rgba(248,250,252,0.88)_30%,rgba(248,250,252,0.38)_62%,transparent_100%)] dark:bg-[radial-gradient(ellipse_360px_440px_at_50%_50%,rgba(11,20,34,0.86)_30%,rgba(11,20,34,0.4)_62%,transparent_100%)]"
        />

        <div className="relative z-10 flex w-full max-w-[380px] flex-col items-center">
          {/* Card-Anchored Right-Edge Architectural Fill Layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -right-36 -z-10 hidden h-[88%] w-56 -translate-y-1/2 overflow-hidden md:block [mask-image:radial-gradient(ellipse_78%_62%_at_18%_50%,black_25%,rgba(0,0,0,0.45)_52%,transparent_78%)] [-webkit-mask-image:radial-gradient(ellipse_78%_62%_at_18%_50%,black_25%,rgba(0,0,0,0.45)_52%,transparent_78%)]"
          >
            <div className="relative h-full w-full -scale-x-100">
              <Image
                src="/images/auth-bg-light.png"
                alt=""
                fill
                unoptimized
                className="scale-[1.25] object-cover object-[18%_22%] opacity-45 select-none dark:invert dark:hue-rotate-180 dark:opacity-35"
              />
            </div>
          </div>

          <div className="w-full rounded-[26px] bg-gradient-to-br from-[#16A36A] via-[#34D399] to-[#0D9488] p-[2px] shadow-[0_20px_48px_-14px_rgba(31,58,95,0.16),0_10px_28px_-10px_rgba(22,163,106,0.32)] transition-shadow duration-300 hover:shadow-[0_24px_52px_-12px_rgba(22,163,106,0.38)] dark:from-[#22C55E] dark:via-[#34D399] dark:to-[#16A36A]/80 dark:shadow-[0_24px_54px_-14px_rgba(0,0,0,0.65),0_0_32px_-8px_rgba(34,197,94,0.32)] dark:hover:shadow-[0_26px_58px_-12px_rgba(0,0,0,0.7),0_0_38px_-6px_rgba(52,211,153,0.4)]">
            <div className="w-full rounded-[24px] bg-white px-7 py-7 dark:bg-[#111E33]">
              <div className="mb-6 flex flex-col items-center space-y-2.5 text-center">
                <Link
                  href="/login"
                  className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A36A]/40"
                >
                  <CircularGrowthLogo size="lg" orientation="vertical" />
                </Link>

                {hasHeaderCopy ? (
                  <div className="space-y-1 pt-0.5">
                    {title ? (
                      <h1 className="text-xl font-bold tracking-tight text-[#0F172A] dark:text-slate-100">
                        {title}
                      </h1>
                    ) : null}
                    {description ? (
                      <p className="text-xs text-slate-500 sm:text-sm dark:text-slate-300">
                        {description}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
