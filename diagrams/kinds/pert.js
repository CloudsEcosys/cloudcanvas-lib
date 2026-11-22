/**
 * PERT chart, activity on node, by the precedence diagramming method: each item an activity, each link a relation
 * from a predecessor to its successor: finish-to-start unless it says start-to-start, finish-to-finish or
 * start-to-finish, with a lag (a lead is a negative lag). An activity's time is its three-point estimate where it
 * gives one (optimistic O, most likely M, pessimistic P: expected time tE = (O + 4M + P) / 6, variance
 * ((P − O) / 6)²), else its days. The forward pass gives each activity its early start and finish (ES, EF), the
 * backward pass its late start and finish (LS, LF); its slack (total float) is LS − ES (`pert-pass.mjs`).
 * Each node is a box: ES, duration (or tE) and EF over its name (and its estimates), LS, slack and LF under it. A
 * relation leaves its predecessor's finish (right) or start (left) side and enters its successor's start (left) or
 * finish (right) side at a point of its own, its type and lag on a plate where it is more than a plain
 * finish-to-start. The critical path
 * is red and thick, its nodes red, and named under the chart with its length and, where there are estimates, its
 * standard deviation (the square root of the sum of its activities' variances). A relation that closes a loop is
 * left out.
 */
import { TYPE, textWidth, wrap } from '../scene.js';
import { heldScene, label, layered, numberOf, sceneOf, shifted } from '../layout.js';
import * as shared from './pert-pass.js';
import { pertCriticalPath, pertPlate, pertRelation, pertRelWords, pertRound, pertSchedule, pertTidy, pertTight } from './pert-pass.js';

/**
 * Sizes: a node's least and most width, its grid's bands, the room round its name, the gaps between nodes and ranks, a
 * line's clearance of a box, the space between the points where lines enter one side, and how far from a box's top
 * or bottom a line leaves its start.
 */
const PERT_SIZE = { least: 234, most: 300, band: 30, pad: 22, gap: 44, level: 110, clear: 16, slot: 14, port: 10 };

export const CONSTANTS = { PERT_SIZE, ...shared.CONSTANTS };

/** An activity's time: with all three estimates, tE = (O + 4M + P) / 6 and variance ((P − O) / 6)²; else its days, with none. */
export function pertEstimate(item) {
  const [o, m, p] = ['optimistic', 'likely', 'pessimistic'].map((name) => numberOf(item, name, NaN));
  if ([o, m, p].every(Number.isFinite)) return { te: pertRound(Math.max(0, (o + 4 * m + p) / 6)), variance: pertRound(((p - o) / 6) ** 2), three: [o, m, p] };
  return { te: Math.max(0, numberOf(item, 'days', 0)), variance: 0, three: null };
}

/** The pass over the items and links: each activity's time from its estimate, each link a relation by its type and lag. */
export function pertPass(items, links, start = 0) {
  const acts = items.map((item) => ({ id: item.id, dur: pertEstimate(item).te }));
  const rels = links.map((link) => ({ from: link.from, to: link.to, ...pertRelation(link.fields?.type, link.fields?.lag) }));
  return pertSchedule(acts, rels, start);
}

/** The words under an estimated activity's name: its three estimates and its variance. */
export function pertThree(estimate) {
  if (!estimate.three) return '';
  const [o, m, p] = estimate.three.map(label);
  return `O ${o} · M ${m} · P ${p} · σ² ${label(Math.round(estimate.variance * 100) / 100)}`;
}

