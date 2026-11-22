/**
 * The swimlane chart's flows laid out: sequence flows at right angles in the gaps between columns (round a row when a
 * step stands in the way), message flows straight up or down between pools (round, by a lane's run and a gap, when
 * one cannot), associations from a step down to what hangs under it, how wide each gap must be, and each flow's words.
 * Part of the swimlane kind (`swimlane.mjs` carries these in its FUNCTIONS); the shared routing is `route.mjs`.
 */
import { routeClear, routeLabel, routePlateSize, routeTracks } from './route.js';
import { laneFamily } from './swimlane-bpmn.js';

/** Spread uprights, the runs round rows and how far apart reused, the least gaps, the clearance, message flows apart on one side. */
const LANE_ROUTE = { track: 14, channel: 20, reuse: 9, least: 60, edge: 40, clear: 6, spread: 18, pools: 44 };

export { LANE_ROUTE };

/**
 * Where each sequence flow leaves its step: a task's flows out share its right side, spread apart in the order of their
 * targets, top first (one going on along the task's own row, the nearest if several, from the middle); an event's or a
 * gateway's (`fixed`) all leave from its right point.
 */
export function lanePorts(links, at, fixed) {
  const ports = new Map();
  const mid = (box) => box.y + box.h / 2;
  for (const from of new Set(links.map((link) => link.from))) {
    const box = at.get(from);
    const outs = links.filter((link) => link.from === from).sort((p, q) => mid(at.get(p.to)) - mid(at.get(q.to)) || at.get(p.to).x - at.get(q.to).x);
    const level = outs.findIndex((link) => Math.abs(mid(at.get(link.to)) - mid(box)) < 0.5 && at.get(link.to).x > box.x);
    const centre = level < 0 ? (outs.length - 1) / 2 : level;
    const reach = Math.max(centre, outs.length - 1 - centre);
    const step = reach && !fixed.has(from) ? Math.min(24, (box.h / 2 - 10) / reach) : 0;
    outs.forEach((link, k) => ports.set(link, mid(box) + (k - centre) * step));
  }
  return ports;
}

/** What a flow must keep clear of: every shape but those of its own ends, and every step's name (`named`: its own ends' too). */
export function laneOthers(frame, ids, named = true) {
  const tags = [...frame.tags].filter(([id]) => named || !ids.includes(id)).map(([, box]) => box);
  return [...[...frame.at].filter(([id]) => !ids.includes(id)).map(([, box]) => box), ...tags];
}

/** Where a step's name stands: 'above' it, 'below' it, or '' when it has none drawn. */
export function laneTagAt(frame, id) {
  const tag = frame.tags.get(id);
  if (!tag) return '';
  return tag.y < frame.at.get(id).y ? 'above' : 'below';
}

/**
 * Which point of an event or gateway (`fixed`) a flow leaves by, when it has several: the highest target above it from
 * its top, the lowest below it from its bottom (unless its name stands on that side); the rest from its right point.
 */
export function laneVertices(links, frame, fixed) {
  const out = new Map();
  const mid = (id) => frame.at.get(id).y + frame.at.get(id).h / 2;
  for (const from of new Set(links.map((link) => link.from).filter((id) => fixed.has(id)))) {
    const outs = links.filter((link) => link.from === from).sort((p, q) => mid(p.to) - mid(q.to));
    if (outs.length < 2) continue;
    if (mid(outs[0].to) < mid(from) - 0.5 && laneTagAt(frame, from) !== 'above') out.set(outs[0], 'top');
    if (mid(outs.at(-1).to) > mid(from) + 0.5 && laneTagAt(frame, from) !== 'below') out.set(outs.at(-1), 'bottom');
  }
  return out;
}

