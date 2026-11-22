/**
 * What the kinds of diagram share for laying themselves out: reading an item's fields, sizing a node to its words,
 * a tidy tree, a layered graph (for flows, networks and dependencies), connectors between boxes, scale ticks, and
 * the box around a scene. Pure, and carried into the page with the rest of the library.
 *
 * A box here is `{ x, y, w, h }`, its top-left corner and size, in the diagram's own units.
 */
import { TYPE, textWidth, wrap } from './scene.js';

/** A field of an item: what the diagram says for it, else what the card holds, else the fallback. */
export function fieldOf(item, name, fallback = '') {
  const value = item?.fields?.[name];
  return value === undefined || value === null || value === '' ? fallback : value;
}

/** A field read as a number, or the fallback when it is not one. */
export function numberOf(item, name, fallback = 0) {
  const value = Number(fieldOf(item, name, NaN));
  return Number.isFinite(value) ? value : fallback;
}

/** A field read as a date (YYYY-MM-DD, or anything Date takes), in days since 1970; NaN when it is not one. */
export function dayOf(item, name) {
  const time = Date.parse(fieldOf(item, name, ''));
  return Number.isFinite(time) ? Math.floor(time / 86400000) : NaN;
}

/** The size a node needs for its title (and a sub-line), within a width from `least` to `most`. */
export function nodeSize(title, { least = 140, most = 260, sub = '', lines = 3 } = {}) {
  const w = Math.min(most, Math.max(least, textWidth(title, TYPE.title) + 32));
  const rows = wrap(title, w - 16, TYPE.title, lines).length;
  const subs = sub ? wrap(sub, w - 16, TYPE.small, 2).length : 0;
  return { w: Math.round(w), h: Math.round(Math.max(56, (rows * TYPE.title + subs * TYPE.small) * TYPE.line + 26)) };
}

/** The ids under each id, by a parent field (each item names its parent) or else by the links (from parent to child). */
export function childrenOf(items, links, by = 'parent') {
  const ids = new Set(items.map((item) => item.id));
  const kids = new Map(items.map((item) => [item.id, []]));
  const named = items.filter((item) => ids.has(fieldOf(item, by)));
  const pairs = named.length ? named.map((item) => [fieldOf(item, by), item.id]) : links.filter((link) => ids.has(link.from) && ids.has(link.to)).map((link) => [link.from, link.to]);
  const seen = new Set();
  for (const [up, down] of pairs) {
    if (seen.has(down) || up === down) continue;
    seen.add(down);
    kids.get(up).push(down);
  }
  return { kids, roots: items.map((item) => item.id).filter((id) => !seen.has(id)) };
}

/**
 * A tidy tree: each parent centred over its children, siblings side by side, levels apart. `dir` 'down' grows
 * downward, 'right' grows to the right. A parent wider than its children never stands over what is already at its
 * level: it and all under it move along until it clears; any `pins` held (see `pinned`). @returns a Map of id → box, and
 * the size of the whole
 */
