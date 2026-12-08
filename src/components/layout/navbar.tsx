"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Home,
  Loader2,
  LogIn,
  LogOut,
  User,
} from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeProvider";
import { CircularGrowthLogo } from "@/components/brand/logo";
import { clearGuestCookie, hasGuestCookieClient } from "@/lib/auth/guest";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";

export interface NavbarUser {
  fullName: string | null;
  email: string | null;
}

interface NavbarProps {
  initialUser?: NavbarUser | null;
  initialIsGuest?: boolean;
}

function getDisplayName(user: NavbarUser | null | undefined): string {
  if (!user) return "Account";
  const fullName = user.fullName?.trim();
  if (fullName) return fullName;
  if (user.email) return user.email.split("@")[0] ?? user.email;
  return "User";
}

function getUserInitials(user: NavbarUser | null | undefined): string {
  if (!user) return "WG";
  const fullName = user.fullName?.trim();
  if (fullName) {
    const parts = fullName.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return fullName.slice(0, 2).toUpperCase();
  }
  const email = user.email?.trim();
  if (email) {
    return email.slice(0, 2).toUpperCase();
  }
  return "WG";
}

export function Navbar({
  initialUser,
  initialIsGuest = false,
}: NavbarProps) {
  const router = useRouter();
  const [clientUser, setClientUser] = React.useState<
    NavbarUser | null | undefined
  >(undefined);
  const [clientIsGuest, setClientIsGuest] = React.useState<boolean | undefined>(
    undefined
  );
  const [isSigningOut, setIsSigningOut] = React.useState(false);

  const user = clientUser !== undefined ? clientUser : (initialUser ?? null);
  const isGuest =
    clientIsGuest !== undefined ? clientIsGuest : initialIsGuest;

  React.useEffect(() => {
    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      return;
    }

    let isMounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!isMounted) return;
      if (data.user) {
        const metaName = data.user.user_metadata?.full_name;
        setClientUser({
          fullName: typeof metaName === "string" ? metaName : null,
          email: data.user.email ?? null,
        });
        setClientIsGuest(false);
      } else {
        setClientUser(null);
        setClientIsGuest(hasGuestCookieClient());
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      if (session?.user) {
        const metaName = session.user.user_metadata?.full_name;
        setClientUser({
          fullName: typeof metaName === "string" ? metaName : null,
          email: session.user.email ?? null,
        });
        setClientIsGuest(false);
      } else {
        setClientUser(null);
        setClientIsGuest(hasGuestCookieClient());
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  function handleGuestSignIn() {
    clearGuestCookie();
    setClientIsGuest(false);
    router.push("/login");
    router.refresh();
  }

  async function handleLogout() {
    setIsSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } finally {
      clearGuestCookie();
      setIsSigningOut(false);
      router.push("/login");
      router.refresh();
    }
  }

  const displayName = getDisplayName(user);
  const initials = getUserInitials(user);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1F3A5F] bg-[#284B7B] dark:border-[#1E324F] dark:bg-[#0E1B2E]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-5 sm:gap-8">
          <Link
            href="/"
            className="rounded-2xl bg-white px-4 py-1.5 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 dark:border dark:border-[#243B5E] dark:bg-[#111E33]"
          >
            <CircularGrowthLogo size="md" />
          </Link>

          <nav aria-label="Main navigation" className="flex items-center">
            <Link
              href="/"
              className="group inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white px-3.5 py-1.5 text-sm font-semibold text-[#1F3A5F] shadow-xs transition-all duration-200 ease-out will-change-transform hover:-translate-y-0.5 hover:scale-[1.03] hover:bg-slate-50 hover:shadow-[0_8px_18px_-6px_rgba(15,23,42,0.28)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 motion-reduce:transition-none motion-reduce:hover:transform-none dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-100 dark:hover:bg-[#1E3354] dark:hover:shadow-[0_8px_20px_-6px_rgba(0,0,0,0.45)]"
            >
              <Home className="size-4 text-[#16A36A] transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:transform-none dark:text-[#34D399]" />
              <span>Home</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          {!user && isGuest ? (
            <div className="flex items-center gap-2">
              <span className="hidden items-center rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-medium text-white/90 sm:inline-flex">
                Guest
              </span>
              <button
                type="button"
                onClick={handleGuestSignIn}
                className="inline-flex cursor-pointer items-center rounded-full bg-[#16A36A] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#15803D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                Sign In
              </button>
            </div>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="group flex items-center gap-2.5 rounded-full border border-[#16A36A]/45 bg-[#1F3A5F] py-1.5 pr-3.5 pl-1.5 text-white shadow-[0_6px_18px_-6px_rgba(31,58,95,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#162B47] hover:shadow-[0_8px_22px_-6px_rgba(22,163,106,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A36A]/50 dark:border-[#263D5E] dark:bg-[#16263F] dark:hover:bg-[#1E3354]"
                  />
                }
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#16A36A] text-xs font-bold text-white ring-2 ring-white/20">
                  {displayName.toUpperCase() === initials ? (
                    <User className="size-3.5" />
                  ) : (
                    initials
                  )}
                </span>
                <span className="hidden max-w-[140px] truncate text-sm font-semibold tracking-wide text-white sm:inline">
                  {displayName}
                </span>
                <ChevronDown className="size-3.5 shrink-0 text-emerald-300 transition-transform duration-200 group-hover:translate-y-0.5" />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-64 p-1.5"
              >
                {user ? (
                  <>
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="px-2 py-1.5">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {displayName}
                        </p>
                        {user.email ? (
                          <p className="truncate text-xs font-normal text-muted-foreground">
                            {user.email}
                          </p>
                        ) : null}
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      disabled={isSigningOut}
                      onClick={handleLogout}
                      className="cursor-pointer gap-2 rounded-md px-2 py-2 text-sm"
                    >
                      {isSigningOut ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <LogOut className="size-4" />
                      )}
                      <span>{isSigningOut ? "Logging out..." : "Log out"}</span>
                    </DropdownMenuItem>
                  </>
                ) : (
                  <DropdownMenuItem
                    render={<Link href="/login" />}
                    className="cursor-pointer gap-2 rounded-md px-2 py-2 text-sm"
                  >
                    <LogIn className="size-4 text-muted-foreground" />
                    <span>Log in</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}
