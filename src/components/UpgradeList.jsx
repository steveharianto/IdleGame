import { formatNumber } from '../game/format';
import { getPrestigePerkState } from '../game/formulas';
import UpgradeRow from './UpgradeRow';

function UpgradeList({
  upgrades,
  coins,
  coinsPerSecond,
  totalEarnings,
  buyMultiplier,
  prestigePoints,
  onToggleMultiplier,
  onBuyUpgrade,
}) {
  const visibleUpgrades = upgrades.filter(
    (upgrade) => totalEarnings >= upgrade.baseCost || upgrade.level > 0,
  );

  const nextLockedUpgrade = upgrades.find(
    (upgrade) => totalEarnings < upgrade.baseCost && upgrade.level === 0,
  );

  const teaserProgress = nextLockedUpgrade
    ? Math.min(100, Math.max(0, (totalEarnings / nextLockedUpgrade.baseCost) * 100))
    : 0;

  const { milestoneFactor } = getPrestigePerkState(prestigePoints);
  const factorLabel = `${Number.isInteger(milestoneFactor) ? milestoneFactor : Number(milestoneFactor.toFixed(2))}×`;

  return (
    <section className="upgrades-section" aria-label="Upgrades">
      <div className="multiplier-bar">
        <button
          type="button"
          className="btn-multiplier tabular-nums"
          onClick={onToggleMultiplier}
          title="Click to cycle buy amount"
        >
          Buy:{' '}
          {buyMultiplier === 'max'
            ? 'Max'
            : buyMultiplier === 'maxMilestone'
              ? `Max ${factorLabel}`
              : buyMultiplier === 'next'
                ? `Next ${factorLabel}`
                : `x${buyMultiplier}`}
        </button>
      </div>

      <div className="upgrade-list-container">
        {visibleUpgrades.map((upgrade) => (
          <UpgradeRow
            key={upgrade.id}
            upgrade={upgrade}
            allUpgrades={upgrades}
            coins={coins}
            coinsPerSecond={coinsPerSecond}
            buyMultiplier={buyMultiplier}
            prestigePoints={prestigePoints}
            onBuy={onBuyUpgrade}
          />
        ))}

        {nextLockedUpgrade && (
          <div className="upgrade-item upgrade-teaser" aria-label="Next upgrade unlock">
            <div className="upgrade-row">
              <div className="upgrade-row__info">
                <span className="upgrade-teaser__mystery">???</span>
              </div>

              <div className="teaser-progress">
                <span
                  className="teaser-progress__fill"
                  style={{ width: `${teaserProgress}%` }}
                  aria-hidden="true"
                />
                <span className="teaser-label tabular-nums">
                  Unlocks at ${formatNumber(nextLockedUpgrade.baseCost)}
                </span>
              </div>

              <div className="upgrade-row__effect upgrade-teaser__pct tabular-nums">
                {Math.floor(teaserProgress)}%
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default UpgradeList;
