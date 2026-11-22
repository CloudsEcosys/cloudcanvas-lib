/**
 * Control-system block diagram: a system as blocks joined by signals, left to right. A block holds its transfer
 * function (`tf`, e.g. G(s)), its name in small type above it; a summing junction is a circle with the sign of each
 * input (`sign` on the link) beside its arrowhead; a signal that branches leaves its block at a take-off dot. The input
 * R(s) stands at the far left and the output C(s) at the far right; a disturbance D(s) comes down into the junction or
 * block it enters. Blocks of the feedback path (`role: 'feedback'`, e.g. H(s)) stand in a row beneath the forward path,
 * their signal running right to left; a unity feedback drops beneath everything and comes up into its target from
 * below. Blocks of one `group` sit inside a dashed boundary named for that subsystem. Each forward block stands in a
 * column by the order its signals run (one past the furthest block feeding it).
 */
import { TYPE, textWidth } from '../scene.js';
import { fieldOf, nodeSize, ranksOf, shifted } from '../layout.js';
import { routeClear, routeScene, routeTracks } from './route.js';
import { BLK_PATH, blkChainEnds, blkChains, blkChainSize, blkChainXs, blkCross, blkEntry, blkIntoPath, blkOutOfPath, blkReturns, blkRoom, blkRow } from './block-path.js';
import { BLK_WORDS, blkClear, blkEndShapes, blkSignBox, blkSigns, blkSpots, blkSumNames, blkWordAt, blkWords, blkWordSize } from './block-words.js';

/** Sizes: a group's margin and name band, stacked blocks, spread runs, the runs above and beneath, the least gaps, a junction. */
const BLK_SIZE = { pad: 18, head: 30, stack: 44, track: 12, over: 40, nest: 22, least: 76, clear: 6, sum: 40 };

/** What an item can be, the first the default; and the signals that stand on their own, written bare at an arrow's end. */
const BLK_ROLES = ['block', 'sum', 'input', 'output', 'disturbance', 'feedback'];
const BLK_ENDS = ['input', 'output', 'disturbance'];

export const CONSTANTS = { BLK_SIZE, BLK_ROLES, BLK_ENDS, BLK_PATH, BLK_WORDS };

/** An item's part: a block, a summing junction, an input, an output, a disturbance, or a block of the feedback path. */
export function blkRole(item) {
  const role = String(fieldOf(item, 'role')).toLowerCase();
  return BLK_ROLES.includes(role) ? role : 'block';
}

/** The size of an item: a junction's circle, a signal's words at an arrow's end (and the room to it), or a block round its transfer function and name. */
export function blkSize(item) {
  const role = blkRole(item);
  if (role === 'sum') return { w: BLK_SIZE.sum, h: BLK_SIZE.sum };
  if (BLK_ENDS.includes(role)) return { w: Math.round(textWidth(item.title, TYPE.text) + 10), h: TYPE.text + 10 };
  const tf = String(fieldOf(item, 'tf'));
  if (!tf) return nodeSize(item.title, { least: 110, most: 220 });
  const size = nodeSize(tf, { least: 96, most: 220 });
  return { w: Math.round(Math.max(size.w, textWidth(item.title, TYPE.small) + 24)), h: Math.round(size.h + TYPE.small * TYPE.line) };
}

/** Each forward item's column: inputs first, outputs last, every block or junction one past the furthest that feeds it. */
export function blkColumns(items, links) {
  const { rank } = ranksOf(items.map((item) => item.id), links);
  const inner = items.filter((item) => !['input', 'output'].includes(blkRole(item)));
  const inputs = items.some((item) => blkRole(item) === 'input');
  const shift = inputs && inner.some((item) => rank.get(item.id) === 0) ? 1 : 0;
  const col = new Map(inner.map((item) => [item.id, rank.get(item.id) + shift]));
  const last = Math.max(inputs ? 0 : -1, ...col.values()) + 1;
  for (const item of items.filter((one) => ['input', 'output'].includes(blkRole(one)))) col.set(item.id, blkRole(item) === 'input' ? 0 : last);
  return col;
}

