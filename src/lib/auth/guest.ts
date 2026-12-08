export const WEALTHGRID_GUEST_COOKIE = "wealthgrid_guest";
export const WEALTHGRID_GUEST_COOKIE_VALUE = "1";
export const WEALTHGRID_GUEST_TAB_KEY = "wealthgrid_guest_tab";

/**
 * Sets both the tab-scoped sessionStorage flag and session-only cookie
 * (`wealthgrid_guest=1` with no Max-Age/Expires) for Guest Mode.
 */
export function enableGuestCookie(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      WEALTHGRID_GUEST_TAB_KEY,
      WEALTHGRID_GUEST_COOKIE_VALUE
    );
  } catch {
    // Ignore storage access errors.
  }
  document.cookie = `${WEALTHGRID_GUEST_COOKIE}=${WEALTHGRID_GUEST_COOKIE_VALUE}; path=/; SameSite=Lax`;
}

/**
 * Clears both the tab-scoped guest flag and session cookie.
 */
export function clearGuestCookie(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(WEALTHGRID_GUEST_TAB_KEY);
  } catch {
    // Ignore storage access errors.
  }
  document.cookie = `${WEALTHGRID_GUEST_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

/**
 * Reads whether the current browser session has the guest cookie active.
 */
export function hasGuestCookieClient(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split(";")
    .some(
      (part) =>
        part.trim() ===
        `${WEALTHGRID_GUEST_COOKIE}=${WEALTHGRID_GUEST_COOKIE_VALUE}`
    );
}

/**
 * Reads whether the current browser tab explicitly initiated Guest Mode.
 */
export function hasGuestTabSession(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return (
      window.sessionStorage.getItem(WEALTHGRID_GUEST_TAB_KEY) ===
      WEALTHGRID_GUEST_COOKIE_VALUE
    );
  } catch {
    return false;
  }
}