export function tidyTree(roots, kids, sizeOf, { dir = 'down', gap = 28, level = 70, pins } = {}) {
  const across = (box) => (dir === 'down' ? box.w : box.h);
  const along = (box) => (dir === 'down' ? box.h : box.w);
  const lead = (box) => (dir === 'down' ? box.x : box.y);
  const depthOf = treeDepths(roots, kids);
  const bands = [];
  for (const [id, d] of depthOf) bands[d] = Math.max(bands[d] ?? 0, along(sizeOf(id)));
  const starts = bands.reduce((list, band, d) => [...list, d === 0 ? 0 : list[d - 1] + bands[d - 1] + level], []);
  const [at, edge] = [new Map(), []];
  const moved = (box, by) => (dir === 'down' ? { ...box, x: box.x + by } : { ...box, y: box.y + by });
  let cursor = 0;
  const place = (id, path) => {
    const [size, d, first] = [sizeOf(id), depthOf.get(id), at.size];
    const mine = (kids.get(id) ?? []).filter((kid) => !path.has(kid) && depthOf.get(kid) === d + 1);
    // Each child answers its own middle: a parent stands over the middles of its first and last child.
    const middles = mine.map((kid) => place(kid, new Set([...path, id])));
    const centre = middles.length ? (middles[0] + middles.at(-1)) / 2 : cursor + across(size) / 2;
    const want = centre - across(size) / 2;
    const from = Math.max(want, edge[d] ?? 0, 0);
    const under = [...at.keys()].slice(first);
    for (const kid of under) at.set(kid, moved(at.get(kid), from - want));
    const side = starts[d] + (bands[d] - along(size)) / 2;
    at.set(id, dir === 'down' ? { x: from, y: side, ...size } : { x: side, y: from, ...size });
    for (const one of [...under, id]) edge[depthOf.get(one)] = Math.max(edge[depthOf.get(one)] ?? 0, lead(at.get(one)) + across(at.get(one)) + gap);
    cursor = Math.max(cursor, ...[...under, id].map((one) => lead(at.get(one)) + across(at.get(one)) + gap));
    return from + across(size) / 2;
  };
  roots.forEach((id) => place(id, new Set()));
  const held = pinned(at, pins, { dir, gap });
  return { at: held, size: sizeOfBoxes([...held.values()]) };
}

/**
 * A layout's places with its pins held (`pins`: id → { x, y }, where the person left a box): each pinned box stands
 * exactly at its pin, and the others in its band (those level with it across `dir`, as laid out) move along the band,
 * in their order, until they clear it by `gap`; each goes to the side of it its middle stands on. Boxes in other bands
 * do not move. A pin naming no box, or not at a finite place, is ignored. @returns a Map of id → box (`at` itself
 * when nothing is pinned)
 */
export function pinned(at, pins, { dir = 'down', gap = 0 } = {}) {
  const held = Object.entries(pins ?? {}).filter(([id, pin]) => at.has(id) && Number.isFinite(pin?.x) && Number.isFinite(pin?.y));
  if (!held.length) return at;
  const [lead, span, side, deep] = dir === 'down' ? ['x', 'w', 'y', 'h'] : ['y', 'h', 'x', 'w'];
  const inBand = (a, b) => a[side] < b[side] + b[deep] && b[side] < a[side] + a[deep];
  const [out, fixed, done] = [new Map(at), new Map(held.map(([id, pin]) => [id, { ...at.get(id), x: pin.x, y: pin.y }])), new Set()];
  for (const [id] of held) {
    if (done.has(id)) continue;
    const band = [...at.keys()].filter((other) => inBand(at.get(other), at.get(id)));
    band.forEach((member) => done.add(member));
    pinBand(band, fixed, out, { lead, span, gap });
  }
  return out;
}

/** One band with its pins held: the pinned boxes at their pins, each other box in the room between the two pinned it stands between. */
export function pinBand(band, fixed, out, { lead, span, gap }) {
  const middle = (box) => box[lead] + box[span] / 2;
  const walls = band.filter((id) => fixed.has(id)).map((id) => fixed.get(id)).sort((a, b) => middle(a) - middle(b));
  const free = band.filter((id) => !fixed.has(id)).sort((a, b) => out.get(a)[lead] - out.get(b)[lead]);
  const rooms = [...walls, null].map(() => []);
  for (const id of free) rooms[walls.filter((wall) => middle(wall) <= middle(out.get(id))).length].push(id);
  band.filter((id) => fixed.has(id)).forEach((id) => out.set(id, fixed.get(id)));
  rooms.forEach((room, k) => pinRoom(room, out, [walls[k - 1], walls[k]], { lead, span, gap }));
}

/**
 * The boxes of one room, in their order, each moved only as far as it must to clear the pinned box before the room
 * (`low`) and the one after it (`high`), either absent at an end of the band; a room too narrow for them keeps clear of `high`.
 */
