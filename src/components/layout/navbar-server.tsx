import { cookies } from "next/headers";
import { connection } from "next/server";
import { Navbar, type NavbarUser } from "@/components/layout/navbar";
import {
  WEALTHGRID_GUEST_COOKIE,
  WEALTHGRID_GUEST_COOKIE_VALUE,
} from "@/lib/auth/guest";
import { createClient } from "@/lib/supabase/server";

/**
 * Server Component wrapper that reads the authenticated Supabase user
 * (or Guest Mode session cookie) so the Navbar renders without a loading flash.
 */
export async function NavbarServer() {
  await connection();

  let initialUser: NavbarUser | null = null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const metaName = user.user_metadata?.full_name;
      initialUser = {
        fullName: typeof metaName === "string" ? metaName : null,
        email: user.email ?? null,
      };
    }
  } catch {
    initialUser = null;
  }

  let initialIsGuest = false;
  if (!initialUser) {
    try {
      const cookieStore = await cookies();
      initialIsGuest =
        cookieStore.get(WEALTHGRID_GUEST_COOKIE)?.value ===
        WEALTHGRID_GUEST_COOKIE_VALUE;
    } catch {
      initialIsGuest = false;
    }
  }

  return <Navbar initialUser={initialUser} initialIsGuest={initialIsGuest} />;
}
