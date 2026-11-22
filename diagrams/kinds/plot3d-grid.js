/**
 * The 3D plot's views of items on an x–y grid: the surface (filled facets), the wireframe (the grid's lines only), and
 * contour lines at levels of z projected onto the floor. Imported by `plot3d.mjs`, whose `FUNCTIONS` carry these.
 */
import { label, ticks } from '../layout.js';
import { P3D_SIZE, p3dAt, p3dBox, p3dColour, p3dFloorAt, p3dPlateRect, p3dRect, p3dUnit } from './plot3d-space.js';

/** The items as a grid: the xs and ys there are, low to high, and the item at each (x, y); a pair named twice keeps the first. */
export function p3dGrid(pts) {
  const xs = [...new Set(pts.map((p) => p.x))].sort((a, b) => a - b);
  const ys = [...new Set(pts.map((p) => p.y))].sort((a, b) => a - b);
  const at = new Map();
  for (const p of pts) if (!at.has(`${p.x} ${p.y}`)) at.set(`${p.x} ${p.y}`, p);
  return { xs, ys, get: (i, j) => at.get(`${xs[i]} ${ys[j]}`) };
}

/** Each cell of the grid whose four corners are all items: its corners counter-clockwise from (i, j), and where it is. */
export function p3dCells(grid) {
  const cells = grid.xs.slice(1).flatMap((_, i) => grid.ys.slice(1).map((__, j) => ({ i, j, corners: [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => grid.get(a, b)) })));
  const whole = cells.filter((cell) => cell.corners.every(Boolean));
  if (!whole.length) throw new Error('a surface needs its items on an x–y grid: every x with every y');
  return whole;
}

/** How far a place on the floor is from the viewer: over a grid, what is nearer on the floor is drawn over what is farther. */
export function p3dDepth(model, points) {
  return points.reduce((sum, p) => sum + p3dBox(model, p3dUnit(model.dom.x, p.x), p3dUnit(model.dom.y, p.y), 0)[2], 0) / points.length;
}

/**
 * One facet of the surface: its corners on screen, its mean height and colour, and its depth: how far its footprint on
 * the floor is from the viewer. Over a grid, a facet that hides part of another always has the nearer footprint, at any height.
 */
export function p3dFacet(model, corners) {
  const z = corners.reduce((sum, p) => sum + p.z, 0) / corners.length;
  return { ids: corners.map((p) => p.item.id), points: corners.map((p) => p3dAt(model, p.x, p.y, p.z).slice(0, 2)), depth: p3dDepth(model, corners), z, colour: p3dColour(model, z) };
}

/** The surface's facets, farthest first: one for each cell of the x–y grid whose four corners are all items. */
export function p3dSurface(model) {
  return p3dCells(p3dGrid(model.pts)).map((cell) => p3dFacet(model, cell.corners)).sort((a, b) => b.depth - a.depth);
}

/** An item's knot: a small mark at its point that stands for its card (pressed, it opens the card); `opacity` to fade it. */
export function p3dKnot(model, p, tone, r, opacity) {
  const [x, y] = p3dAt(model, p.x, p.y, p.z);
  return { t: 'dot', x, y, r, tone, ...(opacity ? { opacity } : {}), ref: p.item.card ? p.item.id : undefined };
}

/**
 * The surface drawn back to front: each facet filled and outlined, each item's knot drawn after the nearest facet it
 * is a corner of, faded nearly out in the surface's own colour: the surface reads unmarked, as MATLAB's surf draws it,
 * and each card still has its place to press.
 */
export function p3dSurfaceShapes(model) {
  const facets = p3dSurface(model);
  const last = new Map();
  facets.forEach((f, k) => f.ids.forEach((id) => last.set(id, k)));
  const after = facets.map(() => []);
  const loose = [];
  for (const p of model.pts) (last.has(p.item.id) ? after[last.get(p.item.id)] : loose).push(p3dKnot(model, p, p3dColour(model, p.z), P3D_SIZE.knot, 0.1));
  return [
    ...facets.flatMap((f, k) => [
      { t: 'poly', points: f.points, tone: f.colour, fill: 1, width: 1, closed: true },
      { t: 'poly', points: f.points, tone: 'ground', width: 0.8, closed: true },
      ...after[k]
    ]),
    ...loose
  ];
}

