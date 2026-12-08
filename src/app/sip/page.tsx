import * as React from "react";
import type { Metadata } from "next";
import { AuthenticatedPageShell } from "@/components/layout/authenticated-page-shell";
import { SipGuideSection } from "@/components/sip/SipGuideSection";
import { SipLoader } from "@/components/sip/sip-loader";

export const metadata: Metadata = {
  title: "SIP Portfolio Calculator",
  description:
    "Plan single or multi-fund Systematic Investment Plans (SIP) with step-up modeling and combined portfolio projections.",
};

export default function SIPPage() {
  return (
    <AuthenticatedPageShell>
      <main className="w-full flex-1 bg-[#F4F7FA] dark:bg-[#0B1422]">
        <React.Suspense
          fallback={
            <div>
              <div className="h-32 w-full animate-pulse border-b border-[#16A36A]/30 bg-[#D5F2E4] dark:border-[#1E3A54] dark:bg-[#0E2236]" />
              <div className="w-full bg-[#F4F7FA] dark:bg-[#0B1422]">
                <div className="mx-auto grid max-w-7xl grid-cols-1 px-4 sm:px-6 lg:grid-cols-2 lg:divide-x lg:divide-slate-200/80 lg:px-8 dark:lg:divide-[#223654]">
                  <div className="py-6 lg:pr-7">
                    <div className="h-[480px] animate-pulse rounded-2xl border border-slate-200/90 bg-white dark:border-[#223654] dark:bg-[#111E33]" />
                  </div>
                  <div className="py-6 lg:pl-7">
                    <div className="h-[480px] animate-pulse rounded-2xl border border-slate-200/90 bg-white dark:border-[#223654] dark:bg-[#111E33]" />
                  </div>
                </div>
              </div>
            </div>
          }
        >
          <SipLoader />
        </React.Suspense>

        <div className="mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
          <SipGuideSection />
        </div>
      </main>
    </AuthenticatedPageShell>
  );
}
