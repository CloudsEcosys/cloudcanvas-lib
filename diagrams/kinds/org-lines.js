/**
 * The org chart's marks beyond its solid lines: dotted lines (an indirect or matrix report) routed clear of every
 * box, a department's frame and name, and the key to the lines and boxes used.
 */
import { TYPE, textWidth, wrap } from '../scene.js';
import { fieldOf } from '../layout.js';

/** The key's entries, in its order and its rows: the lines, the boxes, then the posts and frames that join boxes. */
const ORG_KEY = [
  { mark: 'solid', words: 'reports to', row: 0 },
  { mark: 'dotted', words: 'also reports to (dotted line)', row: 0 },
  { mark: 'staff', words: 'staff post, beside its manager\'s line', row: 0 },
  { mark: 'amber', words: 'the top post', row: 1 },
  { mark: 'blue', words: 'has reports', row: 1 },
  { mark: 'grey', words: 'no reports', row: 1 },
  { mark: 'vacant', words: 'vacant post', row: 1 },
  { mark: 'shared', words: 'shared post (co-heads, a job share)', row: 2 },
  { mark: 'dept', words: 'department, named in its foot', row: 2 }
];

/** The dotted lines asked for: each item's `dotted` (the one it also reports to), and each link marked dotted (from the one above). */
export function orgDottedPairs(items, links, byId) {
  const own = items.filter((item) => byId.has(fieldOf(item, 'dotted')) && fieldOf(item, 'dotted') !== item.id)
    .map((item) => ({ from: item.id, to: fieldOf(item, 'dotted'), label: '' }));
  const drawn = links.filter((link) => fieldOf(link, 'line') === 'dotted' && link.from !== link.to).map((link) => ({ from: link.to, to: link.from, label: link.label }));
  return [...own, ...drawn];
}

/** Points along a run of points, about every 6 units. */
export function orgSamples(points) {
  return points.slice(1).flatMap(([x1, y1], k) => {
    const [x0, y0] = points[k];
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6));
    return Array.from({ length: n + 1 }, (_, j) => [x0 + ((x1 - x0) * j) / n, y0 + ((y1 - y0) * j) / n]);
  });
}

/** The runs of a line: each pair of points in turn. */
export function orgRuns(points) {
  return points.slice(1).map((p, k) => [points[k], p]);
}

/** How far two runs lie along one another (both level, or both upright, within 4 units); 0 when they only cross. */
export function orgAlong([[ax0, ay0], [ax1, ay1]], [[bx0, by0], [bx1, by1]]) {
  const flat = (a, b) => Math.abs(a - b) < 0.5;
  const overlap = (a0, a1, b0, b1) => Math.max(0, Math.min(Math.max(a0, a1), Math.max(b0, b1)) - Math.max(Math.min(a0, a1), Math.min(b0, b1)));
  if (flat(ay0, ay1) && flat(by0, by1) && Math.abs(ay0 - by0) < 4) return overlap(ax0, ax1, bx0, bx1);
  if (flat(ax0, ax1) && flat(bx0, bx1) && Math.abs(ax0 - bx0) < 4) return overlap(ay0, ay1, by0, by1);
  return 0;
}

/** Whether two runs cross, one level and one upright, each passing through the other short of its ends. */
export function orgCrosses(a, b) {
  const flat = ([[x0, y0], [x1, y1]]) => Math.abs(y0 - y1) < 0.5 && Math.abs(x0 - x1) >= 0.5;
  const upright = ([[x0, y0], [x1, y1]]) => Math.abs(x0 - x1) < 0.5 && Math.abs(y0 - y1) >= 0.5;
  const inside = (v, p, q) => v > Math.min(p, q) + 0.5 && v < Math.max(p, q) - 0.5;
  const [level, up] = flat(a) && upright(b) ? [a, b] : flat(b) && upright(a) ? [b, a] : [];
  return Boolean(level) && inside(up[0][0], level[0][0], level[1][0]) && inside(level[0][1], up[0][1], up[1][1]);
}

