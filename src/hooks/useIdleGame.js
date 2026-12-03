import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BUY_MULTIPLIERS,
  MAX_HISTORY_POINTS,
  PRESTIGE_REQUIREMENT,
  SAVE_INTERVAL_MS,
  TICK_INTERVAL_MS,
} from '../game/config';
import { formatNumber } from '../game/format';
import {
  calculateClickValue,
  calculatePrestigeClickBonus,
  calculatePrestigeCpsBonus,
  calculatePrestigeGain,
  calculateTotalCps,
  getUpgradePurchaseDetails,
  roundCoins,
} from '../game/formulas';
import {
  clearSavedGame,
  createInitialState,
  createInitialUpgrades,
  loadGameSession,
  saveGameState,
} from '../game/storage';

export function useIdleGame() {
  const [session] = useState(() => loadGameSession());
  const [gameState, setGameState] = useState(session.initialState);
  const [buyMultiplier, setBuyMultiplier] = useState(BUY_MULTIPLIERS[0]);

  const [infoModal, setInfoModal] = useState(() =>
    session.offlineEarnings > 0
      ? {
          title: 'Welcome Back!',
          message: `You earned $${formatNumber(session.offlineEarnings)} while away.`,
        }
      : null,
  );
  const [confirmModal, setConfirmModal] = useState(null);

  const [saveTick, setSaveTick] = useState(0);
  const [prestigeFlashTick, setPrestigeFlashTick] = useState(0);

  const latestStateRef = useRef(gameState);
  latestStateRef.current = gameState;

  const isFirstPersistRef = useRef(true);
  const skipNextSaveRef = useRef(false);

  const triggerSave = useCallback((stateToSave) => {
    if (saveGameState(stateToSave)) {
      setSaveTick((tick) => tick + 1);
    }
  }, []);

  // Main smooth game loop
  useEffect(() => {
    let lastTickTime = Date.now();

    const intervalId = setInterval(() => {
      const now = Date.now();
      const elapsedSeconds = (now - lastTickTime) / 1000;
      lastTickTime = now;

      if (elapsedSeconds <= 0) return;

      setGameState((prev) => {
        const increment = roundCoins(prev.coinsPerSecond * elapsedSeconds);
        const nextCoins = roundCoins(prev.coins + increment);

        return {
          ...prev,
          coins: nextCoins,
          totalEarnings: prev.totalEarnings + increment,
          highestCoins: Math.max(prev.highestCoins, nextCoins),
          lastUpdate: now,
        };
      });
    }, TICK_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, []);

  // Periodic history snapshot (persisted via the effect below)
  useEffect(() => {
    const intervalId = setInterval(() => {
      setGameState((prev) => {
        const now = Date.now();
        const nextHistory = [
          ...prev.coinHistory,
          { timestamp: now, totalEarnings: prev.totalEarnings },
        ].slice(-MAX_HISTORY_POINTS);

        return {
          ...prev,
          coinHistory: nextHistory,
          lastUpdate: now,
        };
      });
    }, SAVE_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, []);

  // Persist immediately whenever upgrades, prestige, or history snapshots change
  useEffect(() => {
    if (isFirstPersistRef.current) {
      isFirstPersistRef.current = false;
      return;
    }

    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    triggerSave(latestStateRef.current);
  }, [
    gameState.upgrades,
    gameState.prestigeCount,
    gameState.coinHistory,
    triggerSave,
  ]);

  // Save before tab close or when switching away from the tab
  useEffect(() => {
    const persistOnExit = () => {
      const current = latestStateRef.current;
      const hasProgress =
        current.totalEarnings > 0 ||
        current.totalClicks > 0 ||
        current.prestigePoints > 0;

      if (hasProgress) {
        saveGameState({ ...current, lastUpdate: Date.now() });
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        persistOnExit();
      }
    };

    window.addEventListener('beforeunload', persistOnExit);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', persistOnExit);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const handleManualClick = useCallback(() => {
    const current = latestStateRef.current;
    const clickValue = calculateClickValue(current.upgrades, current.prestigePoints);

    setGameState((prev) => {
      const preciseClickValue = calculateClickValue(prev.upgrades, prev.prestigePoints);
      const nextCoins = roundCoins(prev.coins + preciseClickValue);

      return {
        ...prev,
        coins: nextCoins,
        totalClicks: prev.totalClicks + 1,
        manualEarnings: prev.manualEarnings + preciseClickValue,
        totalEarnings: prev.totalEarnings + preciseClickValue,
        highestCoins: Math.max(prev.highestCoins, nextCoins),
      };
    });

    return clickValue;
  }, []);

  const buyUpgrade = useCallback(
    (upgradeId) => {
      setGameState((prev) => {
        const currentCoins = roundCoins(prev.coins);
        const upgradeIndex = prev.upgrades.findIndex((u) => u.id === upgradeId);
        if (upgradeIndex === -1) return prev;

        const targetUpgrade = prev.upgrades[upgradeIndex];
        const { quantity, cost, canAfford } = getUpgradePurchaseDetails(
          targetUpgrade,
          currentCoins,
          buyMultiplier,
        );

        if (!canAfford) return prev;

        const nextUpgrades = prev.upgrades.map((u, idx) =>
          idx === upgradeIndex ? { ...u, level: u.level + quantity } : u,
        );
        const nextCoins = roundCoins(currentCoins - cost);
        const nextCps = calculateTotalCps(nextUpgrades, prev.prestigePoints);

        return {
          ...prev,
          coins: nextCoins,
          coinsPerSecond: nextCps,
          upgrades: nextUpgrades,
          lastUpdate: Date.now(),
        };
      });
    },
    [buyMultiplier],
  );

  const toggleBuyMultiplier = useCallback(() => {
    setBuyMultiplier((current) => {
      const nextIndex = (BUY_MULTIPLIERS.indexOf(current) + 1) % BUY_MULTIPLIERS.length;
      return BUY_MULTIPLIERS[nextIndex];
    });
  }, []);

  const executePrestige = useCallback(() => {
    setGameState((prev) => {
      const gain = calculatePrestigeGain(prev.coins);
      if (prev.coins < PRESTIGE_REQUIREMENT || gain <= 0) return prev;

      const nextPrestigePoints = prev.prestigePoints + gain;
      const resetUpgrades = createInitialUpgrades();

      return {
        ...prev,
        coins: 0,
        coinsPerSecond: calculateTotalCps(resetUpgrades, nextPrestigePoints),
        upgrades: resetUpgrades,
        prestigePoints: nextPrestigePoints,
        prestigeCount: prev.prestigeCount + 1,
        lastUpdate: Date.now(),
      };
    });

    setPrestigeFlashTick((tick) => tick + 1);
  }, []);

  const requestPrestige = useCallback(() => {
    const { coins } = latestStateRef.current;
    const gain = calculatePrestigeGain(coins);

    if (coins < PRESTIGE_REQUIREMENT || gain <= 0) {
      setInfoModal({
        title: 'Prestige Locked',
        message: `You need at least $${formatNumber(PRESTIGE_REQUIREMENT)} to prestige for points.`,
      });
      return;
    }

    setConfirmModal({
      title: 'Confirm Prestige',
      message: `Are you sure you want to prestige? You will gain ${gain} Prestige Points, boosting future CPS and clicks, while resetting your current coins and upgrades. Your total earnings and history will be kept.`,
      confirmLabel: 'Yes, Prestige!',
      variant: 'prestige',
      onConfirm: executePrestige,
    });
  }, [executePrestige]);

  const executeHardReset = useCallback(() => {
    clearSavedGame();
    skipNextSaveRef.current = true;
    setGameState(createInitialState(Date.now()));
  }, []);

  const requestHardReset = useCallback(() => {
    setConfirmModal({
      title: 'Hard Reset Game',
      message:
        'Are you sure you want to HARD reset? This will permanently erase ALL progress, stats, history, and Prestige Points.',
      confirmLabel: 'Yes, Hard Reset',
      variant: 'danger',
      onConfirm: executeHardReset,
    });
  }, [executeHardReset]);

  const closeInfoModal = useCallback(() => setInfoModal(null), []);
  const closeConfirmModal = useCallback(() => setConfirmModal(null), []);

  const handleConfirmAction = useCallback(() => {
    confirmModal?.onConfirm?.();
    setConfirmModal(null);
  }, [confirmModal]);

  const clickValue = calculateClickValue(gameState.upgrades, gameState.prestigePoints);
  const prestigeGain = calculatePrestigeGain(gameState.coins);
  const canPrestige = gameState.coins >= PRESTIGE_REQUIREMENT && prestigeGain > 0;
  const prestigeCpsBonus = calculatePrestigeCpsBonus(gameState.prestigePoints);
  const prestigeClickBonus = calculatePrestigeClickBonus(gameState.prestigePoints);

  return {
    gameState,
    buyMultiplier,
    clickValue,
    prestigeGain,
    canPrestige,
    prestigeCpsBonus,
    prestigeClickBonus,
    infoModal,
    confirmModal,
    saveTick,
    prestigeFlashTick,
    handleManualClick,
    buyUpgrade,
    toggleBuyMultiplier,
    requestPrestige,
    requestHardReset,
    closeInfoModal,
    closeConfirmModal,
    handleConfirmAction,
  };
}
