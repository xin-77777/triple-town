// Core configuration, merge ladders, scores, probabilities, and Timed Mode rules.

export const GRID_SIZE = 6;
export const FREE_UNDOS_PER_GAME = 3;
export const MAX_UNDO_HISTORY = 10;
export const INITIAL_COINS = 200;

export const SHOP_PRICES = {
  crystal: 80,
  bot: 100,
  undo: 50,
};

export const TILES = {
  grass: {
    id: 'grass',
    name: '草叢',
    actionText: '放置草叢',
    tier: 1,
    line: 'plant',
    next: 'bush',
    baseScore: 5,
    goldenCoins: 2,
    canMatch: true,
    isBuilding: false,
  },
  bush: {
    id: 'bush',
    name: '灌木',
    actionText: '放置灌木',
    tier: 2,
    line: 'plant',
    next: 'tree',
    baseScore: 20,
    goldenCoins: 5,
    canMatch: true,
    isBuilding: false,
  },
  tree: {
    id: 'tree',
    name: '大樹',
    actionText: '放置大樹',
    tier: 3,
    line: 'plant',
    next: 'hut',
    baseScore: 100,
    goldenCoins: 10,
    canMatch: true,
    isBuilding: false,
  },
  hut: {
    id: 'hut',
    name: '小木屋',
    actionText: '放置小木屋',
    tier: 4,
    line: 'plant',
    next: 'house',
    baseScore: 500,
    goldenCoins: 20,
    canMatch: true,
    isBuilding: true,
  },
  house: {
    id: 'house',
    name: '洋房',
    actionText: '放置洋房',
    tier: 5,
    line: 'plant',
    next: 'mansion',
    baseScore: 1500,
    goldenCoins: 35,
    canMatch: true,
    isBuilding: true,
  },
  mansion: {
    id: 'mansion',
    name: '豪宅',
    actionText: '放置豪宅',
    tier: 6,
    line: 'plant',
    next: 'castle',
    baseScore: 5000,
    goldenCoins: 60,
    canMatch: true,
    isBuilding: true,
  },
  castle: {
    id: 'castle',
    name: '城堡',
    actionText: '放置城堡',
    tier: 7,
    line: 'plant',
    next: 'floating_castle',
    baseScore: 20000,
    goldenCoins: 100,
    canMatch: true,
    isBuilding: true,
  },
  floating_castle: {
    id: 'floating_castle',
    name: '浮空城',
    actionText: '放置浮空城',
    tier: 8,
    line: 'plant',
    next: null,
    baseScore: 100000,
    goldenCoins: 250,
    canMatch: false,
    isBuilding: true,
  },
  bear: {
    id: 'bear',
    name: '小熊',
    actionText: '放置小熊',
    tier: 0,
    line: 'ruin',
    next: null,
    baseScore: 0,
    goldenCoins: 0,
    canMatch: false,
    isBear: true,
  },
  tombstone: {
    id: 'tombstone',
    name: '墓碑',
    actionText: '放置墓碑',
    tier: 2,
    line: 'ruin',
    next: 'church',
    baseScore: 50,
    goldenCoins: 8,
    canMatch: true,
    isBuilding: false,
  },
  church: {
    id: 'church',
    name: '教堂',
    actionText: '放置教堂',
    tier: 4,
    line: 'ruin',
    next: 'cathedral',
    baseScore: 1000,
    goldenCoins: 25,
    canMatch: true,
    isBuilding: true,
  },
  cathedral: {
    id: 'cathedral',
    name: '大教堂',
    actionText: '放置大教堂',
    tier: 6,
    line: 'ruin',
    next: 'chest',
    baseScore: 5000,
    goldenCoins: 60,
    canMatch: true,
    isBuilding: true,
  },
  chest: {
    id: 'chest',
    name: '寶箱',
    actionText: '開啟寶箱',
    tier: 7,
    line: 'ruin',
    next: null,
    baseScore: 2500,
    openScore: 1500,
    openCoins: 180,
    goldenCoins: 120,
    canMatch: false,
    isChest: true,
  },
  rock: {
    id: 'rock',
    name: '石頭',
    actionText: '放置石頭',
    tier: 1,
    line: 'obstacle',
    next: 'chest',
    baseScore: 10,
    goldenCoins: 20,
    canMatch: true,
    isObstacle: true,
  },
  crystal: {
    id: 'crystal',
    name: '萬能水晶',
    actionText: '使用萬能水晶',
    tier: 0,
    line: 'tool',
    next: null,
    baseScore: 0,
    canMatch: false,
    isTool: true,
  },
  bot: {
    id: 'bot',
    name: '清除機器人',
    actionText: '點擊物件清除',
    tier: 0,
    line: 'tool',
    next: null,
    baseScore: 25,
    canMatch: false,
    isTool: true,
  },
};

export const PLANT_RANK = [
  'grass',
  'bush',
  'tree',
  'hut',
  'house',
  'mansion',
  'castle',
  'floating_castle',
];

export const RUIN_RANK = ['tombstone', 'church', 'cathedral', 'chest'];

// Used to determine "highest building achieved"
export const ACHIEVEMENT_ORDER = [
  'grass',
  'bush',
  'tree',
  'tombstone',
  'hut',
  'church',
  'house',
  'cathedral',
  'mansion',
  'chest',
  'castle',
  'floating_castle',
];

export const SPAWN_WEIGHTS = [
  { type: 'grass', weight: 54 },
  { type: 'bush', weight: 16 },
  { type: 'tree', weight: 5 },
  { type: 'hut', weight: 1.5 },
  { type: 'bear', weight: 13.5 },
  { type: 'crystal', weight: 5.5 },
  { type: 'bot', weight: 4.5 },
];

export const TIMED_DIFFICULTIES = {
  easy: {
    id: 'easy',
    name: '輕鬆場',
    subtitle: '2 分鐘',
    duration: 120,
    badge: '🌿',
  },
  standard: {
    id: 'standard',
    name: '標準場',
    subtitle: '1 分 30 秒',
    duration: 90,
    badge: '⏱️',
  },
  blitz: {
    id: 'blitz',
    name: '極速場',
    subtitle: '1 分鐘',
    duration: 60,
    badge: '⚡',
  },
};

export const TIMED_MULTIPLIERS = [1.0, 1.5, 2.0, 2.5, 3.0];

export const TIMED_RULES = {
  decayIntervalMs: 6000,       // Step down multiplier after 6s without a merge
  fastMergeWindowMs: 5000,     // Merge within 5s steps up multiplier
  urgentThresholdSec: 15,      // Turn timer orange-red & pulse <= 15s
  normalMatchTimeSec: 2,       // +2s for normal 3-match
  superMatchTimeSec: 5,        // +5s for 4+ golden merge or chain reaction
  bearOrChestTimeSec: 4,       // +4s for trapping bear or opening chest
  bearTrapBonusScore: 250,     // Extra bonus score in timed mode when trapping bear
  chestBonusScore: 1000,       // Extra bonus score in timed mode when opening chest
};
