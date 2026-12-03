const NUMBER_SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Q'];

/**
 * Formats large numbers with suffixes (K, M, B, T, Q).
 * @param {number} num
 * @param {{ decimals?: number, smallDecimals?: number }} [options]
 */
export function formatNumber(num, { decimals = 2, smallDecimals = decimals } = {}) {
  const numeric = Number(num);
  if (!Number.isFinite(numeric)) {
    return (0).toFixed(smallDecimals);
  }

  let value = numeric;
  let suffixIndex = 0;

  while (Math.abs(value) >= 1000 && suffixIndex < NUMBER_SUFFIXES.length - 1) {
    value /= 1000;
    suffixIndex += 1;
  }

  const precision = suffixIndex === 0 ? smallDecimals : decimals;
  const suffix = NUMBER_SUFFIXES[suffixIndex];

  return suffix ? `${value.toFixed(precision)} ${suffix}` : value.toFixed(precision);
}

/**
 * Compact format for charts, stats, and floating click popups.
 */
export function formatCompactNumber(num) {
  return formatNumber(num, { decimals: 1, smallDecimals: 0 });
}

/**
 * Formats an elapsed duration in milliseconds as "Xd Xh Xm Xs".
 */
export function formatDuration(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return '0s';

  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0 || days > 0) parts.push(`${hours}h`);
  if (minutes > 0 || hours > 0 || days > 0) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);

  return parts.join(' ');
}
