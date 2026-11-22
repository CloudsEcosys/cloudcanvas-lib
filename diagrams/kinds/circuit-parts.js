/**
 * The circuit kind's parts (`./circuit.mjs`): symbols placed and turned, their pins and the ways they face, the
 * pins a wire joins, the nets, the words beside a part, and the flags (grounds, rails, net labels) that stand at a
 * pin instead of being wired to. The P&ID (`./pid.mjs`) places and labels its parts with these too.
 */
import { SYMBOLS } from '../symbols.js';
import { TYPE, textWidth } from '../scene.js';
import { fieldOf, numberOf, ranksOf, sceneOf, shifted } from '../layout.js';

export const CIRC_GRID = { col: 160, row: 120, size: 80, reach: 40, label: 15 };
export const CIRC_SIZES = {
  ic: 100, 'op-amp': 100, transformer: 100, 'diode-bridge': 100, dpdt: 100, 'connector-4': 100,
  ground: 60, 'chassis-ground': 60, 'signal-ground': 60, vcc: 60, vdd: 60, 'net-label': 60, terminal: 60, antenna: 60
};
export const CIRC_ROLES = {
  ground: ['ground', 'chassis-ground', 'signal-ground'], rail: ['vcc', 'vdd'], label: ['net-label'],
  source: ['battery', 'dc-source', 'ac-source', 'current-source']
};
export const CIRC_FLAG = { size: 50, stub: 20 };
export const CIRC_DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];


/** The extent of a symbol's outline in its 100 × 100 box, [x0, y0, x1, y1]: an arc counts its whole circle. */
export function circInk(d) {
  const tokens = String(d).match(/[A-Za-z]|-?\d*\.?\d+/g) ?? [];
  const counts = { M: 2, L: 2, T: 2, H: 1, V: 1, Q: 4, S: 4, C: 6, A: 7, Z: 0 };
  const points = [];
  let [command, at] = ['M', [0, 0]];
  for (let k = 0; k < tokens.length;) {
    const letter = /[A-Za-z]/.test(tokens[k]) ? 1 : 0;
    if (letter) command = tokens[k].toUpperCase();
    const n = counts[command] ?? 0;
    const args = tokens.slice(k + letter, k + letter + n).map(Number);
    k += letter + n + (letter || n ? 0 : 1);
    at = circInkStep(command, args, at, points);
  }
  if (!points.length) return [0, 0, 100, 100];
  const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** One command of a path: the points it reaches added to `points`, and where it ends. */
export function circInkStep(command, args, at, points) {
  if (args.some((n) => !Number.isFinite(n))) return at;
  const add = (p) => [points.push(p), p][1];
  if (command === 'H') return add([args[0], at[1]]);
  if (command === 'V') return add([at[0], args[0]]);
  if (command === 'Z' || !args.length) return at;
  if (command !== 'A') {
    for (let k = 0; k + 1 < args.length; k += 2) points.push([args[k], args[k + 1]]);
    return args.slice(-2);
  }
  const [rx, ry, , large, sweep, x2, y2] = args.map((n, k) => (k < 2 ? Math.abs(n) || 1 : n));
  const [hx, hy] = [(at[0] - x2) / 2, (at[1] - y2) / 2];
  const under = rx * rx * hy * hy + ry * ry * hx * hx || 1;
  const f = Math.sqrt(Math.max(0, (rx * rx * ry * ry - under) / under)) * (large === sweep ? -1 : 1);
  const [cx, cy] = [(f * rx * hy) / ry + (at[0] + x2) / 2, (-f * ry * hx) / rx + (at[1] + y2) / 2];
  points.push([cx - rx, cy - ry], [cx + rx, cy + ry]);
  return add([x2, y2]);
}

/** Which way a pin faces out of its box: 0 right, 1 down, 2 left, 3 up (the side nearest it). */
export function circFacing([px, py]) {
  const gaps = [100 - px, 100 - py, px, py];
  return gaps.indexOf(Math.min(...gaps));
}

/** A point of the 100 × 100 box, scaled to `size` and turned clockwise about the middle by `rotate` degrees. */
export function circTurn([px, py], rotate, size) {
  const [dx, dy] = [((px - 50) * size) / 100, ((py - 50) * size) / 100];
  const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][Math.round(rotate / 90) % 4];
  return [size / 2 + dx * c - dy * s, size / 2 + dx * s + dy * c];
}

