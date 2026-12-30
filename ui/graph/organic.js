// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
// Live organic topics. The static diagram and other layouts keep their own metrics.
import { mindBands, mindSplit } from './geometry.js';

const SPACE = { root: 88, level: 72, branch: 26, gap: 20 };

/** One measuring surface per graph; the pure layout also works offscreen without a document. */
export function organicMetrics(g) {
  const view = g.doc.defaultView;
  const scale = (parseFloat(view?.getComputedStyle?.(g.doc.documentElement).fontSize) || 16) / 16;
  const family = view?.getComputedStyle?.(g.nodeLayer).fontFamily || 'sans-serif';
  const coarse = view?.matchMedia?.('(pointer: coarse)').matches;
  const key = [scale, family, coarse, g.doc.fonts?.status].join(':');
  if (g.metrics?.key === key && g.metrics.session === g.sessionKey) return g.metrics;
  const ctx = g.doc.createElement('canvas').getContext?.('2d');
  const widths = new Map();
  function width(text, px, weight) {
    const font = weight + ' ' + px * scale + 'px ' + family;
    const id = font + ':' + text;
    if (widths.has(id)) return widths.get(id);
    if (!ctx) return text.length * px * .55 * scale;
    ctx.font = font;
    const measured = ctx.measureText(text).width;
    if (widths.size >= 24000) widths.clear();
    widths.set(id, measured);
    return measured;
  }
  g.metrics = { key, session: g.sessionKey, width, scale, coarse };
  return g.metrics;
}

/** Aim for balanced lines, without breaking the longer word in an ordinary two-word title. */
function wrap(text, limit, measure) {
  const length = measure(text);
  if (length <= limit) return { width: length, lines: 1 };
  let best = Infinity;
  if (length < 2.6 * limit) {
    const middle = Math.floor(text.length / 2);
    for (const i of [text.lastIndexOf(' ', middle), text.indexOf(' ', middle)]) {
      if (i > 0) best = Math.min(best, Math.max(measure(text.slice(0, i)), measure(text.slice(i + 1))));
    }
  }
  return { width: best < 1.3 * limit ? best : limit, lines: 2 };
}

/** Measure once at world scale, reserving exactly one or two title lines and a cue row when needed. */
export function organicSize(node, shape, depth, count, compact, metrics = {}) {
  const { scale = 1, coarse, width = (text, px) => text.length * px * .55 } = metrics;
  const title = (node.icon ? node.icon + ' ' : '') + String(node.label ?? node.id);
  const px = depth === 0 ? 20 : depth === 1 ? 17 : 15;
  const limit = (depth === 0 ? 248 : depth === 1 ? 202 : 176) * scale;
  const step = coarse ? 55 : 32;
  const toggle = n => n ? Math.max(step, 22 + width(String(n), 14, 500)) + 5 : 0;
  const time = !compact && node.time ? Math.min(116 * scale, width(node.time.text, 14, 500) + 6) : 0;
  const cues = toggle(count) + toggle(node.activityCount) + time;
  const status = !compact && (node.status || node.priority) ? 14 : 0;
  const padding = depth === 0 || shape === 'ellipse' ? 48 : 24;
  const measure = text => width(text, px, depth <= 1 || node.emphasis ? 600 : 500) + 3;
  const label = wrap(title.slice(0, 512), Math.max(limit, cues + status), measure);
  const w = Math.max(depth ? 88 : 160, Math.max(label.width + (cues ? 0 : status), cues + status) + padding);
  const row = cues ? Math.max(22, 16 * scale) + 3 : 0;
  const h = label.lines * px * scale * 1.25 + row + (depth ? compact ? 11 : 16 : 24);
  return { w: Math.ceil(w), h: Math.max(coarse ? 55 : 44, Math.ceil(h)), shape };
}

/** Connected topics live above and dependencies below the hierarchy; never sort by a title. */
function sector(kind) {
  if (kind === 'related') return { sign: -1, lane: 0 };
  if (kind === 'needed-by') return { sign: -1, lane: 2 };
  if (kind === 'depends-on') return { sign: 1, lane: 2 };
  if (kind === 'parent') return { sign: -1, lane: 1 };
  if (kind === 'child') return { sign: 1, lane: 1 };
}

