// Turns the region grid into smooth SVG outlines.
// Borders run along the cell lattice; boundary vertices are jittered and relaxed,
// then drawn as quadratic splines through edge midpoints. Junctions (where three or
// more regions meet) stay as hard corners so neighbouring regions share the same curve.
import { GRID_W, GRID_H, CELL } from '../core/constants.js';

export function traceBorders(grid, regionCount, rnd) {
  const VX = GRID_W + 1, VY = GRID_H + 1, NV = VX * VY;
  const cellAt = (i, j) => (i < 0 || j < 0 || i >= GRID_W || j >= GRID_H ? -1 : grid[j * GRID_W + i]);

  // Boundary graph on lattice vertices.
  const degree = new Uint8Array(NV);
  const neighbours = Array.from({ length: NV }, () => []);
  const link = (a, b) => { degree[a]++; degree[b]++; neighbours[a].push(b); neighbours[b].push(a); };
  for (let j = 0; j <= GRID_H; j++) for (let i = 0; i < GRID_W; i++) if (cellAt(i, j - 1) !== cellAt(i, j)) link(j * VX + i, j * VX + i + 1);
  for (let j = 0; j < GRID_H; j++) for (let i = 0; i <= GRID_W; i++) if (cellAt(i - 1, j) !== cellAt(i, j)) link(j * VX + i, (j + 1) * VX + i);

  // Vertex positions: jitter interior boundary vertices, keep the frame straight.
  const px = new Float32Array(NV), py = new Float32Array(NV), junction = new Uint8Array(NV);
  for (let v = 0; v < NV; v++) {
    const i = v % VX, j = (v / VX) | 0;
    px[v] = i * CELL; py[v] = j * CELL;
    const onFrame = i === 0 || j === 0 || i === GRID_W || j === GRID_H;
    if (degree[v] >= 3 || ((i === 0 || i === GRID_W) && (j === 0 || j === GRID_H))) junction[v] = 1;
    if (!onFrame && degree[v] >= 2) {
      const amount = junction[v] ? 0.35 : 0.6;
      px[v] += (rnd() - 0.5) * CELL * amount;
      py[v] += (rnd() - 0.5) * CELL * amount;
    }
  }
  // Laplacian relaxation turns lattice staircases into flowing curves.
  for (let it = 0; it < 7; it++) {
    const qx = px.slice(), qy = py.slice();
    for (let v = 0; v < NV; v++) {
      if (degree[v] === 2 && !junction[v]) {
        const [a, b] = neighbours[v];
        qx[v] = px[v] * 0.3 + (px[a] + px[b]) * 0.35;
        qy[v] = py[v] * 0.3 + (py[a] + py[b]) * 0.35;
      }
    }
    px.set(qx); py.set(qy);
  }

  // Directed boundary edges per region (clockwise around each cell).
  const outgoing = Array.from({ length: regionCount }, () => new Map());
  const addEdge = (r, a, b) => { const m = outgoing[r]; if (!m.has(a)) m.set(a, []); m.get(a).push(b); };
  for (let j = 0; j < GRID_H; j++) for (let i = 0; i < GRID_W; i++) {
    const r = cellAt(i, j), TL = j * VX + i, TR = TL + 1, BL = TL + VX, BR = BL + 1;
    if (cellAt(i, j - 1) !== r) addEdge(r, TL, TR);
    if (cellAt(i + 1, j) !== r) addEdge(r, TR, BR);
    if (cellAt(i, j + 1) !== r) addEdge(r, BR, BL);
    if (cellAt(i - 1, j) !== r) addEdge(r, BL, TL);
  }

  const fmt = (x) => Math.round(x * 10) / 10;
  const pt = (v) => `${fmt(px[v])} ${fmt(py[v])}`;
  const mid = (a, b) => `${fmt((px[a] + px[b]) / 2)} ${fmt((py[a] + py[b]) / 2)}`;
  const loopPath = (loop) => {
    const L = loop.length, at = (k) => loop[((k % L) + L) % L];
    const start = loop.findIndex((v) => junction[v]);
    if (start < 0) {
      let d = 'M' + mid(at(L - 1), at(0));
      for (let k = 0; k < L; k++) d += 'Q' + pt(at(k)) + ' ' + mid(at(k), at(k + 1));
      return d + 'Z';
    }
    let d = 'M' + pt(at(start));
    for (let k = 1; k <= L; k++) {
      const v = at(start + k), u = at(start + k - 1);
      if (junction[v]) d += 'L' + pt(v);
      else {
        if (junction[u]) d += 'L' + mid(u, v);
        d += 'Q' + pt(v) + ' ' + mid(v, at(start + k + 1));
      }
    }
    return d + 'Z';
  };

  const paths = [];
  for (let r = 0; r < regionCount; r++) {
    let d = '';
    const m = outgoing[r];
    for (const sv of [...m.keys()]) {
      while (m.get(sv).length) {
        const loop = [];
        let v = sv, guard = 0;
        do { loop.push(v); v = m.get(v).pop(); } while (v !== sv && ++guard < 5000);
        d += loopPath(loop);
      }
    }
    paths.push(d);
  }
  return paths;
}