/** The wireframe: every line of the grid between two neighbouring items, coloured by its mean height, drawn far to near, knots over them. */
export function p3dWire(model) {
  const grid = p3dGrid(model.pts);
  const pairs = [];
  grid.xs.forEach((_, i) => grid.ys.forEach((__, j) => pairs.push([grid.get(i, j), grid.get(i + 1, j)], [grid.get(i, j), grid.get(i, j + 1)])));
  const edges = pairs.filter(([a, b]) => a && b).map(([a, b]) => ({ a, b, depth: p3dDepth(model, [a, b]) })).sort((p, q) => q.depth - p.depth);
  if (!edges.length) throw new Error('a wireframe needs its items on an x–y grid: every x with every y');
  const lit = new Set(edges.flatMap((e) => [e.a, e.b]));
  return [
    ...edges.map(({ a, b }) => ({ t: 'poly', points: [a, b].map((p) => p3dAt(model, p.x, p.y, p.z).slice(0, 2)), tone: p3dColour(model, (a.z + b.z) / 2), width: 2 })),
    ...model.pts.filter((p) => lit.has(p)).map((p) => p3dKnot(model, p, p3dColour(model, p.z), 2.6))
  ];
}

/** The levels contours are drawn at: round values of z strictly inside the data's range, about `levels` steps over the colour scale. */
export function p3dLevels(model) {
  const zs = model.pts.map((p) => p.z);
  const [low, high] = [Math.min(...zs), Math.max(...zs)];
  return ticks(model.dom.c.low, model.dom.c.high, P3D_SIZE.levels).filter((v) => v > low && v < high);
}

