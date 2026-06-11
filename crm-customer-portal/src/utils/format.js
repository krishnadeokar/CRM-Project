import { currencyCode, currencyLocale, dateLocale } from '../constants';

/**
 * Format a date string into a readable form.
 * @param {string} dateStr - ISO date string
 * @param {'short'|'long'} style - 'short' → "Feb 17, 2026", 'long' → "February 17, 2026"
 */
export function formatDate(dateStr, style = 'short') {
    if (!dateStr) return '—';
    const month = style === 'long' ? 'long' : 'short';
    return new Date(dateStr).toLocaleDateString(dateLocale, {
        month,
        day: 'numeric',
        year: 'numeric',
    });
}

/**
 * Format a number as currency (without the currency symbol).
 * @param {number} amount
 * @returns {string} e.g. "1,50,000"
 */
export function formatAmount(amount) {
    if (!amount && amount !== 0) return '—';
    return new Intl.NumberFormat(currencyLocale, {
        style: 'currency',
        currency: currencyCode,
        minimumFractionDigits: 0,
    }).format(amount).replace(/^[^\d]*/, '');
}
