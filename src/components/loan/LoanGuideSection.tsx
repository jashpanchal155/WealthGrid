"use client";

import * as React from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Calculator,
  ChevronDown,
  Clock,
  FileWarning,
  Landmark,
  Receipt,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import { cn } from "cn";

interface LoanBenchmarkRow {
  loanType: string;
  typicalRate: string;
  usualTenure: string;
  security: string;
  prepaymentPenalty: string;
  penaltyTone: "emerald" | "amber";
}

interface LoanFaqItem {
  question: string;
  answer: string;
}

const LOAN_BENCHMARKS: LoanBenchmarkRow[] = [
  {
    loanType: "Home Loan",
    typicalRate: "8.25% – 9.50%",
    usualTenure: "10 – 30 Yrs",
    security: "Secured (Property)",
    prepaymentPenalty: "Nil (Floating)",
    penaltyTone: "emerald",
  },
  {
    loanType: "Car Loan",
    typicalRate: "8.50% – 11.00%",
    usualTenure: "3 – 7 Yrs",
    security: "Secured (Vehicle)",
    prepaymentPenalty: "2% – 5% (Fixed)",
    penaltyTone: "amber",
  },
  {
    loanType: "Education Loan",
    typicalRate: "8.50% – 12.00%",
    usualTenure: "5 – 15 Yrs",
    security: "Collateral above limit",
    prepaymentPenalty: "Nil / Minimal",
    penaltyTone: "emerald",
  },
  {
    loanType: "Personal Loan",
    typicalRate: "10.50% – 18.00%+",
    usualTenure: "1 – 5 Yrs",
    security: "Unsecured",
    prepaymentPenalty: "2% – 5% (Lock-in)",
    penaltyTone: "amber",
  },
];

const CIBIL_TIERS = [
  {
    range: "750 – 900",
    detail: "Lowest interest slab & faster approval",
    toneClass:
      "border-[#16A36A]/25 bg-[#EFFAF4] text-[#128556] font-bold dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]",
    badgeClass: "bg-[#16A36A] text-white dark:bg-[#22C55E]",
  },
  {
    range: "700 – 749",
    detail: "Standard bank rates",
    toneClass:
      "border-[#1F3A5F]/20 bg-[#EEF5FC] text-[#1F3A5F] font-bold dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200",
    badgeClass: "bg-[#1F3A5F] text-white dark:bg-[#4F83BA]",
  },
  {
    range: "Below 650",
    detail: "Higher interest spread or rejection risk",
    toneClass:
      "border-[#D97706]/25 bg-[#FFFBEB] text-[#B45309] font-bold dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300",
    badgeClass: "bg-[#D97706] text-white dark:bg-amber-500",
  },
] as const;

const HIDDEN_COSTS = [
  {
    label: "Processing Fee",
    detail: "Typically 0.25% – 2.00% of the loan amount plus 18% GST.",
  },
  {
    label: "Legal, Valuation & Stamp Duty",
    detail: "Applicable on property-backed Home loans during sanction & registration.",
  },
  {
    label: "Loan Protection Insurance",
    detail: "Strictly optional cover—lenders cannot make insurance mandatory for approval.",
  },
  {
    label: "Bounce & Late Payment Charges",
    detail: "NACH/auto-debit bounce penalties plus overdue penal interest on missed dates.",
  },
] as const;

const TAX_BENEFITS = [
  {
    section: "Section 24(b)",
    benefit: "Up to ₹2,00,000/yr on Home Loan interest (self-occupied property).",
  },
  {
    section: "Section 80C",
    benefit: "Up to ₹1,50,000/yr on Home Loan principal repayment (shared 80C limit).",
  },
  {
    section: "Section 80E",
    benefit: "Full Education Loan interest deduction for up to 8 years (no upper cap).",
  },
] as const;