/** The items of each column, top to bottom: near the items that feed them, a group's blocks together. */
export function blkTiers(items, col, forward) {
  const tiers = Array.from({ length: Math.max(0, ...col.values()) + 1 }, (_, c) => items.filter((item) => col.get(item.id) === c));
  const place = new Map();
  return tiers.map((tier) => {
    const mean = (item) => {
      const ups = forward.filter((link) => link.to === item.id && place.has(link.from)).map((link) => place.get(link.from));
      return ups.length ? ups.reduce((a, b) => a + b, 0) / ups.length : tier.indexOf(item);
    };
    const sorted = [...tier].sort((p, q) => mean(p) - mean(q));
    const groups = sorted.map((item) => String(fieldOf(item, 'group')));
    const ordered = sorted.map((item, k) => [item, groups.indexOf(groups[k]), k]).sort((p, q) => p[1] - q[1] || p[2] - q[2]).map(([item]) => item);
    ordered.forEach((item, k) => place.set(item.id, k));
    return ordered;
  });
}

/** The room between two items stacked in a column: more where a group's boundary and name stand between them. */
export function blkStackGap(upper, lower) {
  const [a, b] = [String(fieldOf(upper, 'group')), String(fieldOf(lower, 'group'))];
  return a === b ? BLK_SIZE.stack : (a ? BLK_SIZE.pad : 0) + (b ? BLK_SIZE.pad + BLK_SIZE.head : 0) + 24;
}

/** Each forward item's box, the columns centred on one middle line, and the middle and the start of each gap (`widths` wide) before a column. */
export function blkFrame(tiers, sizes, widths) {
  const bands = tiers.map((tier) => Math.max(0, ...tier.map((item) => sizes.get(item.id).w)));
  const stacks = tiers.map((tier) => tier.reduce((sum, item, k) => sum + sizes.get(item.id).h + (k ? blkStackGap(tier[k - 1], item) : 0), 0));
  const middle = Math.max(0, ...stacks) / 2;
  const starts = [0];
  for (let g = 1; g < widths.length; g += 1) starts.push(starts[g - 1] + widths[g - 1] + (bands[g - 1] ?? 0));
  const at = new Map();
  tiers.forEach((tier, c) => {
    let y = middle - stacks[c] / 2;
    for (const [k, item] of tier.entries()) {
      const size = sizes.get(item.id);
      y += k ? blkStackGap(tier[k - 1], item) : 0;
      at.set(item.id, { x: starts[c] + widths[c] + (bands[c] - size.w) / 2, y, ...size });
      y += size.h;
    }
  });
  return { at, gapX: (g) => starts[g] + widths[g] / 2, gapStart: (g) => starts[g] };
}

/** A dashed boundary round each group's blocks, named along its top. */
export function blkGroups(items, at) {
  const names = [...new Set(items.map((item) => String(fieldOf(item, 'group'))).filter(Boolean))];
  return names.map((name) => {
    const boxes = items.filter((item) => String(fieldOf(item, 'group')) === name).map((item) => at.get(item.id));
    const [x0, y0] = [Math.min(...boxes.map((b) => b.x)), Math.min(...boxes.map((b) => b.y))];
    const [x1, y1] = [Math.max(...boxes.map((b) => b.x + b.w)), Math.max(...boxes.map((b) => b.y + b.h))];
    const w = Math.max(x1 - x0 + 2 * BLK_SIZE.pad, textWidth(name, TYPE.title) + 24);
    return { t: 'area', x: (x0 + x1 - w) / 2, y: y0 - BLK_SIZE.pad - BLK_SIZE.head, w, h: y1 - y0 + 2 * BLK_SIZE.pad + BLK_SIZE.head, title: name, tone: 'grey', dash: 'dashed', fill: 0.04 };
  });
}

/** The side a signal enters its target by: a disturbance from above; a feedback from below when its target stands lowest in its column; else the left. */
export function blkSide(link, ctx) {
  const from = ctx.roles.get(link.from);
  if (from === 'disturbance') return 'top';
  const back = from === 'feedback' || ctx.col.get(link.to) <= ctx.col.get(link.from);
  return back && ctx.lowest.has(link.to) ? 'bottom' : 'left';
}

