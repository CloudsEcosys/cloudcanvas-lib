/**
 * The flowchart's lines. Steps stand in ranks, top down (or left to right), joined at right angles. A decision's
 * branches leave from its corners; a parallel-mode bar's lines meet it straight across from their other end. A link
 * that goes back to an earlier step (a loop) runs around the outside of the steps, never through one.
 * Lines are routed in a frame of their own: `a` runs across the ranks and `b` along them, so one routing serves both.
 */
import { wfPort } from './workflow-shapes.js';

/** Spacing: between steps of a rank, between ranks, between channels, between lines on one side, clearance. */
export const WF_SPACE = { gap: 56, level: 72, lane: 26, spread: 14, clear: 4 };

/** The routing frame for a direction: `a` across the ranks, `b` along them, and the real side each way faces. */
export function wfFrame(dir) {
  const down = dir !== 'right';
  return {
    down,
    pt: (a, b) => (down ? [a, b] : [b, a]),
    ab: ([x, y]) => (down ? [x, y] : [y, x]),
    box: (r) => (down ? { a: r.x, b: r.y, aw: r.w, bh: r.h } : { a: r.y, b: r.x, aw: r.h, bh: r.w }),
    real: (c) => (down ? { x: c.a, y: c.b, w: c.aw, h: c.bh } : { x: c.b, y: c.a, w: c.bh, h: c.aw }),
    side: down ? { before: 'top', after: 'bottom', lo: 'left', hi: 'right' } : { before: 'left', after: 'right', lo: 'top', hi: 'bottom' }
  };
}

/** Each rank's extent in the routing frame: from `b0` to `b1` along, from `a0` to `a1` across. */
export function wfBands(nodes) {
  const bands = [];
  for (const node of nodes.values()) {
    const { a, b, aw, bh } = node.c;
    const band = (bands[node.rank] ??= { b0: Infinity, b1: -Infinity, a0: Infinity, a1: -Infinity });
    Object.assign(band, { b0: Math.min(band.b0, b), b1: Math.max(band.b1, b + bh), a0: Math.min(band.a0, a), a1: Math.max(band.a1, a + aw) });
  }
  return bands;
}

/** A place along the ranks in the gap after rank `r` (r = -1 is before the first): `at` of the way through it. */
export function wfGap(ctx, r, at = 0.5) {
  const { bands } = ctx;
  const b1 = bands[r]?.b1 ?? bands[r + 1].b0 - WF_SPACE.level;
  const b0 = bands[r + 1]?.b0 ?? b1 + WF_SPACE.level;
  return b1 + (b0 - b1) * at;
}

/** Where a flat step (a parallel-mode bar, an ellipsis) is met: on its bar or by its dots, `off` along it, kept on it. */
export function wfFlatAt(node, side, off) {
  const { a, b, aw } = node.c;
  const run = aw - node.side;
  const [mid, at] = [a + run / 2, b + node.mid];
  const reach = node.shape === 'parallel' ? 5 : 19;
  if (side === 'lo') return [a, at];
  if (side === 'hi') return [a + aw, at];
  const along = node.shape === 'parallel' ? Math.min(run / 2 - 8, Math.max(8 - run / 2, off)) : 0;
  return [mid + along, at + (side === 'before' ? -reach : reach)];
}

/** A point on a step's outline in the routing frame: on a side ('before', 'after', 'lo', 'hi'), `off` from its middle. */
export function wfAt(ctx, node, side, off = 0) {
  if (node.flat) return wfFlatAt(node, side, off);
  return ctx.frame.ab(wfPort(node, ctx.frame.side[side], off));
}

/** Points in the routing frame, as real points. */
export function wfReal(ctx, points) {
  return points.map(([a, b]) => ctx.frame.pt(a, b));
}

/** The boxes of every step but the ones named. */
export function wfOthers(ctx, ...ids) {
  return [...ctx.nodes.values()].filter((node) => !ids.includes(node.id)).map((node) => node.box);
}

/**
 * The offset for the next line on a side of a step: the middle first, then on along it (`sign` says which way). Past
 * a decision's corner that a branch leaves from, every other line keeps to the near side, clear of that branch.
 */
export function wfSlot(ctx, id, side, sign, take = false) {
  const key = `${id} ${side}`;
  const used = ctx.uses.get(key) ?? 0;
  if (take) ctx.uses.set(key, used + 1);
  return used * WF_SPACE.spread * (ctx.corners.has(key) ? -1 : sign);
}

/** Whether a run of right-angled segments keeps clear of every box. */
export function wfClear(points, boxes) {
  const m = WF_SPACE.clear;
  const apart = ([x0, y0], [x1, y1], b) => Math.max(x0, x1) <= b.x - m || Math.min(x0, x1) >= b.x + b.w + m || Math.max(y0, y1) <= b.y - m || Math.min(y0, y1) >= b.y + b.h + m;
  return points.slice(1).every((p, k) => boxes.every((b) => apart(points[k], p, b)));
}