/** What a dotted line keeps clear of: every box and department name, every solid and dotted line drawn, every frame edge, and the chart's extent. */
export function orgKeep(boxes, frames, solid) {
  const names = frames.map((f) => ({ x: f.x + 8, y: f.y + f.h - 34, w: Math.min(f.w - 16, textWidth(f.dept, TYPE.title) + 12), h: 30 }));
  const edges = frames.flatMap(({ x, y, w, h }) => orgRuns([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]));
  const all = [...boxes.values(), ...frames];
  const extent = { x: Math.min(...all.map((b) => b.x)), y: Math.min(...all.map((b) => b.y)), r: Math.max(...all.map((b) => b.x + b.w)), b: Math.max(...all.map((b) => b.y + b.h)) };
  return { boxes: [...boxes.values(), ...names], runs: solid.flatMap((line) => orgRuns(line.points)), edges, extent };
}

/**
 * What a way costs: each box it passes through, 30; each box not its own it comes within 10 of, 6; each line or
 * frame edge it runs along, 10; a slanted run, 20; each line it crosses, 3; running outside the chart, 2; each frame edge it crosses, 1.
 */
export function orgCost(points, ends, keep) {
  const samples = orgSamples(points);
  const into = (box, by) => samples.some(([x, y]) => x > box.x - by && x < box.x + box.w + by && y > box.y - by && y < box.y + box.h + by);
  const runs = orgRuns(points);
  const through = keep.boxes.filter((box) => into(box, -2)).length;
  const near = keep.boxes.filter((box) => !ends.includes(box) && !into(box, -2) && into(box, 10)).length;
  const along = [...keep.runs, ...keep.edges].filter((run) => runs.some((mine) => orgAlong(mine, run) > 6)).length;
  const slanted = runs.some(([[x0, y0], [x1, y1]]) => Math.abs(x1 - x0) > 0.5 && Math.abs(y1 - y0) > 0.5) ? 20 : 0;
  const crossed = (list) => list.reduce((n, run) => n + runs.filter((mine) => orgCrosses(mine, run)).length, 0);
  const { x, y, r, b } = keep.extent;
  const outside = samples.some(([px, py]) => px < x - 1 || px > r + 1 || py < y - 1 || py > b + 1) ? 2 : 0;
  return 30 * through + 6 * near + 10 * along + slanted + 3 * crossed(keep.runs) + outside + crossed(keep.edges);
}

/** The middles of the open gaps (12 or more) between `from` and `to` among a set of edges, nearest `to` first. */
export function orgGaps(edges, from, to) {
  const [lo, hi] = [Math.min(from, to), Math.max(from, to)];
  const cuts = [lo, ...edges.filter((e) => e > lo && e < hi).sort((p, q) => p - q), hi];
  const middles = cuts.slice(1).map((e, k) => [cuts[k], e]).filter(([p, q]) => q - p >= 12).map(([p, q]) => (p + q) / 2);
  return middles.sort((p, q) => Math.abs(p - to) - Math.abs(q - to));
}

/** The channels a way may run in past an end at `from`, going `sign` along y: each gap out to the chart's edge, nearest first, then one past it. */
export function orgBeyond(keep, from, sign) {
  const ys = [...keep.boxes, ...keep.edges.map(([p, q]) => ({ y: Math.min(p[1], q[1]), h: Math.abs(q[1] - p[1]) }))].flatMap((b) => [b.y, b.y + b.h]);
  const edge = sign > 0 ? keep.extent.b : keep.extent.y;
  return [...orgGaps(ys, from, edge).reverse().slice(0, 3), edge + sign * 18];
}

/**
 * The ways a dotted line may run from a box `s` to a box `m`, cleanest first: across then into m, along then into
 * m, end to end or side to side by a channel between them, round s's far end and up a channel into m's side, round
 * m's far end, straight. Each leaves and meets a box a quarter off its middle, toward the other, so it never runs
 * on the solid lines that meet a box at its middle.
 */