/** Where each signal enters its forward target: its side, and where along it, spread by where the signals come from. */
export function blkPorts(links, at, ctx) {
  const ports = new Map();
  const spread = (n, room, most) => (n > 1 ? Math.min(most, room / (n - 1)) : 0);
  for (const to of new Set(links.map((link) => link.to))) {
    const box = at.get(to);
    const sides = { top: [], bottom: [], left: [] };
    links.filter((link) => link.to === to).forEach((link) => sides[blkSide(link, ctx)].push(link));
    sides.left.sort((p, q) => blkSourceY(p, at, ctx) - blkSourceY(q, at, ctx));
    sides.left.forEach((link, k) => ports.set(link, { side: 'left', at: box.y + box.h / 2 + (k - (sides.left.length - 1) / 2) * spread(sides.left.length, box.h - 20, 24) }));
    for (const side of ['top', 'bottom']) sides[side].forEach((link, k) => ports.set(link, { side, at: box.x + box.w / 2 + (k - (sides[side].length - 1) / 2) * spread(sides[side].length, box.w - 24, 30) }));
  }
  return ports;
}

/** Where a signal comes from, for ordering the ports it enters by: a feedback comes from below everything. */
export function blkSourceY(link, at, ctx) {
  const box = at.get(link.from);
  return !box || ctx.col.get(link.to) <= ctx.col.get(link.from) ? Infinity : box.y + box.h / 2;
}

/** Whether a run of segments runs along a group's boundary, where the dashes would hide it. */
export function blkAlong(points, groups) {
  const m = BLK_SIZE.clear;
  const overlap = (a0, a1, b0, b1) => Math.min(Math.max(a0, a1), b1) - Math.max(Math.min(a0, a1), b0) > 0;
  const level = (x0, x1, y, g) => overlap(x0, x1, g.x, g.x + g.w) && [g.y, g.y + g.h].some((edge) => Math.abs(y - edge) < m);
  const upright = (y0, y1, x, g) => overlap(y0, y1, g.y, g.y + g.h) && [g.x, g.x + g.w].some((edge) => Math.abs(x - edge) < m);
  return points.slice(1).some(([x1, y1], k) => {
    const [x0, y0] = points[k];
    return groups.some((g) => (y0 === y1 && level(x0, x1, y0, g)) || (x0 === x1 && upright(y0, y1, x0, g)));
  });
}

/** A forward signal: straight when the way is clear (of blocks, and of groups' boundaries), else one bend in the gap before its target (or after its source), else over the top. */
export function blkForward(link, port, frame, ctx) {
  const [a, b] = [frame.at.get(link.from), frame.at.get(link.to)];
  const [ca, cb] = [ctx.col.get(link.from), ctx.col.get(link.to)];
  const others = [...frame.at].filter(([id]) => id !== link.from && id !== link.to).map(([, box]) => box);
  const [start, end] = [[a.x + a.w, a.y + a.h / 2], blkEntry(b, port, ctx.roles.get(link.to) === 'sum')];
  const fits = (points) => routeClear(points, others, BLK_SIZE.clear) && !blkAlong(points, ctx.groups);
  if (Math.abs(start[1] - end[1]) < 0.5 && fits([start, end])) return { points: [start, end], ups: [] };
  for (const g of [cb, ca + 1]) {
    const points = [start, [frame.gapX(g), start[1]], [frame.gapX(g), end[1]], end];
    if (fits(points)) return { points, ups: [{ gap: g, k: 1 }] };
  }
  const yo = ctx.top - BLK_SIZE.over - ctx.overs * BLK_SIZE.nest;
  ctx.overs += 1;
  const [xa, xb] = [frame.gapX(ca + 1), frame.gapX(cb)];
  return { points: [start, [xa, start[1]], [xa, yo], [xb, yo], [xb, end[1]], end], ups: [{ gap: ca + 1, k: 1 }, { gap: cb, k: 3 }] };
}