export function pinRoom(room, out, [low, high], { lead, span, gap }) {
  let edge = low ? low[lead] + low[span] + gap : -Infinity;
  const forward = room.map((id) => { const to = Math.max(out.get(id)[lead], edge); edge = to + out.get(id)[span] + gap; return to; });
  let limit = high ? high[lead] - gap : Infinity;
  for (let k = room.length - 1; k >= 0; k -= 1) {
    const box = out.get(room[k]);
    const place = Math.min(forward[k], limit - box[span]);
    limit = place - gap;
    out.set(room[k], { ...box, [lead]: place });
  }
}

/**
 * A scene whose pinned boxes stand at their pins in it, though the kind moves its whole drawing after laying it out:
 * `draw(pins)` gives `{ scene, boxes }` (id → where each box stands in that scene). Each pin is moved back by how far
 * its box landed from it and the scene drawn again, up to `passes` times; from the second drawing on, `draw` is given
 * the pins as they were left too (`draw(held, pins)`), so a kind that moves its parts can stand a part where its pin
 * says. The scene whose boxes stand nearest their pins is kept (a pin a line of its own box keeps off the page is held
 * as near as it can be). @returns the scene
 */
export function heldScene(draw, pins, passes = 4) {
  const missOf = (boxes) => pinOffsets(pins, boxes).reduce((sum, [, dx, dy]) => sum + Math.abs(dx) + Math.abs(dy), 0);
  let [held, drawn] = [pins, draw(pins)];
  let [best, least] = [drawn, missOf(drawn.boxes)];
  for (let pass = 1; pass < passes && least > 0; pass += 1) {
    const back = pinOffsets(pins, drawn.boxes).map(([id, dx, dy]) => [id, { x: held[id].x - dx, y: held[id].y - dy }]);
    held = { ...held, ...Object.fromEntries(back) };
    drawn = draw(held, pins);
    const miss = missOf(drawn.boxes);
    if (miss < least) [best, least] = [drawn, miss];
  }
  return best.scene;
}

/** How far each pinned box (`boxes`: id → where it stands) landed from its pin: [id, dx, dy]; a pin naming no box, or not at a finite place, left out. */
export function pinOffsets(pins, boxes) {
  return Object.entries(pins ?? {}).filter(([id, pin]) => boxes.has(id) && Number.isFinite(pin?.x) && Number.isFinite(pin?.y))
    .map(([id, pin]) => [id, boxes.get(id).x - pin.x, boxes.get(id).y - pin.y]);
}

/** How deep each id of a tree stands: the longest way down to it from a root. */
export function treeDepths(roots, kids) {
  const depthOf = new Map();
  const deep = (id, d, path) => {
    if (path.has(id)) return;
    depthOf.set(id, Math.max(depthOf.get(id) ?? 0, d));
    for (const kid of kids.get(id) ?? []) deep(kid, d + 1, new Set([...path, id]));
  };
  roots.forEach((id) => deep(id, 0, new Set()));
  return depthOf;
}

/** The ranks of a directed graph: each node one past the furthest of those before it; a link that closes a loop is ignored. */
export function ranksOf(ids, links) {
  const out = new Map(ids.map((id) => [id, []]));
  for (const link of links) if (out.has(link.from) && out.has(link.to) && link.from !== link.to) out.get(link.from).push(link.to);
  const [state, order] = [new Map(), []];
  const visit = (id) => {
    state.set(id, 1);
    for (const next of out.get(id)) if (!state.has(next)) visit(next);
    [state.set(id, 2), order.push(id)];
  };
  ids.forEach((id) => { if (!state.has(id)) visit(id); });
  const position = new Map(order.reverse().map((id, k) => [id, k]));
  const forward = [...out].flatMap(([from, tos]) => tos.filter((to) => position.get(to) > position.get(from)).map((to) => [from, to]));
  const rank = new Map(ids.map((id) => [id, 0]));
  for (const id of order) for (const [from, to] of forward) if (from === id) rank.set(to, Math.max(rank.get(to), rank.get(from) + 1));
  return { rank, forward };
}

