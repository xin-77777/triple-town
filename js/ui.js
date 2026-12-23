// DOM rendering, preview overlays, animations, modals, and toast helper.

import { GRID_SIZE, SHOP_PRICES, TILES, TIMED_DIFFICULTIES } from './config.js';
import { getTileSvg, UI_ICONS } from './svg-icons.js';
import { formatCountdown } from './timed-controller.js';

const $ = (id) => document.getElementById(id);

export class UIController {
  constructor() {
    this.cells = [];
    this.toastTimer = null;
    this._initStaticIcons();
    this._buildBoardDom();
  }

  _initStaticIcons() {
    $('home-settings-btn').innerHTML = UI_ICONS.gear;
    $('classic-home-btn').innerHTML = UI_ICONS.home;
    $('timed-settings-btn').innerHTML = UI_ICONS.gear;
    $('timed-home-btn').innerHTML = UI_ICONS.home;
    $('icon-shop-wrap').innerHTML = UI_ICONS.shop;
    $('icon-undo-wrap').innerHTML = UI_ICONS.undo;
    $('icon-settings-wrap').innerHTML = UI_ICONS.gear;
    $('shop-crystal-icon').innerHTML = getTileSvg('crystal');
    $('shop-bot-icon').innerHTML = getTileSvg('bot');
  }