/** A unity feedback: down in the gap after its source, back beneath the forward path at its level (the longer the loop, the lower), and up into its target. */
export function blkFeedback(link, port, frame, ctx) {
  const [a, b] = [frame.at.get(link.from), frame.at.get(link.to)];
  const [ca, cb] = [ctx.col.get(link.from), ctx.col.get(link.to)];
  const [start, xa, y] = [[a.x + a.w, a.y + a.h / 2], frame.gapX(ca + 1), ctx.levels.get(link)];
  const end = blkEntry(b, port, ctx.roles.get(link.to) === 'sum');
  const head = [start, [xa, start[1]], [xa, y]];
  if (port.side === 'bottom') return { points: [...head, [end[0], y], end], ups: [{ gap: ca + 1, k: 1 }] };
  const xb = frame.gapX(cb);
  return { points: [...head, [xb, y], [xb, end[1]], end], ups: [{ gap: ca + 1, k: 1 }, { gap: cb, k: 3 }] };
}

/** A disturbance: straight down into the junction or block it enters, from above everything else; its words stand over the top of the run. */
export function blkDisturb(link, port, frame, ctx) {
  const end = blkEntry(frame.at.get(link.to), port, ctx.roles.get(link.to) === 'sum');
  return { points: [[end[0], ctx.top - BLK_SIZE.over], end], ups: [] };
}

/** One signal's path, by what it joins. */
export function blkRoute(link, port, frame, ctx) {
  const [from, to] = [ctx.roles.get(link.from), ctx.roles.get(link.to)];
  if (from === 'feedback') return blkOutOfPath(link, port, frame, ctx);
  if (to === 'feedback') return blkIntoPath(link, frame, ctx);
  return ctx.levels.has(link) ? blkFeedback(link, port, frame, ctx) : blkForward(link, port, frame, ctx);
}

/** Every signal's path: forward ones, the feedback path, each unity feedback, then the disturbances above all. */
export function blkRoutes(links, frame, ctx) {
  const lowest = new Set(ctx.tiers.map((tier) => tier.at(-1)?.id));
  const ports = blkPorts(links.filter((link) => frame.at.has(link.to)), frame.at, { ...ctx, lowest });
  const first = links.map((link) => (ctx.roles.get(link.from) === 'disturbance' ? null : blkRoute(link, ports.get(link), frame, ctx)));
  const top = Math.min(ctx.top, ...first.flatMap((route) => (route ? route.points.map(([, y]) => y) : [])));
  const routes = first.map((route, k) => route ?? blkDisturb(links[k], ports.get(links[k]), frame, { ...ctx, top }));
  routeTracks(routes, BLK_SIZE.track);
  return routes;
}

/** A take-off dot where signals from one block part: on its output, at the first place one of them turns away. */
export function blkTakeoffs(links, routes, at) {
  const dots = [];
  for (const from of new Set(links.map((link) => link.from).filter((id) => at.has(id)))) {
    const mine = routes.filter((_, k) => links[k].from === from);
    if (mine.length < 2) continue;
    const x = Math.min(...mine.map((route) => (route.points.length > 2 ? route.points[1][0] : route.points.at(-1)[0])));
    dots.push({ t: 'dot', x, y: mine[0].points[0][1], r: 4.5, tone: 'line' });
  }
  return dots;
}

/**
 * The words: each input's sign, then each junction's name, then each signal's name, every one clear of the lines, the
 * items, the signs, and each group's boundary and name.
 */
export function blkAllWords(input, links, layout, at, ctx) {
  const groups = layout.groups;
  const edges = groups.map((g) => [[g.x, g.y], [g.x + g.w, g.y], [g.x + g.w, g.y + g.h], [g.x, g.y + g.h], [g.x, g.y]]);
  const names = groups.map((g) => ({ x: g.x, y: g.y, w: textWidth(g.title, TYPE.title) + 24, h: BLK_SIZE.head }));
  const signs = blkSigns(links, layout.routes, ctx, at);
  const taken = [...at.values(), ...names, ...signs.map(blkSignBox)];
  const lines = [...layout.routes.map((route) => route.points), ...edges];
  const sums = blkSumNames(input.items, at, lines, taken, ctx);
  return [...signs, ...sums, ...blkWords(links, layout.routes, edges, taken)];
}

