# WealthGrid — Personal Finance & FD Planning

**WealthGrid** is a full-stack personal finance planning platform built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, `Decimal.js`, Recharts, and Supabase.

Its current core modules focus on **Indian Fixed Deposit (FD) & Laddering Planning**, built on a modular architecture ready to expand into additional personal finance calculators (such as SIPs, Loans, and Goal Planning).

---

## Core Modules & Features

- **FD Calculator (Independent Multi-Deposit Comparison)**
  - Add and manage multiple Fixed Deposit cards dynamically (`useFieldArray` + `Zod` validation).
  - Supports **Cumulative (Compound Interest)** and **Non-cumulative (Simple Interest / Periodic Payout)** deposits across `Monthly`, `Quarterly`, `Half-yearly`, and `Annually` frequencies.
  - Supports fractional durations in **Years** or **Months**, with live Indian Rupee (`en-IN` lakh/crore) previews.
  - Displays a 4-card Portfolio KPI Row, **Side-by-Side Comparison Table** (highlighting the highest effective annual yield), and a **Year-by-Year Growth Schedule Table**.
- **FD Laddering Planner**
  - Configure `2–10` staggered ladder rungs (`Every 6 Months`, `Every 1 Year`, or `Every 2 Years`) with editable Indian bank slab rates.
  - Choose **Equal Split** (exact paisa-accurate allocation) or **Custom Amounts**, and toggle between **Cash Out on Maturity** vs. **Auto-Reinvest Until Final Maturity**.
  - Compares ladder returns directly against a **Single Lump-Sum FD** at the longest rung's tenure and rate to quantify the liquidity vs. return trade-off.
- **Decoupled `Decimal.js` Precision Engine**
  - All monetary math lives purely in `src/lib/finance/` (`precision: 28`, `ROUND_HALF_UP`), isolated from React UI components and verified by Vitest unit tests.
- **Interactive Recharts Visualizations**
  - Stacked **Principal vs. Interest Breakdown** chart, multi-deposit **Growth Over Time** timeline, and **Maturity & Liquidity Timeline** bar chart with `en-IN` compact axes and custom hover tooltips.
- **Supabase Authentication & Saved Plans Persistence**
  - Email/password login, signup, password recovery (`/forgot-password` & `/reset-password`), SSR session refresh (`src/proxy.ts`), and route protection.
  - Save, list, reload (hydrating inputs and recalculating fresh via `Decimal.js`), and delete plans backed by PostgreSQL + Row-Level Security (`public.saved_plans`).

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Cache Components)
- **Language:** TypeScript & React 19
- **Styling & UI:** Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide React
- **Forms & Validation:** React Hook Form, Zod, `@hookform/resolvers`
- **Financial Math & Testing:** `Decimal.js`, Vitest
- **Charts:** Recharts
- **Backend & Auth:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`)

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Supabase project URL and publishable/anon key:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key-here
   # Legacy fallback supported:
   # NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-anon-key-here
   ```
   > `.env.local` is ignored by `.gitignore` and should never be committed.

3. **Set up the Supabase database table & RLS policies:**
   Run the SQL below in your Supabase SQL Editor.

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   *(On Windows, you can also double-click `start.bat` to boot the dev server and open `http://localhost:3000` automatically.)*

---

## Supabase Database Schema & RLS

Run this SQL in your Supabase project's **SQL Editor**:

```sql
create table if not exists public.saved_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 80),
  mode text not null check (mode in ('independent', 'laddering', 'sip', 'loan', 'fd')),
  payload jsonb not null,
  summary_principal numeric(18, 2) not null default 0,
  summary_interest numeric(18, 2) not null default 0,
  summary_maturity numeric(18, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_saved_plans_user_created
  on public.saved_plans (user_id, created_at desc);

alter table public.saved_plans enable row level security;

-- Grants for authenticated Supabase API roles
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.saved_plans to authenticated;

-- Row-Level Security Policies
create policy "Users can view their own saved plans"
  on public.saved_plans
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own saved plans"
  on public.saved_plans
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own saved plans"
  on public.saved_plans
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own saved plans"
  on public.saved_plans
  for delete
  to authenticated
  using (auth.uid() = user_id);
```

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm test` | Run Vitest financial engine & helper unit tests |
| `npm run lint` | Run ESLint across the codebase |
| `npx tsc --noEmit` | Run strict TypeScript type-checking |
| `npm run build` | Create an optimized production build |

---

## Disclaimer

All calculations are estimates for educational and planning purposes only, not guaranteed bank quotations. Actual bank payouts may vary based on bank-specific day-count rules and TDS.
