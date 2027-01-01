const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const full = new Intl.NumberFormat('en-US');

const isNumber = (n) => typeof n === 'number' && Number.isFinite(n);

export const formatCompact = (n) => (isNumber(n) ? compact.format(n) : '—');
export const formatMoney = (n) => (isNumber(n) ? money.format(n) : '—');
export const formatNumber = (n) => (isNumber(n) ? full.format(n) : '—');

export function formatTime(seconds = 0) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function yearOf(album) {
  const year = new Date(album?.date ?? '').getUTCFullYear();
  return Number.isNaN(year) ? null : year;
}

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export const cx = (...names) => names.filter(Boolean).join(' ');

/** Only ever link to web addresses: a stored "javascript:" URL must stay inert. */
export const safeUrl = (url) => (/^https?:\/\//i.test(url ?? '') ? url : null);

export const prettyUrl = (url) => url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