/**
 * How wide each gap before a column is: room for the groups' margins, a chain of the feedback path (`room`), its upright
 * runs side by side, and the words of a signal that turns in it to stand on its first run (or between the two blocks a
 * straight signal joins).
 */
export function blkGaps(cols, routes, links, col, room) {
  const widths = Array.from({ length: cols + 1 }, (_, g) => (g === 0 || g === cols ? 0 : BLK_SIZE.least) + (room.get(g) ?? 0));
  const counts = new Map();
  routes.forEach((route) => route.ups.forEach(({ gap }) => counts.set(gap, (counts.get(gap) ?? 0) + 1)));
  for (const [gap, n] of counts) widths[gap] = Math.max(widths[gap], (n + 1) * BLK_SIZE.track + 2 * BLK_SIZE.pad + 16);
  routes.forEach((route, k) => {
    if (!col.has(links[k].to) || !col.has(links[k].from)) return;
    const w = links[k].label ? blkWordSize(links[k].label).w + 4 * BLK_SIZE.clear : 0;
    const gap = route.ups[0]?.gap ?? col.get(links[k].to);
    const need = route.ups.length ? 2 * (w + BLK_SIZE.pad) + ((counts.get(gap) ?? 1) - 1) * BLK_SIZE.track : w + 2 * BLK_SIZE.pad + 16;
    widths[gap] = Math.max(widths[gap], need);
  });
  return widths;
}

/** The forward items, their groups, the return paths and every signal laid out for a set of gap widths. */
export function blkLayout(links, ctx, widths) {
  const frame = blkFrame(ctx.tiers, ctx.sizes, widths);
  const groups = blkGroups(ctx.forward, frame.at);
  const boxes = [...frame.at.values(), ...groups];
  const edge = { top: Math.min(0, ...boxes.map((b) => b.y)), bottom: Math.max(0, ...boxes.map((b) => b.y + b.h)) };
  const path = blkReturns(ctx.chains, links, frame, { ...ctx, ...edge });
  const state = { ...ctx, ...edge, groups, path: path.at, tops: path.tops, levels: path.levels, overs: 0 };
  return { frame, groups, path: path.at, routes: blkRoutes(links, frame, state) };
}

/** Each item's box: forward ones in their columns, the feedback path's in its rows, a disturbance's words atop its run. */
export function blkBoxes(items, links, layout) {
  const at = new Map([...layout.frame.at, ...layout.path]);
  for (const item of items.filter((one) => blkRole(one) === 'disturbance')) {
    const k = links.findIndex((link) => link.from === item.id && layout.frame.at.has(link.to));
    const size = blkSize(item);
    const [x, y] = k < 0 ? [size.w / 2, -BLK_SIZE.over] : layout.routes[k].points[0];
    at.set(item.id, { x: x - size.w / 2, y: y - size.h, ...size });
  }
  return at;
}

/** Each item drawn: a signal as bare words at its arrow's end, a junction as a circle, a block round its transfer function under its name. */
export function blkShapes(items, at, ctx) {
  return items.filter((item) => at.has(item.id)).flatMap((item) => {
    const [box, role, ref] = [at.get(item.id), blkRole(item), item.card ? item.id : undefined];
    if (BLK_ENDS.includes(role)) return blkEndShapes(item, box, role);
    if (role === 'sum') return [{ t: 'box', ...box, shape: 'circle', title: '', tone: 'line', ref }, ...(ctx.cross ? blkCross(box) : [])];
    const tf = String(fieldOf(item, 'tf'));
    return [{ t: 'box', ...box, shape: 'rect', title: tf || item.title, ...(tf ? { over: item.title, italic: true } : {}), tone: 'blue', ref }];
  });
}