/** A node's size: wide enough for its name on one line where it can be and for each cell's name and number, tall enough for its name, centred, with its estimates under it, between the grid's bands. */
export function pertSize(item, estimate, time) {
  const sub = pertThree(estimate);
  const cells = [['ES', time.es], ['Dur', time.dur], ['EF', time.ef], ['LS', time.ls], ['Slack', time.slack], ['LF', time.lf]];
  const cell = Math.max(...cells.map(([name, value]) => textWidth(name, TYPE.small) + textWidth(label(value), TYPE.title) * 1.1 + 24));
  const w = Math.round(Math.min(Math.max(PERT_SIZE.most, 3 * cell), Math.max(PERT_SIZE.least, 3 * cell, textWidth(item.title, TYPE.title) + 32, textWidth(sub, TYPE.text) + 24)));
  const title = wrap(item.title, w - 16, TYPE.title, 3).length * TYPE.title * TYPE.line;
  const under = sub ? 2 * (wrap(sub, w - 16, TYPE.text, 2).length * TYPE.text * TYPE.line + 6) : 0;
  return { w, h: Math.round(2 * PERT_SIZE.band + title + under + PERT_SIZE.pad) };
}

/** One cell of a node's grid: its name at the left, its number at the right, large enough to read at the far zoom. */
export function pertCell(x, y, w, name, value, tone) {
  const base = y + PERT_SIZE.band / 2;
  return [
    { t: 'text', x: x + 8, y: base + 4.5, text: name, size: TYPE.small, muted: true },
    { t: 'text', x: x + w - 8, y: base + 6.5, text: label(value), size: TYPE.title, weight: 700, anchor: 'end', tone }
  ];
}

/** An estimated activity's three estimates and variance, under its name (the box centres the name). */
export function pertUnder(item, box, estimate) {
  const sub = pertThree(estimate);
  if (!sub) return [];
  const title = wrap(item.title, box.w - 16, TYPE.title, 3).length * TYPE.title * TYPE.line;
  const lines = wrap(sub, box.w - 16, TYPE.text, 2);
  return lines.map((text, k) => ({ t: 'text', x: box.x + box.w / 2, y: box.y + box.h / 2 + title / 2 + TYPE.text + k * TYPE.text * TYPE.line, text, size: TYPE.text, anchor: 'middle', muted: true }));
}

/** A node: its box (standing for its card), ES · duration (tE) · EF over its name and estimates, LS · slack · LF under them, red when critical. */
export function pertNode(item, box, time, estimate) {
  const { x, y, w, h } = box;
  const [tone, band, third] = [time.critical ? 'red' : 'blue', PERT_SIZE.band, box.w / 3];
  const shapes = [{ t: 'box', x, y, w, h, title: item.title, tone, ref: item.card ? item.id : undefined }, ...pertUnder(item, box, estimate)];
  for (const ry of [y + band, y + h - band]) shapes.push({ t: 'line', points: [[x, ry], [x + w, ry]], tone, width: 1.5 });
  for (const cx of [x + third, x + 2 * third]) {
    shapes.push({ t: 'line', points: [[cx, y], [cx, y + band]], tone, width: 1.5 }, { t: 'line', points: [[cx, y + h - band], [cx, y + h]], tone, width: 1.5 });
  }
  const cells = [[['ES', time.es], [estimate.three ? 'tE' : 'Dur', time.dur], ['EF', time.ef]], [['LS', time.ls], ['Slack', time.slack], ['LF', time.lf]]];
  cells.forEach((row, r) => row.forEach(([name, value], c) => shapes.push(...pertCell(x + c * third, r ? y + h - band : y, third, name, value, name === 'Slack' && time.critical ? 'red' : 'ink'))));
  return shapes;
}

/** Each rank's column: its left and right, and its boxes. */
export function pertColumns(at) {
  const cols = [];
  for (const box of at.values()) {
    const col = (cols[box.rank] ??= { left: Infinity, right: -Infinity, boxes: [] });
    [col.left, col.right] = [Math.min(col.left, box.x), Math.max(col.right, box.x + box.w)];
    col.boxes.push(box);
  }
  return cols;
}

