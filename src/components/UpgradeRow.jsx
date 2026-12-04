import { useEffect, useRef, useState } from 'react';
import { CLICKER_UPGRADE_ID } from '../game/config';
import { formatCompactNumber, formatEta, formatNumber } from '../game/format';
import {
  getPrestigePerkState,
  getUpgradeGainPreview,
  getUpgradeMilestoneInfo,
  getUpgradePurchaseDetails,
} from '../game/formulas';

function UpgradeRow({
  upgrade,
  allUpgrades,
  coins,
  coinsPerSecond,
  buyMultiplier,
  prestigePoints,
  onBuy,
}) {
  const [flashMode, setFlashMode] = useState(null);
  const { milestoneFactor } = getPrestigePerkState(prestigePoints);
  const milestoneInfo = getUpgradeMilestoneInfo(upgrade.level, milestoneFactor);
  const factorLabel = `${Number.isInteger(milestoneFactor) ? milestoneFactor : Number(milestoneFactor.toFixed(2))}×`;
  const multiplierLabel =
    milestoneInfo.multiplier >= 100
      ? formatCompactNumber(milestoneInfo.multiplier)
      : Number(milestoneInfo.multiplier.toFixed(2));

  const prevLevelRef = useRef(upgrade.level);
  const prevMilestoneCountRef = useRef(milestoneInfo.count);

  useEffect(() => {
    if (upgrade.level > prevLevelRef.current) {
      const crossedMilestone = milestoneInfo.count > prevMilestoneCountRef.current;
      const nextMode = crossedMilestone ? 'milestone' : 'purchased';

      setFlashMode(null);
      const raf = requestAnimationFrame(() => setFlashMode(nextMode));

      prevLevelRef.current = upgrade.level;
      prevMilestoneCountRef.current = milestoneInfo.count;
      return () => cancelAnimationFrame(raf);
    }

    prevLevelRef.current = upgrade.level;
    prevMilestoneCountRef.current = milestoneInfo.count;
    return undefined;
  }, [upgrade.level, milestoneInfo.count]);

  const {
    quantity,
    previewQuantity,
    cost,
    canAfford,
    isMaxMode,
    isMilestoneMode,
    targetMilestone,
    progress,
  } = getUpgradePurchaseDetails(upgrade, coins, buyMultiplier);

  const effectGain = getUpgradeGainPreview(
    upgrade,
    previewQuantity,
    prestigePoints,
    allUpgrades,
  );

  const isClicker = upgrade.id === CLICKER_UPGRADE_ID;
  let effectDisplay;
  if (isClicker) {
    const formattedClick =
      effectGain >= 1000 ? formatCompactNumber(effectGain) : formatNumber(effectGain, { decimals: 1, smallDecimals: 0 });
    effectDisplay = `+${formattedClick}/click`;
  } else if (effectGain === 0) {
    effectDisplay = '+0/s';
  } else {
    effectDisplay = `+${formatNumber(effectGain)}/s`;
  }

  const quantityLabel = isMaxMode
    ? `Max (${quantity})`
    : isMilestoneMode && targetMilestone !== null
      ? `+${quantity} (Lv.${targetMilestone})`
      : `x${quantity}`;
  const crossesMilestone =
    milestoneInfo.nextThreshold !== null &&
    upgrade.level + previewQuantity >= milestoneInfo.nextThreshold;
  const eta = !canAfford && coinsPerSecond > 0 ? formatEta((cost - coins) / coinsPerSecond) : null;
  const buttonTitle = eta ? `Buy ${quantityLabel} · Ready in ${eta}` : `Buy ${quantityLabel}`;

  const milestoneTitle =
    milestoneInfo.nextThreshold !== null
      ? `Next ${factorLabel} boost at Lv. ${milestoneInfo.nextThreshold} (${upgrade.level}/${milestoneInfo.nextThreshold})`
      : `Max milestone reached (×${multiplierLabel})`;

  const rowFlashClass =
    flashMode === 'milestone'
      ? ' upgrade-row--milestone'
      : flashMode === 'purchased'
        ? ' upgrade-row--purchased'
        : '';

  return (
    <div className="upgrade-item">
      <div
        className={`upgrade-row${rowFlashClass}`}
        onAnimationEnd={(event) => {
          if (
            event.animationName === 'purchaseFlash' ||
            event.animationName === 'milestoneFlash'
          ) {
            setFlashMode(null);
          }
        }}
      >
        <div className="upgrade-row__info" title={milestoneTitle}>
          <div className="upgrade-row__title-line">
            <span className="upgrade-row__name">{upgrade.name}</span>{' '}
            <span
              className={`upgrade-row__level tabular-nums${flashMode ? ' level-pop' : ''}`}
            >
              ({upgrade.level})
            </span>
            {milestoneInfo.multiplier > 1 && (
              <span className="milestone-badge tabular-nums">
                ×{multiplierLabel}
              </span>
            )}
          </div>
          <div className="milestone-bar" aria-hidden="true">
            <div
              className="milestone-bar__fill"
              style={{ width: `${milestoneInfo.progressPercent}%` }}
            />
          </div>
          <div className="milestone-meta tabular-nums">
            {milestoneInfo.nextThreshold !== null
              ? `${upgrade.level}/${milestoneInfo.nextThreshold} → ${factorLabel}`
              : `Maxed (×${multiplierLabel})`}
          </div>
        </div>

        <button
          type="button"
          className={`upgrade-btn tabular-nums${canAfford ? ' upgrade-btn--ready' : ' upgrade-btn--locked'}`}
          onClick={() => onBuy(upgrade.id)}
          disabled={!canAfford}
          title={buttonTitle}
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

        <div
          className={`upgrade-row__effect tabular-nums${crossesMilestone ? ' upgrade-row__effect--milestone' : ''}`}
        >
          {effectDisplay}
        </div>
      </div>
    </div>
  );
}

export default UpgradeRow;
