import Image from "next/image";
import Link from "next/link";
import { CircularGrowthLogo } from "@/components/brand/logo";
import { AuthenticatedPageShell } from "@/components/layout/authenticated-page-shell";

interface HubToolCard {
  title: string;
  description: string;
  href: string;
  imageSrc: string;
}

const HUB_TOOLS: HubToolCard[] = [
  {
    title: "FD Calculator",
    description: "Calculate returns, compare deposits, and plan FD ladders.",
    href: "/fd",
    imageSrc: "/images/11.png",
  },
  {
    title: "SIP Calculator",
    description: "Project wealth growth with systematic monthly investments.",
    href: "/sip",
    imageSrc: "/images/22.png",
  },
  {
    title: "Loan Calculator",
    description: "Estimate monthly EMIs, interest payable, and loan tenure.",
    href: "/loan",
    imageSrc: "/images/33.png",
  },
];

export default function HomePage() {
  return (
    <AuthenticatedPageShell>
      <main className="mb-0 flex w-full flex-1 flex-col bg-[#F8FAFC] dark:bg-[#0B1422]">
        {/* Full-Height Isometric Hero Section */}
        <section className="relative isolate mb-0 flex min-h-[calc(100dvh-63px)] w-full flex-1 flex-col items-center justify-center overflow-x-clip px-6 py-12">
          <Image
            src="/images/auth-bg-light.png"
            alt=""
            fill
            priority
            unoptimized
            className="pointer-events-none -z-20 h-full w-full select-none object-cover object-center dark:invert dark:hue-rotate-180 dark:opacity-30"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_62%_56%_at_50%_52%,rgba(248,250,252,0.95)_45%,rgba(248,250,252,0.72)_70%,transparent_100%)] dark:bg-[radial-gradient(ellipse_62%_56%_at_50%_52%,rgba(11,20,34,0.92)_45%,rgba(11,20,34,0.72)_70%,transparent_100%)]"
          />

          <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center">
            <div className="mb-10 text-center">
              <CircularGrowthLogo
                showWordmark={false}
                markClassName="h-20 w-20 sm:h-24 sm:w-24"
                className="mx-auto mb-5 drop-shadow-[0_6px_16px_rgba(31,58,95,0.12)]"
              />

              <div className="space-y-2">
                <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl dark:text-slate-100">
                  Your Financial Toolkit
                </h1>
                <p className="text-sm text-slate-500 sm:text-base dark:text-slate-300">
                  Precision calculators for deposits, SIPs, and loans.
                </p>
              </div>
            </div>

            <div className="grid w-full grid-cols-1 gap-6 overflow-visible md:grid-cols-3 lg:gap-7">
              {HUB_TOOLS.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group relative flex min-h-[240px] flex-col justify-between rounded-2xl border border-[#16A36A]/25 bg-[#16A36A]/[0.08] p-7 shadow-[0_10px_30px_-10px_rgba(22,163,106,0.12)] backdrop-blur-md transition-all duration-300 ease-out will-change-transform hover:z-10 hover:-translate-y-2.5 hover:scale-[1.02] hover:border-[#16A36A]/65 hover:bg-[#16A36A]/[0.13] hover:shadow-[0_20px_38px_-12px_rgba(31,58,95,0.16),0_8px_20px_-8px_rgba(22,163,106,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A36A]/40 motion-reduce:transition-none motion-reduce:hover:transform-none dark:border-[#253D5E] dark:bg-[#111E33]/85 dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)] dark:hover:border-[#34D399]/65 dark:hover:bg-[#16263F]/95 dark:hover:shadow-[0_22px_40px_-12px_rgba(0,0,0,0.55),0_0_24px_-6px_rgba(34,197,94,0.22)]"
                >
                  <div className="flex flex-col items-center gap-3 text-center">
                    <div className="rounded-2xl p-1.5 transition-colors dark:bg-white/92 dark:shadow-sm">
                      <Image
                        src={tool.imageSrc}
                        alt={tool.title}
                        width={76}
                        height={76}
                        unoptimized
                        className="h-[76px] w-[76px] object-contain transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-105 motion-reduce:transition-none motion-reduce:hover:transform-none motion-reduce:group-hover:transform-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <h2 className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-slate-100">
                        {tool.title}
                      </h2>
                      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {tool.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex w-full items-center justify-start border-t border-[#16A36A]/15 pt-4 text-left text-sm font-semibold text-[#128556] dark:border-[#263D5E] dark:text-[#34D399]">
                    <span className="inline-flex items-center gap-1.5">
                      <span>Open Calculator</span>
                      <span className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-1.5 motion-reduce:transition-none motion-reduce:hover:transform-none motion-reduce:group-hover:transform-none">
                        &rarr;
                      </span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </AuthenticatedPageShell>
  );
}