/** How many times a run of right-angled segments crosses the lines already routed (`paths`). */
export function wfCrossings(points, paths) {
  const runs = (list) => list.slice(1).map((p, k) => [list[k], p]);
  const inside = (v, e0, e1) => v > Math.min(e0, e1) + 1 && v < Math.max(e0, e1) - 1;
  const across = ([[a0, b0], [a1, b1]], [[c0, d0], [c1, d1]]) => Math.abs(b0 - b1) < 0.5 && Math.abs(c0 - c1) < 0.5 && inside(c0, a0, a1) && inside(b0, d0, d1);
  const cross = (one, two) => across(one, two) || across(two, one);
  return runs(points).reduce((sum, run) => sum + paths.reduce((n, path) => n + runs(path).filter((other) => cross(run, other)).length, 0), 0);
}

/** The length of a run of segments. */
export function wfLength(points) {
  return points.slice(1).reduce((sum, [a, b], k) => sum + Math.abs(a - points[k][0]) + Math.abs(b - points[k][1]), 0);
}

/** A decision's corners for its branches: the branch to a step past its left goes out of its left corner, and likewise right. */
export function wfVertices(ctx, ahead) {
  const middle = (id) => ctx.nodes.get(id).c.a + ctx.nodes.get(id).c.aw / 2;
  for (const node of ctx.nodes.values()) {
    if (node.shape !== 'diamond') continue;
    const outs = ahead.filter((link) => link.from === node.id).map((link) => [link, middle(link.to)]);
    const left = outs.filter(([, mid]) => mid < node.c.a).sort((p, q) => p[1] - q[1])[0];
    const right = outs.filter(([, mid]) => mid > node.c.a + node.c.aw).sort((p, q) => q[1] - p[1])[0];
    if (left) ctx.vertex.set(left[0], 'lo');
    if (right) ctx.vertex.set(right[0], 'hi');
  }
}

/** The two ends of a link to a later rank: a flat step is met straight across from the other end. */
export function wfEnds(ctx, s, t) {
  const middle = (node) => node.c.a + (node.c.aw - (node.side ?? 0)) / 2;
  const start = wfAt(ctx, s, 'after', s.flat ? middle(t) - middle(s) : 0);
  return [start, wfAt(ctx, t, 'before', t.flat ? start[0] - middle(t) : 0)];
}

/** Where in the gap after rank `r` a line from `from` crosses from a0 to a1: its middle, or beside the runs of lines from other steps. */
export function wfTrack(ctx, r, a0, a1, from) {
  const [lo, hi] = [Math.min(a0, a1) - 8, Math.max(a0, a1) + 8];
  const taken = ctx.tracks.filter((track) => track.r === r && track.from !== from && track.a0 < hi && lo < track.a1);
  const free = (b) => taken.every((track) => Math.abs(track.b - b) >= WF_SPACE.spread);
  return [0.5, 0.32, 0.68, 0.2, 0.8].map((at) => wfGap(ctx, r, at)).find(free) ?? wfGap(ctx, r);
}

/** A link to a later rank: out of a decision's corner, or out of the step's far side and bent in a gap; null when steps stand in the way. */
export function wfForward(ctx, link) {
  const [s, t] = [ctx.nodes.get(link.from), ctx.nodes.get(link.to)];
  const [start, end] = wfEnds(ctx, s, t);
  const across = (b) => [start, [start[0], b], [end[0], b], end];
  const bent = (r) => (Math.abs(start[0] - end[0]) < 2 ? [start, [start[0], end[1]]] : across(wfTrack(ctx, r, start[0], end[0], s.id)));
  const side = ctx.vertex.get(link);
  const corner = side ? [{ points: [wfAt(ctx, s, side), [end[0], wfAt(ctx, s, side)[1]], end] }] : [];
  const others = wfOthers(ctx, s.id, t.id);
  const found = [...corner, ...[s.rank, t.rank - 1].map((r) => ({ points: bent(r), r }))].find((each) => wfClear(wfReal(ctx, each.points), others));
  if (found && found.r === undefined) {
    wfSlot(ctx, s.id, side, 1, true);
    ctx.corners.add(`${s.id} ${side}`);
  }
  if (found?.points.length === 4) ctx.tracks.push({ r: found.r, b: found.points[1][1], a0: Math.min(start[0], end[0]), a1: Math.max(start[0], end[0]), from: s.id });
  return found?.points ?? null;
}

/** A channel beside the steps for a line around the outside, clear of the channels already beside that stretch. */
export function wfLane(ctx, side, start, b0, b1) {
  const sign = side === 'hi' ? 1 : -1;
  let pos = start;
  const near = (lane) => Math.abs(lane.pos - pos) < WF_SPACE.lane * 0.75 && lane.b0 < b1 + WF_SPACE.spread && b0 < lane.b1 + WF_SPACE.spread;
  while (ctx.channels[side].some(near)) pos += sign * WF_SPACE.lane;
  return pos;
}