/** A turn as the renderer takes it: 0, 90, 180 or 270. */
export function circRotation(value) {
  const quarter = Math.round(Number(value) / 90);
  return Number.isFinite(quarter) ? (((quarter % 4) + 4) % 4) * 90 : 0;
}

/** A placed symbol: its box, its pins (where, and which way they face) and the extent of its outline. */
export function circPart(name, cx, cy, size, rotate = 0) {
  const symbol = SYMBOLS[name] ?? { d: '', pins: [[0, 50], [100, 50]] };
  const [x, y] = [cx - size / 2, cy - size / 2];
  const round = (n) => Math.round(n * 10) / 10;
  const turn = (point) => circTurn(point, rotate, size).map((n, k) => round(n + (k ? y : x)));
  const pins = symbol.pins.map((pin) => { const [px, py] = turn(pin); return { x: px, y: py, dir: (circFacing(pin) + rotate / 90) % 4 }; });
  const [i0, j0, i1, j1] = circInk(symbol.d || 'M0 0H100V100');
  const [a, b] = [turn([i0, j0]), turn([i1, j1])];
  const ink = { x0: Math.min(a[0], b[0]), y0: Math.min(a[1], b[1]), x1: Math.max(a[0], b[0]), y1: Math.max(a[1], b[1]) };
  return { name, cx, cy, size, rotate, pins, ink, box: { x, y, w: size, h: size } };
}

/** Where a wire leaves a pin that sits inside its own box: straight out to the box's edge. */
export function circEscape(pin, box) {
  const inside = pin.x > box.x && pin.x < box.x + box.w && pin.y > box.y && pin.y < box.y + box.h;
  if (!inside) return [pin.x, pin.y];
  return [[box.x + box.w, pin.y], [pin.x, box.y + box.h], [box.x, pin.y], [pin.x, box.y]][pin.dir];
}

/** The pins a wire joins: those asked for, else the pair nearest each other among those allowed. */
export function circPick(a, b, from, to, allowA = null, allowB = null) {
  const pick = (part, want, allow) => (Number.isInteger(want) && part.pins[want] ? [want] : (allow ?? part.pins.map((_, k) => k)).filter((k) => part.pins[k]));
  const pairs = pick(a, from, allowA).flatMap((i) => pick(b, to, allowB).map((j) => [i, j, Math.hypot(a.pins[i].x - b.pins[j].x, a.pins[i].y - b.pins[j].y)]));
  return pairs.reduce((best, pair) => (pair[2] < best[2] ? pair : best), [0, 0, Infinity]).slice(0, 2);
}

/** Parts moved a little so a wire between two pins that face each other runs straight; each part moves once each way. */
export function circNudge(parts, joins, reach) {
  const moved = new Set();
  for (const { a, b } of joins) {
    const [pa, pb] = [parts.get(a.id)?.pins[a.pin], parts.get(b.id)?.pins[b.pin]];
    if (!pa || !pb || a.id === b.id || pa.dir !== (pb.dir + 2) % 4) continue;
    const flat = pa.dir % 2 === 0;
    const gap = flat ? pa.y - pb.y : pa.x - pb.x;
    const [id, sign] = !moved.has(`${b.id}|${flat}`) ? [b.id, 1] : !moved.has(`${a.id}|${flat}`) ? [a.id, -1] : ['', 0];
    if (!gap || Math.abs(gap) > reach || !id) continue;
    moved.add(`${id}|${flat}`);
    const part = parts.get(id);
    parts.set(id, circPart(part.name, part.cx + (flat ? 0 : gap * sign), part.cy + (flat ? gap * sign : 0), part.size, part.rotate));
  }
}

