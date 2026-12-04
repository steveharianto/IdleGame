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

export const UPGRADE_MILESTONES = [10, 25, 50, 100, 150, 200, 250, 300, 400, 500, 650, 800, 1000];
export const MILESTONE_MULTIPLIER = 2;

export const PRESTIGE_PERKS = [
  { id: 'fast-start', points: 5, name: 'Fast Start', description: 'Start runs with $25' },
  { id: 'synergy-surge', points: 25, name: 'Synergy Surge', description: '2× Clicker CPS synergy (+1%/lv)' },
  { id: 'milestone-mastery', points: 100, name: 'Milestone Mastery', description: 'Milestones give 2.25× instead of 2×' },
  { id: 'golden-touch', points: 500, name: 'Golden Touch', description: '2× all CPS and click income' },
  { id: 'cosmic-overdrive', points: 2500, name: 'Cosmic Overdrive', description: '3× all generator CPS' },
  { id: 'quantum-resonance', points: 1e5, name: 'Quantum Resonance', description: '5× all generator CPS' },
  { id: 'hyper-milestones', points: 1e7, name: 'Hyper Milestones', description: 'Milestones give 2.5× instead of 2.25×' },
  { id: 'astral-flow', points: 1e9, name: 'Astral Flow', description: '10× all CPS and click income' },
  { id: 'singularity-core', points: 1e12, name: 'Singularity Core', description: 'Milestones give 2.75× instead of 2.5×' },
  { id: 'eternal-ascension', points: 1e15, name: 'Eternal Ascension', description: '25× income & 3× Clicker CPS synergy' },
];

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
  { id: 11, name: 'Antimatter Engine', baseCost: 1.2e12, effect: 4e10 },
  { id: 12, name: 'Prism Reactor', baseCost: 2e13, effect: 6.5e11 },
  { id: 13, name: 'Dyson Sphere', baseCost: 3.5e14, effect: 1.1e13 },
  { id: 14, name: 'Quantum Core', baseCost: 6.5e15, effect: 1.9e14 },
  { id: 15, name: 'Star Forge', baseCost: 1.2e17, effect: 3.4e15 },
  { id: 16, name: 'Black Hole Tap', baseCost: 2.4e18, effect: 6.5e16 },
  { id: 17, name: 'Galactic Mint', baseCost: 5e19, effect: 1.3e18 },
  { id: 18, name: 'Dark Matter Loom', baseCost: 1.1e21, effect: 2.7e19 },
  { id: 19, name: 'Wormhole Network', baseCost: 2.5e22, effect: 5.8e20 },
  { id: 20, name: 'Reality Engine', baseCost: 6e23, effect: 1.35e22 },
  { id: 21, name: 'Multiverse Hub', baseCost: 1.5e25, effect: 3.3e23 },
  { id: 22, name: 'Entropy Weaver', baseCost: 4e26, effect: 8.5e24 },
  { id: 23, name: 'Cosmic Architect', baseCost: 1.2e28, effect: 2.4e26 },
  { id: 24, name: 'Omega Singularity', baseCost: 4e29, effect: 8e27 },
  { id: 25, name: 'Void Foundry', baseCost: 2e31, effect: 2e29 },
  { id: 26, name: 'Chronos Spire', baseCost: 1.5e36, effect: 1e34 },
  { id: 27, name: 'Hyperion Matrix', baseCost: 2.5e41, effect: 1.2e39 },
  { id: 28, name: 'Astral Citadel', baseCost: 8e43, effect: 3e41 },
  { id: 29, name: 'Singularity Loom', baseCost: 5e46, effect: 1.4e44 },
  { id: 30, name: 'Infinity Conduit', baseCost: 1e50, effect: 2e47 },
  { id: 31, name: 'Aether Nexus', baseCost: 5e53, effect: 7.5e50 },
  { id: 32, name: 'Celestial Forge', baseCost: 5e57, effect: 5.5e54 },
  { id: 33, name: 'Dimension Core', baseCost: 1e62, effect: 8e58 },
  { id: 34, name: 'Sovereign Vault', baseCost: 5e66, effect: 3e63 },
  { id: 35, name: 'Genesis Engine', baseCost: 5e74, effect: 2e71 },
  { id: 36, name: 'Eternal Apex', baseCost: 1e86, effect: 2.5e82 },
];
