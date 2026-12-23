// Core 6x6 Triple Town pure game engine: placement, BFS merging, golden 4+ upgrades,
// chain reactions, bear movement & trapping, crystal/bot tools, chest opening, and undo.

import {
  ACHIEVEMENT_ORDER,
  FREE_UNDOS_PER_GAME,
  GRID_SIZE,
  MAX_UNDO_HISTORY,
  SHOP_PRICES,
  SPAWN_WEIGHTS,
  TILES,
  TIMED_RULES,
} from './config.js';

const DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

function inBounds(r, c) {
  return r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE;
}

function cloneGrid(grid) {
  return grid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function pickRandomPiece() {
  const total = SPAWN_WEIGHTS.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * total;
  for (const item of SPAWN_WEIGHTS) {
    roll -= item.weight;
    if (roll <= 0) return item.type;
  }
  return 'grass';
}

function findCluster(grid, startR, startC, matchType) {
  const visited = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(false));
  const queue = [[startR, startC]];
  const cluster = [];
  visited[startR][startC] = true;

  while (queue.length > 0) {
    const [r, c] = queue.shift();
    cluster.push([r, c]);
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inBounds(nr, nc) || visited[nr][nc]) continue;
      const cell = grid[nr][nc];
      if (cell && cell.type === matchType) {
        visited[nr][nc] = true;
        queue.push([nr, nc]);
      }
    }
  }
  return cluster;
}

function resolveCrystalType(grid, r, c) {
  // Find all matchable neighbor types that would form a cluster of >= 3 at (r, c)
  const candidateTypes = new Set();
  for (const [dr, dc] of DIRS) {
    const nr = r + dr;
    const nc = c + dc;
    if (!inBounds(nr, nc)) continue;
    const cell = grid[nr][nc];
    if (cell && TILES[cell.type]?.canMatch && TILES[cell.type]?.next) {
      candidateTypes.add(cell.type);
    }
  }

  let bestType = null;
  let bestRank = -1;
  let bestCount = 0;

  for (const type of candidateTypes) {
    const sim = cloneGrid(grid);
    sim[r][c] = { type, isGolden: false };
    const cluster = findCluster(sim, r, c, type);
    if (cluster.length >= 3) {
      const scoreRank = TILES[type].baseScore;
      if (scoreRank > bestRank || (scoreRank === bestRank && cluster.length > bestCount)) {
        bestRank = scoreRank;
        bestCount = cluster.length;
        bestType = type;
      }
    }
  }

  return bestType || 'rock';
}

function runMergeChainOnGrid(grid, targetR, targetC, multiplier = 1) {
  const steps = [];
  let chainLevel = 0;
  let totalScore = 0;
  let totalCoins = 0;
  let hasSuperMatch = false;

  while (true) {
    const current = grid[targetR][targetC];
    if (!current) break;
    const def = TILES[current.type];
    if (!def || !def.canMatch || !def.next) break;

    const cluster = findCluster(grid, targetR, targetC, current.type);
    if (cluster.length < 3) break;

    chainLevel += 1;
    const isGoldenUpgrade = cluster.length >= 4;
    if (isGoldenUpgrade) hasSuperMatch = true;

    const nextType = def.next;
    const nextDef = TILES[nextType];

    // Clear matched cells
    for (const [cr, cc] of cluster) {
      grid[cr][cc] = null;
    }

    // Place upgraded tile at the target cell
    grid[targetR][targetC] = {
      type: nextType,
      isGolden: isGoldenUpgrade,
    };

    const chainBonusMult = 1 + (chainLevel - 1) * 0.5;
    const goldenMult = isGoldenUpgrade ? 2 : 1;
    const extraTilesBonus = cluster.length > 3 ? 1 + (cluster.length - 3) * 0.25 : 1;

    const stepScore = Math.round(
      nextDef.baseScore * goldenMult * chainBonusMult * extraTilesBonus * multiplier
    );
    const stepCoins =
      (isGoldenUpgrade ? nextDef.goldenCoins || 5 : 0) +
      (chainLevel >= 2 ? chainLevel * 3 : 0);

    totalScore += stepScore;
    totalCoins += stepCoins;

    steps.push({
      cells: cluster,
      target: [targetR, targetC],
      fromType: current.type,
      toType: nextType,
      isGolden: isGoldenUpgrade,
      count: cluster.length,
      chainLevel,
      stepScore,
      stepCoins,
    });
  }

  return { steps, totalScore, totalCoins, chainCount: chainLevel, hasSuperMatch };
}

