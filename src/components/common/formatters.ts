/**
 * formatters.ts
 * Shared formatting helpers used across screens.
 */

interface CurrencyOptions {
  /** Currency symbol to prepend. Default "$". */
  symbol?: string;
  /** Locale for number formatting. Default "en-US". */
  locale?: string;
  /** Number of decimal places. Default 0. */
  decimals?: number;
}

/** Format a number as currency, e.g. 12500 → "$12,500" */
export function formatCurrency(amount: number, options?: CurrencyOptions): string {
  const { symbol = '$', locale = 'en-US', decimals = 0 } = options ?? {};
  const formatted = amount.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${symbol}${formatted}`;
}