/** Each join's net: joins that share a pin are one net. @returns a net number for each join */
export function circNets(joins) {
  const root = new Map();
  const find = (key) => { let at = key; while (root.has(at) && root.get(at) !== at) at = root.get(at); return at; };
  for (const { a, b } of joins) root.set(find(`${a.id}:${a.pin}`), find(`${b.id}:${b.pin}`));
  const names = joins.map(({ a }) => find(`${a.id}:${a.pin}`));
  return names.map((name) => names.indexOf(name));
}

/** A wire's two ends: each a point, the way it faces, and where it leaves its box. */
export function circEnd(part, pin) {
  const [ex, ey] = circEscape(pin, part.box);
  return { x: pin.x, y: pin.y, dir: pin.dir, ex, ey };
}


/** Whether two boxes overlap. */
export function circOverlap(p, q) {
  return p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h;
}

/** Words beside a part (the first `bold` lines bold), on the first side in `order` (0 right, 1 below, 2 left, 3 above) with no pin and nothing in the way. */
export function circLabel(part, lines, taken, order = [0, 3, 2, 1], bold = 1) {
  const size = CIRC_GRID.label;
  const [w, h] = [Math.max(...lines.map((line) => textWidth(line, size) * 1.05)), lines.length * size * TYPE.line];
  const free = order.filter((side) => !part.pins.some((pin) => pin.dir === side));
  const { ink, cx, cy } = part;
  const rects = [{ x: ink.x1 + 8, y: cy - h / 2 }, { x: cx - w / 2, y: ink.y1 + 6 }, { x: ink.x0 - 8 - w, y: cy - h / 2 }, { x: cx - w / 2, y: ink.y0 - 6 - h }];
  const sides = free.length ? free : order;
  const side = sides.find((s) => !taken.some((r) => circOverlap(r, { ...rects[s], w, h }))) ?? sides[0];
  const rect = { ...rects[side], w, h };
  const [x, anchor] = [[rect.x, 'start'], [cx, 'middle'], [rect.x + w, 'end'], [cx, 'middle']][side];
  const shapes = lines.map((text, k) => ({ t: 'text', x, y: rect.y + size * 0.85 + k * size * TYPE.line, text, size, anchor, weight: k < bold ? 600 : 400 }));
  return { rect, shapes };
}

/** The grid place of each part: its own `col` and `row`, else by rank along the wires, after the placed ones. */
export function circCells(items, links) {
  const at = new Map();
  const placed = (item) => Number.isFinite(numberOf(item, 'col', NaN)) && Number.isFinite(numberOf(item, 'row', NaN));
  for (const item of items.filter(placed)) at.set(item.id, { col: numberOf(item, 'col'), row: numberOf(item, 'row') });
  const rest = items.filter((item) => !placed(item)).map((item) => item.id);
  const { rank } = ranksOf(rest, links);
  const first = at.size ? Math.max(...[...at.values()].map((cell) => cell.col)) + 1 : 0;
  const taken = new Set([...at.values()].map((cell) => `${cell.col},${cell.row}`));
  for (const id of rest) {
    const col = first + rank.get(id);
    let row = 0;
    while (taken.has(`${col},${row}`)) row += 1;
    [taken.add(`${col},${row}`), at.set(id, { col, row })];
  }
  return at;
}

/** What a symbol is to the layout: a ground, a rail or a net label (flags), a source, or a part. */
export function circRole(name) {
  return Object.keys(CIRC_ROLES).find((role) => CIRC_ROLES[role].includes(name)) ?? 'part';
}

/**
 * A flag standing at a part's pin: its symbol turned to meet the pin, out along a stub when a ground or a rail meets
 * a pin that faces sideways, and its words (a rail's name over its bar, a net label's name at its end).
 * @returns { part, stub, words, rects }: the flag placed, its stub's two points or null, its words' shapes, and what it covers
 */
