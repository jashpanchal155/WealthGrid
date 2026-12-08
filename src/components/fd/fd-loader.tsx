import { connection } from "next/server";
import { getSavedFdPlans } from "@/app/fd/actions";
import { FdWorkspace } from "@/components/fd/fd-workspace";
import { createClient } from "@/lib/supabase/server";

/**
 * Request-time Server Component wrapper that loads saved FD portfolios
 * only for authenticated users (skipping DB calls in Guest Mode).
 */
export async function FdLoader() {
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
    return <FdWorkspace initialSavedPlans={[]} isGuest={true} />;
  }

  const result = await getSavedFdPlans();

  return <FdWorkspace initialSavedPlans={result.data ?? []} isGuest={false} />;
}