/** Into an event or gateway: the highest flow coming forward from above at its top point, the lowest from below at its bottom (unless its name stands there). */
export function laneEntryVertices(ins, to, frame, ctx, out) {
  const mid = (id) => frame.at.get(id).y + frame.at.get(id).h / 2;
  const ahead = ins.filter((link) => ctx.rank.get(link.from) < ctx.rank.get(to)).sort((p, q) => mid(p.from) - mid(q.from));
  if (ahead.length && mid(ahead[0].from) < mid(to) - 0.5 && laneTagAt(frame, to) !== 'above') out.set(ahead[0], { vertex: 'top' });
  if (ahead.length && mid(ahead.at(-1).from) > mid(to) + 0.5 && laneTagAt(frame, to) !== 'below') out.set(ahead.at(-1), { vertex: 'bottom' });
}

/**
 * Into a task: the flows spread down its left side in the order they come, each with its own arrowhead; one along the
 * task's own row at its middle; a loop back from the run beneath its row (or above it) lowest (or highest).
 */
export function laneEntryPorts(ins, box, frame, ctx, out) {
  const mid = (id) => frame.at.get(id).y + frame.at.get(id).h / 2;
  const own = box.y + box.h / 2;
  const lane = frame.lanes[ctx.laneOf.get(ins[0].to)];
  const key = (link) => (ctx.rank.get(link.from) < ctx.rank.get(link.to) ? mid(link.from) : (mid(link.from) <= lane.y + lane.h ? 1e6 : -1e6));
  const sorted = [...ins].sort((p, q) => key(p) - key(q) || ins.indexOf(p) - ins.indexOf(q));
  const level = sorted.findIndex((link) => Math.abs(key(link) - own) < 0.5);
  const centre = level < 0 ? (sorted.length - 1) / 2 : level;
  const reach = Math.max(centre, sorted.length - 1 - centre);
  const step = reach ? Math.min(24, (box.h / 2 - 10) / reach) : 0;
  sorted.forEach((link, k) => out.set(link, { y: own + (k - centre) * step }));
}

/** Where each sequence flow meets a step that several flows meet, so no two share an arrowhead. */
export function laneEntries(links, frame, ctx) {
  const out = new Map();
  for (const to of new Set(links.map((link) => link.to))) {
    const ins = links.filter((link) => link.to === to);
    if (ins.length < 2) continue;
    if (ctx.fixed.has(to)) laneEntryVertices(ins, to, frame, ctx, out);
    else laneEntryPorts(ins, frame.at.get(to), frame, ctx, out);
  }
  return out;
}

/** The free run beside a lane's row a flow goes round by (within its pool): a loop back goes round its target's row on the side away from its source. */
export function laneChannel(frame, lane, y0, y1, back, used) {
  const own = frame.lanes[lane];
  const runs = frame.lanes.filter((one) => one.pool === own.pool).flatMap((one) => [[one.top - LANE_ROUTE.channel, -1], [one.bottom + LANE_ROUTE.channel, 1]]);
  const cost = ([y]) => Math.abs(y0 - y) + Math.abs(y - y1);
  const below = y0 <= own.y + own.h;
  const [y, side] = back ? (below ? [own.bottom + LANE_ROUTE.channel, 1] : [own.top - LANE_ROUTE.channel, -1]) : [...runs].sort((p, q) => cost(p) - cost(q))[0];
  const count = used.get(y) ?? 0;
  used.set(y, count + 1);
  return y + side * count * LANE_ROUTE.reuse;
}

/**
 * A sequence flow at right angles: from an event's or gateway's top or bottom point straight to its target's row; else
 * along its source's row and straight down or up into an event's or gateway's top or bottom point; else straight along
 * a row when nothing stands between, else one bend in the gap before its target (or after its source), else round a
 * row. It meets its target where `ctx.entry` says, else at its middle. `ups` names its upright runs and their gaps.
 */
