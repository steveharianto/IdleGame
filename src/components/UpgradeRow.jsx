import { useEffect, useRef, useState } from 'react';
import { CLICKER_UPGRADE_ID } from '../game/config';
import { formatCompactNumber, formatNumber } from '../game/format';
import { getUpgradeGainPreview, getUpgradePurchaseDetails } from '../game/formulas';

function UpgradeRow({
  upgrade,
  coins,
  buyMultiplier,
  prestigePoints,
  onBuy,
}) {
  const [isFlashing, setIsFlashing] = useState(false);
  const prevLevelRef = useRef(upgrade.level);

  useEffect(() => {
    if (upgrade.level > prevLevelRef.current) {
      setIsFlashing(false);
      const raf = requestAnimationFrame(() => setIsFlashing(true));
      prevLevelRef.current = upgrade.level;
      return () => cancelAnimationFrame(raf);
    }
    prevLevelRef.current = upgrade.level;
    return undefined;
  }, [upgrade.level]);

  const { quantity, cost, canAfford, isMaxMode, progress } =
    getUpgradePurchaseDetails(upgrade, coins, buyMultiplier);

  const effectGain = getUpgradeGainPreview(
    upgrade,
    quantity,
    buyMultiplier,
    prestigePoints,
  );

  const isClicker = upgrade.id === CLICKER_UPGRADE_ID;
  let effectDisplay;
  if (isClicker) {
    const formattedClick =
      effectGain >= 1000 ? formatCompactNumber(effectGain) : Math.round(effectGain);
    effectDisplay = `+${formattedClick}/click`;
  } else if (effectGain === 0) {
    effectDisplay = '+0/s';
  } else {
    effectDisplay = `+${formatNumber(effectGain)}/s`;
  }

  const quantityLabel = isMaxMode ? `Max (${quantity})` : `x${quantity}`;

  return (
    <div className="upgrade-item">
      <div
        className={`upgrade-row${isFlashing ? ' upgrade-row--purchased' : ''}`}
        onAnimationEnd={(event) => {
          if (event.animationName === 'purchaseFlash') {
            setIsFlashing(false);
          }
        }}
      >
        <div className="upgrade-row__info">
          <span className="upgrade-row__name">{upgrade.name}</span>{' '}
          <span
            className={`upgrade-row__level tabular-nums${isFlashing ? ' level-pop' : ''}`}
          >
            ({upgrade.level})
          </span>
        </div>

        <button
          type="button"
          className={`upgrade-btn tabular-nums${canAfford ? ' upgrade-btn--ready' : ' upgrade-btn--locked'}`}
          onClick={() => onBuy(upgrade.id)}
          disabled={!canAfford}
          title={`Buy ${quantityLabel}`}
        >
          {!canAfford && (
            <span
              className="upgrade-btn__fill"
              style={{ width: `${progress}%` }}
              aria-hidden="true"
            />
          )}
          <span className="upgrade-btn__label">
            Buy {quantityLabel}: ${formatNumber(cost)}
          </span>
        </button>

        <div className="upgrade-row__effect tabular-nums">{effectDisplay}</div>
      </div>
    </div>
  );
}

export default UpgradeRow;