/** A gap's left and right: gap g lies after column g; gap −1 before the first, and the one after the last as wide as a rank's gap. */
export function pertGap(cols, gap) {
  const lo = gap >= 0 ? cols[gap].right : cols[0].left - PERT_SIZE.level;
  const hi = gap + 1 < cols.length ? cols[gap + 1].left : cols.at(-1).right + PERT_SIZE.level;
  return [lo, hi];
}

/** Which sides a relation joins and the gaps it runs down: out of the finish (right) at its middle, or out of the start (left) near its top or bottom, toward its successor; into the start (left) or the finish (right). */
export function pertSides(rel, at) {
  const [p, q] = [at.get(rel.from), at.get(rel.to)];
  const [outRight, inLeft] = [rel.type[0] === 'F', rel.type[1] === 'S'];
  const up = q.y + q.h / 2 <= p.y + p.h / 2;
  const ya = outRight ? p.y + p.h / 2 : up ? p.y + PERT_SIZE.port : p.y + p.h - PERT_SIZE.port;
  return { p, q, ya, outRight, inLeft, exit: outRight ? p.rank : p.rank - 1, entry: inLeft ? q.rank - 1 : q.rank };
}

/** The height a line comes from as it reaches its successor's gap: where it leaves, or the channel it crosses the columns on. */
export function pertArrive(rel, at, cols) {
  const s = pertSides(rel, at);
  return s.entry === s.exit ? s.ya : pertChannel(cols.slice(s.exit + 1, s.entry + 1), s.ya, s.q.y + s.q.h / 2);
}

/** `n` points along a box's side, a slot apart, as near its middle as they fit clear of `avoid` (where lines leave that side), top first. */
export function pertSlots(box, n, avoid) {
  const { slot } = PERT_SIZE;
  const fits = (ys) => ys.every((y) => y > box.y + 8 && y < box.y + box.h - 8 && avoid.every((one) => Math.abs(one - y) >= slot - 4));
  for (let j = 0; j < 40; j += 1) {
    const shift = (j % 2 ? -1 : 1) * Math.ceil(j / 2) * (slot / 2);
    const ys = Array.from({ length: n }, (_, k) => box.y + box.h / 2 + shift + (k - (n - 1) / 2) * slot);
    if (fits(ys)) return ys;
  }
  return Array.from({ length: n }, (_, k) => box.y + ((k + 1) * box.h) / (n + 1));
}

/** Where each relation enters its successor: a point of its own on the side it enters, in the order the lines arrive (top first), clear of the lines leaving that side and of other activities' lines leaving into the gap before it. @returns each relation's height there */
export function pertEntries(rels, at, cols) {
  const [sides, leaving, across] = [new Map(), new Map(), new Map()];
  const push = (map, key, value) => map.set(key, [...(map.get(key) ?? []), value]);
  for (const rel of rels) {
    const s = pertSides(rel, at);
    push(sides, `${rel.to}:${s.inLeft}`, { rel, from: pertArrive(rel, at, cols) });
    push(leaving, `${rel.from}:${!s.outRight}`, s.ya);
    if (s.outRight) push(across, s.exit, { id: rel.from, y: s.ya });
  }
  const ys = new Map();
  for (const [key, list] of sides) {
    const [box, ordered] = [at.get(list[0].rel.to), [...list].sort((p, q) => p.from - q.from)];
    const mine = new Set(list.map((one) => `${one.rel.from}:${pertSides(one.rel, at).ya}`));
    const others = key.endsWith(':true') ? (across.get(box.rank - 1) ?? []).filter((one) => !mine.has(`${one.id}:${one.y}`)).map((one) => one.y) : [];
    const slots = pertSlots(box, ordered.length, [...(leaving.get(key) ?? []), ...others]);
    ordered.forEach((one, k) => ys.set(one.rel, slots[k]));
  }
  return ys;
}

/**
 * Where each line runs down a gap: an activity's lines out of one side share a track in the gap there (a line out of a
 * start the one nearest its box, so it leaves clear of the lines coming in); a line that must go round has a track of
 * its own in the gap by its successor's side. Tracks spread across the gap, top first.
 */
