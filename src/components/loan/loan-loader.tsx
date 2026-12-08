import { connection } from "next/server";
import { getSavedLoanPlans } from "@/app/loan/actions";
import { LoanWorkspace } from "@/components/loan/loan-workspace";
import { createClient } from "@/lib/supabase/server";

/**
 * Request-time Server Component wrapper that loads saved Loan plans
 * only for authenticated users (skipping DB calls in Guest Mode).
 */
export async function LoanLoader() {
  await connection();

  let isGuest = true;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isGuest = !user;
  } catch {
    isGuest = true;
  }

  if (isGuest) {
    return <LoanWorkspace initialSavedPlans={[]} isGuest={true} />;
  }

  const result = await getSavedLoanPlans();

  return (
    <LoanWorkspace initialSavedPlans={result.data ?? []} isGuest={false} />
  );
}