function findTrappedBears(grid) {
  const visited = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(false));
  const trapped = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (visited[r][c] || grid[r][c]?.type !== 'bear') continue;
      // BFS bear component
      const comp = [];
      const queue = [[r, c]];
      visited[r][c] = true;
      let hasEscape = false;

      while (queue.length > 0) {
        const [br, bc] = queue.shift();
        comp.push([br, bc]);
        for (const [dr, dc] of DIRS) {
          const nr = br + dr;
          const nc = bc + dc;
          if (!inBounds(nr, nc)) continue;
          const neighbor = grid[nr][nc];
          if (!neighbor) {
            hasEscape = true;
          } else if (neighbor.type === 'bear' && !visited[nr][nc]) {
            visited[nr][nc] = true;
            queue.push([nr, nc]);
          }
        }
      }

      if (!hasEscape) {
        trapped.push(...comp);
      }
    }
  }

  return trapped;
}

function moveBears(grid, skipPos = null) {
  const bears = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c]?.type === 'bear') {
        if (skipPos && skipPos[0] === r && skipPos[1] === c) continue;
        bears.push([r, c]);
      }
    }
  }

  // Shuffle bear move order
  for (let i = bears.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bears[i], bears[j]] = [bears[j], bears[i]];
  }

  const moves = [];
  for (const [r, c] of bears) {
    if (grid[r][c]?.type !== 'bear') continue;
    const emptyNeighbors = [];
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc) && !grid[nr][nc]) {
        emptyNeighbors.push([nr, nc]);
      }
    }
    if (emptyNeighbors.length > 0) {
      const [nr, nc] = emptyNeighbors[Math.floor(Math.random() * emptyNeighbors.length)];
      grid[nr][nc] = grid[r][c];
      grid[r][c] = null;
      moves.push({ from: [r, c], to: [nr, nc] });
    }
  }
  return moves;
}

function getHigherAchievement(a, b) {
  const ia = ACHIEVEMENT_ORDER.indexOf(a);
  const ib = ACHIEVEMENT_ORDER.indexOf(b);
  return ib > ia ? b : a;
}

export function createNewGameState(mode = 'endless', difficulty = null) {
  const grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));

  // Seed 4-5 starter tiles without causing immediate 3-matches
  const starterTypes = ['grass', 'grass', 'bush', 'tree', 'grass'];
  let placed = 0;
  let attempts = 0;
  while (placed < starterTypes.length && attempts < 60) {
    attempts++;
    const r = Math.floor(Math.random() * GRID_SIZE);
    const c = Math.floor(Math.random() * GRID_SIZE);
    if (grid[r][c]) continue;
    const type = starterTypes[placed];
    grid[r][c] = { type, isGolden: false };
    if (findCluster(grid, r, c, type).length >= 3) {
      grid[r][c] = null;
      continue;
    }
    placed++;
  }

  return {
    mode,
    difficulty,
    grid,
    score: 0,
    earnedCoins: 0,
    bestTile: 'tree',
    currentPiece: 'grass',
    nextPiece: pickRandomPiece(),
    holdPiece: null,
    freeUndos: FREE_UNDOS_PER_GAME,
    undoStack: [],
    turns: 0,
    gameOver: false,
    gameOverReason: null, // 'full' | 'timeout'
  };
}

export function isBoardFull(grid) {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (!grid[r][c]) return false;
    }
  }
  return true;
}

export function hasOpenableChest(grid) {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c]?.type === 'chest') return true;
    }
  }
  return false;
}

export function checkGameOver(state) {
  if (!isBoardFull(state.grid)) return false;
  if (hasOpenableChest(state.grid)) return false;
  if (state.currentPiece === 'bot' || state.holdPiece === 'bot') return false;
  return true;
}

