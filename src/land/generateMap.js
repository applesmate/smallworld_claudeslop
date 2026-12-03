// Procedural land masses: a domain-warped Voronoi partition of a grid, cleaned so each
// region is one connected piece, then dressed with terrain, symbols and lost tribes.
import { GRID_W, GRID_H, CELL, MAP_W, MAP_H, REGIONS_BY_PLAYERS } from '../core/constants.js';
import { mulberry32, makeNoise, shuffle } from '../core/random.js';
import { LAND_TERRAINS, isWaterTerrain } from './terrain.js';
import { traceBorders } from './borders.js';
import { nameRegions } from './names.js';
import { styleFor } from './mapStyles.js';

const N = GRID_W * GRID_H;
const neighboursOf = (k) => {
  const i = k % GRID_W, j = (k / GRID_W) | 0, out = [];
  if (i > 0) out.push(k - 1);
  if (i < GRID_W - 1) out.push(k + 1);
  if (j > 0) out.push(k - GRID_W);
  if (j < GRID_H - 1) out.push(k + GRID_W);
  return out;
};

function partition(regionTarget, rnd) {
  const noise = makeNoise(rnd), detail = makeNoise(rnd);
  const wx = new Float32Array(N), wy = new Float32Array(N);
  for (let j = 0; j < GRID_H; j++) for (let i = 0; i < GRID_W; i++) {
    const k = j * GRID_W + i, x = i + 0.5, y = j + 0.5;
    wx[k] = x + (noise(x * 0.11, y * 0.11) - 0.5) * 7 + (detail(x * 0.32, y * 0.32) - 0.5) * 2.2;
    wy[k] = y + (noise(x * 0.11 + 40, y * 0.11 + 40) - 0.5) * 7 + (detail(x * 0.32 + 17, y * 0.32 + 17) - 0.5) * 2.2;
  }
  // Well-spaced seeds, relaxed a few times (Lloyd) for even region sizes.
  const sx = [], sy = [];
  let minD = Math.sqrt(N / regionTarget) * 0.85, tries = 0;
  while (sx.length < regionTarget) {
    const x = rnd() * GRID_W, y = rnd() * GRID_H;
    let ok = true;
    for (let k = 0; k < sx.length; k++) if ((sx[k] - x) ** 2 + (sy[k] - y) ** 2 < minD * minD) { ok = false; break; }
    if (ok) { sx.push(x); sy.push(y); } else if (++tries > 3000) { minD *= 0.92; tries = 0; }
  }
  const grid = new Int16Array(N);
  const assign = () => {
    for (let k = 0; k < N; k++) {
      let best = 0, bestD = Infinity;
      for (let s = 0; s < sx.length; s++) {
        const d = (wx[k] - sx[s]) ** 2 + (wy[k] - sy[s]) ** 2;
        if (d < bestD) { bestD = d; best = s; }
      }
      grid[k] = best;
    }
  };
  for (let it = 0; it < 5; it++) {
    assign();
    const ax = new Float64Array(regionTarget), ay = new Float64Array(regionTarget), count = new Int32Array(regionTarget);
    for (let k = 0; k < N; k++) { ax[grid[k]] += wx[k]; ay[grid[k]] += wy[k]; count[grid[k]]++; }
    for (let s = 0; s < regionTarget; s++) if (count[s]) { sx[s] = ax[s] / count[s]; sy[s] = ay[s] / count[s]; }
  }
  assign();
  return grid;
}

