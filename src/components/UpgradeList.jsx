import UpgradeRow from './UpgradeRow';

function UpgradeList({
  upgrades,
  coins,
  totalEarnings,
  buyMultiplier,
  prestigePoints,
  onToggleMultiplier,
  onBuyUpgrade,
}) {
  const visibleUpgrades = upgrades.filter(
    (upgrade) => totalEarnings >= upgrade.baseCost || upgrade.level > 0,
  );

  return (
    <section className="upgrades-section" aria-label="Upgrades">
      <div className="multiplier-bar">
        <button
          type="button"
          className="btn-multiplier tabular-nums"
          onClick={onToggleMultiplier}
          title="Click to cycle buy amount"
        >
          Buy: {buyMultiplier === 'max' ? 'Max' : `x${buyMultiplier}`}
        </button>
      </div>

      <div className="upgrade-list-container">
        {visibleUpgrades.map((upgrade) => (
          <UpgradeRow
            key={upgrade.id}
            upgrade={upgrade}
            coins={coins}
            buyMultiplier={buyMultiplier}
            prestigePoints={prestigePoints}
            onBuy={onBuyUpgrade}
          />
        ))}
      </div>
    </section>
  );
}

export default UpgradeList;