export function pertTracks(rels, at, cols, ys) {
  const gaps = new Map();
  const add = (gap, key, y, last) => gaps.set(gap, [...(gaps.get(gap) ?? []).filter((one) => one.key !== key), { key, y, last }]);
  for (const rel of rels) {
    const s = pertSides(rel, at);
    add(s.exit, `out:${rel.from}:${s.outRight}:${s.ya}`, s.ya, !s.outRight);
    if (s.entry !== s.exit) add(s.entry, `in:${rel.from}>${rel.to}:${rel.type}${rel.lag}`, ys.get(rel), false);
  }
  const xs = new Map();
  for (const [gap, list] of gaps) {
    const [lo, hi] = pertGap(cols, gap);
    list.sort((p, q) => p.last - q.last || p.y - q.y).forEach((one, k) => xs.set(`${gap}:${one.key}`, lo + ((k + 1) * (hi - lo)) / (list.length + 1)));
  }
  return xs;
}

/** A height where a line can cross columns clear of their boxes: the nearest to both ends of the free ones. */
export function pertChannel(cols, ya, yb) {
  const spans = cols.flatMap((col) => col.boxes.map((b) => [b.y - PERT_SIZE.clear, b.y + b.h + PERT_SIZE.clear])).sort((p, q) => p[0] - q[0]);
  const merged = [];
  for (const [lo, hi] of spans) {
    if (merged.length && lo <= merged.at(-1)[1]) merged.at(-1)[1] = Math.max(merged.at(-1)[1], hi);
    else merged.push([lo, hi]);
  }
  const inner = merged.slice(1).map(([lo], k) => (merged[k][1] + lo) / 2);
  const free = (y) => merged.every(([lo, hi]) => y < lo || y > hi);
  const cost = (y) => Math.abs(y - ya) + Math.abs(y - yb);
  return [ya, yb, ...inner, merged[0][0] - 4, merged.at(-1)[1] + 4].filter(free).sort((p, q) => cost(p) - cost(q))[0];
}

/** A relation's points: out of its predecessor's side, down its track, across (clear of the columns between), and into its successor's side at its own point. */
export function pertEdge(rel, at, cols, xs, ys) {
  const s = pertSides(rel, at);
  const [ya, yb] = [s.ya, ys.get(rel)];
  const [x0, x1] = [s.outRight ? s.p.x + s.p.w : s.p.x, s.inLeft ? s.q.x : s.q.x + s.q.w];
  const xa = xs.get(`${s.exit}:out:${rel.from}:${s.outRight}:${s.ya}`);
  if (s.entry === s.exit) return pertTidy([[x0, ya], [xa, ya], [xa, yb], [x1, yb]]);
  const xb = xs.get(`${s.entry}:in:${rel.from}>${rel.to}:${rel.type}${rel.lag}`);
  const yc = pertChannel(cols.slice(s.exit + 1, s.entry + 1), ya, yb);
  return pertTidy([[x0, ya], [xa, ya], [xa, yc], [xb, yc], [xb, yb], [x1, yb]]);
}

/** The lines, the plain ones first and the critical ones over them, and a plate on each that is more than a plain finish-to-start. */
export function pertLines(sched, at, cols) {
  const ys = pertEntries(sched.rels, at, cols);
  const xs = pertTracks(sched.rels, at, cols, ys);
  const tight = (rel) => pertTight(sched, rel);
  const order = [...sched.rels.filter((rel) => !tight(rel)), ...sched.rels.filter(tight)];
  const lines = order.map((rel) => ({ t: 'line', points: pertEdge(rel, at, cols, xs, ys), ends: ['none', 'arrow'], tone: tight(rel) ? 'red' : 'line', width: tight(rel) ? 3.5 : 2 }));
  const avoid = [...at.values()];
  const plates = [];
  order.forEach((rel, k) => {
    const words = pertRelWords(rel);
    if (!words) return;
    const placed = pertPlate(lines[k].points, words, avoid, lines[k].tone);
    [avoid.push(placed.box), plates.push(placed.plate)];
  });
  return { lines, plates };
}