export function getPlacementPreview(state, r, c) {
  if (!inBounds(r, c) || state.gameOver) return { valid: false };
  const existing = state.grid[r][c];
  const piece = state.currentPiece;

  // Clicking a chest opens it directly (unless using bot)
  if (existing && existing.type === 'chest' && piece !== 'bot') {
    return {
      valid: true,
      action: 'chest',
      target: [r, c],
      matchCells: [[r, c]],
      resultType: 'chest',
      resultGolden: existing.isGolden,
    };
  }

  if (piece === 'bot') {
    if (!existing) return { valid: false };
    return {
      valid: true,
      action: 'bot',
      target: [r, c],
      matchCells: [[r, c]],
      resultType: 'bot',
    };
  }

  if (existing) return { valid: false };

  const simGrid = cloneGrid(state.grid);
  const effectiveType = piece === 'crystal' ? resolveCrystalType(simGrid, r, c) : piece;
  simGrid[r][c] = { type: effectiveType, isGolden: false };

  const mergeResult = runMergeChainOnGrid(simGrid, r, c, 1);
  if (mergeResult.steps.length > 0) {
    const firstStep = mergeResult.steps[0];
    const lastStep = mergeResult.steps[mergeResult.steps.length - 1];
    return {
      valid: true,
      action: 'place',
      target: [r, c],
      willMerge: true,
      matchCells: firstStep.cells,
      resultType: lastStep.toType,
      resultGolden: lastStep.isGolden,
      isSuperMatch: mergeResult.hasSuperMatch,
      chainCount: mergeResult.chainCount,
    };
  }

  return {
    valid: true,
    action: 'place',
    target: [r, c],
    willMerge: false,
    matchCells: [],
    resultType: effectiveType,
    resultGolden: false,
    isSuperMatch: false,
    chainCount: 0,
  };
}

function pushUndoSnapshot(state, sharedCoins) {
  const snapshot = {
    grid: cloneGrid(state.grid),
    score: state.score,
    earnedCoins: state.earnedCoins,
    bestTile: state.bestTile,
    currentPiece: state.currentPiece,
    nextPiece: state.nextPiece,
    holdPiece: state.holdPiece,
    turns: state.turns,
    sharedCoins,
  };
  state.undoStack.push(snapshot);
  if (state.undoStack.length > MAX_UNDO_HISTORY) {
    state.undoStack.shift();
  }
}

