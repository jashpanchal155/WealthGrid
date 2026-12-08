"use client";

import * as React from "react";
import {
  AlertCircle,
  BookOpen,
  Calculator,
  ChevronDown,
  Clock,
  Landmark,
  Layers,
  Percent,
  PiggyBank,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import { cn } from "cn";

interface WhySipFeature {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: "navy" | "emerald";
}

interface ComparisonRow {
  parameter: string;
  sip: string;
  lumpsum: string;
}

interface ChecklistItem {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface FaqItem {
  question: string;
  answer: string;
}

const MUTUAL_FUND_TAGS = ["Equity Funds", "Debt Funds", "Hybrid Funds"] as const;
const SIP_HABIT_TAGS = [
  "Fixed Monthly Habit",
  "Auto-Debited",
  "Flexible Tenure",
] as const;

const WHY_SIP_FEATURES: WhySipFeature[] = [
  {
    title: "Rupee Cost Averaging",
    description:
      "Buying for a fixed amount every month automatically gets you more units when markets dip and fewer when markets peak—averaging out your cost over time without needing to time the market.",
    icon: Scale,
    tone: "navy",
  },
  {
    title: "Power of Compounding",
    description:
      "Returns earned on earlier installments stay invested and earn returns of their own. Staying invested for 10–20 years turns modest monthly amounts into a substantial corpus.",
    icon: TrendingUp,
    tone: "emerald",
  },
  {
    title: "Low Entry & Discipline",
    description:
      "You don't need a large lump sum to begin. Automating monthly contributions removes emotional decision-making and builds a consistent saving habit.",
    icon: PiggyBank,
    tone: "navy",
  },
  {
    title: "Flexibility & Step-Up",
    description:
      "You can pause, modify, or stop an SIP anytime without AMC lock-in (except ELSS tax-saver funds' 3-year lock-in per installment), or enable an Annual Step-Up to raise your SIP as your income grows.",
    icon: SlidersHorizontal,
    tone: "emerald",
  },
];

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    parameter: "Best Suited For",
    sip: "Salaried earners & regular monthly savers",
    lumpsum: "Investors with idle surplus or windfall capital",
  },
  {
    parameter: "Market Timing Risk",
    sip: "Lower — spread across market cycles via averaging",
    lumpsum: "Higher — depends heavily on entry valuation",
  },
  {
    parameter: "Starting Amount",
    sip: "Very low (typically ₹100 – ₹500/month)",
    lumpsum: "Usually higher one-time capital",
  },
  {
    parameter: "Discipline & Habit",
    sip: "Automated monthly investing",
    lumpsum: "Requires manual timing and conviction",
  },
];