/** Where a level crosses one cell (marching squares): pairs of crossed edges, each edge named so neighbouring cells share its point. */
export function p3dCross(cell, level) {
  const [a, b, c, d] = cell.corners;
  const edges = [[`h${cell.i},${cell.j}`, a, b], [`v${cell.i + 1},${cell.j}`, b, c], [`h${cell.i},${cell.j + 1}`, d, c], [`v${cell.i},${cell.j}`, a, d]];
  const crossed = edges.filter(([, p, q]) => (p.z > level) !== (q.z > level)).map(([key, p, q]) => {
    const t = (level - p.z) / (q.z - p.z);
    return { key, x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
  });
  if (crossed.length < 4) return crossed.length === 2 ? [crossed] : [];
  // A saddle: the cell's middle decides whether the high corners join across it.
  const high = (a.z + b.z + c.z + d.z) / 4 > level;
  return (a.z > level) === high ? [[crossed[0], crossed[1]], [crossed[2], crossed[3]]] : [[crossed[0], crossed[3]], [crossed[1], crossed[2]]];
}

/** Segments joined end to end into runs: open runs from their loose ends first, then closed loops. */
export function p3dChain(segments) {
  const at = new Map();
  segments.forEach((seg, k) => seg.forEach((end) => at.set(end.key, [...(at.get(end.key) ?? []), k])));
  const loose = (k) => segments[k].some((end) => at.get(end.key).length === 1);
  const order = [...segments.keys()].sort((a, b) => Number(loose(b)) - Number(loose(a)) || a - b);
  const used = new Set();
  return order.map((first) => (used.has(first) ? null : p3dFollow(segments, at, used, first))).filter(Boolean);
}

/** One run: from a segment's loose end (or either end of a loop), on through each unused segment that shares its last point. */
export function p3dFollow(segments, at, used, first) {
  used.add(first);
  const [a, b] = segments[first];
  const run = at.get(b.key).length === 1 ? [b, a] : [a, b];
  const nextOf = () => at.get(run.at(-1).key).find((k) => !used.has(k));
  for (let next = nextOf(); next !== undefined; next = nextOf()) {
    used.add(next);
    run.push(segments[next].find((end) => end.key !== run.at(-1).key));
  }
  return run;
}

/** Each level's runs: where the surface crosses it, as points of the x–y plane. */
export function p3dLevelRuns(model) {
  const cells = p3dCells(p3dGrid(model.pts));
  return p3dLevels(model).flatMap((level) => p3dChain(cells.flatMap((cell) => p3dCross(cell, level))).map((run) => ({ level, run })));
}

/** Contour lines on the floor: at each level, the runs where the surface crosses it, coloured as the surface is at that height. */
export function p3dContours(model) {
  return p3dLevelRuns(model).map(({ level, run }) => ({
    t: 'poly', points: run.map((p) => p3dFloorAt(model, p.x, p.y).slice(0, 2)), tone: p3dColour(model, level), width: 1.6, level
  }));
}

/** The levels that carry their value: all of up to four, else every other one, those at even steps (so 0 when it is one). */
export function p3dIndexLevels(levels) {
  if (levels.length <= 4) return levels;
  const step = (levels[1] - levels[0]) * 2;
  return levels.filter((v) => Math.abs(v / step - Math.round(v / step)) < 1e-6);
}

/** Where each labelled level's value could go: the points of its runs well inside the floor, on screen, nearest the viewer first. */
export function p3dLevelPlaces(model) {
  const places = new Map(p3dIndexLevels(p3dLevels(model)).map((level) => [level, []]));
  const inner = (p) => Math.max(Math.abs(p3dUnit(model.dom.x, p.x)), Math.abs(p3dUnit(model.dom.y, p.y))) <= P3D_SIZE.inner;
  for (const { level, run } of p3dLevelRuns(model)) places.get(level)?.push(...run.filter(inner).map((p) => p3dFloorAt(model, p.x, p.y)));
  return [...places].map(([level, list]) => [level, list.sort((a, b) => a[2] - b[2]).map((p) => p.slice(0, 2))]);
}

/** Whether a point is inside a polygon (even–odd). */
export function p3dInside([x, y], polygon) {
  return polygon.reduce((inside, [ax, ay], k) => {
    const [bx, by] = polygon[(k + 1) % polygon.length];
    return (ay > y) !== (by > y) && x < ax + ((y - ay) * (bx - ax)) / (by - ay) ? !inside : inside;
  }, false);
}

/** Whether a rectangle is in the clear: no facet over it (a grid of its points, and the facets' corners) and no taken rectangle on it. */
export function p3dClearOf(rect, facets, taken) {
  const [l, t, r, b] = rect;
  const probes = [0, 0.25, 0.5, 0.75, 1].flatMap((u) => [0, 0.5, 1].map((v) => [l + (r - l) * u, t + (b - t) * v]));
  const meets = (c) => rect[0] < c[2] + 2 && c[0] < rect[2] + 2 && rect[1] < c[3] + 2 && c[1] < rect[3] + 2;
  const covered = facets.some((f) => probes.some((p) => p3dInside(p, f)) || f.some(([x, y]) => x > l && x < r && y > t && y < b));
  return !covered && !taken.some(meets);
}

/**
 * The index levels' values, each on a plate on its line (as MATLAB's clabel puts them), where the surface hides none
 * of the plate and it meets no other words: the clear place nearest the viewer. A level with no clear place has none.
 */
export function p3dLevelLabels(model, words) {
  const facets = p3dSurface(model).map((f) => f.points);
  const taken = words.map(p3dRect);
  const plates = [];
  for (const [level, places] of p3dLevelPlaces(model)) {
    const text = label(level);
    const at = places.find((p) => p3dClearOf(p3dPlateRect(text, p), facets, taken));
    if (!at) continue;
    taken.push(p3dPlateRect(text, at));
    plates.push({ t: 'plate', x: at[0], y: at[1], text, tone: p3dColour(model, level) });
  }
  return plates;
}