export function orgRoutes(s, m, keep) {
  const [sc, mc] = [[s.x + s.w / 2, s.y + s.h / 2], [m.x + m.w / 2, m.y + m.h / 2]];
  const [dx, dy] = [Math.sign(mc[0] - sc[0]) || 1, Math.sign(mc[1] - sc[1]) || 1];
  const sSide = [dx > 0 ? s.x + s.w : s.x, sc[1] + (dy * s.h) / 4];
  const sEnd = [sc[0] + (dx * s.w) / 4, dy > 0 ? s.y + s.h : s.y];
  const sBack = [sEnd[0], dy > 0 ? s.y : s.y + s.h];
  const mSide = [dx > 0 ? m.x : m.x + m.w, mc[1] - (dy * m.h) / 4];
  const mEnd = [mc[0] - (dx * m.w) / 4, dy > 0 ? m.y : m.y + m.h];
  const mBack = [mEnd[0], dy > 0 ? m.y + m.h : m.y];
  const xEdges = [...keep.boxes, ...keep.edges.map(([p, q]) => ({ x: Math.min(p[0], q[0]), w: Math.abs(q[0] - p[0]) }))].flatMap((b) => [b.x, b.x + b.w]);
  const yEdges = [...keep.boxes, ...keep.edges.map(([p, q]) => ({ y: Math.min(p[1], q[1]), h: Math.abs(q[1] - p[1]) }))].flatMap((b) => [b.y, b.y + b.h]);
  const endZ = (y) => [sEnd, [sEnd[0], y], [mEnd[0], y], mEnd];
  const sideZ = (x) => [sSide, [x, sSide[1]], [x, mSide[1]], mSide];
  const backs = orgBeyond(keep, sBack[1], -dy);
  return [
    [sSide, [mEnd[0], sSide[1]], mEnd],
    [sEnd, [sEnd[0], mSide[1]], mSide],
    ...[mEnd[1] - dy * 18, ...orgGaps(yEdges, sEnd[1], mEnd[1]).slice(0, 4)].map(endZ),
    ...[mSide[0] - dx * 18, ...orgGaps(xEdges, sSide[0], mSide[0]).slice(0, 4)].map(sideZ),
    ...orgGaps(xEdges, sBack[0], mSide[0]).slice(0, 6).flatMap((x) => backs.map((y) => [sBack, [sBack[0], y], [x, y], [x, mSide[1]], mSide])),
    ...orgBeyond(keep, mBack[1], dy).map((y) => [sEnd, [sEnd[0], y], [mBack[0], y], mBack]),
    [sSide, mSide]
  ];
}

/** Each dotted line, on the way that costs least with its words' spot (the first such), its words on a plate there. */
export function orgDotted(pairs, boxes, keep) {
  const shapes = [];
  for (const pair of pairs.filter((one) => boxes.has(one.from) && boxes.has(one.to))) {
    const ends = [boxes.get(pair.from), boxes.get(pair.to)];
    const tried = orgRoutes(...ends, keep).map((points) => {
      const plate = pair.label ? orgPlateAt(points, pair.label, keep, ends) : { cost: 0 };
      return { points, plate, cost: orgCost(points, ends, keep) + plate.cost };
    });
    const { points, plate } = tried.reduce((best, one) => (one.cost < best.cost ? one : best));
    shapes.push({ t: 'line', points, dash: 'dotted', width: 2.5, corner: 0, tone: 'violet' });
    if (pair.label) shapes.push({ t: 'plate', x: plate.x, y: plate.y, text: pair.label, tone: 'violet' });
    keep.runs.push(...orgRuns(points));
  }
  return shapes;
}

/**
 * Where a dotted line's words stand: on the line, clear of every box and line, as near the end it runs to as they
 * can. Each frame edge under them costs 2, standing beside a box not its own 1, every 200 from that end 1. @returns the spot and its cost
 */
