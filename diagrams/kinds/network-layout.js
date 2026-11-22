/**
 * Where the network diagram's devices stand: in rows by their hops from the internet. A redundant pair (devices that
 * share a `pair`, in one zone) stands as one node, side by side; each zone is laid out on its own and then stands in
 * the whole as one node, so its area holds its devices and nothing else. Two in a row that a link joins stand side
 * by side, far enough apart for its words and ports. A row starts just under what it hangs from, not under the
 * tallest of the row above: it keeps out from under anything above that hangs lower.
 */
import { textWidth, TYPE } from '../scene.js';
import { fieldOf, layered, sizeOfBoxes } from '../layout.js';
import { netZoneTitleSpot } from './network-icons.js';
import { NET_PLATE, netPlateText } from './network-wires.js';

/** Spacing: between devices in a row, between zones, a zone's padding, and the room round its name (from its left, and clear of a link in). */
const NET_SPACE = { gap: 44, zoneGap: 56, pad: 26, title: 14, clear: 16 };

/** A pair's outline: its padding at the sides, above (for the ports in) and below (for the ports out), and the least gap between its devices. */
const NET_PAIR = { side: 12, top: 26, bottom: 24, gap: 40 };

/** The pairs (two or more devices of one zone sharing a `pair` name), and the node each device stands in. */
export function netUnits(items) {
  const pairs = new Map();
  for (const item of items) {
    const name = String(fieldOf(item, 'pair', '')).trim();
    const key = `\u0001${String(fieldOf(item, 'zone', '')).trim()}\u0001${name}`;
    if (name) pairs.set(key, { key, name, ids: [...(pairs.get(key)?.ids ?? []), item.id] });
  }
  for (const [key, pair] of pairs) if (pair.ids.length < 2) pairs.delete(key);
  const unitOf = new Map(items.map((item) => [item.id, item.id]));
  for (const pair of pairs.values()) pair.ids.forEach((id) => unitOf.set(id, pair.key));
  return { pairs, unitOf };
}

/** The room two neighbours in a row need between them: for the words of the links that join them (with a pair's name) and their ports. */
export function netSpace(joins, a, b, least, name = '') {
  const own = joins.filter((j) => (j.from === a && j.to === b) || (j.from === b && j.to === a));
  const words = (text) => (text ? textWidth(text, TYPE.text) + NET_PLATE.pad : 0);
  const port = (link) => Math.max(words(String(fieldOf(link, 'fromPort', ''))), words(String(fieldOf(link, 'toPort', ''))));
  const need = own.map((j) => words(netPlateText(j.link, name)) + 2 * port(j.link) + 36);
  return Math.max(least, name && !own.length ? words(name) + 36 : 0, ...need);
}

/** A pair's node: its devices side by side, centred on one line, room round them for its outline and their ports. */
export function netPairBox(pair, links, sizeOf) {
  const sizes = pair.ids.map((id) => sizeOf(id));
  const tall = Math.max(...sizes.map((size) => size.h));
  const joins = links.map((link) => ({ from: link.from, to: link.to, link }));
  const gaps = pair.ids.slice(1).map((id, k) => netSpace(joins, pair.ids[k], id, NET_PAIR.gap, pair.name));
  const spots = [];
  let x = NET_PAIR.side;
  sizes.forEach((size, k) => {
    spots.push([x, NET_PAIR.top + (tall - size.h) / 2]);
    x += size.w + (gaps[k] ?? 0);
  });
  return { ...pair, spots, sizes, w: x + NET_PAIR.side, h: NET_PAIR.top + tall + NET_PAIR.bottom };
}

/** A link turned to run downward, from the node nearer the internet; one between nodes as near (`ranked` false) sets no row. */
export function netDown(join, rank) {
  const [from, to] = rank.get(join.from) <= rank.get(join.to) ? [join.from, join.to] : [join.to, join.from];
  return { from, to, link: join.link, ranked: rank.get(from) !== rank.get(to) };
}

