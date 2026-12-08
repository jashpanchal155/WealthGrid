import { connection } from "next/server";
import { listSavedPlans } from "@/app/actions/saved-plans";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

/**
 * Dynamic Server Component wrapper that loads the user's saved plans
 * at request time so the Dashboard renders with initial plans hydrated.
 */
export async function DashboardLoader() {
  await connection();
  const result = await listSavedPlans();

  return <DashboardShell initialPlans={result.data ?? []} />;
}
