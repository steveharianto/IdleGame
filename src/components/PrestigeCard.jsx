import { useEffect, useState } from 'react';
import { formatNumber } from '../game/format';

function PrestigeCard({
  prestigePoints,
  prestigeProgress,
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
      <p className="prestige-card__line">Points: {prestigePoints}</p>
      <p className="prestige-card__line">
        CPS Bonus: x{prestigeCpsBonus.toFixed(2)} | Click Bonus: x
        {prestigeClickBonus.toFixed(2)}
      </p>

      {prestigeProgress.unlocked && (
        <p className="prestige-card__preview">
          Gain on Prestige: +{prestigeProgress.gain} points
        </p>
      )}

      <div className="prestige-progress">
        <div className="prestige-progress__meta">
          <span>
            {prestigeProgress.unlocked
              ? `Next +1 pt at $${formatNumber(prestigeProgress.target)}`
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
    </section>
  );
}

export default PrestigeCard;
