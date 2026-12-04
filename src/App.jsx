import ActionBar from './components/ActionBar';
import ClickArea from './components/ClickArea';
import EarningsChart from './components/EarningsChart';
import GameStats from './components/GameStats';
import { ConfirmModal, InfoModal } from './components/Modal';
import PrestigeCard from './components/PrestigeCard';
import Toast from './components/Toast';
import UpgradeDistributionChart from './components/UpgradeDistributionChart';
import UpgradeList from './components/UpgradeList';
import { useIdleGame } from './hooks/useIdleGame';
import './App.css';

function App() {
  const {
    gameState,
    buyMultiplier,
    autoBuyMilestones,
    clickValue,
    prestigeProgress,
    prestigePerkState,
    canPrestige,
    prestigeCpsBonus,
    prestigeClickBonus,
    infoModal,
    confirmModal,
    toasts,
    saveTick,
    prestigeFlashTick,
    handleManualClick,
    buyUpgrade,
    selectBuyMultiplier,
    toggleAutoBuyMilestones,
    requestPrestige,
    requestHardReset,
    closeInfoModal,
    closeConfirmModal,
    handleConfirmAction,
    dismissToast,
  } = useIdleGame();

  const {
    coins,
    coinsPerSecond,
    upgrades,
    prestigePoints,
    coinHistory,
    totalClicks,
    manualEarnings,
    totalEarnings,
    startTime,
    prestigeCount,
    highestCoins,
  } = gameState;

  return (
    <>
      <InfoModal modal={infoModal} onClose={closeInfoModal} />
      <ConfirmModal
        modal={confirmModal}
        onConfirm={handleConfirmAction}
        onCancel={closeConfirmModal}
      />
      <Toast toasts={toasts} onDismiss={dismissToast} />

      <main className="game-layout">
        <aside className="column-stats">
          <GameStats
            totalClicks={totalClicks}
            manualEarnings={manualEarnings}
            totalEarnings={totalEarnings}
            startTime={startTime}
            prestigeCount={prestigeCount}
            highestCoins={highestCoins}
          />
        </aside>

        <section className="column-main">
          <ClickArea
            coins={coins}
            coinsPerSecond={coinsPerSecond}
            clickValue={clickValue}
            prestigeFlashTick={prestigeFlashTick}
            onCoinClick={handleManualClick}
          />

          <PrestigeCard
            prestigePoints={prestigePoints}
            prestigeProgress={prestigeProgress}
            prestigePerkState={prestigePerkState}
            prestigeCpsBonus={prestigeCpsBonus}
            prestigeClickBonus={prestigeClickBonus}
            prestigeFlashTick={prestigeFlashTick}
          />

          <UpgradeList
            upgrades={upgrades}
            coins={coins}
            coinsPerSecond={coinsPerSecond}
            totalEarnings={totalEarnings}
            buyMultiplier={buyMultiplier}
            autoBuyMilestones={autoBuyMilestones}
            prestigePoints={prestigePoints}
            onSelectMultiplier={selectBuyMultiplier}
            onToggleAutoBuy={toggleAutoBuyMilestones}
            onBuyUpgrade={buyUpgrade}
          />

          <ActionBar
            canPrestige={canPrestige}
            saveTick={saveTick}
            onPrestige={requestPrestige}
            onHardReset={requestHardReset}
          />
        </section>

        <aside className="column-charts">
          <EarningsChart history={coinHistory} />
          <UpgradeDistributionChart upgrades={upgrades} />
        </aside>
      </main>
    </>
  );
}

export default App;
