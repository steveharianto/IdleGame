import { useEffect, useState } from 'react';
import { PRESTIGE_REQUIREMENT } from '../game/config';

function PrestigeCard({
  coins,
  prestigePoints,
  prestigeGain,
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

  const showGainPreview = coins >= PRESTIGE_REQUIREMENT / 10;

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
      {showGainPreview && (
        <p className="prestige-card__preview">
          Gain on Prestige: +{prestigeGain} points
        </p>
      )}
    </section>
  );
}

export default PrestigeCard;