export function orgPlateAt(points, words, keep, ends) {
  const [w, h] = [textWidth(words, TYPE.small) + 20, 26];
  const marks = keep.runs.flatMap(orgSamples);
  const meets = (box, [x, y], by) => x + w / 2 + by > box.x && x - w / 2 - by < box.x + box.w && y + h / 2 + by > box.y && y - h / 2 - by < box.y + box.h;
  const costOf = ([x, y, far]) => {
    if (keep.boxes.some((box) => meets(box, [x, y], 2)) || marks.some(([px, py]) => Math.abs(px - x) < w / 2 && Math.abs(py - y) < h / 2)) return Infinity;
    const edges = keep.edges.filter(([[x0, y0], [x1, y1]]) => meets({ x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0) }, [x, y], 0)).length;
    return 1 * edges + (keep.boxes.some((box) => !ends.includes(box) && meets(box, [x, y], 12)) ? 1 : 0) + far / 200;
  };
  let far = 0;
  const spots = orgRuns(points).reverse().flatMap(([[x0, y0], [x1, y1]]) => {
    const [length, n] = [Math.hypot(x1 - x0, y1 - y0), Math.max(1, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 8))];
    far += length;
    return Array.from({ length: n + 1 }, (_, k) => [x1 + ((x0 - x1) * k) / n, y1 + ((y0 - y1) * k) / n, far - length + (length * k) / n]);
  });
  const costs = spots.map(costOf);
  const best = costs.indexOf(Math.min(...costs));
  if (costs[best] < Infinity) return { x: spots[best][0], y: spots[best][1], cost: costs[best] };
  const [[x0, y0], [x1, y1]] = orgRuns(points).reduce((a, b) => (Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1]) > Math.hypot(a[1][0] - a[0][0], a[1][1] - a[0][1]) ? b : a));
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, cost: 20 };
}

/** A department's frame, and its name in the frame's foot. */
export function orgFrameShapes(box, dept, k) {
  const words = wrap(dept, box.w - 24, TYPE.title, 1)[0];
  return [
    { t: 'area', ...box, tone: k, fill: 0.06, r: 10 },
    { t: 'text', x: box.x + 12, y: box.y + box.h - 13, text: words, size: TYPE.title, weight: 600, tone: k }
  ];
}

/** A key's mark, in a slot 44 wide and 24 tall with its top left at (x, y). */
export function orgKeyMark(mark, x, y) {
  const box = (bx, by, w, h, tone, more = {}) => ({ t: 'area', x: bx, y: by, w, h, r: 5, fill: 0.1, tone, ...more });
  const line = (points, more = {}) => ({ t: 'line', points, corner: 0, ...more });
  const bars = [[x + 9.5, x + 34.5]].flatMap(([a, b]) => [
    line([[a, y], [b, y]], { width: 3 }), line([[a, y + 24], [b, y + 24]], { width: 3 }),
    ...[a, b].flatMap((c) => [line([[c, y], [c, y + 5]]), line([[c, y + 19], [c, y + 24]])])
  ]);
  const marks = {
    solid: [line([[x, y + 12], [x + 44, y + 12]])],
    dotted: [line([[x, y + 12], [x + 44, y + 12]], { dash: 'dotted', width: 2.5, tone: 'violet' })],
    staff: [line([[x + 4, y - 3], [x + 4, y + 27]]), line([[x + 4, y + 12], [x + 16, y + 12]]), box(x + 16, y + 3, 28, 18, 'grey')],
    vacant: [box(x, y + 2, 44, 20, 'grey', { dash: 'dashed' })],
    shared: [box(x, y + 5, 19, 14, 'blue'), box(x + 25, y + 5, 19, 14, 'blue'), ...bars],
    dept: [box(x, y, 44, 24, 1, { r: 7, fill: 0.08 })]
  };
  return marks[mark] ?? [box(x, y + 2, 44, 20, mark)];
}

/** The key under the chart, to the lines and boxes it uses: the lines on a row, then the boxes, each row no wider than the chart. */
export function orgLegend(used, top, wide) {
  const keys = ORG_KEY.filter((key) => used[key.mark]);
  if (keys.length < 2) return [];
  const [shapes, at] = [[], [0, top - 36]];
  for (const [k, key] of keys.entries()) {
    const w = 54 + textWidth(key.words, TYPE.text) + 30;
    if (k === 0 || key.row !== keys[k - 1].row || at[0] + w - 30 > wide) [at[0], at[1]] = [0, at[1] + 36];
    shapes.push(...orgKeyMark(key.mark, at[0], at[1]), { t: 'text', x: at[0] + 54, y: at[1] + 12 + TYPE.text * 0.35, text: key.words, size: TYPE.text });
    at[0] += w;
  }
  return shapes;
}

export { ORG_KEY };
