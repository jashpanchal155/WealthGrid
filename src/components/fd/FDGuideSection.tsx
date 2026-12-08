"use client";

import * as React from "react";
import {
  BookOpen,
  Calculator,
  ChevronDown,
  FileText,
  Layers,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { cn } from "cn";
import { calculateFD, type CompoundingFrequency } from "@/lib/finance/fd";
import { formatINR, formatPercent } from "@/lib/format";

interface FdBenchmarkRow {
  category: string;
  examples: string;
  generalRate: string;
  seniorRate: string;
  compounding: string;
  bestFor: string;
  rateTone: "navy" | "emerald";
}

interface FaqItem {
  question: string;
  answer: string;
}

const COMPOUNDING_CONFIG: ReadonlyArray<{
  compounding: CompoundingFrequency;
  label: string;
  isStandard?: boolean;
}> = [
  { compounding: "yearly", label: "Yearly (n = 1)" },
  { compounding: "half-yearly", label: "Half-Yearly (n = 2)" },
  {
    compounding: "quarterly",
    label: "Quarterly (n = 4 · Standard)",
    isStandard: true,
  },
  { compounding: "monthly", label: "Monthly (n = 12)" },
];

const COMPOUNDING_COMPARISON_ROWS = COMPOUNDING_CONFIG.map((cfg) => {
  const result = calculateFD({
    id: `guide-${cfg.compounding}`,
    name: cfg.label,
    principal: 1_000_000,
    interestRate: 7.5,
    tenureYears: 5,
    compounding: cfg.compounding,
    isSeniorCitizen: false,
  });

  return {
    ...cfg,
    apy: formatPercent(result.apyPercent, 2),
    interest: formatINR(result.totalInterest),
  };
});

const DEFAULT_FD_EXAMPLE = calculateFD({
  id: "guide-default-example",
  name: "Default FD",
  principal: 500_000,
  interestRate: 7.5,
  tenureYears: 5,
  compounding: "quarterly",
  isSeniorCitizen: false,
});

const QUARTERLY_VS_YEARLY_DIFF = formatINR(
  (COMPOUNDING_COMPARISON_ROWS[2]
    ? calculateFD({
        id: "guide-q",
        name: "Q",
        principal: 1_000_000,
        interestRate: 7.5,
        tenureYears: 5,
        compounding: "quarterly",
        isSeniorCitizen: false,
      }).totalInterest
    : 0) -
    calculateFD({
      id: "guide-y",
      name: "Y",
      principal: 1_000_000,
      interestRate: 7.5,
      tenureYears: 5,
      compounding: "yearly",
      isSeniorCitizen: false,
    }).totalInterest
);

const FD_BENCHMARKS: ReadonlyArray<FdBenchmarkRow> = [
  {
    category: "Large PSU Banks",
    examples: "SBI, Bank of Baroda, PNB",
    generalRate: "6.50% – 7.25%",
    seniorRate: "7.00% – 7.75%",
    compounding: "Quarterly",
    bestFor: "Sovereign-backed stability & 5-Yr Sec 80C Tax Saver FDs",
    rateTone: "navy",
  },
  {
    category: "Top Private Banks",
    examples: "HDFC, ICICI, Axis, Kotak",
    generalRate: "6.75% – 7.40%",
    seniorRate: "7.25% – 7.90%",
    compounding: "Quarterly",
    bestFor: "Instant sweep-in liquidity & digital overdraft against FD",
    rateTone: "navy",
  },
  {
    category: "Small Finance Banks",
    examples: "AU, Ujjivan, Equitas, Unity",
    generalRate: "7.75% – 8.75%",
    seniorRate: "8.25% – 9.25%",
    compounding: "Quarterly",
    bestFor: "Higher yield within the ₹5L DICGC insurance limit per bank",
    rateTone: "emerald",
  },
  {
    category: "Post Office TD (POTD)",
    examples: "India Post 1–5 Yr Time Deposit",
    generalRate: "6.90% – 7.50%",
    seniorRate: "Same as General",
    compounding: "Quarterly (Paid Annually)",
    bestFor: "100% Government of India guarantee with 5-Yr Sec 80C benefit",
    rateTone: "navy",
  },
];

const TAX_THRESHOLD_TIERS = [
  {
    badge: "₹50,000 / yr",
    detail: "General 10% TDS limit per bank",
    toneClass:
      "border-[#1F3A5F]/20 bg-[#EEF5FC] text-[#1F3A5F] dark:border-[#4F83BA]/30 dark:bg-[#19304E] dark:text-[#93C5FD]",
    badgeClass: "bg-[#1F3A5F] text-white dark:bg-[#2E5588]",
  },
  {
    badge: "₹1,00,000 / yr",
    detail: "Senior Citizen 10% TDS limit per bank",
    toneClass:
      "border-[#16A36A]/25 bg-[#EFFAF4] text-[#128556] dark:border-[#22C55E]/30 dark:bg-[#102A26] dark:text-[#4ADE80]",
    badgeClass: "bg-[#16A36A] text-white dark:bg-[#16A36A]",
  },
  {
    badge: "Form 121",
    detail: "Formerly Form 15G / 15H (nil-tax)",
    toneClass:
      "border-[#D97706]/25 bg-[#FFFBEB] text-[#B45309] dark:border-[#F59E0B]/30 dark:bg-[#2B2212] dark:text-[#FBBF24]",
    badgeClass: "bg-[#D97706] text-white dark:bg-[#D97706]",
  },
] as const;

const FD_FAQS: ReadonlyArray<FaqItem> = [
  {
    question: "Why does a 7.50% FD show an effective annual yield of 7.71%?",
    answer:
      "Indian banks declare nominal interest rates on an annual basis, but cumulative FDs compound interest every quarter (4 times a year). Because each quarter's earned interest starts earning interest in the next quarter, the true Effective Annual Yield (APY) is (1 + 0.075 / 4)^4 - 1 = 7.71%. Longer tenures magnify this gap meaningfully.",
  },
  {
    question:
      "What is the difference between Cumulative and Non-Cumulative FDs?",
    answer:
      "In a Cumulative FD, interest is reinvested and compounded until maturity, maximizing your final corpus—ideal when you do not need regular cash flow. In a Non-Cumulative FD, interest is credited to your savings account monthly, quarterly, or annually for regular income (common among retirees), at simple or slightly discounted payout rates.",
  },
  {
    question: "How much penalty applies if I break an FD before maturity?",
    answer:
      "Most Indian banks charge a premature withdrawal penalty of 0.50% to 1.00% below the card rate applicable for the period the deposit actually stayed with the bank (excluding sweep-in or no-penalty FDs). If you need short-term cash for a few weeks, taking an Overdraft (OD) against your FD (typically 1%–2% above FD rate) often costs less than breaking it.",
  },
  {
    question: "How does TDS work on Fixed Deposit interest?",
    answer:
      "Banks deduct 10% TDS (20% if PAN is not linked) when total FD interest across all branches of a bank exceeds ₹50,000 in a financial year (₹1,00,000 for resident senior citizens). TDS is only an advance tax deduction—you still declare total accrued interest in your ITR under 'Income from Other Sources' and pay or claim a refund per your slab.",
  },
  {
    question:
      "Who should submit Form 121 (formerly Form 15G / 15H), and when?",
    answer:
      "Under the Income-Tax Act, 2025, submit Form 121 (formerly Form 15G for non-seniors and Form 15H for age 60+) at the start of every financial year in April if your estimated total taxable income for the year is below the zero-tax threshold. This prevents the bank from deducting TDS upfront so the full principal continues compounding undisturbed.",
  },
];

export function FDGuideSection() {
  const [openFaqIndex, setOpenFaqIndex] = React.useState<number | null>(0);
  const baseId = React.useId();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
      <section
        aria-label="Indian Depositor's Guide to Fixed Deposits, Compounding and Taxes"
        className="mt-2 mb-6 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_24px_-10px_rgba(31,58,95,0.1)] dark:border-[#223654] dark:bg-[#111E33] dark:shadow-[0_12px_32px_-12px_rgba(2,6,23,0.75)]"
      >
        {/* Solid Navy Header Banner (#284B7B matching LoanGuideSection & FD cards) */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F3A5F]/40 bg-[#284B7B] px-6 py-4 dark:border-[#284366] dark:bg-[#193152]">
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#16A36A] shadow-xs dark:bg-[#0F1D31] dark:text-[#22C55E] dark:ring-1 dark:ring-[#284366]">
              <BookOpen className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
                Indian Depositor&apos;s Guide to Fixed Deposits, Compounding
                &amp; Taxes
              </h2>
              <p className="mt-0.5 text-xs text-slate-200/85 dark:text-slate-300">
                Practical benchmarks, quarterly compounding math, DICGC rules,
                and smarter laddering strategies.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1F3A5F] shadow-xs dark:bg-[#0F1D31] dark:text-slate-100 dark:ring-1 dark:ring-[#284366]">
            Depositor&apos;s Guide
          </span>
        </div>

        {/* Structured Educational Content */}
        <div className="space-y-8 p-6 sm:p-8">
          {/* Row 1: How Quarterly Compounding Works + Cumulative FD Formula */}
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/80 p-5 shadow-sm dark:border-[#223654] dark:bg-[#14233C]/90 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1F3A5F]/10 text-[#1F3A5F] dark:bg-[#4F83BA]/20 dark:text-[#93C5FD]">
                    <Calculator className="size-4" />
                  </span>
                  <h3 className="text-base font-extrabold text-[#1F3A5F] dark:text-slate-100">
                    How Quarterly Compounding Works
                  </h3>
                </div>

                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Under standard RBI and IBA conventions, cumulative Indian bank
                  Fixed Deposits calculate and credit interest every{" "}
                  <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                    quarter (4 times a year)
                  </strong>
                  . Every quarter&apos;s accrued interest joins your principal
                  base and earns interest of its own in the next cycle.
                </p>

                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Because of this compounding-on-compounding effect, your true
                  Effective Annual Yield (APY) is always slightly higher than
                  the nominal card rate banks advertise.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-slate-200/80 pt-4 dark:border-[#223654] sm:grid-cols-3">
                <div className="rounded-xl border border-[#1F3A5F]/12 bg-white px-3 py-2.5 dark:border-[#223654] dark:bg-[#0F1D31]">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Input 1
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#1F3A5F] dark:text-slate-100">
                    Deposit Principal (P)
                  </p>
                </div>
                <div className="rounded-xl border border-[#16A36A]/20 bg-white px-3 py-2.5 dark:border-[#22C55E]/25 dark:bg-[#0F1D31]">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Input 2
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#16A36A] dark:text-[#22C55E]">
                    Interest Rate (R)
                  </p>
                </div>
                <div className="rounded-xl border border-[#0F766E]/20 bg-white px-3 py-2.5 dark:border-[#2DD4BF]/25 dark:bg-[#0F1D31]">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Input 3
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#0F766E] dark:text-[#5EEAD4]">
                    Compounding &amp; Tenure
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#1F3A5F]/15 bg-gradient-to-br from-[#EEF5FC] to-[#F7FAFE] p-5 shadow-sm dark:border-[#284366] dark:bg-gradient-to-br dark:from-[#13263E] dark:to-[#0F1D31] lg:col-span-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-[#93C5FD]">
                  CUMULATIVE FD FORMULA
                </p>

                <div className="my-3 rounded-xl border border-[#1F3A5F]/15 bg-white px-4 py-3 text-center font-mono text-sm font-bold text-[#1F3A5F] dark:border-[#284366] dark:bg-[#0B1422] dark:text-slate-100">
                  A = P &times; (1 + r / n)
                  <sup className="ml-0.5 text-[11px] font-extrabold text-[#16A36A] dark:text-[#22C55E]">
                    n &times; t
                  </sup>
                </div>

                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <li>
                    <strong className="font-bold text-[#1F3A5F] dark:text-slate-100">P</strong> =
                    Deposit Principal Amount (₹)
                  </li>
                  <li>
                    <strong className="font-bold text-[#1F3A5F] dark:text-slate-100">r</strong> =
                    Nominal Annual Interest Rate (Rate &divide; 100)
                  </li>
                  <li>
                    <strong className="font-bold text-[#1F3A5F] dark:text-slate-100">n</strong> =
                    Compounding Frequency per Year (4 for Quarterly)
                  </li>
                  <li>
                    <strong className="font-bold text-[#1F3A5F] dark:text-slate-100">t</strong> =
                    Deposit Tenure in Years
                  </li>
                </ul>
              </div>

              <p className="mt-3 border-t border-[#1F3A5F]/10 pt-2.5 text-[11px] font-medium text-[#128556] dark:border-[#223654] dark:text-[#4ADE80]">
                Example: {formatINR(DEFAULT_FD_EXAMPLE.principal)} at 7.50% p.a.
                for 5 years (Quarterly) &rarr;{" "}
                {formatINR(DEFAULT_FD_EXAMPLE.maturityValue)} maturity (
                {formatPercent(DEFAULT_FD_EXAMPLE.apyPercent, 2)} APY).
              </p>
            </div>
          </div>

          {/* Row 2: Compounding Frequency Impact + Smart FD Laddering & Senior Citizen Boost */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-[#1F3A5F]/12 bg-[#F4F8FC] p-5 shadow-sm dark:border-[#223654] dark:bg-[#13223A]">
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#1F3A5F] shadow-2xs ring-1 ring-[#1F3A5F]/10 dark:bg-[#0F1D31] dark:text-[#93C5FD] dark:ring-[#284366]">
                      <TrendingUp className="size-4" />
                    </span>
                    <h3 className="text-base font-bold text-[#1F3A5F] dark:text-slate-100">
                      Compounding Frequency Impact
                    </h3>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#1F3A5F] ring-1 ring-[#1F3A5F]/10 tabular-nums dark:bg-[#0F1D31] dark:text-slate-200 dark:ring-[#284366]">
                    ₹10L &middot; 7.50% &middot; 5 Yrs
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  {COMPOUNDING_COMPARISON_ROWS.map((row) => (
                    <div
                      key={row.compounding}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs tabular-nums",
                        row.isStandard
                          ? "border-[#16A36A]/35 bg-white font-semibold shadow-2xs dark:border-[#22C55E]/40 dark:bg-[#102A26]"
                          : "border-slate-200/80 bg-white/85 dark:border-[#223654] dark:bg-[#0F1D31]"
                      )}
                    >
                      <span className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                        {row.label}
                      </span>
                      <div className="flex items-center gap-2.5">
                        <span className="rounded-full bg-[#16A36A]/10 px-2 py-0.5 text-[11px] font-bold text-[#128556] dark:bg-[#22C55E]/15 dark:text-[#4ADE80]">
                          {row.apy} APY
                        </span>
                        <span className="font-bold text-[#0F172A] dark:text-slate-100">
                          {row.interest}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <p className="mt-3 border-t border-[#1F3A5F]/10 pt-2.5 text-[11px] font-medium text-slate-600 dark:border-[#223654] dark:text-slate-300">
                Quarterly compounding adds{" "}
                <strong className="font-semibold text-[#128556] dark:text-[#4ADE80]">
                  {QUARTERLY_VS_YEARLY_DIFF}
                </strong>{" "}
                extra interest over simple yearly compounding on ₹10L.
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#16A36A]/20 bg-[#EFFAF4]/75 p-5 shadow-sm dark:border-[#22C55E]/25 dark:bg-[#0F2422]">
              <div>
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#16A36A] shadow-2xs ring-1 ring-[#16A36A]/20 dark:bg-[#0B1422] dark:text-[#22C55E] dark:ring-[#22C55E]/30">
                    <Layers className="size-4" />
                  </span>
                  <h3 className="text-base font-bold text-[#1F3A5F] dark:text-slate-100">
                    Smart FD Laddering &amp; Senior Citizen Boost
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Split lump-sum savings across staggered tenures (1, 2, 3, and
                  5 years) so one deposit matures every year for{" "}
                  <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                    penalty-free liquidity
                  </strong>{" "}
                  while long-term tranches keep locking peak slab rates.
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Resident seniors (60+) qualify for an{" "}
                  <strong className="font-semibold text-[#128556] dark:text-[#4ADE80]">
                    extra +0.50% p.a. spread
                  </strong>{" "}
                  across nearly all Indian PSU and private banks—compounding
                  materially higher maturity value over 3–5 year ladders.
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#16A36A]/25 bg-white px-3 py-1 text-xs font-semibold text-[#128556] dark:border-[#22C55E]/30 dark:bg-[#0B1422] dark:text-[#4ADE80]">
                  <ShieldCheck className="size-3" />
                  <span>Staggered Maturity Liquidity</span>
                </span>
                <span className="rounded-full border border-[#16A36A]/25 bg-white px-3 py-1 text-xs font-semibold text-[#128556] dark:border-[#22C55E]/30 dark:bg-[#0B1422] dark:text-[#4ADE80]">
                  +0.50% Senior Citizen Spread
                </span>
              </div>
            </div>
          </div>

          {/* Row 3: Indian Bank FD Benchmarks Table */}
          <div>
            <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-[#1F3A5F] dark:text-slate-200">
              Indian Fixed Deposit Tiers &amp; Typical Benchmarks
            </h3>
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-[#223654] dark:bg-[#0F1D31]">
              <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#1F3A5F]/12 bg-[#F4F8FC] dark:border-[#223654] dark:bg-[#162742]">
                      <th
                        scope="col"
                        className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                      >
                        Institution Tier
                      </th>
                      <th
                        scope="col"
                        className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                      >
                        General Rate
                      </th>
                      <th
                        scope="col"
                        className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                      >
                        Senior Citizen
                      </th>
                      <th
                        scope="col"
                        className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                      >
                        Compounding
                      </th>
                      <th
                        scope="col"
                        className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                      >
                        Best Suited For
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1E324F]">
                    {FD_BENCHMARKS.map((row) => (
                      <tr
                        key={row.category}
                        className="odd:bg-white even:bg-[#F9FBFD] dark:odd:bg-[#0F1D31] dark:even:bg-[#13233B]"
                      >
                        <td className="px-5 py-3">
                          <p className="text-xs font-bold text-[#1F3A5F] dark:text-slate-100 sm:text-sm">
                            {row.category}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {row.examples}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 text-xs font-semibold text-[#1F3A5F] tabular-nums dark:text-slate-200 sm:text-sm">
                          {row.generalRate}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums",
                              row.rateTone === "emerald"
                                ? "border-[#16A36A]/25 bg-[#EFFAF4] text-[#128556] dark:border-[#22C55E]/30 dark:bg-[#102A26] dark:text-[#4ADE80]"
                                : "border-[#1F3A5F]/15 bg-[#EEF5FC] text-[#1F3A5F] dark:border-[#4F83BA]/30 dark:bg-[#19304E] dark:text-[#93C5FD]"
                            )}
                          >
                            {row.seniorRate}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                          {row.compounding}
                        </td>
                        <td className="min-w-60 px-5 py-3 text-xs text-slate-600 dark:text-slate-300">
                          {row.bestFor}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="border-t border-slate-100 bg-[#F8FAFC] px-5 py-2.5 text-[11px] italic text-slate-500 dark:border-[#223654] dark:bg-[#14233C] dark:text-slate-400">
                Indicative market bands; check current bank rate slabs, special
                tenure offers, and callable vs. non-callable terms before
                booking.
              </p>
            </div>
          </div>

          {/* Row 4: Smart Depositor Playbook (3-Column Visual Cards) */}
          <div>
            <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-[#1F3A5F] dark:text-slate-200">
              Smart Depositor Playbook
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* Card 1: FD Laddering Strategy */}
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-[#223654] dark:bg-[#14233C]">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF5FC] text-[#1F3A5F] dark:bg-[#19304E] dark:text-[#93C5FD]">
                      <Layers className="size-4" />
                    </span>
                    <h4 className="text-sm font-extrabold text-[#1F3A5F] dark:text-slate-100">
                      FD Laddering Strategy
                    </h4>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Instead of locking ₹10L into one 5-year FD, divide into{" "}
                    <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                      five ₹2L deposits
                    </strong>{" "}
                    across 1Y–5Y maturities so cash frees up every 12 months.
                  </p>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="grid grid-cols-5 gap-1.5 text-center text-[10.5px] font-bold tabular-nums">
                    {["1Y", "2Y", "3Y", "4Y", "5Y"].map((yr) => (
                      <span
                        key={yr}
                        className="rounded-lg border border-[#1F3A5F]/15 bg-[#EEF5FC] py-1.5 text-[#1F3A5F] dark:border-[#284366] dark:bg-[#0F1D31] dark:text-[#93C5FD]"
                      >
                        {yr}
                      </span>
                    ))}
                  </div>
                  <p className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                    Roll each maturing tranche into a fresh 5-Yr FD
                  </p>
                </div>
              </div>

              {/* Card 2: DICGC ₹5 Lakh Safety Cap */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#16A36A]/25 bg-gradient-to-b from-[#EFFAF4]/80 to-white p-5 shadow-sm dark:border-[#22C55E]/25 dark:bg-gradient-to-b dark:from-[#0F2422] dark:to-[#111E33]">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#16A36A]/15 text-[#128556] dark:bg-[#22C55E]/20 dark:text-[#4ADE80]">
                      <ShieldCheck className="size-4" />
                    </span>
                    <h4 className="text-sm font-extrabold text-[#1F3A5F] dark:text-slate-100">
                      DICGC ₹5 Lakh Safety Cap
                    </h4>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Every scheduled bank deposit is insured up to{" "}
                    <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                      principal + accrued interest combined
                    </strong>
                    . Spread larger corpuses across separate banks if chasing
                    high Small Finance Bank yields.
                  </p>
                </div>

                <div className="mt-4 rounded-xl border border-[#16A36A]/25 bg-white px-3.5 py-2.5 dark:border-[#22C55E]/25 dark:bg-[#0B1422]">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    Per Depositor &middot; Per Bank
                  </p>
                  <p className="mt-0.5 text-lg font-extrabold text-[#16A36A] tabular-nums dark:text-[#22C55E]">
                    ₹5,00,000 Insured
                  </p>
                </div>
              </div>

              {/* Card 3: TDS, Form 15G/15H & Section 80TTB */}
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-[#223654] dark:bg-[#14233C]">
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF5FC] text-[#1F3A5F] dark:bg-[#19304E] dark:text-[#93C5FD]">
                      <FileText className="size-4" />
                    </span>
                    <h4 className="text-sm font-extrabold text-[#1F3A5F] dark:text-slate-100">
                      TDS, Form 121 &amp; 80TTB
                    </h4>
                  </div>
                  <div className="space-y-2">
                    {TAX_THRESHOLD_TIERS.map((tier) => (
                      <div
                        key={tier.badge}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-[11px]",
                          tier.toneClass
                        )}
                      >
                        <span
                          className={cn(
                            "shrink-0 rounded-md px-2 py-0.5 text-[10.5px] font-extrabold tabular-nums",
                            tier.badgeClass
                          )}
                        >
                          {tier.badge}
                        </span>
                        <span className="text-right font-semibold leading-tight">
                          {tier.detail}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 5: Expandable Depositor FAQs */}
          <div>
            <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-[#1F3A5F] dark:text-slate-200">
              Frequently Asked Questions
            </h3>
            <div className="space-y-2.5">
              {FD_FAQS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                const triggerId = `${baseId}-faq-btn-${idx}`;
                const panelId = `${baseId}-faq-panel-${idx}`;

                return (
                  <div
                    key={faq.question}
                    className="overflow-hidden rounded-xl border border-slate-200/90 bg-white transition-colors hover:border-[#16A36A]/40 dark:border-[#223654] dark:bg-[#14233C] dark:hover:border-[#22C55E]/40"
                  >
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() =>
                        setOpenFaqIndex((prev) => (prev === idx ? null : idx))
                      }
                      className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left"
                    >
                      <span className="text-sm font-bold text-[#1F3A5F] dark:text-slate-100">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={cn(
                          "size-4 shrink-0 text-[#1F3A5F]/65 transition-transform duration-200 dark:text-slate-400",
                          isOpen && "rotate-180 text-[#16A36A] dark:text-[#22C55E]"
                        )}
                      />
                    </button>

                    {isOpen ? (
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        className="border-t border-slate-100 bg-[#F8FAFC]/60 px-5 py-3.5 text-xs leading-relaxed text-slate-600 dark:border-[#223654] dark:bg-[#0F1D31] dark:text-slate-300 sm:text-sm"
                      >
                        {faq.answer}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
