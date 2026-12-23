// Main application entry: wires game engine, Timed Mode controller, UI, storage, audio, and PWA SW.

import { SHOP_PRICES, TIMED_DIFFICULTIES } from './config.js';
import {
  buyTool,
  createNewGameState,
  getPlacementPreview,
  performCellAction,
  performUndo,
  swapHoldPiece,
} from './engine.js';
import { sound } from './sound.js';
import {
  exportStoreJson,
  loadStore,
  parseImportJson,
  saveStore,
} from './storage.js';
import { TimedController } from './timed-controller.js';
import { UIController } from './ui.js';

const $ = (id) => document.getElementById(id);

class App {
  constructor() {
    this.store = loadStore();
    this.ui = new UIController();
    this.state = null; // Active game state (endless or timed)
    this.pendingConfirmCell = null; // Used when confirmTap setting is enabled
    this.longPressTimer = null;
    this.longPressTriggered = false;
    this.isAnimating = false;

    this.timed = new TimedController({
      onTick: (info) => this.ui.renderTimedTick(info),
      onUrgentSecond: () => sound.tickUrgent(),
      onTimeout: () => this.handleTimedTimeout(),
    });

    this.init();
  }

  init() {
    this.ui.applyTheme(this.store.shared.theme);
    this.ui.syncSettingsInputs(this.store.shared);
    sound.setMuted(this.store.shared.muted);
    this.ui.renderHome(this.store);
    this.ui.showScreen('home');

    this._bindHomeEvents();
    this._bindGameEvents();
    this._bindModalEvents();
    this._bindBoardPointerEvents();
    this._registerServiceWorker();

    // Auto-pause Timed Mode if user switches tab or minimizes PWA
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state?.mode === 'timed' && !this.state.gameOver) {
        this.timed.pause();
      } else if (
        !document.hidden &&
        this.state?.mode === 'timed' &&
        !this.state.gameOver &&
        !this.ui.isAnyModalOpen()
      ) {
        this.timed.resume();
      }
    });
  }

  _persist() {
    if (this.state && this.state.mode === 'endless') {
      this.store.endless.gameState = this.state;
      if (this.state.score > this.store.endless.highScore) {
        this.store.endless.highScore = this.state.score;
      }
      this.store.endless.bestTile = this.state.bestTile;
    }
    saveStore(this.store);
  }

  _bindHomeEvents() {
    $('home-theme-btn').addEventListener('click', () => this.toggleTheme());
    $('home-settings-btn').addEventListener('click', () => this.openSettings());

    $('btn-continue-endless').addEventListener('click', () => {
      if (this.store.endless.gameState && !this.store.endless.gameState.gameOver) {
        this.startEndless(false);
      } else {
        this.startEndless(true);
      }
    });

    $('btn-new-endless').addEventListener('click', () => this.startEndless(true));

    $('timed-diff-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-difficulty]');
      if (!btn) return;
      this.startTimed(btn.dataset.difficulty);
    });
  }

  _bindGameEvents() {
    $('classic-theme-btn').addEventListener('click', () => this.toggleTheme());
    $('classic-home-btn').addEventListener('click', () => this.goHomeImmediate());

    $('timed-hold-btn').addEventListener('click', () => this.handleHold());
    $('timed-settings-btn').addEventListener('click', () => this.openSettings());
    $('timed-home-btn').addEventListener('click', () => this.requestHomeConfirm());

    $('btn-hold').addEventListener('click', () => this.handleHold());
    $('btn-shop').addEventListener('click', () => this.openShop());
    $('btn-undo').addEventListener('click', () => this.handleUndo());
    $('btn-settings').addEventListener('click', () => this.openSettings());
  }

  _bindModalEvents() {
    // Close modal buttons & backdrop click
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => this.closeModalWithResume(btn.dataset.closeModal));
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop && backdrop.id !== 'gameover-modal') {
          this.closeModalWithResume(backdrop.id);
        }
      });
    });

    // Shop actions
    $('btn-buy-crystal').addEventListener('click', () => this.handleBuyTool('crystal'));
    $('btn-buy-bot').addEventListener('click', () => this.handleBuyTool('bot'));

    // Settings controls
    $('setting-theme').addEventListener('change', (e) => {
      this.store.shared.theme = e.target.value === 'dark' ? 'dark' : 'forest';
      this.ui.applyTheme(this.store.shared.theme);
      this._persist();
    });

    $('setting-mute').addEventListener('change', (e) => {
      this.store.shared.muted = e.target.checked;
      sound.setMuted(this.store.shared.muted);
      this._persist();
    });

    $('setting-confirm-tap').addEventListener('change', (e) => {
      this.store.shared.confirmTap = e.target.checked;
      this.pendingConfirmCell = null;
      this.ui.clearPreview();
      this._persist();
    });

    // JSON Export & Import
    $('btn-export-copy').addEventListener('click', async () => {
      const json = exportStoreJson(this.store);
      try {
        await navigator.clipboard.writeText(json);
        this.ui.showToast('已複製 JSON 存檔至剪貼簿');
      } catch {
        $('json-import-area').value = json;
        $('json-import-area').select();
        this.ui.showToast('已將 JSON 顯示於輸入框，請手動複製');
      }
    });

    $('btn-export-file').addEventListener('click', () => {
      const json = exportStoreJson(this.store);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `triple-town-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      this.ui.showToast('已下載 JSON 存檔');
    });

    $('btn-import-text').addEventListener('click', () => {
      const text = $('json-import-area').value.trim();
      if (!text) {
        this.ui.showToast('請先貼上備份 JSON 內容');
        return;
      }
      this.importBackupText(text);
    });

    $('json-file-input').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        this.importBackupText(text);
      } catch {
        this.ui.showToast('讀取檔案失敗');
      } finally {
        e.target.value = '';
      }
    });

    // Force cache refresh WITHOUT clearing localStorage game progress
    $('btn-force-refresh').addEventListener('click', () => this.forceUpdateCacheKeepSave());

    $('btn-restart-from-settings').addEventListener('click', () => {
      this.ui.closeModal('settings-modal');
      this.startEndless(true);
    });

    // Home confirm modal
    $('btn-cancel-home').addEventListener('click', () =>
      this.closeModalWithResume('home-confirm-modal')
    );
    $('btn-confirm-home').addEventListener('click', () => {
      this.ui.closeModal('home-confirm-modal');
      this.goHomeImmediate();
    });

    // Game Over modal
    $('btn-go-undo').addEventListener('click', () => {
      this.ui.closeModal('gameover-modal');
      this.handleUndo();
    });
    $('btn-go-retry').addEventListener('click', () => {
      this.ui.closeModal('gameover-modal');
      if (this.state?.mode === 'timed') {
        this.startTimed(this.state.difficulty);
      } else {
        this.startEndless(true);
      }
    });
    $('btn-go-home').addEventListener('click', () => {
      this.ui.closeModal('gameover-modal');
      this.goHomeImmediate();
    });
  }

  _bindBoardPointerEvents() {
    const board = $('board');

    // Desktop Hover preview
    board.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse' || !this.state || this.state.gameOver || this.isAnimating) return;
      const cellEl = e.target.closest('.cell');
      if (!cellEl) return;
      const r = Number(cellEl.dataset.r);
      const c = Number(cellEl.dataset.c);
      this.ui.renderPreview(getPlacementPreview(this.state, r, c));
    });

    board.addEventListener('pointerleave', () => {
      if (!this.pendingConfirmCell) {
        this.ui.clearPreview();
      }
    });

    // Mobile Long-Press preview
    board.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' || !this.state || this.state.gameOver || this.isAnimating) return;
      const cellEl = e.target.closest('.cell');
      if (!cellEl) return;
      const r = Number(cellEl.dataset.r);
      const c = Number(cellEl.dataset.c);
      this.longPressTriggered = false;
      clearTimeout(this.longPressTimer);
      this.longPressTimer = setTimeout(() => {
        this.longPressTriggered = true;
        this.ui.renderPreview(getPlacementPreview(this.state, r, c));
      }, 360);
    });

    const cancelLongPress = () => {
      clearTimeout(this.longPressTimer);
      if (this.longPressTriggered) {
        setTimeout(() => {
          if (!this.pendingConfirmCell) this.ui.clearPreview();
        }, 120);
      }
    };
    board.addEventListener('pointerup', cancelLongPress);
    board.addEventListener('pointercancel', cancelLongPress);

    // Click / Tap action
    board.addEventListener('click', (e) => {
      if (!this.state || this.state.gameOver || this.isAnimating) return;
      if (this.longPressTriggered) {
        this.longPressTriggered = false;
        return;
      }
      const cellEl = e.target.closest('.cell');
      if (!cellEl) return;
      const r = Number(cellEl.dataset.r);
      const c = Number(cellEl.dataset.c);
      this.handleCellTap(r, c);
    });
  }

  toggleTheme() {
    this.store.shared.theme = this.store.shared.theme === 'dark' ? 'forest' : 'dark';
    this.ui.applyTheme(this.store.shared.theme);
    this._persist();
  }

  startEndless(fresh = false) {
    this.timed.stop();
    this.pendingConfirmCell = null;
    this.ui.clearPreview();

    if (!fresh && this.store.endless.gameState && !this.store.endless.gameState.gameOver) {
      this.state = this.store.endless.gameState;
    } else {
      this.state = createNewGameState('endless', null);
      this._persist();
    }

    this.ui.setGameModeLayout('endless');
    this.ui.showScreen('game');
    this.ui.renderGame(this.state, this.store);
  }

  startTimed(difficultyId = 'standard') {
    this.timed.stop();
    this.pendingConfirmCell = null;
    this.ui.clearPreview();

    const diff = TIMED_DIFFICULTIES[difficultyId] || TIMED_DIFFICULTIES.standard;
    this.state = createNewGameState('timed', diff.id);
    this.ui.setGameModeLayout('timed');
    this.ui.showScreen('game');
    this.ui.renderGame(this.state, this.store);
    this.timed.start(diff.id);
  }

  goHomeImmediate() {
    this.timed.stop();
    this.pendingConfirmCell = null;
    this.ui.clearPreview();
    this._persist();
    this.ui.renderHome(this.store);
    this.ui.showScreen('home');
  }

  requestHomeConfirm() {
    if (this.state?.mode === 'timed' && !this.state.gameOver) {
      this.timed.pause();
      this.ui.openModal('home-confirm-modal');
    } else {
      this.goHomeImmediate();
    }
  }

  openShop() {
    if (!this.state || this.state.gameOver) return;
    if (this.state.mode === 'timed') this.timed.pause();
    this.ui.renderGame(this.state, this.store);
    this.ui.openModal('shop-modal');
  }

  openSettings() {
    if (this.state?.mode === 'timed' && !this.state.gameOver) {
      this.timed.pause();
    }
    this.ui.syncSettingsInputs(this.store.shared);
    this.ui.openModal('settings-modal');
  }

  closeModalWithResume(modalId) {
    this.ui.closeModal(modalId);
    if (
      this.state?.mode === 'timed' &&
      !this.state.gameOver &&
      !this.ui.isAnyModalOpen()
    ) {
      this.timed.resume();
    }
  }

  handleCellTap(r, c) {
    const preview = getPlacementPreview(this.state, r, c);
    if (!preview.valid) {
      sound.error();
      return;
    }

    // Optional two-step tap confirmation mode
    if (this.store.shared.confirmTap) {
      const isSame =
        this.pendingConfirmCell &&
        this.pendingConfirmCell[0] === r &&
        this.pendingConfirmCell[1] === c;
      if (!isSame) {
        this.pendingConfirmCell = [r, c];
        this.ui.renderPreview(preview);
        return;
      }
      this.pendingConfirmCell = null;
    }

    this.ui.clearPreview();

    const isTimed = this.state.mode === 'timed';
    const currentMult = isTimed ? this.timed.getMultiplier() : 1;

    const result = performCellAction(
      this.state,
      r,
      c,
      this.store.shared.coins,
      currentMult
    );

    if (!result.ok) {
      sound.error();
      return;
    }

    this.store.shared.coins = result.newSharedCoins;

    // Timed Mode speed/combo multiplier & time bonus updates
    if (isTimed) {
      if (result.mergeSteps.length > 0) {
        this.timed.registerMerge({
          isSuper: result.hasSuperMatch,
          chainCount: result.chainCount,
        });
      }
      if (result.timeBonusSec > 0) {
        this.timed.addTime(result.timeBonusSec);
        sound.timeBonus();
        const isBig = result.timeBonusSec >= 5;
        const label = isBig ? `+${result.timeBonusSec}s!` : `+${result.timeBonusSec}s`;
        this.ui.spawnFloatingText(label, {
          topCenter: true,
          variant: isBig ? 'time-super' : 'time',
        });
      }
    }

    // Audio & floating feedback
    if (result.action === 'chest') {
      sound.chestOpen();
      this.ui.spawnFloatingText(`+${result.coinsGained} 💰`, {
        cell: result.target,
        variant: 'gold',
      });
    } else if (result.action === 'bot') {
      sound.botClear();
      this.ui.spawnFloatingText('清除!', { cell: result.target });
    } else if (result.mergeSteps.length > 0) {
      const maxChain = result.chainCount || 1;
      sound.merge(maxChain, result.hasSuperMatch);
      const scoreLabel = `+${result.scoreGained.toLocaleString()}`;
      this.ui.spawnFloatingText(scoreLabel, {
        cell: result.target,
        variant: result.hasSuperMatch ? 'gold' : 'normal',
      });
      if (result.hasSuperMatch) {
        setTimeout(() => {
          this.ui.spawnFloatingText('✨ 金色進階!', {
            cell: result.target,
            variant: 'gold',
          });
        }, 160);
      } else if (maxChain >= 2) {
        setTimeout(() => {
          this.ui.spawnFloatingText(`🔥 ${maxChain}× 連鎖!`, {
            cell: result.target,
            variant: 'gold',
          });
        }, 160);
      }
    } else {
      sound.place();
    }

    if (result.trappedBears && result.trappedBears.length > 0) {
      sound.bearTrap();
      this.ui.spawnFloatingText('🪦 圍捕成功!', {
        cell: result.trappedBears[0],
        variant: 'gold',
      });
    }

    this.ui.renderGame(this.state, this.store, {
      popCell: result.action === 'place' && result.mergeSteps.length === 0 ? result.target : null,
      mergeCell: result.mergeSteps.length > 0 ? result.target : null,
    });

    this._persist();

    if (result.gameOver) {
      this.finalizeGameOver();
    }
  }

  handleHold() {
    if (!this.state || this.state.gameOver) return;
    if (swapHoldPiece(this.state)) {
      sound.hold();
      this.pendingConfirmCell = null;
      this.ui.clearPreview();
      this.ui.renderGame(this.state, this.store);
      this._persist();
    }
  }

  handleBuyTool(toolType) {
    if (!this.state || this.state.gameOver) return;
    const res = buyTool(this.state, toolType, this.store.shared.coins);
    if (!res.ok) {
      sound.error();
      this.ui.showToast('金幣不足！合併金色建築或開啟寶箱可獲得更多金幣');
      return;
    }
    this.store.shared.coins = res.newSharedCoins;
    sound.chestOpen();
    this._persist();
    this.ui.renderGame(this.state, this.store);
    this.closeModalWithResume('shop-modal');
    this.ui.showToast(toolType === 'crystal' ? '已裝備萬能水晶！' : '已裝備清除機器人！');
  }

  handleUndo() {
    if (!this.state) return;
    const res = performUndo(this.state, this.store.shared.coins);
    if (!res.ok) {
      sound.error();
      if (res.reason === 'not_enough_coins') {
        this.ui.showToast(`免費悔棋已用完，需要 ${SHOP_PRICES.undo} 金幣`);
      }
      return;
    }
    this.store.shared.coins = res.newSharedCoins;
    sound.undo();
    this.pendingConfirmCell = null;
    this.ui.clearPreview();
    this.ui.renderGame(this.state, this.store);
    this._persist();
    if (res.usedCoins) {
      this.ui.showToast(`已花費 ${SHOP_PRICES.undo} 金幣悔棋`);
    }
  }

  handleTimedTimeout() {
    if (!this.state || this.state.mode !== 'timed' || this.state.gameOver) return;
    this.state.gameOver = true;
    this.state.gameOverReason = 'timeout';
    this.finalizeGameOver();
  }

  finalizeGameOver() {
    this.timed.stop();
    sound.gameOver();
    this.ui.clearPreview();

    let isNewRecord = false;
    let bestScore = 0;

    if (this.state.mode === 'timed') {
      const diffId = this.state.difficulty || 'standard';
      const prevBest = this.store.timed.highScores[diffId] || 0;
      if (this.state.score > prevBest) {
        this.store.timed.highScores[diffId] = this.state.score;
        isNewRecord = true;
      }
      bestScore = this.store.timed.highScores[diffId];
      // Reward bonus coins for finishing a timed challenge
      const completionCoins = Math.max(10, Math.floor(this.state.score / 500));
      this.state.earnedCoins += completionCoins;
      this.store.shared.coins += completionCoins;
      saveStore(this.store);
    } else {
      const prevBest = this.store.endless.highScore || 0;
      if (this.state.score > prevBest) {
        this.store.endless.highScore = this.state.score;
        isNewRecord = true;
      }
      bestScore = this.store.endless.highScore;
      this._persist();
    }

    const canUndoLast =
      this.state.mode === 'endless' &&
      this.state.undoStack.length > 0 &&
      (this.state.freeUndos > 0 || this.store.shared.coins >= SHOP_PRICES.undo);

    this.ui.showGameOver({
      state: this.state,
      isNewRecord,
      bestScore,
      maxMultiplier: this.timed.maxMultiplier,
      canUndoLast,
    });
  }

  importBackupText(text) {
    try {
      const restored = parseImportJson(text);
      this.store = restored;
      saveStore(this.store);
      this.ui.applyTheme(this.store.shared.theme);
      this.ui.syncSettingsInputs(this.store.shared);
      sound.setMuted(this.store.shared.muted);
      this.ui.renderHome(this.store);
      if (this.state?.mode === 'endless' && this.store.endless.gameState) {
        this.state = this.store.endless.gameState;
        this.ui.renderGame(this.state, this.store);
      }
      $('json-import-area').value = '';
      this.ui.showToast('存檔匯入成功！');
    } catch (err) {
      sound.error();
      this.ui.showToast(`匯入失敗：${err.message}`);
    }
  }

  async forceUpdateCacheKeepSave() {
    this._persist();
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => r.unregister())));
      }
      this.ui.showToast('快取已清除（存檔已保留），即將重新整理…');
      setTimeout(() => window.location.reload(), 650);
    } catch {
      window.location.reload();
    }
  }

  _registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
      });
    }
  }
}

new App();
