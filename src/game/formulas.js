import {
  BASE_PASSIVE_CPS,
  CLICKER_CPS_SYNERGY_PER_LEVEL,
  CLICKER_UPGRADE_ID,
  MILESTONE_MULTIPLIER,
  PRESTIGE_CLICK_BONUS_PER_POINT,
  PRESTIGE_CPS_BONUS_PER_POINT,
  PRESTIGE_PERKS,
  PRESTIGE_REQUIREMENT,
  UPGRADE_COST_MULTIPLIER,
  UPGRADE_MILESTONES,
} from './config';

export function roundCoins(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.abs(value) < 1e12 ? Number(value.toFixed(10)) : value;
}

export function getPrestigePerkState(prestigePoints = 0) {
  const unlocked = PRESTIGE_PERKS.filter((perk) => prestigePoints >= perk.points);
  const next = PRESTIGE_PERKS.find((perk) => prestigePoints < perk.points) || null;

  const synergyMultiplier =
    prestigePoints >= 1e15 ? 3 : prestigePoints >= 25 ? 2 : 1;
  const milestoneFactor =
    prestigePoints >= 1e12
      ? 2.75
      : prestigePoints >= 1e7
        ? 2.5
        : prestigePoints >= 100
          ? 2.25
          : MILESTONE_MULTIPLIER;
  const globalIncomeMultiplier =
    (prestigePoints >= 500 ? 2 : 1) *
    (prestigePoints >= 1e9 ? 10 : 1) *
    (prestigePoints >= 1e15 ? 25 : 1);
  const generatorMultiplier =
    (prestigePoints >= 2500 ? 3 : 1) * (prestigePoints >= 1e5 ? 5 : 1);

  return {
    unlocked,
    next,
    total: PRESTIGE_PERKS.length,
    startingCoins: prestigePoints >= 5 ? 25 : 0,
    clickSynergyPerLevel: CLICKER_CPS_SYNERGY_PER_LEVEL * synergyMultiplier,
    milestoneFactor,
    globalIncomeMultiplier,
    generatorMultiplier,
  };
}

/**
 * Computes milestone progress and cumulative output multiplier for an upgrade level.
 */
export function getUpgradeMilestoneInfo(level, milestoneFactor = MILESTONE_MULTIPLIER) {
  let count = 0;
  for (const threshold of UPGRADE_MILESTONES) {
    if (level >= threshold) {
      count += 1;
    } else {
      break;
    }
  }

  const prevThreshold = count > 0 ? UPGRADE_MILESTONES[count - 1] : 0;
  const nextThreshold =
    count < UPGRADE_MILESTONES.length ? UPGRADE_MILESTONES[count] : null;
  const multiplier = Math.pow(milestoneFactor, count);

  const progressPercent =
    nextThreshold === null
      ? 100
      : Math.min(100, Math.max(0, ((level - prevThreshold) / (nextThreshold - prevThreshold)) * 100));

  return {
    count,
    factor: milestoneFactor,
    multiplier,
    prevThreshold,
    nextThreshold,
    progressPercent,
  };
}

export function calculatePrestigeGain(runEarnings) {
  if (runEarnings < PRESTIGE_REQUIREMENT) return 0;
  return Math.floor(5 * Math.cbrt(runEarnings / PRESTIGE_REQUIREMENT));
}

export function getEarningsForPrestigePoints(points) {
  if (points <= 0) return 0;
  return PRESTIGE_REQUIREMENT * Math.pow(points / 5, 3);
}

export function getPrestigeProgress(runEarnings) {
  const gain = calculatePrestigeGain(runEarnings);

  if (gain <= 0) {
    return {
      unlocked: false,
      gain: 0,
      nextStep: 1,
      current: runEarnings,
      target: PRESTIGE_REQUIREMENT,
      progressPercent: Math.min(100, Math.max(0, (runEarnings / PRESTIGE_REQUIREMENT) * 100)),
    };
  }

  const nextStep =
    gain >= 1000 ? Math.pow(10, Math.floor(Math.log10(gain)) - 2) : 1;
  const prevTarget = getEarningsForPrestigePoints(gain);
  const nextTarget = getEarningsForPrestigePoints(gain + nextStep);
  const span = Math.max(1, nextTarget - prevTarget);

  return {
    unlocked: true,
    gain,
    nextStep,
    current: runEarnings,
    prevTarget,
    target: nextTarget,
    progressPercent: Math.min(100, Math.max(0, ((runEarnings - prevTarget) / span) * 100)),
  };
}

export function calculatePrestigeCpsBonus(prestigePoints) {
  return 1 + prestigePoints * PRESTIGE_CPS_BONUS_PER_POINT;
}

export function calculatePrestigeClickBonus(prestigePoints) {
  return 1 + prestigePoints * PRESTIGE_CLICK_BONUS_PER_POINT;
}

export function calculateBaseCps(upgrades, prestigePoints = 0) {
  const { milestoneFactor } = getPrestigePerkState(prestigePoints);

  return upgrades.reduce((sum, upgrade) => {
    if (upgrade.id === CLICKER_UPGRADE_ID) return sum;
    const { multiplier } = getUpgradeMilestoneInfo(upgrade.level, milestoneFactor);
    return sum + upgrade.effect * upgrade.level * multiplier;
  }, BASE_PASSIVE_CPS);
}