/** Shapes moved so the drawing starts at the top-left corner. */
export function blkFit(shapes) {
  const corner = (s) => {
    if (s.points) return s.points;
    if (s.t === 'text') return [[s.x - textWidth(s.text, s.size) * ({ end: 1, middle: 0.5 }[s.anchor] ?? 0), s.y - s.size]];
    return [[s.t === 'dot' ? s.x - s.r : s.x, s.t === 'dot' ? s.y - s.r : s.y]];
  };
  const points = shapes.flatMap(corner);
  return shifted(shapes, -Math.min(...points.map(([x]) => x)), -Math.min(...points.map(([, y]) => y)));
}

/** The forward items (all but the feedback path's and the disturbances), the signals among them, and their columns. */
export function blkForwardOf(items, roles, links) {
  const forward = items.filter((item) => !['feedback', 'disturbance'].includes(roles.get(item.id)));
  const ids = new Set(forward.map((item) => item.id));
  const along = links.filter((link) => ids.has(link.from) && ids.has(link.to));
  const col = blkColumns(forward, along);
  return { forward, col, onward: along.filter((link) => col.get(link.to) > col.get(link.from)) };
}

/**
 * What the drawing works from: each item's part, the forward items in their columns and tiers, the feedback path's
 * chains. A chain marked feedback that runs forward (fed from a column before the one it feeds) is drawn as forward blocks.
 */
export function blkContext(input) {
  const { items, options } = input;
  const roles = new Map(items.map((item) => [item.id, blkRole(item)]));
  const links = input.links.filter((link) => link.from !== link.to && roles.get(link.from) !== 'output' && !['input', 'disturbance'].includes(roles.get(link.to))
    && (roles.get(link.from) !== 'disturbance' || !['feedback', 'disturbance'].includes(roles.get(link.to))));
  let ahead = blkForwardOf(items, roles, links);
  const path = () => items.filter((item) => roles.get(item.id) === 'feedback');
  const runs = (chain) => { const ends = blkChainEnds(chain, links, (id) => ahead.col.has(id)); return ends.from && ends.to && ahead.col.get(ends.from) < ahead.col.get(ends.to); };
  const forward = blkChains(path(), links).filter(runs).flat();
  if (forward.length) [forward.forEach((id) => roles.set(id, 'block')), ahead = blkForwardOf(items, roles, links)];
  const sizes = new Map(items.map((item) => [item.id, blkSize(item)]));
  const ctx = { roles, forward: ahead.forward, col: ahead.col, tiers: blkTiers(ahead.forward, ahead.col, ahead.onward), sizes, chains: blkChains(path(), links), cross: Boolean(options.cross) };
  return { links, ctx };
}

/** The diagram: groups, then the signals and their take-off dots, then the blocks over them, then the signs, the junctions' names and the signals' words. */
export function drawBlock(input) {
  const { links, ctx } = blkContext(input);
  const cols = ctx.tiers.length;
  const first = blkLayout(links, ctx, Array.from({ length: cols + 1 }, () => BLK_SIZE.least));
  const room = blkRoom(ctx.chains, links, first.frame, ctx);
  const layout = blkLayout(links, ctx, blkGaps(cols, first.routes, links, ctx.col, room));
  const at = blkBoxes(input.items, links, layout);
  const lines = layout.routes.map((route) => ({ t: 'line', points: route.points, ends: ['none', 'arrow'], tone: 'line', corner: 0 }));
  const words = blkAllWords(input, links, layout, at, ctx);
  const shapes = [...layout.groups, ...lines, ...blkTakeoffs(links, layout.routes, layout.frame.at), ...blkShapes(input.items, at, ctx), ...words];
  return routeScene(blkFit(shapes), TYPE.text);
}

export const FUNCTIONS = [
  blkRole, blkSize, blkColumns, blkTiers, blkStackGap, blkFrame, blkGroups, blkSide, blkPorts, blkSourceY, blkEntry, blkAlong, blkForward,
  blkFeedback, blkDisturb, blkRoute, blkRoutes, blkTakeoffs, blkAllWords, blkGaps, blkLayout, blkBoxes, blkShapes, blkFit, blkContext,
  blkForwardOf, blkChains, blkChainEnds, blkChainSize, blkChainXs, blkRow, blkRoom, blkReturns, blkIntoPath, blkOutOfPath, blkCross, drawBlock,
  blkWordSize, blkWordAt, blkClear, blkSpots, blkSigns, blkSignBox, blkSumNames, blkWords, blkEndShapes
];