export function laneRoute(link, y0, frame, ctx) {
  const [a, b] = [frame.at.get(link.from), frame.at.get(link.to)];
  const [ca, cb] = [ctx.rank.get(link.from), ctx.rank.get(link.to)];
  const others = laneOthers(frame, [link.from, link.to]);
  const fits = (points) => routeClear(points, others, LANE_ROUTE.clear);
  const [entry, side] = [ctx.entry.get(link) ?? {}, ctx.vertex.get(link)];
  const [start, y1] = [[a.x + a.w, y0], entry.y ?? b.y + b.h / 2];
  const turn = side ? [[a.x + a.w / 2, side === 'top' ? a.y : a.y + a.h], [a.x + a.w / 2, y1], [b.x, y1]] : [];
  if (cb > ca && side && fits(turn)) return { points: turn, ups: [] };
  const drop = [start, [b.x + b.w / 2, y0], [b.x + b.w / 2, entry.vertex === 'top' ? b.y : b.y + b.h]];
  if (cb > ca && entry.vertex && !side && fits(drop)) return { points: drop, ups: [] };
  if (cb > ca && Math.abs(y0 - y1) < 0.5 && fits([start, [b.x, y0]])) return { points: [start, [b.x, y0]], ups: [] };
  for (const g of cb > ca ? [cb, ca + 1] : []) {
    const points = [start, [frame.gapX(g), y0], [frame.gapX(g), y1], [b.x, y1]];
    if (fits(points)) return { points, ups: [{ gap: g, k: 1 }] };
  }
  const yc = laneChannel(frame, ctx.laneOf.get(link.to), y0, y1, cb <= ca, ctx.used);
  const [xa, xb] = [frame.gapX(ca + 1), frame.gapX(cb)];
  return { points: [start, [xa, y0], [xa, yc], [xb, yc], [xb, y1], [b.x, y1]], ups: [{ gap: ca + 1, k: 1 }, { gap: cb, k: 3 }] };
}

/** What a message flow meets at one end: a step's shape (`high` over its name, `low` under it), or a black-box pool's band. */
export function laneMeets(id, frame) {
  const pool = frame.boxes.get(id);
  if (pool) return { box: pool, low: pool.y + pool.h, high: pool.y, pool: true };
  const [box, tag, side] = [frame.at.get(id), frame.tags.get(id), laneTagAt(frame, id)];
  return { box, low: side === 'below' ? tag.y + tag.h : box.y + box.h, high: side === 'above' ? tag.y : box.y, pool: false };
}

/** How far along its step's top or bottom each message flow meets it, so several meeting one side stand apart. */
export function laneMessagePorts(links, frame) {
  const [ends, shift] = [new Map(), new Map(links.map((link) => [link, [0, 0]]))];
  for (const link of links) {
    const down = laneMeets(link.to, frame).box.y > laneMeets(link.from, frame).box.y;
    for (const [id, side, end] of [[link.from, down, 0], [link.to, !down, 1]]) ends.set(`${id}:${side}`, [...(ends.get(`${id}:${side}`) ?? []), [link, end]]);
  }
  for (const list of ends.values()) list.forEach(([link, end], k) => { shift.get(link)[end] = (k - (list.length - 1) / 2) * LANE_ROUTE.spread; });
  return shift;
}

/**
 * A message flow from one pool to another: straight up or down when the way is clear (into a black box, always
 * straight), else across in the room between two pools, else round (`laneMessageRound`).
 */
export function laneMessage(link, shift, frame, ctx) {
  const [a, b] = [laneMeets(link.from, frame), laneMeets(link.to, frame)];
  const down = b.box.y > a.box.y;
  const ax = a.pool ? b.box.x + b.box.w / 2 + shift[1] : a.box.x + a.box.w / 2 + shift[0];
  const bx = b.pool ? ax : b.box.x + b.box.w / 2 + shift[1];
  const [start, end] = [[ax, down ? a.low : a.high], [bx, down ? b.high : b.low]];
  const others = laneOthers(frame, [link.from, link.to], false);
  const fits = (points) => routeClear(points, others, LANE_ROUTE.clear);
  if (Math.abs(ax - bx) < 0.5 && fits([start, end])) return { points: [start, end], ups: [] };
  const [pa, pb] = [frame.pools[ctx.poolOf.get(link.from)], frame.pools[ctx.poolOf.get(link.to)]];
  const half = LANE_ROUTE.pools / 2;
  for (const y of a.pool || b.pool ? [] : down ? [pb.y - half, pa.y + pa.h + half] : [pb.y + pb.h + half, pa.y - half]) {
    const count = ctx.used.get(`m${y}`) ?? 0;
    const level = y + count * LANE_ROUTE.reuse * (down ? -1 : 1);
    const points = [start, [ax, level], [bx, level], end];
    if (!fits(points)) continue;
    ctx.used.set(`m${y}`, count + 1);
    return { points, ups: [] };
  }
  return laneMessageRound(link, { a, b, down, start, end }, frame, ctx);
}

