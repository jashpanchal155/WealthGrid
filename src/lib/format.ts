/**
 * Indian number, INR currency, and percentage formatting utilities.
 */

function normalizeFinite(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

/**
 * Formats a numeric amount in Indian Rupees using the `en-IN` lakh/crore grouping.
 * Example: `formatINR(100000)` -> `"₹1,00,000"`
 */
export function formatINR(amount: number, decimals = 0): string {
  const safeValue = normalizeFinite(amount);
  const fractionDigits = Math.max(0, Math.min(20, Math.trunc(decimals)));

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(safeValue);
}

/**
 * Formats a number using `en-IN` grouping without a currency symbol.
 * Example: `formatIndianNumber(100000)` -> `"1,00,000"`
 */
export function formatIndianNumber(value: number, decimals = 0): string {
  const safeValue = normalizeFinite(value);
  const fractionDigits = Math.max(0, Math.min(20, Math.trunc(decimals)));

  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(safeValue);
}

/**
 * Formats a percentage value (where `7.25` represents `7.25%`).
 * Example: `formatPercent(7.25)` -> `"7.25%"`
 */
export function formatPercent(value: number, decimals = 2): string {
  const safeValue = normalizeFinite(value);
  const fractionDigits = Math.max(0, Math.min(20, Math.trunc(decimals)));

  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(safeValue);

  return `${formatted}%`;
}

function stripTrailingZeros(formatted: string): string {
  return formatted.replace(/\.0+$|(\.\d*[1-9])0+$/, "$1");
}

/**
 * Formats large INR values compactly for chart axes (e.g., `₹50K`, `₹1.25L`, `₹2Cr`).
 */
export function formatCompactINR(amount: number): string {
  const safeValue = normalizeFinite(amount);
  const abs = Math.abs(safeValue);
  const sign = safeValue < 0 ? "-" : "";

  if (abs >= 10_000_000) {
    return `${sign}₹${stripTrailingZeros((abs / 10_000_000).toFixed(2))}Cr`;
  }
  if (abs >= 100_000) {
    return `${sign}₹${stripTrailingZeros((abs / 100_000).toFixed(2))}L`;
  }
  if (abs >= 1_000) {
    return `${sign}₹${stripTrailingZeros((abs / 1_000).toFixed(1))}K`;
  }

  return formatINR(safeValue, 0);
}