/** Makes every region a single connected piece of at least 7 cells, then renumbers. */
function cleanUp(grid) {
  const refill = () => {
    let left = true, guard = 0;
    while (left && guard++ < 200) {
      left = false;
      const next = grid.slice();
      for (let k = 0; k < N; k++) {
        if (grid[k] >= 0) continue;
        const counts = {};
        let best = -1, bestCount = 0;
        for (const m of neighboursOf(k)) {
          if (grid[m] < 0) continue;
          counts[grid[m]] = (counts[grid[m]] || 0) + 1;
          if (counts[grid[m]] > bestCount) { bestCount = counts[grid[m]]; best = grid[m]; }
        }
        if (best >= 0) next[k] = best; else left = true;
      }
      grid.set(next);
    }
  };
  for (let pass = 0; pass < 10; pass++) {
    const seen = new Uint8Array(N), pieces = [];
    for (let k = 0; k < N; k++) {
      if (seen[k]) continue;
      const r = grid[k], queue = [k];
      seen[k] = 1;
      for (let h = 0; h < queue.length; h++) for (const m of neighboursOf(queue[h])) if (!seen[m] && grid[m] === r) { seen[m] = 1; queue.push(m); }
      pieces.push([r, queue]);
    }
    const largest = {};
    for (const [r, cells] of pieces) if (!largest[r] || largest[r].length < cells.length) largest[r] = cells;
    let changed = false;
    for (const [r, cells] of pieces) if (largest[r] !== cells || cells.length < 7) { for (const k of cells) grid[k] = -1; changed = true; }
    if (!changed) break;
    refill();
  }
  const remap = new Map();
  for (let k = 0; k < N; k++) if (!remap.has(grid[k])) remap.set(grid[k], remap.size);
  for (let k = 0; k < N; k++) grid[k] = remap.get(grid[k]);
  return remap.size;
}

function dressLand(n, adj, edge, playerCount, rnd, style) {
  const terrain = new Array(n).fill(null);
  const seaCount = { 2: 2, 3: 2, 4: 3, 5: 3, 6: 4 }[playerCount] + style.extraSeas;
  const lakeCount = (playerCount >= 5 ? 2 : 1) + style.extraLakes;
  let seas = 0;
  for (const r of shuffle([...Array(n).keys()].filter((r) => edge[r]), rnd)) {
    if (seas >= seaCount) break;
    if (adj[r].some((a) => terrain[a])) continue;
    terrain[r] = 'sea'; seas++;
  }
  let lakes = 0;
  for (const r of shuffle([...Array(n).keys()].filter((r) => !edge[r]), rnd)) {
    if (lakes >= lakeCount) break;
    if (adj[r].some((a) => terrain[a])) continue;
    terrain[r] = 'lake'; lakes++;
  }
  // Spread land types evenly and avoid identical neighbours.
  const used = Object.fromEntries(LAND_TERRAINS.map((t) => [t, 0]));
  for (const r of shuffle([...Array(n).keys()].filter((r) => !terrain[r]), rnd)) {
    let best = null, bestScore = Infinity;
    for (const t of LAND_TERRAINS) {
      const score = 10 * adj[r].filter((a) => terrain[a] === t).length + used[t] + (style.bias[t] || 0) + rnd() * 0.8;
      if (score < bestScore) { bestScore = score; best = t; }
    }
    terrain[r] = best; used[best]++;
  }
  const symbol = new Array(n).fill(null), perSymbol = Math.max(2, Math.round(n / 9));
  const place = (type, preferred) => {
    const candidates = [...Array(n).keys()].filter((r) => !symbol[r] && !isWaterTerrain(terrain[r]));
    candidates.sort((a, b) => ((preferred.includes(terrain[a]) ? 0 : 1) + rnd() * 1.2) - ((preferred.includes(terrain[b]) ? 0 : 1) + rnd() * 1.2));
    let placed = 0;
    for (const r of candidates) {
      if (placed >= perSymbol) break;
      if (adj[r].some((a) => symbol[a] === type)) continue;
      symbol[r] = type; placed++;
    }
  };
  place('cavern', ['mount', 'hill']);
  place('mine', ['mount', 'hill', 'forest']);
  place('magic', ['swamp', 'forest', 'farm']);
  const lostTribe = new Array(n).fill(0);
  shuffle([...Array(n).keys()].filter((r) => !isWaterTerrain(terrain[r])), rnd).slice(0, Math.round(n * 0.3)).forEach((r) => { lostTribe[r] = 1; });
  return { terrain, symbol, lostTribe };
}

