import {
  BASE_PASSIVE_CPS,
  CLICKER_UPGRADE_ID,
  PRESTIGE_CLICK_MULTIPLIER,
  PRESTIGE_CPS_MULTIPLIER,
  PRESTIGE_REQUIREMENT,
  UPGRADE_COST_MULTIPLIER,
} from './config';

export function roundCoins(value) {
  return Number(value.toFixed(10));
}

export function calculatePrestigeGain(coins) {
  if (coins < PRESTIGE_REQUIREMENT) return 0;
  return Math.floor(5 * Math.cbrt(coins / PRESTIGE_REQUIREMENT));
}

export function calculatePrestigeCpsBonus(prestigePoints) {
  return Math.pow(PRESTIGE_CPS_MULTIPLIER, prestigePoints);
}

export function calculatePrestigeClickBonus(prestigePoints) {
  return Math.pow(PRESTIGE_CLICK_MULTIPLIER, prestigePoints);
}

export function calculateBaseCps(upgrades) {
  return upgrades.reduce((sum, upgrade) => {
    if (upgrade.id === CLICKER_UPGRADE_ID) return sum;
    return sum + upgrade.effect * upgrade.level;
  }, BASE_PASSIVE_CPS);
}

export function calculateTotalCps(upgrades, prestigePoints) {
  return calculateBaseCps(upgrades) * calculatePrestigeCpsBonus(prestigePoints);
}

export function calculateClickValue(upgrades, prestigePoints) {
  const clicker = upgrades.find((u) => u.id === CLICKER_UPGRADE_ID);
  const baseClick = 1 + (clicker?.level || 0);
  return baseClick * calculatePrestigeClickBonus(prestigePoints);
}

export function getSingleLevelCost(baseCost, level) {
  return Math.floor(baseCost * Math.pow(UPGRADE_COST_MULTIPLIER, level));
}

export function getBulkUpgradeCost(upgrade, quantity) {
  if (quantity <= 0) return 0;

  let totalCost = 0;
  for (let i = 0; i < quantity; i += 1) {
    totalCost += getSingleLevelCost(upgrade.baseCost, upgrade.level + i);
  }
  return totalCost;
}

export function calculateMaxAffordable(upgrade, coins) {
  let quantity = 0;
  let totalCost = 0;

  while (quantity < Number.MAX_SAFE_INTEGER) {
    const nextCost = getSingleLevelCost(upgrade.baseCost, upgrade.level + quantity);
    if (!Number.isFinite(nextCost) || totalCost + nextCost > coins) {
      break;
    }
    totalCost += nextCost;
    quantity += 1;
  }

  return quantity;
}

/**
 * Resolves the effective purchase quantity, cost, and affordability for an upgrade row.
 */
export function getUpgradePurchaseDetails(upgrade, coins, buyMultiplier) {
  const isMaxMode = buyMultiplier === 'max';
  const quantity = isMaxMode
    ? calculateMaxAffordable(upgrade, coins)
    : Number(buyMultiplier);

  const cost = getBulkUpgradeCost(upgrade, quantity);
  const isMaxZero = isMaxMode && quantity === 0;
  const canAfford = quantity > 0 && coins >= cost;

  let progress = 100;
  if (!canAfford) {
    progress = cost > 0 && !isMaxZero ? Math.min(100, (coins / cost) * 100) : 0;
  }

  return {
    quantity,
    cost,
    canAfford,
    isMaxMode,
    isMaxZero,
    progress,
  };
}

/**
 * Computes the incremental effect gained by buying `quantity` levels of an upgrade.
 */
export function getUpgradeGainPreview(upgrade, quantity, buyMultiplier, prestigePoints) {
  const isClicker = upgrade.id === CLICKER_UPGRADE_ID;
  const multiplier = isClicker
    ? calculatePrestigeClickBonus(prestigePoints)
    : calculatePrestigeCpsBonus(prestigePoints);

  if (quantity > 0) {
    return upgrade.effect * quantity * multiplier;
  }

  if (buyMultiplier !== 1) {
    return 0;
  }

  return upgrade.effect * multiplier;
}