/**
 * Where a flow meets a step on its way to or from the gap at `gx`: at `x` on its top (`top`) or its bottom (under its
 * name), to the free run beside its row on that side; the other way when something stands between (a step stacked with
 * it, what hangs under it); else its side facing the gap, at its middle. `points` run from the step out to `run`.
 */
export function laneSide(id, meet, x, top, gx, frame, ctx) {
  const lane = frame.lanes[ctx.laneOf.get(ctx.plan.anchors.get(id) ?? id)];
  const at = (up) => ({ points: [[x, up ? meet.high : meet.low], [x, up ? lane.top - LANE_ROUTE.channel : lane.bottom + LANE_ROUTE.channel]] });
  const others = laneOthers(frame, [id], false);
  const free = [at(top), at(!top)].find((one) => routeClear(one.points, others, LANE_ROUTE.clear));
  if (free) return { ...free, run: free.points[1][1] };
  const [mid, right] = [meet.box.y + meet.box.h / 2, gx > meet.box.x + meet.box.w / 2];
  return { points: [[right ? meet.box.x + meet.box.w : meet.box.x, mid]], run: mid };
}

/**
 * A message flow round what stands in its way: out of its step (`laneSide`) to the run beside its row, along to the gap
 * after the step's column, up or down that gap to the run beside its target's row, and into it (into a black box,
 * straight along the gap; out of one, down the gap before its target).
 */
export function laneMessageRound(link, ends, frame, ctx) {
  const { a, b, down, start, end } = ends;
  if (a.pool) {
    const gx = frame.gapX(ctx.rank.get(link.to));
    const t = laneSide(link.to, b, end[0], down, gx, frame, ctx);
    return { points: [[gx, start[1]], [gx, t.run], ...[...t.points].reverse()], ups: [] };
  }
  const gap = ctx.rank.get(link.from) + 1;
  const gx = frame.gapX(gap);
  const s = laneSide(link.from, a, start[0], !down, gx, frame, ctx);
  const head = [...s.points, [gx, s.run]];
  if (b.pool) return { points: [...head, [gx, end[1]]], ups: [] };
  const t = laneSide(link.to, b, end[0], down, gx, frame, ctx);
  return { points: [...head, [gx, t.run], ...[...t.points].reverse()], ups: [{ gap, k: s.points.length }] };
}

/**
 * An association between a step and an artifact: from the step (under its name) down to what hangs under it (a data
 * object's or store's top, an annotation's bracket); to an artifact hanging under another step, out of the artifact's
 * foot to the run beneath its row, along to the gap beside its column, to the run beside the step's row, and into the
 * step (each end as `laneSide` finds it). Its points run from the link's own start to its end.
 */
export function laneAssoc(link, frame, ctx) {
  const art = ctx.plan.anchors.has(link.from) ? link.from : link.to;
  const other = art === link.from ? link.to : link.from;
  const [box, near] = [frame.at.get(art), laneMeets(other, frame)];
  const tip = ctx.steps.get(art) === 'note' ? [box.x, box.y] : [box.x + box.w / 2, box.y];
  let points;
  if (ctx.plan.anchors.get(art) === other) {
    const x = Math.min(Math.max(tip[0], near.box.x + 10), near.box.x + near.box.w - 10);
    const clear = ctx.steps.get(other) === 'subprocess' && Math.abs(x - near.box.x - near.box.w / 2) < 14 ? 24 : 0;
    points = [[x + clear, near.low], tip];
  } else {
    const gx = frame.gapX(ctx.col.get(art) + (ctx.col.get(other) > ctx.col.get(art) ? 1 : 0));
    const s = laneSide(art, laneMeets(art, frame), box.x + box.w / 2, false, gx, frame, ctx);
    const t = laneSide(other, near, near.box.x + near.box.w / 2, near.box.y > box.y, gx, frame, ctx);
    points = [...t.points, [gx, t.run], [gx, s.run], ...[...s.points].reverse()];
  }
  const kept = points.filter((p, k) => !k || p[0] !== points[k - 1][0] || p[1] !== points[k - 1][1]);
  return { points: art === link.from ? kept.reverse() : kept, ups: [] };
}