export function calculateTotalCps(upgrades, prestigePoints) {
  const { globalIncomeMultiplier, generatorMultiplier } =
    getPrestigePerkState(prestigePoints);

  return (
    calculateBaseCps(upgrades, prestigePoints) *
    calculatePrestigeCpsBonus(prestigePoints) *
    globalIncomeMultiplier *
    generatorMultiplier
  );
}

export function calculateClickValue(upgrades, prestigePoints) {
  const clicker = upgrades.find((u) => u.id === CLICKER_UPGRADE_ID);
  const clickerLevel = clicker?.level || 0;
  const { milestoneFactor, clickSynergyPerLevel, globalIncomeMultiplier } =
    getPrestigePerkState(prestigePoints);
  const { multiplier } = getUpgradeMilestoneInfo(clickerLevel, milestoneFactor);

  const baseClick =
    (1 + clickerLevel * multiplier) *
    calculatePrestigeClickBonus(prestigePoints) *
    globalIncomeMultiplier;
  const totalCps = calculateTotalCps(upgrades, prestigePoints);
  const cpsSynergy = totalCps * clickerLevel * clickSynergyPerLevel;

  return baseClick + cpsSynergy;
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

  while (quantity < 5000) {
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
 * Resolves purchase quantity, cost, affordability, and progress bar fill.
 * When in 'max' mode and 0 are affordable, previews the cost/progress of 1 level.
 */
export function getUpgradePurchaseDetails(upgrade, coins, buyMultiplier) {
  const isMaxMode = buyMultiplier === 'max';
  const isNextMode = buyMultiplier === 'next';
  const isMaxMilestoneMode = buyMultiplier === 'maxMilestone';
  const isMilestoneMode = isNextMode || isMaxMilestoneMode;

  let quantity = 0;
  let targetMilestone = null;

  if (isMaxMode) {
    quantity = calculateMaxAffordable(upgrade, coins);
  } else if (isNextMode) {
    targetMilestone = getUpgradeMilestoneInfo(upgrade.level).nextThreshold;
    quantity = targetMilestone !== null ? Math.max(1, targetMilestone - upgrade.level) : 1;
  } else if (isMaxMilestoneMode) {
    const { nextThreshold } = getUpgradeMilestoneInfo(upgrade.level);
    if (nextThreshold === null) {
      quantity = 1;
    } else {
      const maxAffordableLevel = upgrade.level + calculateMaxAffordable(upgrade, coins);
      let highestReachable = null;
      for (const threshold of UPGRADE_MILESTONES) {
        if (threshold > upgrade.level && threshold <= maxAffordableLevel) {
          highestReachable = threshold;
        }
      }
      targetMilestone = highestReachable ?? nextThreshold;
      quantity = Math.max(1, targetMilestone - upgrade.level);
    }
  } else {
    quantity = Number(buyMultiplier);
  }

  const isMaxZero = isMaxMode && quantity === 0;
  const previewQuantity = isMaxZero ? 1 : quantity;
  const cost = getBulkUpgradeCost(upgrade, previewQuantity);
  const canAfford = quantity > 0 && coins >= cost;

  const progress = canAfford
    ? 100
    : cost > 0
      ? Math.min(100, Math.max(0, (coins / cost) * 100))
      : 0;

  return {
    quantity,
    previewQuantity,
    cost,
    canAfford,
    isMaxMode,
    isMaxZero,
    isMilestoneMode,
    targetMilestone,
    progress,
  };
}

/**
 * Computes the exact incremental output gained by buying `previewQuantity` levels,
 * automatically reflecting any milestone multipliers crossed by the purchase.
 */
export function getUpgradeGainPreview(upgrade, previewQuantity, prestigePoints, allUpgrades) {
  const qty = Math.max(1, previewQuantity);
  const nextUpgrades = allUpgrades.map((u) =>
    u.id === upgrade.id ? { ...u, level: u.level + qty } : u,
  );

  if (upgrade.id === CLICKER_UPGRADE_ID) {
    const currentClick = calculateClickValue(allUpgrades, prestigePoints);
    const nextClick = calculateClickValue(nextUpgrades, prestigePoints);
    return Math.max(0, nextClick - currentClick);
  }

  const currentCps = calculateTotalCps(allUpgrades, prestigePoints);
  const nextCps = calculateTotalCps(nextUpgrades, prestigePoints);
  return Math.max(0, nextCps - currentCps);
}

/**
 * Buys the highest affordable milestone for each unlocked upgrade (highest tier first).
 * Returns the original state reference if nothing was affordable.
 */
export function applyAutoBuyMaxMilestones(prevState) {
  let remainingCoins = roundCoins(prevState.coins);
  let boughtAny = false;
  const nextUpgrades = prevState.upgrades.map((u) => ({ ...u }));

  for (let i = nextUpgrades.length - 1; i >= 0; i -= 1) {
    const upgrade = nextUpgrades[i];
    const isUnlocked = prevState.totalEarnings >= upgrade.baseCost || upgrade.level > 0;
    if (!isUnlocked) continue;

    const { quantity, cost, canAfford, targetMilestone } = getUpgradePurchaseDetails(
      upgrade,
      remainingCoins,
      'maxMilestone',
    );

    if (canAfford && targetMilestone !== null) {
      remainingCoins = roundCoins(remainingCoins - cost);
      nextUpgrades[i].level += quantity;
      boughtAny = true;
    }
  }

  if (!boughtAny) {
    return prevState;
  }

  return {
    ...prevState,
    coins: remainingCoins,
    coinsPerSecond: calculateTotalCps(nextUpgrades, prevState.prestigePoints),
    upgrades: nextUpgrades,
    lastUpdate: Date.now(),
  };
}
