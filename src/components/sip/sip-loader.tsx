import { connection } from "next/server";
import { getSavedSipPlans } from "@/app/sip/actions";
import { SipWorkspace } from "@/components/sip/sip-workspace";
import { createClient } from "@/lib/supabase/server";

/**
 * Request-time Server Component wrapper that loads saved SIP portfolios
 * only for authenticated users (skipping DB calls in Guest Mode).
 */
export async function SipLoader() {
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
    return <SipWorkspace initialSavedPlans={[]} isGuest={true} />;
  }

  const result = await getSavedSipPlans();

  return <SipWorkspace initialSavedPlans={result.data ?? []} isGuest={false} />;
}
