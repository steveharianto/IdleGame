import {
  MAX_HISTORY_POINTS,
  OFFLINE_MIN_SECONDS,
  STORAGE_KEY,
  UPGRADE_DEFINITIONS,
} from './config';
import { calculateTotalCps, roundCoins } from './formulas';

export function createInitialUpgrades() {
  return UPGRADE_DEFINITIONS.map((def) => ({ ...def, level: 0 }));
}

export function createInitialState(now = Date.now()) {
  const upgrades = createInitialUpgrades();
  const prestigePoints = 0;

  return {
    coins: 0,
    runEarnings: 0,
    coinsPerSecond: calculateTotalCps(upgrades, prestigePoints),
    lastUpdate: now,
    upgrades,
    prestigePoints,
    coinHistory: [{ timestamp: now, totalEarnings: 0 }],
    totalClicks: 0,
    manualEarnings: 0,
    totalEarnings: 0,
    startTime: now,
    prestigeCount: 0,
    highestCoins: 0,
  };
}

function normalizeHistory(rawHistory, fallbackTimestamp, fallbackTotalEarnings) {
  const normalized = Array.isArray(rawHistory)
    ? rawHistory
        .filter((point) => point && Number.isFinite(point.timestamp))
        .map((point) => ({
          timestamp: point.timestamp,
          totalEarnings: point.totalEarnings ?? point.coins ?? 0,
        }))
        .slice(-MAX_HISTORY_POINTS)
    : [];

  if (normalized.length === 0) {
    normalized.push({ timestamp: fallbackTimestamp, totalEarnings: fallbackTotalEarnings });
  }

  return normalized;
}

/**
 * Loads saved state from localStorage, merges new upgrades safely,
 * migrates runEarnings if missing, and computes offline progress.
 */
export function loadGameSession(now = Date.now()) {
  const fallbackState = createInitialState(now);
  const rawSave = localStorage.getItem(STORAGE_KEY);

  if (!rawSave) {
    return { initialState: fallbackState, offlineEarnings: 0 };
  }

  try {
    const parsed = JSON.parse(rawSave);
    const savedLevels = new Map(
      (Array.isArray(parsed.upgrades) ? parsed.upgrades : []).map((u) => [u.id, u.level || 0]),
    );

    const upgrades = UPGRADE_DEFINITIONS.map((def) => ({
      ...def,
      level: savedLevels.get(def.id) || 0,
    }));

    const prestigePoints = Number(parsed.prestigePoints) || 0;
    const coinsPerSecond = calculateTotalCps(upgrades, prestigePoints);
    const savedCoins = Number(parsed.coins) || 0;
    const savedTotalEarnings = Number(parsed.totalEarnings) || savedCoins;
    const savedRunEarnings = Number.isFinite(Number(parsed.runEarnings))
      ? Number(parsed.runEarnings)
      : Math.max(savedCoins, 0);
    const savedHighestCoins = Number(parsed.highestCoins) || savedCoins;
    const savedLastUpdate = Number(parsed.lastUpdate) || now;

    const offlineSeconds = (now - savedLastUpdate) / 1000;
    let offlineEarnings = 0;

    if (offlineSeconds > OFFLINE_MIN_SECONDS) {
      const earned = roundCoins(coinsPerSecond * offlineSeconds);
      if (Number.isFinite(earned) && earned > 0) {
        offlineEarnings = earned;
      }
    }

    const coins = roundCoins(savedCoins + offlineEarnings);
    const runEarnings = savedRunEarnings + offlineEarnings;
    const totalEarnings = savedTotalEarnings + offlineEarnings;
    const highestCoins = Math.max(savedHighestCoins, coins);

    const initialState = {
      ...fallbackState,
      coins,
      runEarnings,
      coinsPerSecond,
      lastUpdate: now,
      upgrades,
      prestigePoints,
      coinHistory: normalizeHistory(parsed.coinHistory, now, totalEarnings),
      totalClicks: Number(parsed.totalClicks) || 0,
      manualEarnings: Number(parsed.manualEarnings) || 0,
      totalEarnings,
      startTime: Number(parsed.startTime) || now,
      prestigeCount: Number(parsed.prestigeCount) || 0,
      highestCoins,
    };

    return { initialState, offlineEarnings };
  } catch (error) {
    console.error('Error loading saved game:', error);
    localStorage.removeItem(STORAGE_KEY);
    return { initialState: fallbackState, offlineEarnings: 0 };
  }
}

export function saveGameState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error('Error saving game:', error);
    return false;
  }
}

export function clearSavedGame() {
  localStorage.removeItem(STORAGE_KEY);
}
