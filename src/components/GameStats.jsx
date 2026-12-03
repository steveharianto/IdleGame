import { formatCompactNumber, formatDuration } from '../game/format';

function GameStats({
  totalClicks,
  manualEarnings,
  totalEarnings,
  startTime,
  prestigeCount,
  highestCoins,
}) {
  const timePlayedMs = Date.now() - startTime;

  const rows = [
    { label: 'Time Played:', value: formatDuration(timePlayedMs) },
    { label: 'Total Clicks:', value: formatCompactNumber(totalClicks) },
    { label: 'Manual Earnings:', value: `$${formatCompactNumber(manualEarnings)}` },
    { label: 'Total Earnings (All Time):', value: `$${formatCompactNumber(totalEarnings)}` },
    { label: 'Highest Coins Held:', value: `$${formatCompactNumber(highestCoins)}` },
    { label: 'Prestiges:', value: String(prestigeCount) },
  ];

  return (
    <section className="panel-card stats-card" aria-label="Statistics">
      <h3 className="stats-card__title">Statistics</h3>
      {rows.map((row) => (
        <div key={row.label} className="stats-row">
          <span className="stats-row__label">{row.label}</span>
          <span className="stats-row__value tabular-nums">{row.value}</span>
        </div>
      ))}
    </section>
  );
}

export default GameStats;