const LOAN_FAQS: LoanFaqItem[] = [
  {
    question:
      "When prepaying a loan, should I reduce my Tenure or reduce my EMI?",
    answer:
      "Choose Tenure Reduction whenever your monthly budget is comfortable. Keeping your EMI steady while knocking down principal shortens the loan lifecycle significantly and saves far more total interest than lowering your monthly EMI and stretching the loan out.",
  },
  {
    question:
      "How does an RBI Repo Rate hike affect my existing floating-rate loan?",
    answer:
      "Under RBI's External Benchmark Lending Rate (EBLR) framework, floating home loan rates are linked directly to the Repo Rate. When rates rise, banks usually extend your remaining tenure first to keep the EMI unchanged—so reviewing your schedule or raising EMI voluntarily avoids silent tenure extensions.",
  },
  {
    question: "Fixed vs. Floating Interest Rate — which should I pick?",
    answer:
      "Fixed rates lock in identical EMIs throughout the loan regardless of rate cycles, making them common for shorter Car or Personal loans. Floating rates move with Repo/EBLR benchmarks, carry zero prepayment penalty for individual borrowers, and suit long-term Home loans.",
  },
  {
    question:
      "When does a Balance Transfer to another bank actually make sense?",
    answer:
      "A balance transfer is most rewarding in the first half of your tenure when the interest portion of each EMI is highest. Make sure the net interest savings over your remaining years comfortably exceed the new lender's processing fee, legal charges, and stamp/MODT costs.",
  },
  {
    question: "What happens if I miss an EMI?",
    answer:
      "Missing an EMI triggers NACH bounce charges from your bank plus penal interest from the lender. Even a single 30+ day delinquency reported to CIBIL or other bureaus can drop your credit score sharply and raise borrowing costs on future credit.",
  },
];

