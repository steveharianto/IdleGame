import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BUY_MULTIPLIERS,
  MAX_HISTORY_POINTS,
  PRESTIGE_REQUIREMENT,
  SAVE_INTERVAL_MS,
  TICK_INTERVAL_MS,
} from '../game/config';
import { formatCompactNumber, formatNumber } from '../game/format';
import {
  applyAutoBuyMaxMilestones,
  calculateClickValue,
  calculatePrestigeClickBonus,
  calculatePrestigeCpsBonus,
  calculatePrestigeGain,
  calculateTotalCps,
  getPrestigePerkState,
  getPrestigeProgress,
  getUpgradeMilestoneInfo,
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

const MAX_VISIBLE_TOASTS = 2;

function getUnlockedIds(state) {
  return new Set(
    state.upgrades
      .filter((u) => state.totalEarnings >= u.baseCost || u.level > 0)
      .map((u) => u.id),
  );
}

function getMilestoneCounts(upgrades) {
  return new Map(
    upgrades.map((u) => [u.id, getUpgradeMilestoneInfo(u.level).count]),
  );
}

function getUnlockedPerkIds(prestigePoints) {
  return new Set(getPrestigePerkState(prestigePoints).unlocked.map((p) => p.id));
}

export function useIdleGame() {
  const [session] = useState(() => loadGameSession());
  const [gameState, setGameState] = useState(session.initialState);
  const [buyMultiplier, setBuyMultiplier] = useState(BUY_MULTIPLIERS[0]);
  const [autoBuyMilestones, setAutoBuyMilestones] = useState(false);

  const [infoModal, setInfoModal] = useState(() =>
    session.offlineEarnings > 0
      ? {
          title: 'Welcome Back!',
          message: `You earned $${formatNumber(session.offlineEarnings)} while away.`,
        }
      : null,
  );
  const [confirmModal, setConfirmModal] = useState(null);

  const [toasts, setToasts] = useState([]);
  const [saveTick, setSaveTick] = useState(0);
  const [prestigeFlashTick, setPrestigeFlashTick] = useState(0);

  const latestStateRef = useRef(gameState);
  latestStateRef.current = gameState;

  const isFirstPersistRef = useRef(true);
  const skipNextSaveRef = useRef(false);

  const toastIdRef = useRef(0);
  const unlockedIdsRef = useRef(getUnlockedIds(session.initialState));
  const milestoneCountsRef = useRef(getMilestoneCounts(session.initialState.upgrades));
  const unlockedPerkIdsRef = useRef(
    getUnlockedPerkIds(session.initialState.prestigePoints),
  );
  const prestigeReadyRef = useRef(
    session.initialState.runEarnings >= PRESTIGE_REQUIREMENT &&
      calculatePrestigeGain(session.initialState.runEarnings) > 0,
  );

  const enqueueToast = useCallback((text, variant = 'unlock') => {
    setToasts((prev) =>
      [...prev, { id: ++toastIdRef.current, text, variant }].slice(-MAX_VISIBLE_TOASTS),
    );
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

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
          runEarnings: prev.runEarnings + increment,
          totalEarnings: prev.totalEarnings + increment,
          highestCoins: Math.max(prev.highestCoins, nextCoins),
          lastUpdate: now,
        };
      });
    }, TICK_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, []);

  // Auto-buy highest affordable milestone across unlocked upgrades when enabled
  useEffect(() => {
    if (!autoBuyMilestones) return undefined;

    setGameState((prev) => applyAutoBuyMaxMilestones(prev));

    const intervalId = setInterval(() => {
      setGameState((prev) => applyAutoBuyMaxMilestones(prev));
    }, 250);

    return () => clearInterval(intervalId);
  }, [autoBuyMilestones]);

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

  // Auto-buy highest affordable milestone across unlocked upgrades when enabled
  useEffect(() => {
    if (!autoBuyMilestones) return undefined;

    setGameState((prev) => applyAutoBuyMaxMilestones(prev));

    const intervalId = setInterval(() => {
      setGameState((prev) => applyAutoBuyMaxMilestones(prev));
    }, 250);

    return () => clearInterval(intervalId);
  }, [autoBuyMilestones]);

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

  // Detect new tier unlocks
  useEffect(() => {
    for (const upgrade of gameState.upgrades) {
      const isUnlocked = gameState.totalEarnings >= upgrade.baseCost || upgrade.level > 0;
      if (isUnlocked && !unlockedIdsRef.current.has(upgrade.id)) {
        unlockedIdsRef.current.add(upgrade.id);
        enqueueToast(`Unlocked: ${upgrade.name}!`, 'unlock');
      }
    }
  }, [gameState.totalEarnings, gameState.upgrades, enqueueToast]);

  const prestigePerkState = getPrestigePerkState(gameState.prestigePoints);

  // Detect upgrade milestone thresholds
  useEffect(() => {
    for (const upgrade of gameState.upgrades) {
      const prevCount = milestoneCountsRef.current.get(upgrade.id) || 0;
      const info = getUpgradeMilestoneInfo(upgrade.level, prestigePerkState.milestoneFactor);

      if (info.count > prevCount) {
        milestoneCountsRef.current.set(upgrade.id, info.count);
        const multLabel =
          info.multiplier >= 100
            ? formatCompactNumber(info.multiplier)
            : Number(info.multiplier.toFixed(2));
        enqueueToast(
          `${upgrade.name} Lv. ${info.prevThreshold} — ${multLabel}× Output!`,
          'milestone',
        );
      } else if (info.count < prevCount) {
        milestoneCountsRef.current.set(upgrade.id, info.count);
      }
    }
  }, [gameState.upgrades, prestigePerkState.milestoneFactor, enqueueToast]);

  // Detect newly unlocked Prestige Perks
  useEffect(() => {
    for (const perk of prestigePerkState.unlocked) {
      if (!unlockedPerkIdsRef.current.has(perk.id)) {
        unlockedPerkIdsRef.current.add(perk.id);
        enqueueToast(`Perk Unlocked: ${perk.name} — ${perk.description}`, 'prestige');
      }
    }
  }, [prestigePerkState.unlocked, enqueueToast]);

  const prestigeProgress = getPrestigeProgress(gameState.runEarnings);
  const prestigeGain = prestigeProgress.gain;
  const canPrestige = gameState.runEarnings >= PRESTIGE_REQUIREMENT && prestigeGain > 0;

  // Detect Prestige threshold transition
  useEffect(() => {
    if (canPrestige && !prestigeReadyRef.current) {
      prestigeReadyRef.current = true;
      enqueueToast(`Prestige Ready! (+${formatCompactNumber(prestigeGain)} pts)`, 'prestige');
    } else if (!canPrestige && prestigeReadyRef.current) {
      prestigeReadyRef.current = false;
    }
  }, [canPrestige, prestigeGain, enqueueToast]);

  const handleManualClick = useCallback(() => {
    const current = latestStateRef.current;
    const clickValue = calculateClickValue(current.upgrades, current.prestigePoints);

    setGameState((prev) => {
      const preciseClickValue = calculateClickValue(prev.upgrades, prev.prestigePoints);
      const nextCoins = roundCoins(prev.coins + preciseClickValue);

      return {
        ...prev,
        coins: nextCoins,
        runEarnings: prev.runEarnings + preciseClickValue,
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

  const selectBuyMultiplier = useCallback((mode) => {
    setBuyMultiplier(mode);
  }, []);

  const toggleAutoBuyMilestones = useCallback(() => {
    setAutoBuyMilestones((prev) => !prev);
  }, []);

  const executePrestige = useCallback(() => {
    milestoneCountsRef.current = new Map();
    prestigeReadyRef.current = false;

    setGameState((prev) => {
      const gain = calculatePrestigeGain(prev.runEarnings);
      if (prev.runEarnings < PRESTIGE_REQUIREMENT || gain <= 0) return prev;

      const nextPrestigePoints = prev.prestigePoints + gain;
      const resetUpgrades = createInitialUpgrades();
      const { startingCoins } = getPrestigePerkState(nextPrestigePoints);

      return {
        ...prev,
        coins: startingCoins,
        runEarnings: startingCoins,
        coinsPerSecond: calculateTotalCps(resetUpgrades, nextPrestigePoints),
        upgrades: resetUpgrades,
        prestigePoints: nextPrestigePoints,
        prestigeCount: prev.prestigeCount + 1,
        highestCoins: Math.max(prev.highestCoins, startingCoins),
        lastUpdate: Date.now(),
      };
    });

    setPrestigeFlashTick((tick) => tick + 1);
  }, []);

  const requestPrestige = useCallback(() => {
    const { runEarnings } = latestStateRef.current;
    const gain = calculatePrestigeGain(runEarnings);

    if (runEarnings < PRESTIGE_REQUIREMENT || gain <= 0) {
      setInfoModal({
        title: 'Prestige Locked',
        message: `You need at least $${formatNumber(PRESTIGE_REQUIREMENT)} in run earnings to prestige for points.`,
      });
      return;
    }

    setConfirmModal({
      title: 'Confirm Prestige',
      message: `Are you sure you want to prestige? You will gain ${formatCompactNumber(gain)} Prestige Points, boosting future CPS and clicks, while resetting your current coins and upgrades. Your total earnings and history will be kept.`,
      confirmLabel: 'Yes, Prestige!',
      variant: 'prestige',
      onConfirm: executePrestige,
    });
  }, [executePrestige]);

  const executeHardReset = useCallback(() => {
    clearSavedGame();
    skipNextSaveRef.current = true;
    unlockedIdsRef.current = new Set();
    milestoneCountsRef.current = new Map();
    unlockedPerkIdsRef.current = new Set();
    prestigeReadyRef.current = false;
    setAutoBuyMilestones(false);
    setToasts([]);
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
  const prestigeCpsBonus = calculatePrestigeCpsBonus(gameState.prestigePoints);
  const prestigeClickBonus = calculatePrestigeClickBonus(gameState.prestigePoints);

  return {
    gameState,
    buyMultiplier,
    autoBuyMilestones,
    clickValue,
    prestigeGain,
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
  };
}