/** The words under the chart: the critical path, its length (expected, with its standard deviation, where there are estimates), and how tE and σ² are found. */
export function pertCaption(items, sched, estimates, y, width) {
  const path = pertCriticalPath(sched, (id) => estimates.get(id).variance);
  const titles = new Map(items.map((item) => [item.id, item.title]));
  const estimated = items.some((item) => estimates.get(item.id).three);
  const length = label(pertRound(sched.end - sched.start));
  const head = estimated ? `Critical path, expected ${length} days, σ ${label(Math.round(Math.sqrt(path.variance) * 100) / 100)} days` : `Critical path, ${length} days`;
  const note = path.whole ? '' : ` (one of several${estimated ? ', the most uncertain' : ''})`;
  const words = `${head}${note}: ${path.ids.map((id) => titles.get(id)).join(' → ')}`;
  const lines = wrap(words, Math.max(width, 480), TYPE.text, 4).map((line, k) => ({ t: 'text', x: 0, y: y + k * TYPE.text * TYPE.line, text: line, size: TYPE.text, tone: k === 0 ? 'red' : 'ink' }));
  if (!estimated) return lines;
  const key = 'tE = (O + 4M + P) / 6 · σ² = ((P − O) / 6)² · an activity given in days has σ² 0 · the path\'s σ is the square root of the sum of its σ²';
  return [...lines, { t: 'text', x: 0, y: y + lines.length * TYPE.text * TYPE.line + 4, text: key, size: TYPE.small, muted: true }];
}

/**
 * The chart with its boxes laid out at `pins`: the pass, the nodes by rank left to right, the relations (the critical
 * ones last, over the rest), their plates, the caption. @returns the scene, and where each box stands in it
 */
export function pertDraw(input, pins) {
  const { items, links, options } = input;
  const sched = pertPass(items, links, Number(options.start) || 0);
  const byId = new Map(items.map((item) => [item.id, item]));
  const estimates = new Map(items.map((item) => [item.id, pertEstimate(item)]));
  const { at } = layered(items.map((item) => item.id), sched.rels, (id) => pertSize(byId.get(id), estimates.get(id), sched.times.get(id)), { dir: 'right', gap: PERT_SIZE.gap, level: PERT_SIZE.level, pins });
  const cols = pertColumns(at);
  const { lines, plates } = pertLines(sched, at, cols);
  const nodes = items.flatMap((item) => pertNode(item, at.get(item.id), sched.times.get(item.id), estimates.get(item.id)));
  const points = lines.flatMap((line) => line.points);
  const boxes = [...at.values()];
  const [left, top] = [Math.min(0, ...points.map(([x]) => x - 8), ...boxes.map((b) => b.x)), Math.min(0, ...points.map(([, y]) => y - 8), ...boxes.map((b) => b.y))];
  const [right, bottom] = [Math.max(...boxes.map((b) => b.x + b.w)), Math.max(...boxes.map((b) => b.y + b.h), ...points.map(([, y]) => y))];
  const caption = pertCaption(items, sched, estimates, bottom + 36, right - left);
  const scene = sceneOf(shifted([...lines, ...nodes, ...plates, ...shifted(caption, left, 0)], -left, -top), TYPE.text);
  return { scene, boxes: new Map([...at].map(([id, box]) => [id, { ...box, x: box.x - left, y: box.y - top }])) };
}

/** The chart, each pinned box at its pin in the drawn scene, though the whole moves clear of anything above or left of 0. */
export function drawPert(input) {
  return heldScene((pins) => pertDraw(input, pins), input.options.pins);
}