/** Where to draw each region's token stack (`center`) and its terrain plaque (`plaque`). */
function anchors(grid, n) {
  const dist = new Int16Array(N).fill(-1), queue = [];
  for (let k = 0; k < N; k++) {
    const i = k % GRID_W, j = (k / GRID_W) | 0;
    if (i === 0 || j === 0 || i === GRID_W - 1 || j === GRID_H - 1 || neighboursOf(k).some((m) => grid[m] !== grid[k])) { dist[k] = 0; queue.push(k); }
  }
  for (let h = 0; h < queue.length; h++) for (const m of neighboursOf(queue[h])) if (dist[m] < 0 && grid[m] === grid[queue[h]]) { dist[m] = dist[queue[h]] + 1; queue.push(m); }
  const cells = Array.from({ length: n }, () => []);
  for (let k = 0; k < N; k++) cells[grid[k]].push(k);
  const center = [], plaque = [];
  for (let r = 0; r < n; r++) {
    let cx = 0, cy = 0;
    for (const k of cells[r]) { cx += k % GRID_W; cy += (k / GRID_W) | 0; }
    cx /= cells[r].length; cy /= cells[r].length;
    let best = cells[r][0], bestScore = -Infinity;
    for (const k of cells[r]) {
      const s = dist[k] * 4 - Math.hypot((k % GRID_W) - cx, ((k / GRID_W) | 0) - cy) * 0.6;
      if (s > bestScore) { bestScore = s; best = k; }
    }
    const bi = best % GRID_W, bj = (best / GRID_W) | 0;
    center.push([(bi + 0.5) * CELL, (bj + 0.5) * CELL]);
    let second = best, secondScore = -Infinity;
    for (const k of cells[r]) {
      const away = Math.hypot((k % GRID_W) - bi, ((k / GRID_W) | 0) - bj);
      const s = Math.min(dist[k] + 0.6, away / 2.3) + (away >= 2.2 ? 1 : 0);
      if (s > secondScore) { secondScore = s; second = k; }
    }
    plaque.push([((second % GRID_W) + 0.5) * CELL, (((second / GRID_W) | 0) + 0.5) * CELL]);
  }
  return { center, plaque };
}

/** Builds the whole map for a player count, seed and style. Deterministic. */
export function generateMap(playerCount, seed, styleId = 'classic') {
  const style = styleFor(styleId);
  const rnd = mulberry32((seed * 7919 + playerCount * 31) | 0);
  const grid = partition(REGIONS_BY_PLAYERS[playerCount], rnd);
  const n = cleanUp(grid);
  const adjSets = Array.from({ length: n }, () => new Set()), edge = new Array(n).fill(false);
  for (let j = 0; j < GRID_H; j++) for (let i = 0; i < GRID_W; i++) {
    const k = j * GRID_W + i, r = grid[k];
    if (i === 0 || j === 0 || i === GRID_W - 1 || j === GRID_H - 1) edge[r] = true;
    if (i < GRID_W - 1 && grid[k + 1] !== r) { adjSets[r].add(grid[k + 1]); adjSets[grid[k + 1]].add(r); }
    if (j < GRID_H - 1 && grid[k + GRID_W] !== r) { adjSets[r].add(grid[k + GRID_W]); adjSets[grid[k + GRID_W]].add(r); }
  }
  const adj = adjSets.map((s) => [...s]);
  const { terrain, symbol, lostTribe } = dressLand(n, adj, edge, playerCount, rnd, style);
  const coastal = adj.map((list) => list.some((a) => isWaterTerrain(terrain[a])));
  const paths = traceBorders(grid, n, rnd);
  const { center, plaque } = anchors(grid, n);
  const names = nameRegions(terrain, rnd);
  return { n, adj, edge, coastal, terrain, symbol, lostTribe, paths, center, plaque, names, style: style.id, width: MAP_W, height: MAP_H };
}