/**
 * A layered graph: ranks along `dir` ('down' or 'right'), each rank ordered to cross as few lines as it can (a few
 * sweeps of the average place of its neighbours), centred across; any `pins` held (see `pinned`). @returns a Map of id → box
 * with its rank, and the size
 */
export function layered(ids, links, sizeOf, { dir = 'down', gap = 36, level = 80, keep = null, pins } = {}) {
  const { rank, forward } = ranksOf(ids, links);
  const tiers = [];
  for (const id of ids) (tiers[rank.get(id)] ??= []).push(id);
  const order = (tier, near) => {
    const mean = (id) => { const list = near(id); return list.length ? list.reduce((a, b) => a + b, 0) / list.length : Infinity; };
    return [...tier].sort((a, b) => mean(a) - mean(b));
  };
  const placeIn = () => new Map(tiers.flatMap((tier) => (tier ?? []).map((id, k) => [id, k])));
  // A tier is put in order, then where everything stands is read again, so the next tier orders by the new places.
  const settle = (t, near) => { tiers[t] = order(tiers[t] ?? [], near); return placeIn(); };
  for (let sweep = 0; sweep < 4 && !keep; sweep += 1) {
    let where = placeIn();
    for (let t = 1; t < tiers.length; t += 1) where = settle(t, (id) => forward.filter(([, to]) => to === id).map(([from]) => where.get(from)));
    for (let t = tiers.length - 2; t >= 0; t -= 1) where = settle(t, (id) => forward.filter(([from]) => from === id).map(([, to]) => where.get(to)));
  }
  return { at: pinned(tiersAt(tiers, sizeOf, { dir, gap, level, rank }), pins, { dir, gap }), rank };
}

/** Boxes for ranked tiers: each tier a row (or a column), centred on the widest. */
export function tiersAt(tiers, sizeOf, { dir = 'down', gap = 36, level = 80, rank }) {
  const across = (box) => (dir === 'down' ? box.w : box.h);
  const along = (box) => (dir === 'down' ? box.h : box.w);
  const widths = tiers.map((tier) => (tier ?? []).reduce((sum, id) => sum + across(sizeOf(id)) + gap, -gap));
  const bands = tiers.map((tier) => Math.max(0, ...(tier ?? []).map((id) => along(sizeOf(id)))));
  const widest = Math.max(0, ...widths);
  const at = new Map();
  let lead = 0;
  tiers.forEach((tier, t) => {
    let side = (widest - widths[t]) / 2;
    for (const id of tier ?? []) {
      const size = sizeOf(id);
      const main = lead + (bands[t] - along(size)) / 2;
      at.set(id, dir === 'down' ? { x: side, y: main, ...size, rank: rank?.get(id) ?? t } : { x: main, y: side, ...size, rank: rank?.get(id) ?? t });
      side += across(size) + gap;
    }
    lead += bands[t] + level;
  });
  return at;
}

/** Where a line leaves a box toward a point: the middle of the side that faces it. */
export function sideOf(box, [px, py]) {
  const [cx, cy] = [box.x + box.w / 2, box.y + box.h / 2];
  const [dx, dy] = [(px - cx) / (box.w || 1), (py - cy) / (box.h || 1)];
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? [box.x + box.w, cy] : [box.x, cy];
  return dy >= 0 ? [cx, box.y + box.h] : [cx, box.y];
}

/** A connector between two boxes in runs at right angles: out of a's facing side, across, into b's. */
export function elbow(a, b, dir = 'down') {
  if (dir === 'down') {
    const [x0, y0, x1, y1] = [a.x + a.w / 2, a.y + a.h, b.x + b.w / 2, b.y];
    if (y1 <= y0) return [sideOf(a, [b.x + b.w / 2, b.y + b.h / 2]), sideOf(b, [a.x + a.w / 2, a.y + a.h / 2])];
    const mid = (y0 + y1) / 2;
    return x0 === x1 ? [[x0, y0], [x1, y1]] : [[x0, y0], [x0, mid], [x1, mid], [x1, y1]];
  }
  const [x0, y0, x1, y1] = [a.x + a.w, a.y + a.h / 2, b.x, b.y + b.h / 2];
  if (x1 <= x0) return [sideOf(a, [b.x + b.w / 2, b.y + b.h / 2]), sideOf(b, [a.x + a.w / 2, a.y + a.h / 2])];
  const mid = (x0 + x1) / 2;
  return y0 === y1 ? [[x0, y0], [x1, y1]] : [[x0, y0], [mid, y0], [mid, y1], [x1, y1]];
}