export function LoanGuideSection() {
  const [openFaqIndex, setOpenFaqIndex] = React.useState<number | null>(0);
  const baseId = React.useId();

  return (
    <section
      aria-label="Complete Guide to Loans, EMIs and Prepayments"
      className="mt-10 mb-6 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_24px_-10px_rgba(31,58,95,0.1)] dark:border-[#223654] dark:bg-[#111E33]"
    >
      {/* Matching Solid Navy Header Bar (#284B7B matching Loan 1 & Schedule cards) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F3A5F]/40 bg-[#284B7B] px-6 py-4 dark:border-[#284366] dark:bg-[#193152]">
        <div className="flex items-center gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#16A36A] shadow-xs dark:bg-[#111E33] dark:text-[#22C55E]">
            <BookOpen className="size-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
              Indian Borrower&apos;s Guide to Loans, EMIs &amp; Prepayments
            </h2>
            <p className="mt-0.5 text-xs text-slate-200/85">
              Practical benchmarks, reducing-balance math, tax rules, and
              strategies to get debt-free years earlier.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1F3A5F] shadow-xs dark:border dark:border-[#2C466B] dark:bg-[#111E33] dark:text-slate-100">
          Borrower&apos;s Guide
        </span>
      </div>

      {/* Structured Educational Content */}
      <div className="space-y-8 p-6 sm:p-8">
        {/* 1. Formula + Feature Cards */}
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/80 p-5 shadow-sm lg:col-span-7 dark:border-[#223654] dark:bg-[#16263F]/65">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1F3A5F]/10 text-[#1F3A5F] dark:bg-[#16263F] dark:text-[#4F83BA]">
                  <Calculator className="size-4" />
                </span>
                <h3 className="text-base font-extrabold text-[#1F3A5F] dark:text-slate-100">
                  How Reducing-Balance EMI Works
                </h3>
              </div>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Indian banks and housing finance companies calculate EMIs on a{" "}
                <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                  monthly reducing balance
                </strong>
                . Every month, interest is charged only on your remaining unpaid
                principal—never on the original loan amount.
              </p>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Early installments carry a higher interest share; as your balance
                shrinks month by month, principal repayment speeds up naturally.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-slate-200/80 pt-4 sm:grid-cols-3 dark:border-[#223654]">
              <div className="rounded-xl border border-[#1F3A5F]/12 bg-white px-3 py-2.5 dark:border-[#263D5E] dark:bg-[#111E33]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Input 1
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#1F3A5F] dark:text-slate-100">
                  Loan Principal (P)
                </p>
              </div>
              <div className="rounded-xl border border-[#D97706]/20 bg-white px-3 py-2.5 dark:border-amber-500/35 dark:bg-[#111E33]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Input 2
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#D97706] dark:text-amber-400">
                  Interest Rate (R)
                </p>
              </div>
              <div className="rounded-xl border border-[#16A36A]/20 bg-white px-3 py-2.5 dark:border-[#16A36A]/35 dark:bg-[#111E33]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Input 3
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#16A36A] dark:text-[#34D399]">
                  Tenure &hArr; EMI Synced
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#1F3A5F]/15 bg-gradient-to-br from-[#EEF5FC] to-[#F7FAFE] p-5 shadow-sm lg:col-span-5 dark:border-[#263D5E] dark:from-[#16263F] dark:to-[#111E33]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300">
                REDUCING-BALANCE EMI FORMULA
              </p>

              <div className="my-3 rounded-xl border border-[#1F3A5F]/15 bg-white px-4 py-3 text-center font-mono text-sm font-bold text-[#1F3A5F] dark:border-[#263D5E] dark:bg-[#0E192B] dark:text-slate-100">
                EMI = P &times; r &times; (1 + r)&#8319; / ((1 + r)&#8319;
                &minus; 1)
              </div>

              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <li>
                  <strong className="font-bold text-[#1F3A5F] dark:text-slate-100">
                    P
                  </strong>{" "}
                  = Principal Loan Amount (₹)
                </li>
                <li>
                  <strong className="font-bold text-[#1F3A5F] dark:text-slate-100">
                    r
                  </strong>{" "}
                  = Monthly Interest Rate (Annual Rate &divide; 12 &divide; 100)
                </li>
                <li>
                  <strong className="font-bold text-[#1F3A5F] dark:text-slate-100">
                    n
                  </strong>{" "}
                  = Total Monthly Installments (Years &times; 12)
                </li>
              </ul>
            </div>

            <p className="mt-3 border-t border-[#1F3A5F]/10 pt-2.5 text-[11px] font-medium text-[#128556] dark:border-[#223654] dark:text-[#4ADE80]">
              Example: ₹1,00,00,000 at 2% p.a. for 10 years &rarr; ₹92,013/mo
              EMI, ₹10,41,614 total interest.
            </p>
          </div>
        </div>

        {/* Live Tenure ⇄ EMI Sync + Annual Prepayment */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-2xl border border-[#1F3A5F]/12 bg-[#F4F8FC] p-5 shadow-sm dark:border-[#263D5E] dark:bg-[#16263F]/65">
            <div>
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#1F3A5F] shadow-2xs ring-1 ring-[#1F3A5F]/10 dark:bg-[#111E33] dark:text-[#4F83BA] dark:ring-[#263D5E]">
                  <SlidersHorizontal className="size-4" />
                </span>
                <h3 className="text-base font-bold text-[#1F3A5F] dark:text-slate-100">
                  Live Tenure &hArr; EMI Sync
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Adjust{" "}
                <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                  Loan Tenure or Monthly EMI
                </strong>{" "}
                and watch the other recalculate instantly. Slide Tenure to test
                long-term cost, or type the monthly EMI budget you can safely
                afford to see the exact month you become debt-free—with
                automatic protection against below-interest EMI traps.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#1F3A5F]/15 bg-white px-3 py-1 text-xs font-semibold text-[#1F3A5F] dark:border-[#263D5E] dark:bg-[#111E33] dark:text-slate-200">
                <Clock className="size-3" />
                <span>Real-Time Two-Way Sync</span>
              </span>
              <span className="rounded-full border border-[#1F3A5F]/15 bg-white px-3 py-1 text-xs font-semibold text-[#1F3A5F] dark:border-[#263D5E] dark:bg-[#111E33] dark:text-slate-200">
                Interest Floor Safeguard
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#16A36A]/20 bg-[#EFFAF4]/75 p-5 shadow-sm dark:border-[#16A36A]/30 dark:bg-[#0E2623]/75">
            <div>
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#16A36A] shadow-2xs ring-1 ring-[#16A36A]/20 dark:bg-[#111E33] dark:text-[#22C55E] dark:ring-[#16A36A]/30">
                  <TrendingDown className="size-4" />
                </span>
                <h3 className="text-base font-bold text-[#1F3A5F] dark:text-slate-100">
                  Power of Annual Prepayment
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Every rupee paid as an annual prepayment goes{" "}
                <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                  100% directly toward reducing your principal balance
                </strong>
                . Under{" "}
                <strong className="font-semibold text-[#128556] dark:text-[#34D399]">
                  RBI regulations
                </strong>
                , banks and NBFCs cannot charge any prepayment or foreclosure
                penalty on individual floating-rate non-business loans.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#16A36A]/25 bg-white px-3 py-1 text-xs font-semibold text-[#128556] dark:border-[#16A36A]/35 dark:bg-[#111E33] dark:text-[#4ADE80]">
                <ShieldCheck className="size-3" />
                <span>Zero Penalty (Floating Non-Business Loans)</span>
              </span>
              <span className="rounded-full border border-[#16A36A]/25 bg-white px-3 py-1 text-xs font-semibold text-[#128556] dark:border-[#16A36A]/35 dark:bg-[#111E33] dark:text-[#4ADE80]">
                Direct Principal Knockdown
              </span>
            </div>
          </div>
        </div>

        {/* 2. Indian Loan Benchmarks Table */}
        <div>
          <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-[#1F3A5F] dark:text-slate-200">
            Indian Loan Types &amp; Typical Benchmarks
          </h3>
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-[#223654] dark:bg-[#111E33]">
            <div className="w-full overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#1F3A5F]/12 bg-[#F4F8FC] dark:border-[#223654] dark:bg-[#16263F]">
                    <th
                      scope="col"
                      className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                    >
                      Loan Type
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                    >
                      Typical Rate (p.a.)
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                    >
                      Usual Tenure
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                    >
                      Security
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                    >
                      Prepayment Penalty
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#223654]">
                  {LOAN_BENCHMARKS.map((row) => (
                    <tr
                      key={row.loanType}
                      className="odd:bg-white even:bg-[#F9FBFD] dark:odd:bg-[#111E33] dark:even:bg-[#0E192B]"
                    >
                      <td className="whitespace-nowrap px-5 py-3 text-xs font-bold text-[#1F3A5F] sm:text-sm dark:text-slate-100">
                        {row.loanType}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-xs font-semibold text-[#1F3A5F] tabular-nums sm:text-sm dark:text-slate-200">
                        {row.typicalRate}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-xs text-slate-600 tabular-nums sm:text-sm dark:text-slate-300">
                        {row.usualTenure}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-xs text-slate-600 sm:text-sm dark:text-slate-300">
                        {row.security}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                            row.penaltyTone === "emerald"
                              ? "border-[#16A36A]/25 bg-[#EFFAF4] text-[#128556] dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]"
                              : "border-[#D97706]/25 bg-[#FFFBEB] text-[#B45309] dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300"
                          )}
                        >
                          {row.prepaymentPenalty}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-slate-100 bg-[#F8FAFC] px-5 py-2.5 text-[11px] italic text-slate-500 dark:border-[#223654] dark:bg-[#0E192B] dark:text-slate-400">
              Indicative market bands; actual rates depend on lender benchmark
              (EBLR/RLLR) and borrower credit profile.
            </p>
          </div>
        </div>

        {/* 3. Flat Rate vs. Reducing Balance Trap */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#1F3A5F] dark:text-slate-200">
              Flat Rate vs. Reducing Balance Trap
            </h3>
            <span className="rounded-full bg-[#EEF5FC] px-3 py-0.5 text-[11px] font-bold text-[#1F3A5F] tabular-nums dark:border dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200">
              Example: ₹10,00,000 &middot; 5 Years
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/75 p-5 shadow-sm dark:border-[#223654] dark:bg-[#16263F]/65">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Reducing Balance */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#16A36A]/25 border-t-[3px] border-t-[#16A36A] bg-white p-4 shadow-2xs dark:border-[#16A36A]/35 dark:border-t-[#22C55E] dark:bg-[#111E33]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-extrabold text-[#1F3A5F] dark:text-slate-100">
                    <Scale className="size-4 text-[#16A36A] dark:text-[#22C55E]" />
                    <span>10% Reducing Balance</span>
                  </span>
                  <span className="rounded-full border border-[#16A36A]/25 bg-[#EFFAF4] px-2.5 py-0.5 text-[11px] font-bold text-[#128556] dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
                    True Cost
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Standard Bank Loan
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 dark:border-[#223654] dark:bg-[#0E192B]">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Monthly EMI
                    </p>
                    <p className="mt-0.5 text-base font-extrabold text-[#1F3A5F] tabular-nums dark:text-slate-100">
                      ₹21,247
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Total Interest
                    </p>
                    <p className="mt-0.5 text-base font-extrabold text-[#128556] tabular-nums dark:text-[#34D399]">
                      ₹2,74,823
                    </p>
                  </div>
                </div>
              </div>

              {/* Flat Rate */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#D97706]/30 border-t-[3px] border-t-[#D97706] bg-white p-4 shadow-2xs dark:border-amber-500/35 dark:border-t-amber-400 dark:bg-[#111E33]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-extrabold text-[#1F3A5F] dark:text-slate-100">
                    <AlertTriangle className="size-4 text-[#D97706] dark:text-amber-400" />
                    <span>10% Flat Rate</span>
                  </span>
                  <span className="rounded-full border border-[#D97706]/25 bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-bold text-[#B45309] dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300">
                    &approx; 17.3% Effective Reducing Rate
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Dealer / Some Personal Loans
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-[#FFFBEB]/45 p-3 dark:border-amber-500/20 dark:bg-amber-500/10">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Monthly EMI
                    </p>
                    <p className="mt-0.5 text-base font-extrabold text-[#1F3A5F] tabular-nums dark:text-slate-100">
                      ₹25,000
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Total Interest
                    </p>
                    <p className="mt-0.5 text-base font-extrabold text-[#D97706] tabular-nums dark:text-amber-400">
                      ₹5,00,000
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-3.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                Why the huge gap?
              </strong>{" "}
              A flat-rate loan calculates interest on the full original
              principal for every single year—ignoring the principal you have
              already paid back—nearly doubling your real borrowing cost.
            </p>
          </div>
        </div>

        {/* 4. Smart Borrower Playbook (3-Column Visual Cards) */}
        <div>
          <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-[#1F3A5F] dark:text-slate-200">
            Smart Borrower Playbook
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Playbook Card 1: The 40% EMI Rule (FOIR) */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-[#223654] dark:bg-[#111E33]">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF5FC] text-[#1F3A5F] dark:bg-[#16263F] dark:text-[#4F83BA]">
                    <Landmark className="size-4" />
                  </span>
                  <h4 className="text-sm font-extrabold text-[#1F3A5F] dark:text-slate-100">
                    The 40% EMI Rule (FOIR)
                  </h4>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Keep all combined EMIs under{" "}
                  <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                    35%–40% of net monthly take-home pay
                  </strong>{" "}
                  so emergencies and SIP goals never stall.
                </p>
              </div>

              <div className="mt-4 space-y-2">
                <div
                  aria-label="FOIR EMI-to-income zones"
                  className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#16263F]"
                >
                  <div
                    className="h-full bg-[#16A36A]"
                    style={{ width: "35%" }}
                    title="Safe Zone (<35%)"
                  />
                  <div
                    className="h-full bg-[#D97706]"
                    style={{ width: "20%" }}
                    title="Caution (35%-45%)"
                  />
                  <div
                    className="h-full bg-[#475569]"
                    style={{ width: "45%" }}
                    title="Over-Leveraged (>50%)"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1 text-[10.5px] font-semibold">
                  <span className="text-[#128556] dark:text-[#34D399]">
                    Safe (&lt;35%)
                  </span>
                  <span className="text-[#B45309] dark:text-amber-300">
                    Caution (35–45%)
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    Over (&gt;50%)
                  </span>
                </div>
              </div>
            </div>

            {/* Playbook Card 2: The 1 Extra EMI Strategy */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#16A36A]/25 bg-gradient-to-b from-[#EFFAF4]/80 to-white p-5 shadow-sm dark:border-[#16A36A]/35 dark:from-[#0E2623]/80 dark:to-[#111E33]">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#16A36A]/15 text-[#128556] dark:bg-[#16A36A]/20 dark:text-[#4ADE80]">
                    <Sparkles className="size-4" />
                  </span>
                  <h4 className="text-sm font-extrabold text-[#1F3A5F] dark:text-slate-100">
                    The 1 Extra EMI Strategy
                  </h4>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Prepaying just{" "}
                  <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                    one extra EMI per year
                  </strong>{" "}
                  on a 20-year ~8.5% loan chips straight off principal without
                  straining monthly cash flow.
                </p>
              </div>

              <div className="mt-4 rounded-xl border border-[#16A36A]/25 bg-white px-3.5 py-2.5 dark:border-[#16A36A]/35 dark:bg-[#16263F]">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                  Typical Payoff Impact
                </p>
                <p className="mt-0.5 text-lg font-extrabold text-[#16A36A] tabular-nums dark:text-[#34D399]">
                  3+ Years Saved
                </p>
              </div>
            </div>

            {/* Playbook Card 3: CIBIL Score Impact */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-[#223654] dark:bg-[#111E33]">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF5FC] text-[#1F3A5F] dark:bg-[#16263F] dark:text-[#4F83BA]">
                    <Award className="size-4" />
                  </span>
                  <h4 className="text-sm font-extrabold text-[#1F3A5F] dark:text-slate-100">
                    CIBIL Score Impact
                  </h4>
                </div>
                <div className="space-y-2">
                  {CIBIL_TIERS.map((tier) => (
                    <div
                      key={tier.range}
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
                        {tier.range}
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

        {/* 5. Hidden Costs & Indian Tax Benefits */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Left Card: Costs Beyond Your EMI */}
          <div className="rounded-2xl border border-slate-200/80 border-t-[3px] border-t-[#D97706] bg-white p-5 shadow-sm dark:border-[#223654] dark:border-t-amber-400 dark:bg-[#111E33]">
            <div className="mb-3.5 flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#D97706]/12 text-[#D97706] dark:bg-amber-500/15 dark:text-amber-400">
                <FileWarning className="size-4" />
              </span>
              <h3 className="text-base font-extrabold text-[#1F3A5F] dark:text-slate-100">
                Costs Beyond Your EMI
              </h3>
            </div>

            <ul className="space-y-2.5">
              {HIDDEN_COSTS.map((cost) => (
                <li key={cost.label} className="flex items-start gap-2.5 text-xs">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#D97706] dark:bg-amber-400"
                  />
                  <span className="leading-relaxed text-slate-600 dark:text-slate-300">
                    <strong className="font-bold text-[#1F3A5F] dark:text-slate-100">
                      {cost.label}:
                    </strong>{" "}
                    {cost.detail}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Card: Loan Tax Benefits — India */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 border-t-[3px] border-t-[#16A36A] bg-white p-5 shadow-sm dark:border-[#223654] dark:border-t-[#22C55E] dark:bg-[#111E33]">
            <div>
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#16A36A]/12 text-[#16A36A] dark:bg-[#16A36A]/15 dark:text-[#34D399]">
                    <Receipt className="size-4" />
                  </span>
                  <h3 className="text-base font-extrabold text-[#1F3A5F] dark:text-slate-100">
                    Loan Tax Benefits &mdash; India
                  </h3>
                </div>
                <span className="rounded-full border border-[#16A36A]/25 bg-[#EFFAF4] px-2.5 py-0.5 text-[11px] font-bold text-[#128556] dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
                  Old Tax Regime
                </span>
              </div>

              <ul className="space-y-2.5">
                {TAX_BENEFITS.map((item) => (
                  <li
                    key={item.section}
                    className="flex items-start gap-2.5 text-xs"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#16A36A] dark:bg-[#22C55E]"
                    />
                    <span className="leading-relaxed text-slate-600 dark:text-slate-300">
                      <strong className="font-bold text-[#128556] dark:text-[#34D399]">
                        {item.section}:
                      </strong>{" "}
                      {item.benefit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-4 border-t border-slate-100 pt-2.5 text-[11px] italic text-slate-500 dark:border-[#223654] dark:text-slate-400">
              Standard deductions under 80C, 80E, and self-occupied 24(b) apply
              under the Old Tax Regime.
            </p>
          </div>
        </div>

        {/* 6. Expanded Borrower FAQs */}
        <div>
          <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-[#1F3A5F] dark:text-slate-200">
            Frequently Asked Questions
          </h3>
          <div className="space-y-2.5">
            {LOAN_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              const triggerId = `${baseId}-faq-btn-${idx}`;
              const panelId = `${baseId}-faq-panel-${idx}`;

              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-xl border border-slate-200/90 bg-white transition-colors hover:border-[#16A36A]/40 dark:border-[#223654] dark:bg-[#16263F]/65 dark:hover:border-[#22C55E]/50"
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
                        isOpen && "rotate-180 text-[#16A36A] dark:text-[#34D399]"
                      )}
                    />
                  </button>

                  {isOpen ? (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className="border-t border-slate-100 bg-[#F8FAFC]/60 px-5 py-3.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:border-[#223654] dark:bg-[#0E192B]/70 dark:text-slate-300"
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
  );
}