/** Every flow's path: sequence flows, message flows (their uprights spread with the sequence flows'), associations. */
export function laneLines(flows, frame, ctx) {
  const ports = lanePorts(flows.seq, frame.at, ctx.fixed);
  const shift = laneMessagePorts(flows.msg, frame);
  const state = { ...ctx, used: new Map(), vertex: laneVertices(flows.seq, frame, ctx.fixed), entry: laneEntries(flows.seq, frame, ctx) };
  const seq = flows.seq.map((link) => laneRoute(link, ports.get(link), frame, state));
  const msg = flows.msg.map((link) => laneMessage(link, shift.get(link), frame, state));
  routeTracks([...seq, ...msg], LANE_ROUTE.track);
  return { seq, msg, assoc: flows.assoc.map((link) => laneAssoc(link, frame, state)) };
}

/**
 * How wide each gap before a column is: the least, or room for its upright runs side by side, for the words of a flow
 * out of a gateway that turns in it to stand on its first run, and for those of a straight flow between the two steps
 * it joins. The words of any other flow that turns find their own room along it.
 */
export function laneGaps(cols, lines, flows, ctx) {
  const widths = Array.from({ length: cols + 1 }, (_, g) => (g === 0 || g === cols ? LANE_ROUTE.edge : LANE_ROUTE.least));
  const counts = new Map();
  [...lines.seq, ...lines.msg].forEach((route) => route.ups.forEach(({ gap }) => counts.set(gap, (counts.get(gap) ?? 0) + 1)));
  for (const [gap, n] of counts) widths[gap] = Math.max(widths[gap], (n + 1) * LANE_ROUTE.track + 16);
  lines.seq.forEach((route, k) => {
    const link = flows.seq[k];
    if (route.ups.length && laneFamily(ctx.steps.get(link.from)) !== 'gateway') return;
    const w = link.label ? routePlateSize(link.label).w + 4 * LANE_ROUTE.clear : 0;
    const gap = route.ups[0]?.gap ?? ctx.rank.get(link.to);
    const need = route.ups.length ? 2 * w + ((counts.get(gap) ?? 1) - 1) * LANE_ROUTE.track : w + 16;
    widths[gap] = Math.max(widths[gap], need);
  });
  return widths;
}

/**
 * The words of every sequence and message flow on plates, clear of the other flows, the steps and their names, and the
 * pools' and lanes' borders: a flow that leaves an event or gateway by its top or bottom point worded at that point.
 */
export function laneLabels(flows, lines, frame) {
  const [links, routes] = [[...flows.seq, ...flows.msg], [...lines.seq, ...lines.msg]];
  const levels = [...frame.lanes.map((lane) => lane.y), ...frame.pools.flatMap((pool) => [pool.y, pool.y + pool.h])];
  const borders = levels.map((y) => [[0, y], [frame.w, y]]);
  const [boxes, placed] = [[...frame.at.values(), ...frame.tags.values()], []];
  const others = (k) => [...routes.filter((_, j) => j !== k).map((route) => route.points), ...lines.assoc.map((route) => route.points), ...borders];
  const order = (k) => {
    const a = frame.at.get(links[k].from);
    return k < flows.seq.length && Math.abs(routes[k].points[0][0] - a.x - a.w) > 0.5 ? 'start' : 'near';
  };
  return routes.flatMap((route, k) => (links[k].label ? [routeLabel(route.points, links[k].label, others(k), boxes, placed, { m: LANE_ROUTE.clear, order: order(k) })] : []));
}
