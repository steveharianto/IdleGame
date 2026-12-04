export const STORAGE_KEY = 'idleGameSave';

export const TICK_INTERVAL_MS = 50;
export const SAVE_INTERVAL_MS = 10_000;
export const MAX_HISTORY_POINTS = 60;
export const OFFLINE_MIN_SECONDS = 5;

export const BASE_PASSIVE_CPS = 0.1;
export const UPGRADE_COST_MULTIPLIER = 1.15;

export const PRESTIGE_REQUIREMENT = 1e6;
export const PRESTIGE_CPS_BONUS_PER_POINT = 0.10;
export const PRESTIGE_CLICK_BONUS_PER_POINT = 0.08;

export const CLICKER_UPGRADE_ID = 1;
export const CLICKER_CPS_SYNERGY_PER_LEVEL = 0.005;
export const BUY_MULTIPLIERS = [1, 10, 100, 'next', 'maxMilestone', 'max'];

export const UPGRADE_MILESTONES = [10, 25, 50, 100, 150, 200];
export const MILESTONE_MULTIPLIER = 2;

export const UPGRADE_DEFINITIONS = [
  { id: 1, name: 'Clicker', baseCost: 10, effect: 1 },
  { id: 2, name: 'Farm', baseCost: 100, effect: 5 },
  { id: 3, name: 'Mine', baseCost: 1100, effect: 50 },
  { id: 4, name: 'Factory', baseCost: 12000, effect: 500 },
  { id: 5, name: 'Bank', baseCost: 130000, effect: 6000 },
  { id: 6, name: 'Temple', baseCost: 1.5e6, effect: 75000 },
  { id: 7, name: 'Portal', baseCost: 20e6, effect: 900000 },
  { id: 8, name: 'Alchemy Lab', baseCost: 330e6, effect: 10e6 },
  { id: 9, name: 'Shipment', baseCost: 5e9, effect: 150e6 },
  { id: 10, name: 'Time Machine', baseCost: 75e9, effect: 2.5e9 },
];
