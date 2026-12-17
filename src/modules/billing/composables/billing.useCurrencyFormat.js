/**
 * billing.useCurrencyFormat
 * =========================
 * Composable for formatting monetary amounts using Intl.NumberFormat.
 * Currency is hardcoded to USD, in the app locale (`LOCALE`, lib/helpers/format) — no multi-currency support.
 *
 * USAGE:
 *   const { formatPrice } = useCurrencyFormat()
 *   formatPrice(1299) // '$1,299'
 *
 * NOTE: `amount` is expected in major units (dollars), not cents.
 */

import { LOCALE } from '../../../lib/helpers/format';

const CURRENCY = 'USD';
// A whole price shows without cents ($20), any other keeps them ($16.67).
const fmt = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: CURRENCY, trailingZeroDisplay: 'stripIfInteger' });

/**
 * @returns {{ formatPrice: (amount: number) => string }}
 */
export function useCurrencyFormat() {
  /**
   * @desc Format a price amount as USD currency string in the app locale (en-US).
   * Returns '—' for non-finite inputs (NaN, Infinity, undefined, null) — defensive only,
   * callers are expected to pass valid dollar amounts.
   * @param {number} amount - Price in dollars (major units)
   * @returns {string} Formatted price string (e.g. '$1,299', '$16.67') or '—' for invalid input
   */
  function formatPrice(amount) {
    if (typeof amount !== 'number' || !Number.isFinite(amount)) {
      return '—'; // em dash — non-finite amount is not a valid price
    }
    return fmt.format(amount);
  }

  return { formatPrice };
}

/**
 * Exports.
 */
export default useCurrencyFormat;