const REALITY_CHECKLIST: ChecklistItem[] = [
  {
    title: "Returns Are Market-Linked, Not Guaranteed",
    description:
      "Unlike Fixed Deposits, mutual fund returns fluctuate with market performance. The calculator's expected return rate is an assumption for planning, not an assured payout.",
    icon: AlertCircle,
  },
  {
    title: "Expense Ratio & Exit Load",
    description:
      "Every mutual fund charges a small annual Expense Ratio (already reflected in daily NAV) for managing the fund, and some schemes charge an Exit Load (commonly ~1%) if redeemed within a short window like 1 year.",
    icon: Percent,
  },
  {
    title: "Direct vs. Regular Plans",
    description:
      "Direct plans are bought without distributor commissions and carry a lower expense ratio than Regular plans, which can noticeably improve long-term compounded returns.",
    icon: ShieldCheck,
  },
  {
    title: "Taxation & Time Horizon",
    description:
      "Mutual fund gains are subject to Capital Gains Tax (STCG or LTCG) depending on the fund category (equity vs. debt) and your holding period. Equity SIPs generally work best with a 5+ year horizon to smooth out short-term volatility.",
    icon: Clock,
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Can I pause, increase, or stop my SIP anytime?",
    answer:
      "Yes. Open-ended mutual fund SIPs can be paused, modified, or canceled anytime without penalty from the fund house. Note that in ELSS (tax-saving) funds, each individual SIP installment has a mandatory 3-year lock-in before redemption.",
  },
  {
    question: "What happens if I miss an SIP installment?",
    answer:
      "Mutual fund houses do not charge a penalty for a missed SIP; you simply don't receive units for that month, and your existing investments continue compounding. However, your bank may charge an auto-debit bounce fee for insufficient balance, and 3 consecutive misses typically auto-cancel the SIP mandate.",
  },
  {
    question: "Is an SIP completely risk-free?",
    answer:
      "No. Because SIPs invest in mutual funds, they carry market risk depending on the underlying asset class (equity funds are more volatile than debt funds). Rupee cost averaging and a long holding period help manage—not eliminate—volatility.",
  },
  {
    question: "What is an Annual Step-Up SIP?",
    answer:
      "A Step-Up (or Top-Up) SIP automatically increases your monthly contribution by a fixed rupee amount (such as ₹500 or ₹1,000) every year. It aligns your investments with annual salary increments and significantly accelerates your final corpus.",
  },
  {
    question: "Should I invest in one SIP or multiple mutual funds?",
    answer:
      "Diversifying across 2–4 well-chosen funds (for example, combining a large-cap/index core with a mid-cap or flexi-cap fund) can balance stability and growth. Avoid over-diversifying into too many overlapping funds—use WealthGrid's multi-SIP rows above to plan a clean portfolio.",
  },
];

