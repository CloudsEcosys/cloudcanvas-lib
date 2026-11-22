/**
 * Wiring shared by the circuit and P&ID kinds (`./circuit.mjs`, `./pid.mjs`): wires routed pin to pin at right angles.
 *
 * The router: a cheapest path over the lines of a grid (the pins' own lines among them), paying for length and
 * bends, never through a part's box or a label, never along another net's wire or through another part's pin,
 * crossing other nets only at right angles, and cheaper along its own net. A dot where three or more of a net's
 * wires meet. No kinds of its own.
 */

export const CIRC_ROUTE = { step: 10, margin: 40, bend: 30, cross: 12, share: 0.5, clash: 5000 };

/** The lines of a routing grid along one axis: every `step`, and every fixed value (a pin's), kept apart. */
export function circAxis(lo, hi, step, fixed) {
  const keep = [...new Set(fixed.map((v) => Math.round(v * 10) / 10))];
  const even = [];
  for (let v = Math.floor(lo / step) * step; v <= hi; v += step) if (!keep.some((f) => Math.abs(f - v) < step / 2)) even.push(v);
  return [...keep, ...even].sort((p, q) => p - q);
}

/** The routing grid: its lines, the points inside a block, the runs that cross one, and the ends no other wire may touch. */
export function circMesh(blocks, ends) {
  const { step, margin } = CIRC_ROUTE;
  const [xsAll, ysAll] = [[...blocks.flatMap((b) => [b.x, b.x + b.w]), ...ends.map((e) => e.x)], [...blocks.flatMap((b) => [b.y, b.y + b.h]), ...ends.map((e) => e.y)]];
  const xs = circAxis(Math.min(...xsAll) - margin, Math.max(...xsAll) + margin, step, ends.map((e) => e.x));
  const ys = circAxis(Math.min(...ysAll) - margin, Math.max(...ysAll) + margin, step, ends.map((e) => e.y));
  const [ny, n] = [ys.length, xs.length * ys.length];
  const inside = (px, py) => blocks.some((b) => px > b.x + 0.01 && px < b.x + b.w - 0.01 && py > b.y + 0.01 && py < b.y + b.h - 0.01);
  const mesh = { xs, ys, ny, n, blocked: new Uint8Array(n), hFree: new Uint8Array(n), vFree: new Uint8Array(n), ends: new Uint8Array(n) };
  for (let id = 0; id < n; id += 1) {
    const [i, j] = [Math.floor(id / ny), id % ny];
    mesh.blocked[id] = inside(xs[i], ys[j]) ? 1 : 0;
    mesh.hFree[id] = i + 1 < xs.length && !inside((xs[i] + xs[i + 1]) / 2, ys[j]) ? 1 : 0;
    mesh.vFree[id] = j + 1 < ny && !inside(xs[i], (ys[j] + ys[j + 1]) / 2) ? 1 : 0;
  }
  for (const e of ends) mesh.ends[circNode(mesh, e.x, e.y)] = 1;
  return mesh;
}

/** The grid point at (x, y). */
export function circNode(mesh, x, y) {
  const i = mesh.xs.findIndex((v) => Math.abs(v - x) < 0.06);
  const j = mesh.ys.findIndex((v) => Math.abs(v - y) < 0.06);
  return i * mesh.ny + j;
}

/** The run from a grid point one step in a direction (0 right, 1 down, 2 left, 3 up), or null where there is none. */
export function circEdge(mesh, id, dir) {
  const { ny, xs, ys } = mesh;
  const [i, j] = [Math.floor(id / ny), id % ny];
  if (dir === 0) return mesh.hFree[id] ? { to: id + ny, key: id, flat: true, length: xs[i + 1] - xs[i] } : null;
  if (dir === 2) return i > 0 && mesh.hFree[id - ny] ? { to: id - ny, key: id - ny, flat: true, length: xs[i] - xs[i - 1] } : null;
  if (dir === 1) return mesh.vFree[id] ? { to: id + 1, key: id, flat: false, length: ys[j + 1] - ys[j] } : null;
  return j > 0 && mesh.vFree[id - 1] ? { to: id - 1, key: id - 1, flat: false, length: ys[j] - ys[j - 1] } : null;
}

