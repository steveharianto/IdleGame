import { useEffect, useState } from 'react';
import { formatCompactNumber, formatNumber } from '../game/format';

function PrestigeCard({
  prestigePoints,
  prestigeProgress,
  prestigePerkState,
  prestigeCpsBonus,
  prestigeClickBonus,
  prestigeFlashTick,
}) {
  const [isFlashing, setIsFlashing] = useState(false);

  useEffect(() => {
    if (prestigeFlashTick === 0) return undefined;
    setIsFlashing(false);
    const raf = requestAnimationFrame(() => setIsFlashing(true));
    return () => cancelAnimationFrame(raf);
  }, [prestigeFlashTick]);

  const unlockedTitle =
    prestigePerkState.unlocked.length > 0
      ? prestigePerkState.unlocked
          .map(
            (perk) =>
              `${perk.name} (${formatCompactNumber(perk.points)} pts): ${perk.description}`,
          )
          .join('\n')
      : 'No perks unlocked yet';

  return (
    <section
      className={`prestige-card tabular-nums${isFlashing ? ' prestige-card--flash' : ''}`}
      aria-label="Prestige Status"
      onAnimationEnd={(event) => {
        if (event.animationName === 'prestigeCardFlash') {
          setIsFlashing(false);
        }
      }}
    >
      <p className="prestige-card__title">Prestige</p>
      <p className="prestige-card__line">Points: {formatCompactNumber(prestigePoints)}</p>
      <p className="prestige-card__line">
        CPS Bonus: x{formatNumber(prestigeCpsBonus)} | Click Bonus: x
        {formatNumber(prestigeClickBonus)}
      </p>

      {prestigeProgress.unlocked && (
        <p className="prestige-card__preview">
          Gain on Prestige: +{formatCompactNumber(prestigeProgress.gain)} points
        </p>
      )}

      <div className="prestige-progress">
        <div className="prestige-progress__meta">
          <span>
            {prestigeProgress.unlocked
              ? `Next +${formatCompactNumber(prestigeProgress.nextStep)} pt${prestigeProgress.nextStep === 1 ? '' : 's'} at $${formatNumber(prestigeProgress.target)}`
              : `Unlock Prestige: $${formatNumber(prestigeProgress.current)} / $${formatNumber(prestigeProgress.target)}`}
          </span>
          <span>{Math.floor(prestigeProgress.progressPercent)}%</span>
        </div>
        <div className="prestige-progress__track" aria-hidden="true">
          <div
            className="prestige-progress__fill"
            style={{ width: `${prestigeProgress.progressPercent}%` }}
          />
        </div>
      </div>

      <div className="prestige-perks" title={unlockedTitle}>
        <span className="prestige-perks__count">
          Perks: {prestigePerkState.unlocked.length}/{prestigePerkState.total}
        </span>
        <span className="prestige-perks__next">
          {prestigePerkState.next
            ? `Next (${formatCompactNumber(prestigePerkState.next.points)} pts): ${prestigePerkState.next.name} — ${prestigePerkState.next.description}`
            : 'All Prestige Perks Active!'}
        </span>
      </div>
    </section>
  );
}

export default PrestigeCard;