/** The order nodes stand in across their rows: as first met going down from the top, so a tree never crosses itself. */
export function netOrder(ids, down) {
  const seen = new Set();
  const visit = (id) => {
    if (seen.has(id)) return;
    seen.add(id);
    down.filter((link) => link.from === id).forEach((link) => visit(link.to));
  };
  ids.forEach(visit);
  return [...seen];
}

/** The order with each two of a row that a link joins side by side: the later moved to stand after the earlier. */
export function netAdjacent(order, joins, rank) {
  const list = [...order];
  for (const j of joins.filter((one) => one.from !== one.to && rank.get(one.from) === rank.get(one.to))) {
    const row = list.filter((id) => rank.get(id) === rank.get(j.from));
    const [i, k] = [row.indexOf(j.from), row.indexOf(j.to)];
    if (i < 0 || k < 0 || Math.abs(i - k) === 1) continue;
    const [keep, move] = i < k ? [j.from, j.to] : [j.to, j.from];
    list.splice(list.indexOf(move), 1);
    list.splice(list.indexOf(keep) + 1, 0, move);
  }
  return list;
}

/** Where along a node's top the links down into it meet it: each device's are spread along its top (a pair's, along each device's). */
export function netEntries(key, boxes, sizeOf, links, rank) {
  const pair = boxes.get(key);
  const ids = pair ? pair.ids : [key];
  const into = (id) => links.filter((l) => (l.to === id && rank.get(l.from) < rank.get(id)) || (l.from === id && rank.get(l.to) < rank.get(id))).length;
  return ids.flatMap((id, k) => Array.from({ length: into(id) }, (_, m) => (pair ? pair.spots[k][0] : 0) + (sizeOf(id).w * (m + 0.5)) / into(id)));
}

/**
 * A zone's width, and how far in from its left its devices start: as wide as its devices where its name (with its
 * VLAN and subnet) has a place there clear of the links coming in from above; else its devices set in from the left
 * until the name stands clear to the left of the first of those links.
 */
export function netZoneFit(at, joins, inside, rank, words, content) {
  const other = (id, j) => (j.to === id ? j.from : j.from === id ? j.to : null);
  const from = (id) => joins.some((j) => other(id, j) !== null && !inside.has(other(id, j)) && rank.get(other(id, j)) < rank.get(id));
  const xs = [...at].filter(([id]) => from(id)).flatMap(([, box]) => box.entries.map((e) => box.x + e));
  const pad = NET_SPACE.pad;
  const plain = { x: 0, w: Math.max(content.w + pad * 2, NET_SPACE.title * 2 + words) };
  const centre = (plain.w - content.w) / 2;
  if (netZoneTitleSpot(plain, xs.map((x) => x + centre), words)) return { left: centre, w: plain.w };
  const left = Math.max(pad, xs.length ? NET_SPACE.title + words + NET_SPACE.clear - Math.min(...xs) : 0);
  return { left, w: Math.max(left + content.w + pad, NET_SPACE.title * 2 + words) };
}

/**
 * A zone laid out on its own: its nodes in rows by the links within it, and the area that holds them under its title
 * band, its devices set in from the left as far as its name needs to stand clear of the links coming in.
 */
export function netZoneLayout(zone, units, joins, rank, size, level) {
  const inside = new Set(units);
  const own = joins.filter((j) => inside.has(j.from) && inside.has(j.to)).map((j) => netDown(j, rank));
  const down = own.filter((j) => j.ranked);
  const order = netAdjacent(netOrder([...units].sort((a, b) => rank.get(a) - rank.get(b)), down), own, rank);
  const { at } = layered(order, down, size, { dir: 'down', gap: NET_SPACE.gap, level, keep: true });
  netPull(at, own, NET_SPACE.gap, level);
  const content = sizeOfBoxes([...at.values()]);
  const words = Math.max(textWidth(zone.name, TYPE.title), textWidth(zone.detail, TYPE.text));
  const { left, w } = netZoneFit(at, joins, inside, rank, words, content);
  return { ...zone, at, content, left, w: Math.round(w), h: Math.round(content.h + zone.head + NET_SPACE.pad) };
}