/** What one step of a wire costs, or null where it may not go. Strict: never along another net, never turning on one. */
export function circMove(mesh, occ, job, strict, at, dir) {
  const edge = dir === (at.dir + 2) % 4 ? null : circEdge(mesh, at.id, dir);
  if (!edge || mesh.blocked[edge.to] || (mesh.ends[edge.to] && edge.to !== job.goal)) return null;
  const owner = (edge.flat ? occ.h : occ.v)[edge.key];
  const foreign = (id) => (occ.through.get(id) ?? []).some((net) => net !== job.net);
  const turn = dir !== at.dir;
  const clash = (owner >= 0 && owner !== job.net) || (turn && foreign(at.id));
  if (clash && strict) return null;
  const length = edge.length * (owner === job.net ? CIRC_ROUTE.share : 1);
  const cost = length + (turn ? CIRC_ROUTE.bend : 0) + (foreign(edge.to) ? CIRC_ROUTE.cross : 0) + (clash ? CIRC_ROUTE.clash : 0);
  return { to: edge.to, cost };
}

/** Whether one queued step comes before another: cheaper, then by its number. */
export function circBefore(p, q) {
  return p[0] < q[0] || (p[0] === q[0] && p[1] < q[1]);
}

/** A step onto the queue (a binary heap of [cost, state]). */
export function circPush(heap, entry) {
  heap.push(entry);
  for (let k = heap.length - 1; k > 0;) {
    const up = (k - 1) >> 1;
    if (circBefore(heap[up], heap[k])) break;
    [heap[up], heap[k], k] = [heap[k], heap[up], up];
  }
}

/** The cheapest step off the queue. */
export function circPop(heap) {
  const [top, last] = [heap[0], heap.pop()];
  if (heap.length) heap[0] = last;
  for (let k = 0; k < heap.length;) {
    const [l, r] = [k * 2 + 1, k * 2 + 2];
    const m = [l, r].filter((c) => c < heap.length).reduce((best, c) => (circBefore(heap[c], heap[best]) ? c : best), k);
    if (m === k) break;
    [heap[m], heap[k], k] = [heap[k], heap[m], m];
  }
  return top;
}

/** The cheapest path of grid points for one wire, leaving its start outward and entering its goal inward; null if none. */
export function circSearch(mesh, occ, job, strict) {
  const best = new Float64Array(mesh.n * 4).fill(Infinity);
  const back = new Int32Array(mesh.n * 4).fill(-1);
  const heap = [[0, job.start * 4 + job.out]];
  best[job.start * 4 + job.out] = 0;
  while (heap.length) {
    const [cost, state] = circPop(heap);
    const [id, dir] = [Math.floor(state / 4), state % 4];
    if (cost > best[state]) continue;
    if (id === job.goal && (dir === job.into || !strict)) return circTrace(back, state);
    if (id === job.goal) continue;
    for (let next = 0; next < 4; next += 1) circRelax(mesh, occ, job, strict, { id, dir, cost, state }, next, best, back, heap);
  }
  return null;
}

/** One step tried from a point: kept when it reaches the next point cheaper than before. */
export function circRelax(mesh, occ, job, strict, at, dir, best, back, heap) {
  if (strict && at.id === job.start && dir !== job.out) return;
  const step = circMove(mesh, occ, job, strict, at, dir);
  if (!step) return;
  const [state, cost] = [step.to * 4 + dir, at.cost + step.cost];
  if (cost >= best[state]) return;
  [best[state], back[state]] = [cost, at.state];
  circPush(heap, [cost, state]);
}

/** The grid points of a found path, start to goal. */
export function circTrace(back, state) {
  const ids = [];
  for (let s = state; s >= 0; s = back[s]) ids.push(Math.floor(s / 4));
  return ids.reverse();
}

/** A routed wire's runs recorded as its net's, so the wires after it keep off them (or share them, if theirs). */
export function circMark(mesh, occ, ids, net) {
  ids.forEach((id, k) => {
    const list = occ.through.get(id) ?? [];
    if (!list.includes(net)) occ.through.set(id, [...list, net]);
    if (k === 0) return;
    const [a, b] = [Math.min(ids[k - 1], id), Math.max(ids[k - 1], id)];
    if (b - a === mesh.ny) occ.h[a] = net;
    else occ.v[a] = net;
  });
}

