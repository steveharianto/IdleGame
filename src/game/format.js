const NUMBER_SUFFIXES = [
  '',
  'K',
  'M',
  'B',
  'T',
  'Qa',
  'Qi',
  'Sx',
  'Sp',
  'Oc',
  'No',
  'Dc',
  'Ud',
  'Dd',
  'Td',
  'Qad',
  'Qid',
  'Sxd',
  'Spd',
  'Ocd',
  'Nod',
  'Vg',
  'Uvg',
  'Dvg',
  'Tvg',
  'Qavg',
  'Qivg',
  'Sxvg',
  'Spvg',
  'Ocvg',
  'Novg',
  'Tg',
];

/**
 * Formats large numbers with suffixes (K through Tg) and scientific notation above 1e96.
 * @param {number} num
 * @param {{ decimals?: number, smallDecimals?: number }} [options]
 */
export function formatNumber(num, { decimals = 2, smallDecimals = decimals } = {}) {
  const numeric = Number(num);
  if (!Number.isFinite(numeric)) {
    return (0).toFixed(smallDecimals);
  }

  if (Math.abs(numeric) >= 1e96) {
    return numeric.toExponential(decimals);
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

/**
 * Formats an estimated wait time in seconds for locked upgrade tooltips.
 */
export function formatEta(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  if (seconds < 1) return '<1s';
  if (seconds < 60) return `~${Math.ceil(seconds)}s`;
  if (seconds < 3600) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.ceil(seconds % 60);
    return secs === 60 ? `~${mins + 1}m` : `~${mins}m ${secs}s`;
  }
  if (seconds < 86400) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return mins > 0 ? `~${hrs}h ${mins}m` : `~${hrs}h`;
  }
  return '>1d';
}