/** Each zone laid out, by the key it stands under in the whole, and the zone key each node in a zone stands under. */
export function netZoneParts(items, unitOf, joins, rank, size, { level, zones }) {
  const [home, members] = [new Map(), new Map()];
  for (const item of items) {
    const name = String(fieldOf(item, 'zone', '')).trim();
    if (!name) continue;
    home.set(unitOf.get(item.id), `\u0000${name}`);
    members.set(name, [...new Set([...(members.get(name) ?? []), unitOf.get(item.id)])]);
  }
  const parts = new Map([...members].map(([name, units]) => [`\u0000${name}`, netZoneLayout(zones.get(name), units, joins, rank, size, level)]));
  return { parts, home };
}

/** The whole: pairs and zones as single nodes among the devices outside any zone, in rows down from the internet. */
export function netLayout(items, links, rank, sizeOf, options) {
  const { pairs, unitOf } = netUnits(items);
  const boxes = new Map([...pairs].map(([key, pair]) => [key, netPairBox(pair, links, sizeOf)]));
  const size = (key) => ({ w: (boxes.get(key) ?? sizeOf(key)).w, h: (boxes.get(key) ?? sizeOf(key)).h, entries: netEntries(key, boxes, sizeOf, links, rank) });
  const rankOf = new Map();
  for (const item of items) rankOf.set(unitOf.get(item.id), Math.min(rankOf.get(unitOf.get(item.id)) ?? Infinity, rank.get(item.id)));
  const joins = links.map((link) => ({ from: unitOf.get(link.from), to: unitOf.get(link.to), link })).filter((j) => j.from !== j.to);
  const { parts, home } = netZoneParts(items, unitOf, joins, rankOf, size, options);
  const up = (key) => home.get(key) ?? key;
  const outerRank = new Map();
  for (const [key, r] of rankOf) outerRank.set(up(key), Math.min(outerRank.get(up(key)) ?? Infinity, r));
  const first = [...new Set([...rankOf.keys()].sort((a, b) => rankOf.get(a) - rankOf.get(b)).map(up))];
  const outer = joins.map((j) => netDown(j, rankOf)).map((j) => ({ ...j, from: up(j.from), to: up(j.to) })).filter((j) => j.from !== j.to);
  const down = outer.filter((j) => j.ranked);
  const sizeOuter = (key) => (parts.has(key) ? { w: parts.get(key).w, h: parts.get(key).h } : size(key));
  const order = netAdjacent(netOrder(first, down), outer, outerRank);
  const { at } = layered(order, down, sizeOuter, { dir: 'down', gap: NET_SPACE.zoneGap, level: options.level, keep: true });
  netPull(at, outer, NET_SPACE.zoneGap, options.level);
  return netPlace(at, parts, boxes);
}

/** A box of a row noted with the row: where it stands across, and its bottom (for the links that turn under it). */
export function netReach(rows, row, box) {
  rows.set(row, [...(rows.get(row) ?? []), { x: box.x, w: box.w, bottom: box.y + box.h }]);
}

/** A node's box set on the page: a device's own, or each device of a pair at its place in the pair's box, and the pair's outline. */
export function netSet(state, key, box, extra) {
  const pair = state.boxes.get(key);
  if (!pair) {
    state.at.set(key, { x: box.x, y: box.y, w: box.w, h: box.h, ...extra });
    return;
  }
  state.outlines.push({ key, name: pair.name, ids: pair.ids, x: box.x, y: box.y, w: box.w, h: box.h });
  pair.ids.forEach((id, k) => state.at.set(id, { x: box.x + pair.spots[k][0], y: box.y + pair.spots[k][1], w: pair.sizes[k].w, h: pair.sizes[k].h, ...extra }));
}

/** A zone's area on the page, and its nodes in it: each knows its row in the zone, the row of the zone, the zone and its top. */
export function netPlaceZone(state, key, part, box, outer) {
  state.zones.push({ key, name: part.name, kind: part.kind, detail: part.detail, x: box.x, y: box.y, w: box.w, h: box.h });
  const [dx, dy, tops] = [box.x + part.left, box.y + part.head, netTops(part.at)];
  for (const [unit, inner] of part.at) {
    const [row, y] = [`${key} ${inner.rank}`, tops.get(inner.rank) + dy];
    netSet(state, unit, { x: inner.x + dx, y, w: inner.w, h: inner.h }, { row, outer, zone: key, top: box.y });
    netReach(state.rows, row, { x: inner.x + dx, y, w: inner.w, h: inner.h });
  }
}

