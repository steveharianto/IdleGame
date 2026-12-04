import { BUY_MULTIPLIERS } from '../game/config';
import { formatNumber } from '../game/format';
import { getPrestigePerkState } from '../game/formulas';
import UpgradeRow from './UpgradeRow';

function getMultiplierOptionMeta(mode, factorLabel) {
  switch (mode) {
    case 1:
      return { label: '1×', description: 'Buy 1 level at a time' };
    case 10:
      return { label: '10×', description: 'Buy 10 levels at once' };
    case 100:
      return { label: '100×', description: 'Buy 100 levels at once' };
    case 'next':
      return {
        label: `Next ${factorLabel}`,
        description: `Buy exact levels to reach the next ${factorLabel} milestone`,
      };
    case 'maxMilestone':
      return {
        label: `Max ${factorLabel}`,
        description: `Buy up to the highest ${factorLabel} milestone you can afford`,
      };
    case 'max':
      return { label: 'Max', description: 'Buy as many levels as you can afford' };
    default:
      return { label: String(mode), description: '' };
  }
}

function UpgradeList({
  upgrades,
  coins,
  coinsPerSecond,
  totalEarnings,
  buyMultiplier,
  autoBuyMilestones,
  prestigePoints,
  onSelectMultiplier,
  onToggleAutoBuy,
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
  const activeMeta = getMultiplierOptionMeta(buyMultiplier, factorLabel);

  return (
    <section className="upgrades-section" aria-label="Upgrades">
      <div className="multiplier-bar">
        <div className="multiplier-controls">
          <div className="multiplier-group" role="group" aria-label="Buy amount">
            {BUY_MULTIPLIERS.map((mode) => {
              const { label, description } = getMultiplierOptionMeta(mode, factorLabel);
              const isActive = buyMultiplier === mode;

              return (
                <button
                  key={String(mode)}
                  type="button"
                  className={`multiplier-option tabular-nums${isActive ? ' multiplier-option--active' : ''}`}
                  aria-pressed={isActive}
                  title={description}
                  onClick={() => onSelectMultiplier(mode)}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={`btn-auto-buy tabular-nums${autoBuyMilestones ? ' btn-auto-buy--active' : ''}`}
            aria-pressed={autoBuyMilestones}
            title={`Automatically buy the highest affordable ${factorLabel} milestone for all unlocked upgrades`}
            onClick={onToggleAutoBuy}
          >
            <span className="auto-dot" aria-hidden="true" />
            Auto Max {factorLabel}: {autoBuyMilestones ? 'ON' : 'OFF'}
          </button>
        </div>
        <p className="multiplier-hint">{activeMeta.description}</p>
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