export const FUNCTIONS = [
  ...shared.FUNCTIONS, pertEstimate, pertPass, pertThree, pertSize, pertCell, pertUnder, pertNode, pertColumns, pertGap, pertSides, pertArrive,
  pertSlots, pertEntries, pertTracks, pertChannel, pertEdge, pertLines, pertCaption, pertDraw, drawPert
];

export const KINDS = [{
  name: 'pert', title: 'PERT chart', area: 'plans',
  about: 'activity on node by the precedence diagramming method: each item an activity with its days or its three-point estimate, each link a relation from predecessor to successor (FS, SS, FF or SF, with a lag or lead); each node shows its early and late start and finish and its slack, and the critical path is red, with its expected length and standard deviation',
  standard: 'PMI Practice Standard for Scheduling: precedence diagramming method (activity on node; FS, SS, FF, SF relations with lag and lead; forward and backward pass; total float; critical path), with PERT three-point estimates (tE = (O + 4M + P) / 6, σ² = ((P − O) / 6)², path σ = √Σσ²)',
  fields: {
    days: 'how many days the activity takes (used when it gives no three-point estimate)',
    optimistic: 'the three-point estimate\'s optimistic days (O)',
    likely: 'the three-point estimate\'s most likely days (M)',
    pessimistic: 'the three-point estimate\'s pessimistic days (P); with all three, the activity takes tE = (O + 4M + P) / 6'
  },
  linkFields: {
    type: 'the relation: FS finish-to-start (the default), SS start-to-start, FF finish-to-finish, SF start-to-finish',
    lag: 'days between the two ends the relation joins; negative for a lead'
  },
  choices: { type: ['FS', 'SS', 'FF', 'SF'] },
  options: { start: 0 },
  draw: drawPert,
  sample: {
    title: 'Launching the service',
    items: [
      { id: 'pt-scope', title: 'Scope the release', fields: { days: 3 } },
      { id: 'pt-design', title: 'Design the API', fields: { optimistic: 3, likely: 5, pessimistic: 10 } },
      { id: 'pt-data', title: 'Data model', fields: { days: 4 } },
      { id: 'pt-build', title: 'Build the service', fields: { optimistic: 6, likely: 8, pessimistic: 13 } },
      { id: 'pt-ui', title: 'Build the UI', fields: { optimistic: 4, likely: 6, pessimistic: 11 } },
      { id: 'pt-docs', title: 'Write the docs', fields: { days: 3 } },
      { id: 'pt-security', title: 'Security review', fields: { days: 3 } },
      { id: 'pt-test', title: 'Integration tests', fields: { optimistic: 3, likely: 4, pessimistic: 8 } },
      { id: 'pt-train', title: 'Train support', fields: { days: 2 } },
      { id: 'pt-launch', title: 'Launch', fields: { days: 1 } },
      { id: 'pt-legacy', title: 'Run the old service', fields: { days: 2 } }
    ],
    links: [
      { from: 'pt-scope', to: 'pt-design' }, { from: 'pt-scope', to: 'pt-data', fields: { lag: -1 } },
      { from: 'pt-design', to: 'pt-build' }, { from: 'pt-data', to: 'pt-build' },
      { from: 'pt-design', to: 'pt-ui', fields: { type: 'SS', lag: 2 } }, { from: 'pt-design', to: 'pt-docs' }, { from: 'pt-data', to: 'pt-security' },
      { from: 'pt-build', to: 'pt-test' }, { from: 'pt-ui', to: 'pt-test', fields: { type: 'FF', lag: 1 } }, { from: 'pt-docs', to: 'pt-train' },
      { from: 'pt-test', to: 'pt-launch' }, { from: 'pt-train', to: 'pt-launch' }, { from: 'pt-security', to: 'pt-launch' },
      { from: 'pt-launch', to: 'pt-legacy', fields: { type: 'SF' } }
    ],
    options: {}
  }
}];