/** Split on first paint only. Keep a surviving branch's side and color even when a sibling grows. */
function partition(mains, bands, prior, sectors) {
  const split = mindSplit(mains, bands);
  // Peers have no preferred direction without a hierarchy. If the old sectors
  // pinned every survivor to one side, split again but retain their colors.
  const peers = sectors && mains.every(id => sectors.get(id) === 'related');
  const side = peers && prior?.get(mains[0])?.sign;
  const regroup = side && mains.length > 1 && mains.every(id => prior.get(id)?.sign === side);
  if (peers) sectors = null;
  const right = [[], [], []], left = [[], [], []], used = new Set(), sides = new Map();
  let balance = 0, next = 0;
  for (const [i, id] of mains.entries()) {
    const old = prior?.get(id);
    if (old?.depth !== 1) continue;
    const sign = regroup ? (i < split ? 1 : -1) : sector(sectors?.get(id))?.sign ?? old.sign;
    sides.set(id, { sign, branch: old.branch });
    used.add(old.branch);
    balance += sign * (bands.get(id) + SPACE.branch);
  }
  const initial = !sectors && !sides.size;
  for (const [i, id] of mains.entries()) {
    const target = sector(sectors?.get(id));
    if (!sides.has(id)) {
      const sign = target?.sign ?? ((initial ? i < split : balance <= 0) ? 1 : -1);
      while (used.has(next)) next++;
      sides.set(id, { sign, branch: next++ });
      balance += sign * (bands.get(id) + SPACE.branch);
    }
    (sides.get(id).sign > 0 ? right : left)[target?.lane ?? 1].push(id);
  }
  return { right: right.flat(), left: sectors ? left.flat() : left.flat().reverse(), sides };
}

// Each contour is a run of horizontal spans with relative heights. A parent prepends
// its own face without walking a long tail. Siblings consume only the *inner* two
// contours, so every span is allocated and discarded once, even in a 10k chain.
function prepend(line, width, y) {
  const span = { width, dy: y, next: line?.first };
  if (!line) return { first: span, last: span, end: y };
  line.first.dy -= y;
  line.first = span;
  return line;
}

function shift(line, dy) {
  line.first.dy += dy;
  line.end += dy;
}

function append(line, tail, first, y, offset) {
  first.dy = y + offset - line.end;
  line.last.next = first;
  line.last = tail.last;
  line.end = tail.end + offset;
}

/** Drop the next branch just far enough to clear its predecessors at every x.
 * A wider branch contributes its remaining outline beyond the shorter one. */
function pack(group, next, gap) {
  let a = group.bottom.first, b = next.top.first;
  let above = a.dy, below = b.dy, drop = -Infinity;
  while (a && b) {
    drop = Math.max(drop, above - below + gap);
    const width = Math.min(a.width, b.width);
    a.width -= width;
    b.width -= width;
    if (!a.width) { a = a.next; above += a?.dy ?? 0; }
    if (!b.width) { b = b.next; below += b?.dy ?? 0; }
  }
  shift(next.bottom, drop);
  if (a) append(next.bottom, group.bottom, a, above, 0);
  if (b) append(group.top, next.top, b, below, drop);
  group.bottom = next.bottom;
  return drop;
}

/** A shallow arc, not a column of labels at the end of one vertical trunk.
 * Include the extra run before packing, and reserve a channel for the curves. */
function fan(ids, contours, offsets, main, outlet = 0) {
  if (!ids.length) return null;
  const reach = main ? SPACE.root : SPACE.level;
  const gap = main ? SPACE.branch : SPACE.gap;
  // Open a broader fork as measured rows grow taller. Clamp before the fan consumes
  // the rest of the viewport, even with thousands of neighbors.
  const height = ids.reduce((h, id) => h + gap + 2 * contours.get(id).bottom.first.dy, -gap);
  const bow = Math.min(144, Math.max(0, (height - 265) / 4));
  let group, drop = 0;
  for (const [index, id] of ids.entries()) {
    const next = contours.get(id);
    const t = ids.length < 3 ? 1 : 2 * index / (ids.length - 1) - 1;
    const arc = Math.round(24 * (1 - t * t) + bow * (1 - .72 * t * t));
    next.top.first.width += arc;
    next.bottom.first.width += arc;
    if (group) drop = pack(group, next, gap);
    else group = next;
    offsets.set(id, { x: reach + arc, y: drop });
    contours.delete(id);
  }
  const middle = drop / 2;
  for (const id of ids) offsets.get(id).y -= middle;
  shift(group.top, -middle);
  shift(group.bottom, -middle);
  group.top = prepend(group.top, reach, group.top.first.dy);
  group.bottom = prepend(group.bottom, reach, Math.max(outlet, group.bottom.first.dy));
  return group;
}

