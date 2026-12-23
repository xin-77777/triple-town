// LocalStorage persistence with separate Endless and Timed difficulty records + JSON backup/restore.

import { INITIAL_COINS } from './config.js';

const STORAGE_KEY = 'triple_town_save_v2';

export function getDefaultStore() {
  return {
    version: 2,
    shared: {
      coins: INITIAL_COINS,
      theme: 'forest', // 'forest' | 'dark'
      muted: false,
      confirmTap: false,
    },
    endless: {
      highScore: 0,
      bestTile: 'grass',
      gameState: null,
    },
    timed: {
      highScores: {
        easy: 0,
        standard: 0,
        blitz: 0,
      },
    },
  };
}

function sanitizeStore(raw) {
  const def = getDefaultStore();
  if (!raw || typeof raw !== 'object') return def;

  const shared = raw.shared && typeof raw.shared === 'object' ? raw.shared : {};
  const endless = raw.endless && typeof raw.endless === 'object' ? raw.endless : {};
  const timed = raw.timed && typeof raw.timed === 'object' ? raw.timed : {};
  const ths = timed.highScores && typeof timed.highScores === 'object' ? timed.highScores : {};

  return {
    version: 2,
    shared: {
      coins: Number.isFinite(shared.coins) && shared.coins >= 0 ? Math.floor(shared.coins) : def.shared.coins,
      theme: shared.theme === 'dark' ? 'dark' : 'forest',
      muted: Boolean(shared.muted),
      confirmTap: Boolean(shared.confirmTap),
    },
    endless: {
      highScore: Number.isFinite(endless.highScore) && endless.highScore >= 0 ? Math.floor(endless.highScore) : 0,
      bestTile: typeof endless.bestTile === 'string' ? endless.bestTile : 'grass',
      gameState: endless.gameState && typeof endless.gameState === 'object' && Array.isArray(endless.gameState.grid)
        ? endless.gameState
        : null,
    },
    timed: {
      highScores: {
        easy: Number.isFinite(ths.easy) && ths.easy >= 0 ? Math.floor(ths.easy) : 0,
        standard: Number.isFinite(ths.standard) && ths.standard >= 0 ? Math.floor(ths.standard) : 0,
        blitz: Number.isFinite(ths.blitz) && ths.blitz >= 0 ? Math.floor(ths.blitz) : 0,
      },
    },
  };
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultStore();
    return sanitizeStore(JSON.parse(raw));
  } catch {
    return getDefaultStore();
  }
}

export function saveStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function exportStoreJson(store) {
  return JSON.stringify(
    {
      app: 'triple-town',
      exportedAt: new Date().toISOString(),
      data: store,
    },
    null,
    2
  );
}

export function parseImportJson(text) {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('JSON 格式不正確');
  }
  const candidate = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
  if (!candidate.shared && !candidate.endless && !candidate.timed) {
    throw new Error('找不到有效的 Triple Town 存檔欄位');
  }
  return sanitizeStore(candidate);
}