/** A straight connector between the facing sides of two boxes. */
export function straight(a, b) {
  return [sideOf(a, [b.x + b.w / 2, b.y + b.h / 2]), sideOf(b, [a.x + a.w / 2, a.y + a.h / 2])];
}

/** Round numbers for a scale from `low` to `high`, about `count` of them. */
export function ticks(low, high, count = 5) {
  if (!Number.isFinite(low) || !Number.isFinite(high)) return [];
  if (low === high) return [low];
  const raw = (high - low) / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? power * 10;
  const out = [];
  for (let v = Math.ceil(low / step) * step; v <= high + step * 1e-9; v += step) out.push(Math.round(v / step) * step);
  return out.map((v) => Number(v.toPrecision(12)));
}

/** A number as a scale shows it: short, without trailing noise. */
export function label(value) {
  const abs = Math.abs(value);
  if (abs >= 1e6) return `${Number((value / 1e6).toPrecision(3))}M`;
  if (abs >= 1e4) return `${Number((value / 1e3).toPrecision(3))}k`;
  return String(Number(Number(value).toPrecision(4)));
}

/** The size that holds boxes laid out from (0, 0). */
export function sizeOfBoxes(boxes) {
  return { w: Math.max(0, ...boxes.map((box) => box.x + box.w)), h: Math.max(0, ...boxes.map((box) => box.y + box.h)) };
}

/** The right and bottom edges of a shape, near enough to size a scene by. */
export function reachOf(s) {
  const points = (list) => list.map(([x, y]) => ({ x, y }));
  if (['box', 'area', 'symbol'].includes(s.t)) return { x: s.x + s.w, y: s.y + s.h + (s.t === 'symbol' && s.label ? 40 : s.shape === 'actor' ? 30 : 0) };
  if (s.t === 'line' || s.t === 'poly') return points(s.points ?? []).reduce((m, p) => ({ x: Math.max(m.x, p.x + 12), y: Math.max(m.y, p.y + 12) }), { x: 0, y: 0 });
  if (s.t === 'arc') return { x: s.cx + s.r + (s.label ? 120 : 0), y: s.cy + s.r + 30 };
  if (s.t === 'dot') return { x: s.x + (s.r ?? 5) * 2, y: s.y + (s.r ?? 5) * 2 };
  if (s.t === 'text') return { x: s.x + (s.anchor === 'end' ? 0 : textWidth(s.text, s.size ?? TYPE.text)), y: s.y + (s.size ?? TYPE.text) * 0.4 };
  if (s.t === 'plate') return { x: s.x + (textWidth(s.text, TYPE.small) + 12) / 2, y: s.y + 11 };
  return { x: 0, y: 0 };
}

/** A scene from its shapes: sized to hold them all, with a margin. */
export function sceneOf(shapes, margin = 24) {
  const reach = shapes.map(reachOf).reduce((m, r) => ({ x: Math.max(m.x, r.x), y: Math.max(m.y, r.y) }), { x: 0, y: 0 });
  return { w: Math.ceil(reach.x + margin), h: Math.ceil(reach.y + margin), shapes };
}

/** Every shape moved by (dx, dy): a part laid out on its own, then put in its place. */
export function shifted(shapes, dx, dy) {
  const move = ([x, y]) => [x + dx, y + dy];
  return shapes.map((s) => {
    if (s.t === 'line' || s.t === 'poly') return { ...s, points: s.points.map(move) };
    if (s.t === 'arc') return { ...s, cx: s.cx + dx, cy: s.cy + dy };
    return { ...s, x: s.x + dx, y: s.y + dy };
  });
}