  _buildBoardDom() {
    const boardEl = $('board');
    boardEl.innerHTML = '';
    this.cells = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      const row = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `cell ${(r + c) % 2 === 1 ? 'checker-b' : ''}`;
        btn.dataset.r = String(r);
        btn.dataset.c = String(c);
        btn.setAttribute('aria-label', `第 ${r + 1} 列第 ${c + 1} 格`);
        boardEl.appendChild(btn);
        row.push(btn);
      }
      this.cells.push(row);
    }
  }

  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const icon = theme === 'dark' ? UI_ICONS.sun : UI_ICONS.moon;
    $('home-theme-btn').innerHTML = icon;
    $('classic-theme-btn').innerHTML = icon;
    $('setting-theme').value = theme;
  }

  syncSettingsInputs(shared) {
    $('setting-theme').value = shared.theme;
    $('setting-mute').checked = Boolean(shared.muted);
    $('setting-confirm-tap').checked = Boolean(shared.confirmTap);
  }

  showScreen(name) {
    $('home-screen').classList.toggle('hidden', name !== 'home');
    $('game-screen').classList.toggle('hidden', name !== 'game');
  }

  renderHome(store) {
    $('home-coins').textContent = store.shared.coins.toLocaleString();
    $('home-endless-best').textContent = store.endless.highScore.toLocaleString();
    $('home-timed-best-easy').textContent = store.timed.highScores.easy.toLocaleString();
    $('home-timed-best-standard').textContent = store.timed.highScores.standard.toLocaleString();
    $('home-timed-best-blitz').textContent = store.timed.highScores.blitz.toLocaleString();

    const hasSaved = Boolean(store.endless.gameState && !store.endless.gameState.gameOver);
    const contBtn = $('btn-continue-endless');
    contBtn.classList.toggle('hidden', !hasSaved);
  }

  setGameModeLayout(mode) {
    const isTimed = mode === 'timed';
    $('classic-hud').classList.toggle('hidden', isTimed);
    $('timed-hud').classList.toggle('hidden', !isTimed);
    $('piece-queue-bar').classList.toggle('hidden', isTimed);
    $('settings-endless-actions').classList.toggle('hidden', isTimed);
  }

  renderGame(state, store, { popCell = null, mergeCell = null } = {}) {
    const coins = store.shared.coins;
    const isTimed = state.mode === 'timed';

    // Update HUD scores & coins
    if (isTimed) {
      $('timed-score-val').textContent = state.score.toLocaleString();
      $('timed-coins').textContent = coins.toLocaleString();
      const pieceDef = TILES[state.currentPiece] || TILES.grass;
      $('timed-piece-icon').innerHTML = getTileSvg(state.currentPiece);
      $('timed-piece-text').textContent = pieceDef.actionText || `放置${pieceDef.name}`;
      $('timed-next-icon').innerHTML = getTileSvg(state.nextPiece);

      // Right-aligned hold button icon
      const timedHoldSlot = $('timed-hold-slot');
      timedHoldSlot.innerHTML = state.holdPiece ? getTileSvg(state.holdPiece) : UI_ICONS.hold;
    } else {
      $('classic-score').textContent = state.score.toLocaleString();
      $('classic-best').textContent = Math.max(store.endless.highScore, state.score).toLocaleString();
      $('classic-coins').textContent = coins.toLocaleString();
    }

    // Bottom toolbar
    $('hold-icon').innerHTML = state.holdPiece ? getTileSvg(state.holdPiece) : UI_ICONS.hold;
    const curDef = TILES[state.currentPiece] || TILES.grass;
    $('current-piece-icon').innerHTML = getTileSvg(state.currentPiece);
    $('current-piece-name').textContent = curDef.name;
    $('next-piece-icon').innerHTML = getTileSvg(state.nextPiece);

    // Undo button badge
    const undoBtn = $('btn-undo');
    const undoBadge = $('undo-badge');
    const canUndo = state.undoStack && state.undoStack.length > 0;
    undoBtn.disabled = !canUndo;
    if (state.freeUndos > 0) {
      undoBadge.textContent = String(state.freeUndos);
      undoBadge.classList.remove('badge-coin');
    } else {
      undoBadge.textContent = `$${SHOP_PRICES.undo}`;
      undoBadge.classList.add('badge-coin');
    }

    // Shop coins
    $('shop-coins').textContent = coins.toLocaleString();
    $('btn-buy-crystal').disabled = coins < SHOP_PRICES.crystal;
    $('btn-buy-bot').disabled = coins < SHOP_PRICES.bot;

    // Render 6x6 Grid
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const cellEl = this.cells[r][c];
        const cell = state.grid[r][c];
        cellEl.classList.remove(
          'is-golden',
          'is-chest',
          'preview-target',
          'preview-merge',
          'preview-bot'
        );

        if (!cell) {
          cellEl.innerHTML = '';
          cellEl.setAttribute('aria-label', `空位 (${r + 1},${c + 1})`);
        } else {
          const def = TILES[cell.type];
          const isPop = popCell && popCell[0] === r && popCell[1] === c;
          const isMerge = mergeCell && mergeCell[0] === r && mergeCell[1] === c;
          const animClass = isMerge ? 'anim-merge' : isPop ? 'anim-pop' : '';
          if (cell.isGolden) cellEl.classList.add('is-golden');
          if (cell.type === 'chest') cellEl.classList.add('is-chest');
          cellEl.innerHTML = `<div class="cell-content ${animClass}">${getTileSvg(
            cell.type,
            cell.isGolden
          )}</div>`;
          cellEl.setAttribute(
            'aria-label',
            `${cell.isGolden ? '金色' : ''}${def?.name || cell.type}`
          );
        }
      }
    }
  }

  renderTimedTick({ remainingSeconds, isUrgent, multiplier, heatRatio }) {
    $('timed-time-val').textContent = formatCountdown(remainingSeconds);
    $('timed-timer-cell').classList.toggle('is-urgent', isUrgent);
    $('timed-mult-val').textContent = `${multiplier.toFixed(1)}X`;
    $('timed-mult-heat').style.width = `${Math.round(heatRatio * 100)}%`;
  }

  clearPreview() {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const el = this.cells[r][c];
        el.classList.remove('preview-target', 'preview-merge', 'preview-bot');
        const ghost = el.querySelector('.preview-ghost');
        if (ghost) ghost.remove();
      }
    }
    $('preview-banner').classList.add('hidden');
  }

  renderPreview(preview) {
    this.clearPreview();
    if (!preview || !preview.valid) return;

    const [tr, tc] = preview.target;
    const targetEl = this.cells[tr][tc];
    const banner = $('preview-banner');

    if (preview.action === 'bot') {
      targetEl.classList.add('preview-bot');
      banner.textContent = '🤖 點擊移除此物件';
      banner.classList.remove('hidden');
      return;
    }

    if (preview.action === 'chest') {
      targetEl.classList.add('preview-merge');
      banner.textContent = '💰 點擊開啟寶箱獲得大量金幣！';
      banner.classList.remove('hidden');
      return;
    }

    targetEl.classList.add('preview-target');

    // Add ghost tile icon
    const ghost = document.createElement('div');
    ghost.className = 'preview-ghost';
    ghost.innerHTML = getTileSvg(preview.resultType, preview.resultGolden);
    targetEl.appendChild(ghost);

    if (preview.willMerge) {
      for (const [mr, mc] of preview.matchCells) {
        this.cells[mr][mc].classList.add('preview-merge');
      }
      const resDef = TILES[preview.resultType];
      const prefix = preview.resultGolden ? '✨ 金色' : '⬆️ 合併成';
      const chainText = preview.chainCount >= 2 ? `（${preview.chainCount}× 連鎖！）` : '';
      banner.textContent = `${prefix}${resDef?.name || ''}${chainText}`;
      banner.classList.remove('hidden');
    } else {
      const resDef = TILES[preview.resultType];
      banner.textContent = `放置${resDef?.name || ''}`;
      banner.classList.remove('hidden');
    }
  }

  spawnFloatingText(text, { cell = null, variant = 'normal', topCenter = false } = {}) {
    const layer = $('float-layer');
    const stageRect = $('board-stage').getBoundingClientRect();
    const el = document.createElement('div');
    el.className = `float-pop ${
      variant === 'gold'
        ? 'float-gold'
        : variant === 'time'
        ? 'float-time'
        : variant === 'time-super'
        ? 'float-time-super'
        : ''
    }`;
    el.textContent = text;

    if (topCenter || !cell) {
      el.style.left = '50%';
      el.style.top = '12%';
    } else {
      const [r, c] = cell;
      const cellRect = this.cells[r][c].getBoundingClientRect();
      const x = cellRect.left - stageRect.left + cellRect.width / 2;
      const y = cellRect.top - stageRect.top + cellRect.height * 0.35;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
    }

    layer.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  openModal(id) {
    $(id).classList.remove('hidden');
  }

  closeModal(id) {
    $(id).classList.add('hidden');
  }

  isAnyModalOpen() {
    return ['shop-modal', 'settings-modal', 'home-confirm-modal', 'gameover-modal'].some(
      (id) => !$(id).classList.contains('hidden')
    );
  }

  showGameOver({ state, isNewRecord, bestScore, maxMultiplier, canUndoLast }) {
    const isTimed = state.mode === 'timed';
    const diff = isTimed ? TIMED_DIFFICULTIES[state.difficulty] : null;

    $('gameover-badge').classList.toggle('hidden', !isNewRecord);
    $('gameover-title').textContent = isTimed
      ? `限時挑戰結算（${diff?.name || ''}）`
      : '經典模式結算';
    $('gameover-subtitle').textContent =
      state.gameOverReason === 'timeout'
        ? '時間到！本次建城表現精彩！'
        : '6×6 棋盤已全部填滿！';

    $('go-score').textContent = state.score.toLocaleString();
    $('go-best').textContent = bestScore.toLocaleString();
    $('go-coins').textContent = `+${state.earnedCoins.toLocaleString()}`;

    if (isTimed) {
      $('go-extra-label').textContent = '最高倍率';
      $('go-extra-val').textContent = `${(maxMultiplier || 1).toFixed(1)}X`;
      $('btn-go-retry').textContent = '再挑戰一次';
    } else {
      $('go-extra-label').textContent = '達成最高建築';
      $('go-extra-val').textContent = TILES[state.bestTile]?.name || '草叢';
      $('btn-go-retry').textContent = '再玩一局';
    }

    const undoBtn = $('btn-go-undo');
    undoBtn.classList.toggle('hidden', isTimed || !canUndoLast);
    if (!isTimed && canUndoLast) {
      undoBtn.textContent =
        state.freeUndos > 0
          ? `悔棋最後一步（免費剩 ${state.freeUndos} 次）`
          : `花費 ${SHOP_PRICES.undo} 金幣悔棋最後一步`;
    }

    this.openModal('gameover-modal');
  }

  showToast(message) {
    const el = $('toast');
    el.textContent = message;
    el.classList.remove('hidden');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, 2400);
  }
}