/** The top of each row of boxes laid out in rows. */
export function netTops(at) {
  const tops = new Map();
  for (const box of at.values()) tops.set(box.rank, Math.min(tops.get(box.rank) ?? Infinity, box.y));
  return tops;
}

/** Every device's box on the page (each row's at its top), each zone's area, each pair's outline, and the boxes of each row. */
export function netPlace(outer, parts, boxes) {
  const state = { at: new Map(), zones: [], outlines: [], rows: new Map(), boxes };
  const tops = netTops(outer);
  for (const [key, original] of outer) {
    const [part, row] = [parts.get(key), `outer ${original.rank}`];
    const box = { ...original, y: tops.get(original.rank) };
    netReach(state.rows, row, box);
    if (part) netPlaceZone(state, key, part, box, row);
    else netSet(state, key, box, { row, outer: row });
  }
  return state;
}

/**
 * A row's boxes moved as near their wanted middles as their order and the space after each allow (adjacent violators
 * pooled); a `fixed` one (something above that the row keeps out from under) does not move, and the rest go round it.
 */
export function netSettle(list) {
  const blocks = [];
  const origin = (block) => block.fix ?? block.sum / block.n;
  let offset = 0;
  for (const { box, want, gap, fixed } of list) {
    const start = want - box.w / 2 - offset;
    blocks.push({ sum: start, n: 1, fix: fixed ? start : undefined, members: [[box, offset]] });
    offset += box.w + gap;
    while (blocks.length > 1 && origin(blocks.at(-2)) > origin(blocks.at(-1))) {
      const [last, before] = [blocks.pop(), blocks.at(-1)];
      const fix = before.fix === undefined ? last.fix : last.fix === undefined ? before.fix : Math.max(before.fix, last.fix);
      Object.assign(before, { sum: before.sum + last.sum, n: before.n + last.n, fix, members: [...before.members, ...last.members] });
    }
  }
  for (const block of blocks) for (const [box, off] of block.members) box.x = origin(block) + off;
}

/** The links into a row from the rows above it, each as its upper box and its lower. */
export function netInto(row, joins, at) {
  const inside = new Set(row);
  return joins.flatMap((j) => {
    const [a, b] = [at.get(j.from), at.get(j.to)];
    if (inside.has(j.to) && a.rank < b.rank) return [{ upper: a, lower: b }];
    return inside.has(j.from) && b.rank < a.rank ? [{ upper: b, lower: a }] : [];
  });
}

/** What a row keeps out from under: the spans of the boxes above that hang lower than everything the row hangs from (near ones as one). */
export function netObstacles(placed, into, gap) {
  if (!into.length) return [];
  const floor = Math.max(...into.map(({ upper }) => upper.y + upper.h));
  const spans = placed.filter((b) => b.y + b.h > floor + 0.5).map((b) => [b.x, b.x + b.w]).sort((p, q) => p[0] - q[0]);
  const merged = [];
  for (const [low, high] of spans) {
    if (merged.length && low < merged.at(-1)[1] + gap) merged.at(-1)[1] = Math.max(merged.at(-1)[1], high);
    else merged.push([low, high]);
  }
  return merged.map(([low, high]) => ({ box: { x: low, w: high - low }, want: (low + high) / 2, fixed: true }));
}

/** A row's boxes in their order, each with the middle it wants (under what it hangs from), the obstacles among them by where they stand. */
export function netRowItems(row, at, joins, gap, obstacles) {
  const mid = (id) => at.get(id).x + at.get(id).w / 2;
  const want = (id) => {
    const ups = joins.filter((j) => j.to === id && at.get(j.from).rank < at.get(id).rank).map((j) => mid(j.from));
    return ups.length ? ups.reduce((a, b) => a + b, 0) / ups.length : mid(id);
  };
  const [items, rest] = [[], [...obstacles]];
  for (const id of [...row].sort((a, b) => at.get(a).x - at.get(b).x)) {
    while (rest.length && rest[0].want < want(id)) items.push(rest.shift());
    items.push({ id, box: at.get(id), want: want(id) });
  }
  items.push(...rest);
  return items.map((item, k) => ({ ...item, gap: item.id && items[k + 1]?.id ? netSpace(joins, item.id, items[k + 1].id, gap) : gap }));
}