export function SipGuideSection() {
  const [openFaqIndex, setOpenFaqIndex] = React.useState<number | null>(0);
  const baseId = React.useId();

  return (
    <section
      aria-label="Complete Guide to Mutual Funds and SIPs"
      className="mt-10 mb-6 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_24px_-10px_rgba(31,58,95,0.1)] dark:border-[#223654] dark:bg-[#111E33]"
    >
      {/* Matching Solid Navy Header Bar (#284B7B matching SIP 1 & Schedule cards) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F3A5F]/40 bg-[#284B7B] px-6 py-4 dark:border-[#284366] dark:bg-[#193152]">
        <div className="flex items-center gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#16A36A] shadow-xs dark:bg-[#111E33] dark:text-[#22C55E]">
            <BookOpen className="size-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
              Complete Guide to Mutual Funds &amp; SIPs
            </h2>
            <p className="mt-0.5 text-xs text-slate-200/85">
              Everything you need to know to understand mutual funds, SIP
              compounding, and how to use this calculator.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1F3A5F] shadow-xs dark:border dark:border-[#2C466B] dark:bg-[#111E33] dark:text-slate-100">
          Beginner&apos;s Guide
        </span>
      </div>

      {/* Structured Educational Content */}
      <div className="space-y-8 p-6 sm:p-8">
        {/* Block 1 — The Basics */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Card 1: What Are Mutual Funds? */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#1F3A5F]/12 bg-[#F4F8FC] p-5 dark:border-[#263D5E] dark:bg-[#16263F]/65">
            <div>
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#1F3A5F] shadow-2xs ring-1 ring-[#1F3A5F]/10 dark:bg-[#111E33] dark:text-[#4F83BA] dark:ring-[#263D5E]">
                  <Landmark className="size-4" />
                </span>
                <h3 className="text-base font-bold text-[#1F3A5F] dark:text-slate-100">
                  What Are Mutual Funds?
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                A mutual fund pools money from many investors and invests it
                across diversified assets like stocks (equity), bonds (debt), or
                both (hybrid). In India, mutual funds are managed by
                professional fund managers at Asset Management Companies (AMCs)
                and regulated by{" "}
                <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                  SEBI
                </strong>{" "}
                (Securities and Exchange Board of India). When you invest, you
                are allotted fund{" "}
                <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                  units
                </strong>{" "}
                based on the scheme&apos;s daily{" "}
                <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                  NAV
                </strong>{" "}
                (Net Asset Value).
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {MUTUAL_FUND_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#1F3A5F]/15 bg-white px-3 py-1 text-xs font-semibold text-[#1F3A5F] dark:border-[#263D5E] dark:bg-[#111E33] dark:text-slate-200"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Card 2: What Is an SIP? */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#16A36A]/20 bg-[#EFFAF4]/75 p-5 dark:border-[#16A36A]/30 dark:bg-[#0E2623]/75">
            <div>
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#16A36A] shadow-2xs ring-1 ring-[#16A36A]/20 dark:bg-[#111E33] dark:text-[#22C55E] dark:ring-[#16A36A]/30">
                  <Layers className="size-4" />
                </span>
                <h3 className="text-base font-bold text-[#1F3A5F] dark:text-slate-100">
                  What Is an SIP (Systematic Investment Plan)?
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                An SIP is{" "}
                <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                  not a separate financial product
                </strong>
                —it is a disciplined{" "}
                <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                  method of investing
                </strong>{" "}
                in a mutual fund. Instead of investing a large amount at once,
                you invest a fixed amount at regular intervals (usually monthly,
                starting from as low as ₹100–₹500). Your chosen amount is
                auto-debited on a fixed date and buys units at that day&apos;s
                NAV, steadily building wealth over time.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {SIP_HABIT_TAGS.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#16A36A]/25 bg-white px-3 py-1 text-xs font-semibold text-[#128556] dark:border-[#16A36A]/35 dark:bg-[#111E33] dark:text-[#4ADE80]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Block 2 — Why Choose an SIP? */}
        <div>
          <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-[#1F3A5F] dark:text-slate-200">
            Why Choose an SIP?
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_SIP_FEATURES.map((feature) => {
              const Icon = feature.icon;
              const isEmerald = feature.tone === "emerald";
              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-[#223654] dark:bg-[#16263F]/65"
                >
                  <span
                    className={cn(
                      "mb-3 flex h-9 w-9 items-center justify-center rounded-lg",
                      isEmerald
                        ? "bg-[#EFFAF4] text-[#16A36A] dark:bg-[#16A36A]/15 dark:text-[#34D399]"
                        : "bg-[#EEF5FC] text-[#1F3A5F] dark:bg-[#16263F] dark:text-[#4F83BA]"
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <h4 className="text-sm font-bold text-[#1F3A5F] dark:text-slate-100">
                    {feature.title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Block 3 — What Is an SIP Calculator & Standard Math Formula */}
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/80 p-5 lg:col-span-7 dark:border-[#223654] dark:bg-[#16263F]/65">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#16A36A]/12 text-[#16A36A] dark:bg-[#16A36A]/15 dark:text-[#34D399]">
                  <Calculator className="size-4" />
                </span>
                <h3 className="text-base font-extrabold text-[#1F3A5F] dark:text-slate-100">
                  What Is an SIP Calculator?
                </h3>
              </div>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                An SIP calculator estimates the future maturity value of your
                periodic mutual fund investments based on three core inputs:{" "}
                <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                  Monthly Investment
                </strong>
                ,{" "}
                <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                  Expected Annual Return
                </strong>
                , and{" "}
                <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                  Time Period
                </strong>
                , plus optional{" "}
                <strong className="font-semibold text-[#128556] dark:text-[#34D399]">
                  Annual Step-Up
                </strong>
                .
              </p>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                WealthGrid goes beyond basic single-fund calculators by letting
                you model{" "}
                <strong className="font-semibold text-[#1F3A5F] dark:text-slate-100">
                  multiple mutual funds together
                </strong>{" "}
                with different return expectations and tenures—giving you both
                per-fund projections and your combined portfolio trajectory in
                real time.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-slate-200/80 pt-4 sm:grid-cols-3 dark:border-[#223654]">
              <div className="rounded-xl border border-[#1F3A5F]/12 bg-white px-3 py-2.5 dark:border-[#263D5E] dark:bg-[#111E33]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Input 1
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#1F3A5F] dark:text-slate-100">
                  Monthly SIP (₹)
                </p>
              </div>
              <div className="rounded-xl border border-[#16A36A]/20 bg-white px-3 py-2.5 dark:border-[#16A36A]/35 dark:bg-[#111E33]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Input 2
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#16A36A] dark:text-[#34D399]">
                  Expected Return (%)
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 dark:border-[#263D5E] dark:bg-[#111E33]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Input 3
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#1F3A5F] dark:text-slate-100">
                  Tenure + Step-Up
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#1F3A5F]/15 bg-gradient-to-br from-[#EEF5FC] to-[#F7FAFE] p-5 lg:col-span-5 dark:border-[#263D5E] dark:from-[#16263F] dark:to-[#111E33]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300">
                STANDARD SIP FORMULA
              </p>

              <div className="my-3 rounded-xl border border-[#1F3A5F]/15 bg-white px-4 py-3 text-center font-mono text-sm font-bold text-[#1F3A5F] dark:border-[#263D5E] dark:bg-[#0E192B] dark:text-slate-100">
                M = P &times; [((1 + i)&#8319; &minus; 1) / i] &times; (1 + i)
              </div>

              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <li>
                  <strong className="font-bold text-[#1F3A5F] dark:text-slate-100">
                    M
                  </strong>{" "}
                  = Estimated Maturity Value
                </li>
                <li>
                  <strong className="font-bold text-[#1F3A5F] dark:text-slate-100">
                    P
                  </strong>{" "}
                  = Monthly SIP Investment (₹)
                </li>
                <li>
                  <strong className="font-bold text-[#1F3A5F] dark:text-slate-100">
                    i
                  </strong>{" "}
                  = Monthly Rate of Return (Annual Rate &divide; 12 &divide; 100)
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
              Example: ₹5,000/month at 12% p.a. for 10 years &rarr; ₹6,00,000
              invested, ₹5,61,695 est. returns, ₹11,61,695 total value.
            </p>
          </div>
        </div>

        {/* Block 4 — SIP vs. Lumpsum Comparison Table */}
        <div>
          <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-[#1F3A5F] dark:text-slate-200">
            SIP vs. Lumpsum: Which Fits You?
          </h3>
          <div className="overflow-hidden rounded-xl border border-slate-200/90 dark:border-[#223654]">
            <div className="w-full overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#1F3A5F]/12 bg-[#F4F8FC] dark:border-[#223654] dark:bg-[#16263F]">
                    <th
                      scope="col"
                      className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                    >
                      Parameter
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#128556] dark:text-[#34D399]"
                    >
                      SIP (Systematic)
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                    >
                      Lumpsum (One-Time)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#223654]">
                  {COMPARISON_ROWS.map((row) => (
                    <tr
                      key={row.parameter}
                      className="odd:bg-white even:bg-[#F9FBFD] dark:odd:bg-[#111E33] dark:even:bg-[#0E192B]"
                    >
                      <td className="px-5 py-3 text-xs font-bold text-[#1F3A5F] sm:text-sm dark:text-slate-100">
                        {row.parameter}
                      </td>
                      <td className="px-5 py-3 text-xs font-medium text-[#128556] sm:text-sm dark:text-[#34D399]">
                        {row.sip}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-600 sm:text-sm dark:text-slate-300">
                        {row.lumpsum}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Block 5 — Key Things to Know Before Starting */}
        <div>
          <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-[#1F3A5F] dark:text-slate-200">
            Important Things to Keep in Mind
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {REALITY_CHECKLIST.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 dark:border-[#223654] dark:bg-[#16263F]/65"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 bg-white text-[#1F3A5F] dark:border-[#263D5E] dark:bg-[#111E33] dark:text-[#4F83BA]">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-[#1F3A5F] dark:text-slate-100">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Block 6 — Frequently Asked Questions */}
        <div>
          <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-[#1F3A5F] dark:text-slate-200">
            Frequently Asked Questions
          </h3>
          <div className="space-y-2.5">
            {FAQ_ITEMS.map((faq, idx) => {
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