/** Points with repeats and straight-through corners taken out. */
export function circSimplify(points) {
  const out = [];
  for (const p of points) {
    const [a, b] = [out.at(-2), out.at(-1)];
    if (b && b[0] === p[0] && b[1] === p[1]) continue;
    if (a && ((a[0] === b[0] && b[0] === p[0]) || (a[1] === b[1] && b[1] === p[1]))) out.pop();
    out.push(p);
  }
  return out;
}

/** One wire routed: pin, out of its box, along the grid, into the other box, pin. Falls back to an elbow if boxed in. */
export function circWire(mesh, occ, wire) {
  const job = { start: circNode(mesh, wire.a.ex, wire.a.ey), goal: circNode(mesh, wire.b.ex, wire.b.ey), out: wire.a.dir, into: (wire.b.dir + 2) % 4, net: wire.net };
  const ids = job.start === job.goal ? [job.start] : circSearch(mesh, occ, job, true) ?? circSearch(mesh, occ, job, false);
  if (ids) circMark(mesh, occ, ids, wire.net);
  const middle = ids ? ids.map((id) => [mesh.xs[Math.floor(id / mesh.ny)], mesh.ys[id % mesh.ny]]) : [[wire.a.ex, wire.a.ey], [wire.b.ex, wire.a.ey], [wire.b.ex, wire.b.ey]];
  return circSimplify([[wire.a.x, wire.a.y], ...middle, [wire.b.x, wire.b.y]]);
}

/** How many of a net's runs meet at a grid point. */
export function circDegree(mesh, occ, id, net) {
  const [i, j] = [Math.floor(id / mesh.ny), id % mesh.ny];
  return [occ.h[id], i > 0 ? occ.h[id - mesh.ny] : -1, occ.v[id], j > 0 ? occ.v[id - 1] : -1].filter((owner) => owner === net).length;
}

/** The points where three or more of one net's wires (a part's lead among them) meet. */
export function circDots(mesh, occ, leads) {
  const dots = [];
  for (const [id, nets] of occ.through) {
    for (const net of nets) if (circDegree(mesh, occ, id, net) + (leads.get(id) === net ? 1 : 0) >= 3) dots.push([mesh.xs[Math.floor(id / mesh.ny)], mesh.ys[id % mesh.ny]]);
  }
  return dots;
}

/**
 * Wires routed among blocks: each `{ a, b, net }` with ends from `circEnd`, the shorter first. `pins` are every
 * part's pins, which no other wire may run through. @returns each wire's points, in order, and the junction dots
 */
export function circRoute(wires, blocks, pins, dots = true) {
  const ends = [...pins, ...wires.flatMap((w) => [{ x: w.a.ex, y: w.a.ey }, { x: w.b.ex, y: w.b.ey }])];
  const mesh = circMesh(blocks, ends);
  const occ = { h: new Int32Array(mesh.n).fill(-1), v: new Int32Array(mesh.n).fill(-1), through: new Map() };
  const order = wires.map((w, k) => [k, Math.abs(w.a.ex - w.b.ex) + Math.abs(w.a.ey - w.b.ey)]).sort((p, q) => p[1] - q[1] || p[0] - q[0]);
  const lines = [];
  for (const [k] of order) lines[k] = circWire(mesh, occ, wires[k]);
  const leads = new Map(wires.flatMap((w) => [[circNode(mesh, w.a.ex, w.a.ey), w.net], [circNode(mesh, w.b.ex, w.b.ey), w.net]]));
  return { lines, dots: dots ? circDots(mesh, occ, leads) : [] };
}

export const FUNCTIONS = [
  circAxis, circMesh, circNode, circEdge, circMove, circBefore, circPush, circPop, circSearch, circRelax, circTrace, circMark,
  circSimplify, circWire, circDegree, circDots, circRoute
];

export const CONSTANTS = { CIRC_ROUTE };

export const KINDS = [];