export function circFlag(item, name, pin, size = CIRC_FLAG.size) {
  const role = circRole(name);
  const stand = role === 'label' ? pin.dir : role === 'rail' ? (pin.dir === 1 ? 1 : 3) : (pin.dir === 3 ? 3 : 1);
  const side = role !== 'label' && pin.dir % 2 === 0;
  const [ux, uy] = CIRC_DIRS[pin.dir];
  const foot = side ? [pin.x + ux * CIRC_FLAG.stub, pin.y + uy * CIRC_FLAG.stub] : [pin.x, pin.y];
  const natural = (circFacing((SYMBOLS[name] ?? { pins: [[50, 0]] }).pins[0]) + 2) % 4;
  const [sx, sy] = CIRC_DIRS[stand];
  const part = circPart(name, foot[0] + (sx * size) / 2, foot[1] + (sy * size) / 2, size, (((stand - natural + 4) % 4) * 90));
  const stub = side ? [[pin.x, pin.y], foot] : null;
  const rects = [{ x: part.ink.x0 - 3, y: part.ink.y0 - 3, w: part.ink.x1 - part.ink.x0 + 6, h: part.ink.y1 - part.ink.y0 + 6 }];
  if (stub) rects.push({ x: Math.min(pin.x, foot[0]) - 3, y: Math.min(pin.y, foot[1]) - 3, w: Math.abs(foot[0] - pin.x) + 6, h: Math.abs(foot[1] - pin.y) + 6 });
  const words = role === 'ground' ? [] : [circFlagWords(item.title, role, stand, foot, size)];
  return { part, stub, words: words.flatMap((w) => w.shapes), rects: [...rects, ...words.map((w) => w.rect)] };
}

/** A flag's name, as large as a designator: over a rail's bar (under it, when the rail hangs down), or in a tag past a net label's end. */
export function circFlagWords(text, role, stand, [fx, fy], size) {
  const type = CIRC_GRID.label;
  const [w, h] = [textWidth(text, type) + 14, 24];
  const [sx, sy] = CIRC_DIRS[stand];
  if (role === 'label') {
    const reach = size / 2 + (stand % 2 === 0 ? w / 2 : h / 2) + 3;
    const [x, y] = [fx + sx * reach, fy + sy * reach];
    const [x0, y0, x1, y1] = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
    const tag = { t: 'poly', points: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], closed: true, width: 1.5, tone: 'muted' };
    return { shapes: [tag, { t: 'text', x, y: y + type * 0.35, text, size: type, anchor: 'middle', weight: 600 }], rect: { x: x0, y: y0, w, h } };
  }
  const far = fy + sy * size * 0.55;
  const y = stand === 3 ? far - 7 : far + 7 + type;
  const tw = textWidth(text, type) * 1.05;
  return { shapes: [{ t: 'text', x: fx, y, text, size: type, anchor: 'middle', weight: 600 }], rect: { x: fx - tw / 2, y: y - type, w: tw, h: type * 1.3 } };
}

/** Each part's designator and value beside it, clear of the other parts, of what else is `taken`, and of the labels before it. */
export function circLabels(items, parts, taken = []) {
  const placed = [];
  for (const item of items) {
    const part = parts.get(item.id);
    const others = [...parts.entries()].filter(([id]) => id !== item.id).map(([, other]) => other.box);
    placed.push(circLabel(part, circWords(item), [...others, ...taken, ...placed.map((label) => label.rect)]));
  }
  return placed;
}

/** A part's words: its designator (the item's title) and its value. */
export function circWords(item) {
  return [item.title, String(fieldOf(item, 'value', ''))].filter(Boolean);
}

/** Shapes moved to sit inside a margin from the top-left, and the scene that holds them. */
export function circFit(shapes, margin = 16) {
  const lows = shapes.map((s) => {
    if (s.points) return [Math.min(...s.points.map((p) => p[0])), Math.min(...s.points.map((p) => p[1]))];
    if (s.t === 'dot') return [s.x - (s.r ?? 5), s.y - (s.r ?? 5)];
    if (s.t !== 'text') return [s.x, s.y];
    const w = textWidth(s.text, s.size ?? TYPE.text);
    return [s.x - (s.anchor === 'end' ? w : s.anchor === 'middle' ? w / 2 : 0), s.y - (s.size ?? TYPE.text)];
  });
  const [x, y] = [Math.min(...lows.map((p) => p[0])), Math.min(...lows.map((p) => p[1]))];
  return sceneOf(shifted(shapes, margin - x, margin - y), margin);
}