/** How a line around the outside leaves its step: straight out of the side, or, with a step in the way, into the gap after it. */
export function wfLegOut(ctx, s, side, chan, others, bump) {
  const p = wfAt(ctx, s, side, wfSlot(ctx, s.id, side, 1) + bump);
  if (wfClear(wfReal(ctx, [p, [chan, p[1]]]), others)) return { head: [p], b: p[1], gap: 0 };
  const q = wfAt(ctx, s, 'after', ((side === 'hi' ? 1 : -1) * s.c.aw) / 4);
  const b = wfGap(ctx, s.rank, 0.25);
  return { head: [q, [q[0], b]], b, gap: 1 };
}

/** How a line around the outside comes into its step: straight into the side, or, with a step in the way, from the gap before it. */
export function wfLegIn(ctx, t, side, chan, others, bump) {
  const q = wfAt(ctx, t, side, wfSlot(ctx, t.id, side, -1) - bump);
  if (wfClear(wfReal(ctx, [[chan, q[1]], q]), others)) return { tail: [q], b: q[1], gap: 0 };
  const p = wfAt(ctx, t, 'before', ((side === 'hi' ? 1 : -1) * t.c.aw) / 4);
  const b = wfGap(ctx, t.rank - 1, 0.75);
  return { tail: [[p[0], b], p], b, gap: 1 };
}

/** A line around the outside on one side: past every step of the ranks it spans, and what it costs to take. */
export function wfAroundSide(ctx, s, t, side) {
  const sign = side === 'hi' ? 1 : -1;
  const bands = ctx.bands.slice(Math.min(s.rank, t.rank), Math.max(s.rank, t.rank) + 1);
  const first = (sign > 0 ? Math.max(...bands.map((band) => band.a1)) : Math.min(...bands.map((band) => band.a0))) + sign * WF_SPACE.lane;
  const [others, bump] = [wfOthers(ctx, s.id, t.id), s === t ? s.c.bh / 3 : 0];
  const [out, into] = [wfLegOut(ctx, s, side, first, others, bump), wfLegIn(ctx, t, side, first, others, bump)];
  const [b0, b1] = [Math.min(out.b, into.b), Math.max(out.b, into.b)];
  const pos = wfLane(ctx, side, first, b0, b1);
  const points = [...out.head, [pos, out.b], [pos, into.b], ...into.tail];
  const crowded = ctx.channels[side].some((lane) => lane.b0 < b1 && b0 < lane.b1);
  const cost = (out.gap + into.gap) * 1000 + (crowded ? 400 : 0) + wfCrossings(points, ctx.paths) * 1500 + wfLength(points);
  return { side, points, out, into, lane: { pos, b0, b1 }, cost };
}

/** A line around the outside: the side that crosses no line already drawn (ISO 5807 4.2.2), needs fewer detours, has no other loop beside it, and runs shorter. */
export function wfAround(ctx, s, t) {
  const [hi, lo] = [wfAroundSide(ctx, s, t, 'hi'), wfAroundSide(ctx, s, t, 'lo')];
  const best = lo.cost < hi.cost ? lo : hi;
  ctx.channels[best.side].push(best.lane);
  ctx.paths.push(best.points);
  if (!best.out.gap) wfSlot(ctx, s.id, best.side, 1, true);
  if (!best.into.gap) wfSlot(ctx, t.id, best.side, -1, true);
  return best.points;
}

/** Every link's route in the routing frame: the links forward first, then those around the outside, shortest first (so they nest). */
export function wfRoutes(ctx, links) {
  const ahead = (link) => ctx.nodes.get(link.to).rank > ctx.nodes.get(link.from).rank;
  const span = (link) => Math.abs(ctx.nodes.get(link.to).rank - ctx.nodes.get(link.from).rank);
  const forward = links.filter(ahead);
  wfVertices(ctx, forward);
  const routed = forward.map((link) => ({ link, points: wfForward(ctx, link) })).filter((route) => route.points);
  ctx.paths.push(...routed.map((route) => route.points));
  const around = links.filter((link) => !routed.some((route) => route.link === link)).sort((p, q) => span(p) - span(q));
  return [...routed, ...around.map((link) => ({ link, points: wfAround(ctx, ctx.nodes.get(link.from), ctx.nodes.get(link.to)) }))];
}

export const FUNCTIONS = [
  wfFrame, wfBands, wfGap, wfFlatAt, wfAt, wfReal, wfOthers, wfSlot, wfClear, wfCrossings, wfLength, wfVertices, wfEnds, wfTrack, wfForward,
  wfLane, wfLegOut, wfLegIn, wfAroundSide, wfAround, wfRoutes
];

export const CONSTANTS = { WF_SPACE };