function outlines(centre, tree, sizes, offsets) {
  const queue = [centre], contours = new Map();
  for (const parent of queue) for (const child of tree.get(parent)) queue.push(child);
  for (let i = queue.length - 1; i > 0; i--) {
    const id = queue[i], { w, h } = sizes.get(id);
    const group = fan(tree.get(id), contours, offsets, false, h / 2);
    const top = prepend(group?.top, w, -h / 2);
    const bottom = prepend(group?.bottom, w, h / 2);
    contours.set(id, { top, bottom });
  }
  return contours;
}

/** Coordinates are relative to a parent, not the widest topic in a whole column. */
export function organicLayout({ centre, tree, sizes, sectors }, prior) {
  const bands = mindBands(tree, sizes, centre, SPACE);
  const { right, left, sides } = partition(tree.get(centre), bands, prior, sectors);
  const offsets = new Map();
  const contours = outlines(centre, tree, sizes, offsets);
  fan(right, contours, offsets, true);
  fan(left, contours, offsets, true);
  const root = { x: 0, y: 0, ...sizes.get(centre), sign: 0 };
  const at = new Map([[centre, root]]);
  for (const [source, parent] of at) for (const id of tree.get(source)) {
    const { w, h } = sizes.get(id);
    const { sign, branch } = parent === root ? sides.get(id) : parent;
    const offset = offsets.get(id);
    const x = parent.x + (sign > 0 ? parent.w + offset.x : -w - offset.x);
    const y = parent.y + (parent.h - h) / 2 + offset.y;
    at.set(id, { x, y, w, h, sign, branch });
  }
  return at;
}

/** Spatial buckets keep a single placement in a large forest from turning into an all-pairs scan. */
export function occupied() {
  const cells = new Map();
  const gap = SPACE.gap;
  function* keys(box) {
    const right = Math.floor((box.x + box.width + gap) / 256);
    const bottom = Math.floor((box.y + box.height + gap) / 128);
    for (let x = Math.floor(box.x / 256); x <= right; x++) {
      for (let y = Math.floor(box.y / 128); y <= bottom; y++) yield x + ':' + y;
    }
  }
  function add(box) {
    for (const key of keys(box)) {
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(box);
    }
  }
  function hit(box) {
    const overlaps = b => b.x < box.x + box.width + gap && box.x < b.x + b.width + gap
      && b.y < box.y + box.height + gap && box.y < b.y + b.height + gap;
    for (const key of keys(box)) {
      const other = cells.get(key)?.find(overlaps);
      if (other) return other;
    }
  }
  return { add, hit };
}

/** Preserve absolute placements. A free descendant follows its parent until it meets a reserved area. */
export function clearPins(cache, positions) {
  const room = occupied(), shifts = new Map();
  if (cache.center) room.add(cache.center);
  for (const [id, box] of positions) if (box !== cache.base.get(id)) room.add(box);
  for (const [id, base] of cache.base) {
    let box = positions.get(id);
    if (box === base) {
      const shift = shifts.get(id);
      if (shift) box = { ...base, x: base.x + shift.x, y: base.y + shift.y };
      for (let hit = room.hit(box); hit; hit = room.hit(box)) box = { ...box, y: hit.y + hit.height + SPACE.gap };
      room.add(box);
      positions.set(id, box);
    }
    if (box === base) continue;
    const move = { x: box.x - base.x, y: box.y - base.y };
    for (const child of cache.tree.get(id)) shifts.set(child, move);
  }
}