export const KINDS = [{
  name: 'block', title: 'Block diagram', area: 'flows',
  about: 'a control system as blocks joined by signals, left to right: each block holds its transfer function, summing junctions sign their inputs, '
    + 'the input and output stand at the ends, a disturbance comes in from above, and the feedback path runs back beneath',
  standard: 'The control-system block diagram convention (no formal standard; as taught in control courses, e.g. University of Washington\'s feedback notes): '
    + 'blocks hold their transfer functions (G(s), H(s)); a summing junction is a plain circle (a cross inside it in some textbooks) with '
    + 'the sign of each input, + or −, beside its arrowhead; a take-off point is a dot where one signal is copied into several branches; '
    + 'signals run on arrows named by their Laplace transforms; the reference input R(s) enters at the left and the output C(s) or Y(s) '
    + 'leaves at the right; a disturbance D(s) enters at a summing junction; the feedback path, with its H(s), returns beneath the forward path.',
  fields: {
    role: 'block (the default): a block in the forward path; sum: a summing junction; input: the reference input R(s), at the far left; '
      + 'output: the output C(s), at the far right; disturbance: a disturbance D(s), coming down into what it enters; '
      + 'feedback: a block of the feedback path (e.g. H(s)), beneath the forward path, its signal running right to left',
    tf: 'the transfer function written inside the block (e.g. G(s), K/(s + 1)); the block\'s name then stands small above it',
    group: 'the subsystem the block belongs to: blocks of one group sit inside one dashed boundary'
  },
  linkFields: { sign: 'into a summing junction: + (the default) or −, written beside the arrowhead' },
  choices: { role: BLK_ROLES, sign: ['+', '-'] },
  options: { cross: false },
  draw: drawBlock,
  sample: {
    title: 'Motor speed control',
    items: [
      { id: 'bd-ref', title: 'Setpoint R(s)', fields: { role: 'input' } },
      { id: 'bd-error', title: 'Speed error', fields: { role: 'sum' } },
      { id: 'bd-ctrl', title: 'Controller Gc(s)', fields: { tf: 'Kp + Ki/s', group: 'Drive electronics' } },
      { id: 'bd-drive', title: 'Power stage Ga(s)', fields: { tf: 'Ka', group: 'Drive electronics' } },
      { id: 'bd-load', title: 'Load torque D(s)', fields: { role: 'disturbance' } },
      { id: 'bd-torque', title: 'Net torque', fields: { role: 'sum' } },
      { id: 'bd-motor', title: 'Motor Gm(s)', fields: { tf: '1/(Js + b)', group: 'Mechanics' } },
      { id: 'bd-gear', title: 'Gearbox', fields: { tf: '1/N', group: 'Mechanics' } },
      { id: 'bd-speed', title: 'Shaft speed C(s)', fields: { role: 'output' } },
      { id: 'bd-tach', title: 'Tachometer H(s)', fields: { role: 'feedback', tf: 'Kt' } }
    ],
    links: [
      { from: 'bd-ref', to: 'bd-error', fields: { sign: '+' } },
      { from: 'bd-error', to: 'bd-ctrl', label: 'E(s)' },
      { from: 'bd-ctrl', to: 'bd-drive', label: 'U(s)' },
      { from: 'bd-drive', to: 'bd-torque', label: 'Tm(s)', fields: { sign: '+' } },
      { from: 'bd-load', to: 'bd-torque', fields: { sign: '-' } },
      { from: 'bd-torque', to: 'bd-motor', label: 'T(s)' },
      { from: 'bd-motor', to: 'bd-gear', label: 'ωm(s)' },
      { from: 'bd-gear', to: 'bd-speed' },
      { from: 'bd-gear', to: 'bd-tach' },
      { from: 'bd-tach', to: 'bd-error', label: 'B(s)', fields: { sign: '-' } }
    ],
    options: {}
  }
}];