export function performCellAction(state, r, c, sharedCoins, multiplier = 1) {
  if (!inBounds(r, c) || state.gameOver) {
    return { ok: false, reason: 'invalid' };
  }

  const existing = state.grid[r][c];
  const piece = state.currentPiece;
  const isTimed = state.mode === 'timed';

  // 1. Open Treasure Chest directly
  if (existing && existing.type === 'chest' && piece !== 'bot') {
    pushUndoSnapshot(state, sharedCoins);
    const chestDef = TILES.chest;
    const isGolden = Boolean(existing.isGolden);
    const coinsWon = isGolden ? chestDef.openCoins * 2 : chestDef.openCoins;
    const scoreWon = Math.round(
      ((chestDef.openScore || 1500) + (isTimed ? TIMED_RULES.chestBonusScore : 0)) *
        (isGolden ? 1.5 : 1) *
        multiplier
    );

    state.grid[r][c] = null;
    state.score += scoreWon;
    state.earnedCoins += coinsWon;
    const newCoins = sharedCoins + coinsWon;

    return {
      ok: true,
      action: 'chest',
      target: [r, c],
      scoreGained: scoreWon,
      coinsGained: coinsWon,
      newSharedCoins: newCoins,
      timeBonusSec: isTimed ? TIMED_RULES.bearOrChestTimeSec : 0,
      mergeSteps: [],
      bearMoves: [],
      trappedBears: [],
      gameOver: false,
    };
  }

  // 2. Clear Bot on any occupied cell
  if (piece === 'bot') {
    if (!existing) return { ok: false, reason: 'need_occupied' };
    pushUndoSnapshot(state, sharedCoins);
    const removedType = existing.type;
    state.grid[r][c] = null;
    const scoreWon = Math.round(TILES.bot.baseScore * multiplier);
    state.score += scoreWon;
    state.turns += 1;
    state.currentPiece = state.nextPiece;
    state.nextPiece = pickRandomPiece();

    const bearMoves = moveBears(state.grid);
    const trapOutcome = resolveTrappedBears(state, multiplier, isTimed);
    const gameOver = checkGameOver(state);
    if (gameOver) {
      state.gameOver = true;
      state.gameOverReason = 'full';
    }

    return {
      ok: true,
      action: 'bot',
      target: [r, c],
      removedType,
      scoreGained: scoreWon + trapOutcome.scoreGained,
      coinsGained: trapOutcome.coinsGained,
      newSharedCoins: sharedCoins + trapOutcome.coinsGained,
      timeBonusSec: trapOutcome.timeBonusSec,
      mergeSteps: trapOutcome.mergeSteps,
      bearMoves,
      trappedBears: trapOutcome.trappedBears,
      hasSuperMatch: trapOutcome.hasSuperMatch,
      chainCount: trapOutcome.chainCount,
      gameOver,
    };
  }

  // 3. Normal placement or Crystal on an empty cell
  if (existing) return { ok: false, reason: 'occupied' };

  pushUndoSnapshot(state, sharedCoins);
  const placedType = piece === 'crystal' ? resolveCrystalType(state.grid, r, c) : piece;
  state.grid[r][c] = { type: placedType, isGolden: false };

  let totalScoreGained = Math.round((TILES[placedType]?.baseScore || 0) * multiplier);
  let totalCoinsGained = 0;
  let timeBonusSec = 0;

  const mergeRes = runMergeChainOnGrid(state.grid, r, c, multiplier);
  totalScoreGained += mergeRes.totalScore;
  totalCoinsGained += mergeRes.totalCoins;

  if (mergeRes.steps.length > 0) {
    // Base placement score replaced by merge score to keep scoring crisp
    totalScoreGained -= Math.round((TILES[placedType]?.baseScore || 0) * multiplier);
    if (isTimed) {
      timeBonusSec += TIMED_RULES.normalMatchTimeSec;
      if (mergeRes.hasSuperMatch || mergeRes.chainCount >= 2) {
        timeBonusSec += TIMED_RULES.superMatchTimeSec;
      }
    }
    for (const step of mergeRes.steps) {
      state.bestTile = getHigherAchievement(state.bestTile, step.toType);
    }
  } else {
    state.bestTile = getHigherAchievement(state.bestTile, placedType);
  }

  // Advance piece queue
  state.turns += 1;
  state.currentPiece = state.nextPiece;
  state.nextPiece = pickRandomPiece();

  // Bear AI phase: first trap check (in case player sealed bears), then move remaining bears, then trap check again
  const preTrap = resolveTrappedBears(state, multiplier, isTimed);
  const skipBearPos = placedType === 'bear' ? [r, c] : null;
  const bearMoves = moveBears(state.grid, skipBearPos);
  const postTrap = resolveTrappedBears(state, multiplier, isTimed);

  totalScoreGained += preTrap.scoreGained + postTrap.scoreGained;
  totalCoinsGained += preTrap.coinsGained + postTrap.coinsGained;
  timeBonusSec += preTrap.timeBonusSec + postTrap.timeBonusSec;

  const allMergeSteps = [...mergeRes.steps, ...preTrap.mergeSteps, ...postTrap.mergeSteps];
  const allTrapped = [...preTrap.trappedBears, ...postTrap.trappedBears];
  const totalChains = mergeRes.chainCount + preTrap.chainCount + postTrap.chainCount;
  const anySuper = mergeRes.hasSuperMatch || preTrap.hasSuperMatch || postTrap.hasSuperMatch;

  state.score += totalScoreGained;
  state.earnedCoins += totalCoinsGained;
  const newCoins = sharedCoins + totalCoinsGained;

  const gameOver = checkGameOver(state);
  if (gameOver) {
    state.gameOver = true;
    state.gameOverReason = 'full';
  }

  return {
    ok: true,
    action: 'place',
    placedType,
    wasCrystal: piece === 'crystal',
    target: [r, c],
    scoreGained: totalScoreGained,
    coinsGained: totalCoinsGained,
    newSharedCoins: newCoins,
    timeBonusSec,
    mergeSteps: allMergeSteps,
    bearMoves,
    trappedBears: allTrapped,
    hasSuperMatch: anySuper,
    chainCount: totalChains,
    gameOver,
  };
}