/** A row's top: just under whatever stands above its boxes, the links into it and the links along it, with a row's room for the links. */
export function netTop(row, into, joins, at, placed, level) {
  const span = (a, b) => [Math.min(a.x, b.x), Math.max(a.x + a.w, b.x + b.w)];
  const inside = new Set(row);
  const along = joins.filter((j) => inside.has(j.from) && inside.has(j.to)).map((j) => span(at.get(j.from), at.get(j.to)));
  const ranges = [...row.map((id) => span(at.get(id), at.get(id))), ...into.map(({ upper, lower }) => span(upper, lower)), ...along];
  const above = placed.filter((b) => ranges.some(([low, high]) => b.x < high && low < b.x + b.w));
  return Math.max(0, ...above.map((b) => b.y + b.h + level));
}

/** Whether every row from the `from`th down still stands no higher than what stands above it asks. */
export function netFits(rows, at, joins, level, from) {
  const placed = rows.slice(0, from).flat().map((id) => at.get(id));
  for (const row of rows.slice(from)) {
    if (netTop(row, netInto(row, joins, at), joins, at, placed, level) > at.get(row[0]).y + 0.5) return false;
    placed.push(...row.map((id) => at.get(id)));
  }
  return true;
}

/** Each row, bottom up, moved over what hangs from it (in order, apart as before), kept only where every row still fits. */
export function netBalance(rows, at, joins, gap, level) {
  const mid = (id) => at.get(id).x + at.get(id).w / 2;
  const want = (id) => {
    const below = joins.flatMap((j) => (j.from === id ? [j.to] : j.to === id ? [j.from] : [])).filter((other) => at.get(other).rank > at.get(id).rank);
    return below.length ? below.reduce((sum, other) => sum + mid(other), 0) / below.length : mid(id);
  };
  for (let r = rows.length - 2; r >= 0; r -= 1) {
    const [list, before] = [[...rows[r]].sort((a, b) => at.get(a).x - at.get(b).x), rows[r].map((id) => at.get(id).x)];
    netSettle(list.map((id, k) => ({ box: at.get(id), want: want(id), gap: k + 1 < list.length ? netSpace(joins, id, list[k + 1], gap) : gap })));
    if (!netFits(rows, at, joins, level, r)) rows[r].forEach((id, k) => { at.get(id).x = before[k]; });
  }
}

/**
 * Each row, top down: pulled under the nodes above it that it links to (two in a row that a link joins kept far
 * enough apart for its words and ports), kept out from under anything above that hangs lower than what it hangs
 * from, then set just under what stands above it. Then each row, bottom up, centred over what hangs from it where
 * it can be, and the whole moved back to x = 0.
 */
export function netPull(at, joins, gap, level) {
  const rows = [];
  for (const [id, box] of at) (rows[box.rank] ??= []).push(id);
  const placed = [];
  for (const row of rows.filter(Boolean)) {
    const into = netInto(row, joins, at);
    netSettle(netRowItems(row, at, joins, gap, netObstacles(placed, into, gap)));
    const top = netTop(row, into, joins, at, placed, level);
    for (const id of row) at.get(id).y = top;
    placed.push(...row.map((id) => at.get(id)));
  }
  netBalance(rows.filter(Boolean), at, joins, gap, level);
  const left = Math.min(...[...at.values()].map((box) => box.x));
  for (const box of at.values()) box.x -= left;
}

export const FUNCTIONS = [netUnits, netSpace, netPairBox, netDown, netOrder, netAdjacent, netEntries, netZoneFit, netZoneLayout, netZoneParts, netLayout, netReach, netSet, netPlaceZone, netTops, netPlace, netSettle, netInto, netObstacles, netRowItems, netTop, netFits, netBalance, netPull];

export const CONSTANTS = { NET_SPACE, NET_PAIR };