function resolveTrappedBears(state, multiplier, isTimed) {
  const trapped = findTrappedBears(state.grid);
  if (trapped.length === 0) {
    return {
      trappedBears: [],
      mergeSteps: [],
      scoreGained: 0,
      coinsGained: 0,
      timeBonusSec: 0,
      hasSuperMatch: false,
      chainCount: 0,
    };
  }

  let scoreGained = 0;
  let coinsGained = 0;
  let timeBonusSec = 0;
  const mergeSteps = [];
  let hasSuperMatch = false;
  let chainCount = 0;

  for (const [br, bc] of trapped) {
    state.grid[br][bc] = { type: 'tombstone', isGolden: false };
    scoreGained += Math.round(
      (TILES.tombstone.baseScore + (isTimed ? TIMED_RULES.bearTrapBonusScore : 0)) * multiplier
    );
    state.bestTile = getHigherAchievement(state.bestTile, 'tombstone');
  }

  if (isTimed) {
    timeBonusSec += TIMED_RULES.bearOrChestTimeSec;
  }

  // Check if any newly formed tombstones trigger 3+ merge chains
  for (const [br, bc] of trapped) {
    if (state.grid[br][bc]?.type !== 'tombstone') continue;
    const res = runMergeChainOnGrid(state.grid, br, bc, multiplier);
    if (res.steps.length > 0) {
      mergeSteps.push(...res.steps);
      scoreGained += res.totalScore;
      coinsGained += res.totalCoins;
      chainCount += res.chainCount;
      if (res.hasSuperMatch) hasSuperMatch = true;
      if (isTimed) {
        timeBonusSec += TIMED_RULES.normalMatchTimeSec;
        if (res.hasSuperMatch || res.chainCount >= 2) {
          timeBonusSec += TIMED_RULES.superMatchTimeSec;
        }
      }
      for (const s of res.steps) {
        state.bestTile = getHigherAchievement(state.bestTile, s.toType);
      }
    }
  }

  return {
    trappedBears: trapped,
    mergeSteps,
    scoreGained,
    coinsGained,
    timeBonusSec,
    hasSuperMatch,
    chainCount,
  };
}

export function swapHoldPiece(state) {
  if (state.gameOver) return false;
  if (!state.holdPiece) {
    state.holdPiece = state.currentPiece;
    state.currentPiece = state.nextPiece;
    state.nextPiece = pickRandomPiece();
  } else {
    const tmp = state.currentPiece;
    state.currentPiece = state.holdPiece;
    state.holdPiece = tmp;
  }
  return true;
}

export function buyTool(state, toolType, sharedCoins) {
  if (state.gameOver) return { ok: false, reason: 'game_over' };
  const price = SHOP_PRICES[toolType];
  if (!price) return { ok: false, reason: 'unknown_tool' };
  if (sharedCoins < price) return { ok: false, reason: 'not_enough_coins' };

  // Keep current piece in nextPiece if not already the same tool, so nothing is wasted
  if (state.currentPiece !== toolType) {
    state.nextPiece = state.currentPiece;
    state.currentPiece = toolType;
  }
  return {
    ok: true,
    newSharedCoins: sharedCoins - price,
  };
}

export function performUndo(state, sharedCoins) {
  if (!state.undoStack || state.undoStack.length === 0) {
    return { ok: false, reason: 'empty_history' };
  }

  let newCoins = sharedCoins;
  let usedCoins = false;

  if (state.freeUndos > 0) {
    state.freeUndos -= 1;
  } else {
    if (sharedCoins < SHOP_PRICES.undo) {
      return { ok: false, reason: 'not_enough_coins' };
    }
    newCoins = sharedCoins - SHOP_PRICES.undo;
    usedCoins = true;
  }

  const snap = state.undoStack.pop();
  state.grid = cloneGrid(snap.grid);
  state.score = snap.score;
  state.earnedCoins = snap.earnedCoins;
  state.bestTile = snap.bestTile;
  state.currentPiece = snap.currentPiece;
  state.nextPiece = snap.nextPiece;
  state.holdPiece = snap.holdPiece;
  state.turns = snap.turns;
  state.gameOver = false;
  state.gameOverReason = null;

  return {
    ok: true,
    usedCoins,
    newSharedCoins: newCoins,
  };
}
