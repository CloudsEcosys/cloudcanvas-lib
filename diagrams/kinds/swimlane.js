/**
 * Swimlane chart, drawn in BPMN 2.0 notation: who does each step of a process, and in what order. Pools (participants)
 * stack down the page, each named in a band at its left, divided into lanes (a role, a team, or a card named by its id:
 * the band then stands for that card). A pool no step stands in is a black box: one band, for message flows to meet.
 * Steps stand in their lane, in columns by precedence (each one column past the furthest step before it): tasks and
 * sub-processes as rounded boxes, events as circles (start thin, intermediate double, end thick), gateways as diamonds
 * with their marker. Sequence flows run at right angles in the gaps between columns, across lanes where the work changes
 * hands, a loop back round the row of the step it returns to; message flows run dashed between pools; data objects,
 * data stores and annotations hang under the step they are joined to, by dotted associations.
 */
import { TYPE, textWidth, wrap } from '../scene.js';
import { fieldOf, nodeSize, ranksOf } from '../layout.js';
import { routeScene } from './route.js';
import {
  LANE_LOOK, LANE_STEPS, laneActivityShapes, laneArtifactShapes, laneAssocShapes, laneBands, laneEventShapes, laneFamily, laneFlowShapes, laneGatewayShapes,
  laneMarker, laneMessageShapes, laneNodeShapes, laneRing, laneSlash, laneStep, laneTaskMarker
} from './swimlane-bpmn.js';
import {
  LANE_ROUTE, laneAssoc, laneChannel, laneEntries, laneEntryPorts, laneEntryVertices, laneGaps, laneLabels, laneLines, laneMeets, laneMessage, laneMessagePorts,
  laneMessageRound, laneOthers, lanePorts, laneRoute, laneSide, laneTagAt, laneVertices
} from './swimlane-route.js';

/** Sizes: a lane's margin round its row, stacked steps, a black-box pool, the room between pools, between a step and what hangs under it. */
const LANE_SIZE = { pad: 34, slot: 36, box: 64, pools: 44, hang: 26, tag: 112, note: 190 };

export const CONSTANTS = { LANE_SIZE, LANE_STEPS, LANE_LOOK, LANE_ROUTE };

/** A lane or pool named by a value: an item's id (it is that card, under its title) or a plain name; `none` names an empty value. */
export function laneOfValue(value, byId, none = 'no lane') {
  const item = byId.get(String(value));
  if (item) return { key: item.id, title: item.title, ref: item.card ? item.id : undefined };
  return { key: `name:${value}`, title: String(value) || none };
}

/** The pool a step stands in: its own `pool`, else its lane card's. */
export function lanePoolValue(step, byId) {
  return String(fieldOf(step, 'pool') || fieldOf(byId.get(String(fieldOf(step, 'lane'))), 'pool'));
}

/** The pools and their lanes in order (the options' first, then as the steps name them), and each step's lane. */
export function laneHolders(flows, byId, options) {
  const listed = (name) => (Array.isArray(options[name]) ? options[name] : []).map(String);
  const [pools, lanes, laneOf] = [[], [], new Map()];
  const poolAt = (value) => {
    const pool = laneOfValue(value, byId, '');
    if (!pools.some((one) => one.key === pool.key)) pools.push({ ...pool, lanes: [] });
    return pools.findIndex((one) => one.key === pool.key);
  };
  const laneAt = (p, value) => {
    const lane = { ...laneOfValue(value, byId, pools[p].key === 'name:' ? 'no lane' : ''), pool: p };
    const id = `${pools[p].key}|${lane.key}`;
    if (!lanes.some((one) => one.id === id)) [lanes.push({ ...lane, id }), pools[p].lanes.push(lanes.length - 1)];
    return lanes.findIndex((one) => one.id === id);
  };
  listed('pools').forEach(poolAt);
  for (const value of listed('lanes')) {
    const step = flows.find((one) => String(fieldOf(one, 'lane')) === value);
    laneAt(poolAt(step ? lanePoolValue(step, byId) : fieldOf(byId.get(value), 'pool')), value);
  }
  for (const step of flows) laneOf.set(step.id, laneAt(poolAt(lanePoolValue(step, byId)), String(fieldOf(step, 'lane'))));
  return { pools, lanes, laneOf };
}

/**
 * The plan: the flow nodes (every item but one that only names a lane or a pool, and an artifact joined to a step);
 * the artifacts, each under the first step it is joined to (its anchor); the pools and lanes; the black-box pools by id.
 */
export function lanePlan(items, links, options) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const listed = ['pools', 'lanes'].flatMap((name) => (Array.isArray(options[name]) ? options[name] : []).map(String));
  const holders = new Set([...listed, ...items.flatMap((item) => [fieldOf(item, 'pool'), fieldOf(item, 'lane')].map(String))].filter((v) => byId.has(v)));
  const nodes = items.filter((item) => fieldOf(item, 'lane') !== '' || !holders.has(item.id));
  const isFlow = (id) => nodes.some((item) => item.id === id && laneFamily(laneStep(item)) !== 'artifact');
  const anchors = new Map();
  for (const item of nodes.filter((one) => laneFamily(laneStep(one)) === 'artifact')) {
    const link = links.find((one) => (one.from === item.id && isFlow(one.to)) || (one.to === item.id && isFlow(one.from)));
    if (link) anchors.set(item.id, link.from === item.id ? link.to : link.from);
  }
  const flows = nodes.filter((item) => !anchors.has(item.id));
  const { pools, lanes, laneOf } = laneHolders(flows, byId, options);
  const boxes = new Map(pools.map((pool, p) => [pool.key, p]).filter(([, p]) => !pools[p].lanes.length));
  return { byId, flows, artifacts: nodes.filter((item) => anchors.has(item.id)), anchors, pools, lanes, laneOf, boxes };
}

/** The pool an end of a link stands in: a step's lane's pool, an artifact's anchor's, or the black-box pool itself. */
export function lanePoolOf(plan, id) {
  if (plan.boxes.has(id)) return plan.boxes.get(id);
  const lane = plan.laneOf.get(plan.anchors.get(id) ?? id);
  return lane === undefined ? -1 : plan.lanes[lane].pool;
}

/** The links sorted by what they are: sequence flows within a pool, message flows between pools, associations between a step and an artifact. */
export function laneLinks(plan, links) {
  const out = { seq: [], msg: [], assoc: [] };
  for (const link of links.filter((one) => one.from !== one.to)) {
    const [p, q] = [lanePoolOf(plan, link.from), lanePoolOf(plan, link.to)];
    if (p < 0 || q < 0) continue;
    const [art, box] = [[link.from, link.to].filter((id) => plan.anchors.has(id)).length, [link.from, link.to].some((id) => plan.boxes.has(id))];
    if (art === 1 && !box) out.assoc.push(link);
    if (art) continue;
    if (p !== q) out.msg.push(link);
    else if (plan.laneOf.has(link.from) && plan.laneOf.has(link.to)) out.seq.push(link);
  }
  return out;
}

/** A step's shape: tasks one size for all, events and gateways their own, artifacts theirs. */
export function laneShapeSize(item, task) {
  const step = laneStep(item);
  if (step === 'note') {
    const lines = wrap(item.title, LANE_SIZE.note, TYPE.text, 5);
    return { w: Math.round(Math.max(...lines.map((line) => textWidth(line, TYPE.text))) + 22), h: Math.round(lines.length * TYPE.text * TYPE.line + 14) };
  }
  const own = { start: 40, intermediate: 40, end: 40, exclusive: 54, parallel: 54, inclusive: 54, 'event-based': 54, data: [40, 50], store: [56, 46] }[step];
  return own === undefined ? task : { w: [own].flat()[0], h: [own].flat().at(-1) };
}

/** The name under an event, gateway, data object or store, in lines: none when the item was given no title. */
export function laneTagLines(item) {
  const step = laneStep(item);
  if (['task', 'subprocess', 'note'].includes(step) || item.title === item.id) return [];
  return wrap(item.title, LANE_SIZE.tag, TYPE.text, 3);
}

/**
 * The events and gateways whose name stands above them: those whose flows (sequence and message) all meet rows below
 * their own, so their bottom point is free for those flows. Every other name stands under its step.
 */
export function laneNamedAbove(plan, flows) {
  const rows = plan.pools.flatMap((pool, p) => (pool.lanes.length ? pool.lanes.map((l) => `l${l}`) : [`p${p}`]));
  const rowOf = (id) => rows.indexOf(plan.boxes.has(id) ? `p${plan.boxes.get(id)}` : `l${plan.laneOf.get(id)}`);
  const out = new Set();
  for (const item of plan.flows.filter((one) => ['event', 'gateway'].includes(laneFamily(laneStep(one))))) {
    const links = [...flows.seq, ...flows.msg].filter((link) => link.from === item.id || link.to === item.id);
    const away = links.map((link) => rowOf(link.from === item.id ? link.to : link.from) - rowOf(item.id));
    if (away.some((d) => d > 0) && !away.some((d) => d < 0)) out.add(item.id);
  }
  return out;
}

/** The room a step takes: as wide as its shape or its name, above its middle and below it (its name included, under it or `above`). */
export function laneFoot(item, size, above = false) {
  const lines = laneTagLines(item);
  const tag = lines.length ? 6 + lines.length * TYPE.text * TYPE.line : 0;
  const note = laneStep(item) === 'note' ? wrap(item.title, LANE_SIZE.note, TYPE.text, 5) : [];
  return { w: Math.max(size.w, ...lines.map((line) => textWidth(line, TYPE.text) + 8)), up: size.h / 2 + (above ? tag : 0), down: size.h / 2 + (above ? 0 : tag), tag, lines, note, above };
}

/** What every frame is laid out from: each item's shape and room, the columns, each column's width, each lane's row. */
export function laneContext(plan, rank, flows) {
  const sizes = plan.flows.filter((item) => laneFamily(laneStep(item)) === 'activity').map((item) => nodeSize(item.title, { least: 130, most: 150 }));
  const marked = plan.flows.some((item) => !['', 'none'].includes(String(fieldOf(item, 'task'))) || laneStep(item) === 'subprocess') ? 40 : 0;
  const task = { w: Math.max(130, ...sizes.map((size) => size.w)) + marked, h: Math.max(56, ...sizes.map((size) => size.h)) + (marked ? 16 : 0) };
  const items = [...plan.flows, ...plan.artifacts];
  const shapes = new Map(items.map((item) => [item.id, laneShapeSize(item, task)]));
  const above = laneNamedAbove(plan, flows);
  const feet = new Map(items.map((item) => [item.id, laneFoot(item, shapes.get(item.id), above.has(item.id))]));
  const col = new Map([...plan.flows.map((item) => [item.id, rank.get(item.id)]), ...plan.artifacts.map((item) => [item.id, rank.get(plan.anchors.get(item.id))])]);
  const cols = Math.max(0, ...col.values()) + 1;
  const hung = (id) => plan.artifacts.filter((item) => plan.anchors.get(item.id) === id);
  const row = (id) => hung(id).reduce((w, item, k) => w + feet.get(item.id).w + (k ? 16 : 0), 0);
  const widths = Array.from({ length: cols }, (_, c) => Math.max(0, ...plan.flows.filter((item) => col.get(item.id) === c).map((item) => Math.max(feet.get(item.id).w, row(item.id)))));
  const fixed = new Set(plan.flows.filter((item) => laneFamily(laneStep(item)) !== 'activity').map((item) => item.id));
  const steps = new Map(items.map((item) => [item.id, laneStep(item)]));
  const poolOf = new Map([...items.map((item) => [item.id, plan.lanes[plan.laneOf.get(plan.anchors.get(item.id) ?? item.id)].pool]), ...plan.boxes]);
  const ctx = { rank, col, cols, widths, shapes, feet, hung, fixed, steps, poolOf, laneOf: plan.laneOf, plan };
  return { ...ctx, rows: plan.lanes.map((_, i) => laneMetrics(plan, ctx, i)) };
}

/**
 * A lane's row: the most steps stacked in one of its cells, how far its steps reach above and below their middle (what
 * hangs under them apart), and the pitch of a stack: room for the steps stacked, what hangs under them, and the slot.
 */
export function laneMetrics(plan, ctx, lane) {
  const mine = plan.flows.filter((item) => plan.laneOf.get(item.id) === lane);
  const cells = new Map();
  mine.forEach((item) => cells.set(ctx.col.get(item.id), (cells.get(ctx.col.get(item.id)) ?? 0) + 1));
  const art = (item) => Math.max(0, ...ctx.hung(item.id).map((one) => LANE_SIZE.hang + ctx.shapes.get(one.id).h + ctx.feet.get(one.id).tag));
  const reach = (list, side) => Math.max(28, ...list.map((item) => ctx.feet.get(item.id)[side] + (side === 'down' ? art(item) : 0)));
  const stacked = mine.filter((item) => cells.get(ctx.col.get(item.id)) > 1);
  const [up, down] = [reach(mine, 'up'), Math.max(28, ...mine.map((item) => ctx.feet.get(item.id).down))];
  return { n: Math.max(1, ...cells.values()), up, down, art: Math.max(0, ...mine.map(art)), pitch: reach(stacked, 'up') + reach(stacked, 'down') + LANE_SIZE.slot };
}

/** A lane's band from `top`: tall enough for its row and its name, the row centred in it, and how far the row reaches. */
export function laneRow(lane, m, top) {
  const content = (m.n - 1) * m.pitch + m.up + m.down + m.art;
  const h = Math.round(Math.max(content + 2 * LANE_SIZE.pad, lane.title ? textWidth(lane.title, TYPE.title) + 40 : 0));
  const mid = top + (h - content) / 2 + m.up + ((m.n - 1) / 2) * m.pitch;
  return { ...lane, y: top, h, mid, top: mid - ((m.n - 1) / 2) * m.pitch - m.up, bottom: mid + ((m.n - 1) / 2) * m.pitch + m.down + m.art };
}

/** The pools stacked down the page, each its lanes' bands (a black box one band), a pool's last lane grown to fit the pool's name. */
export function laneRows(plan, ctx) {
  const lanes = [];
  let top = 0;
  const pools = plan.pools.map((pool) => {
    const y = top;
    for (const i of pool.lanes) [lanes[i] = laneRow(plan.lanes[i], ctx.rows[i], top), top += lanes[i].h];
    const short = pool.lanes.length && pool.key !== 'name:' ? textWidth(pool.title, TYPE.title) + 40 - (top - y) : 0;
    if (short > 0) [lanes[pool.lanes.at(-1)].h += short, top += short];
    top += pool.lanes.length ? 0 : LANE_SIZE.box;
    const h = top - y;
    top += LANE_SIZE.pools;
    return { ...pool, y, h };
  });
  return { pools, lanes, h: top - LANE_SIZE.pools };
}

/** The frame: pools and lanes down the page, each step's shape in its lane and column (its name under it), and what hangs under each step. */
export function laneFrame(plan, ctx, widths) {
  const { pools, lanes, h } = laneRows(plan, ctx);
  const named = pools.some((pool) => pool.lanes.length && pool.key !== 'name:');
  const starts = [LANE_LOOK.band * (named ? 2 : 1)];
  for (let g = 1; g < widths.length; g += 1) starts.push(starts[g - 1] + widths[g - 1] + ctx.widths[g - 1]);
  const colX = (c) => starts[c] + widths[c];
  const [at, tags] = [new Map(), new Map()];
  for (const [key, list] of laneCells(plan, ctx)) {
    const [i, c] = key.split(':').map(Number);
    list.forEach((id, k) => lanePlace(id, colX(c) + ctx.widths[c] / 2, lanes[i].mid + (k - (list.length - 1) / 2) * ctx.rows[i].pitch, ctx, { at, tags }));
  }
  for (const item of plan.flows) laneHang(item.id, ctx, { at, tags });
  const w = colX(widths.length - 1);
  const boxes = new Map([...plan.boxes].map(([key, p]) => [key, { x: 0, y: pools[p].y, w, h: pools[p].h }]));
  return { pools, lanes, at, tags, boxes, w, h, named, gapX: (g) => starts[g] + widths[g] / 2 };
}

/** The steps of each cell, by lane and column (`lane:column`), in the order they were given. */
export function laneCells(plan, ctx) {
  const cells = new Map();
  for (const item of plan.flows) {
    const key = `${plan.laneOf.get(item.id)}:${ctx.col.get(item.id)}`;
    cells.set(key, [...(cells.get(key) ?? []), item.id]);
  }
  return cells;
}

/** A step's shape centred on (x, y), and the box of its name under it. */
export function lanePlace(id, x, y, ctx, out) {
  const [size, foot] = [ctx.shapes.get(id), ctx.feet.get(id)];
  out.at.set(id, { x: x - size.w / 2, y: y - size.h / 2, ...size });
  if (foot.tag) out.tags.set(id, { x: x - (foot.w - 8) / 2, y: foot.above ? y - size.h / 2 - foot.tag : y + size.h / 2 + 4, w: foot.w - 8, h: foot.tag - 4 });
}

/** The artifacts joined to a step, side by side under it (under its name, when that stands under it). */
export function laneHang(id, ctx, out) {
  const hung = ctx.hung(id);
  if (!hung.length || !out.at.has(id)) return;
  const [box, tag] = [out.at.get(id), out.tags.get(id)];
  const total = hung.reduce((w, item, k) => w + ctx.feet.get(item.id).w + (k ? 16 : 0), 0);
  let x = box.x + box.w / 2 - total / 2;
  for (const item of hung) {
    const [size, foot] = [ctx.shapes.get(item.id), ctx.feet.get(item.id)];
    lanePlace(item.id, x + foot.w / 2, Math.max(box.y + box.h, tag ? tag.y + tag.h : 0) + LANE_SIZE.hang + size.h / 2, ctx, out);
    x += foot.w + 16;
  }
}

/** The chart: pools and lanes, the associations, the steps in their lanes' colours, the flows, then their words. */
export function drawSwimlane(input) {
  const plan = lanePlan(input.items, input.links, input.options);
  const flows = laneLinks(plan, input.links);
  const { rank } = ranksOf(plan.flows.map((item) => item.id), [...flows.seq, ...flows.msg].filter((link) => plan.laneOf.has(link.from) && plan.laneOf.has(link.to)));
  const ctx = laneContext(plan, rank, flows);
  const first = laneLines(flows, laneFrame(plan, ctx, Array(ctx.cols + 1).fill(LANE_ROUTE.least)), ctx);
  const frame = laneFrame(plan, ctx, laneGaps(ctx.cols, first, flows, ctx));
  const lines = laneLines(flows, frame, ctx);
  const nodes = [...plan.flows, ...plan.artifacts].flatMap((item) => laneNodeShapes(item, frame, ctx));
  const words = laneLabels(flows, lines, frame);
  return routeScene([...laneBands(frame), ...laneAssocShapes(flows.assoc, lines.assoc, ctx), ...nodes, ...laneFlowShapes(flows, lines, ctx), ...words], TYPE.text);
}

export const FUNCTIONS = [
  laneOfValue, lanePoolValue, laneHolders, lanePlan, lanePoolOf, laneLinks, laneShapeSize, laneTagLines, laneNamedAbove, laneFoot, laneContext, laneMetrics, laneRow,
  laneRows, laneFrame, laneCells, lanePlace, laneHang, drawSwimlane,
  lanePorts, laneOthers, laneTagAt, laneVertices, laneEntryVertices, laneEntryPorts, laneEntries, laneChannel, laneRoute, laneMeets, laneMessagePorts, laneMessage, laneSide, laneMessageRound, laneAssoc, laneLines, laneGaps, laneLabels,
  laneStep, laneFamily, laneRing, laneMarker, laneEventShapes, laneGatewayShapes, laneTaskMarker, laneActivityShapes, laneArtifactShapes, laneNodeShapes,
  laneBands, laneAssocShapes, laneSlash, laneMessageShapes, laneFlowShapes
];

export const KINDS = [{
  name: 'swimlane', title: 'Swimlane chart', area: 'flows',
  about: 'who does each step of a process, in order, in BPMN 2.0: pools and lanes, tasks, events, gateways, data and notes; links within a pool '
    + 'are sequence flows, between pools message flows, and to data or a note associations',
  standard: 'BPMN 2.0.2 (OMG formal/2013-12-09; ISO/IEC 19510), the collaboration diagram\'s core notation: horizontal pools and lanes, '
    + 'each named at its left (a pool\'s name set off by a line; a black-box pool a single band); a task a rounded rectangle (user, service, '
    + 'send, receive markers; a sub-process\'s [+]); a start event a circle drawn with a single thin line, an intermediate event a double '
    + 'thin line, an end event a single thick line, a trigger\'s marker inside (filled when it throws); a gateway a diamond, exclusive ×, '
    + 'parallel +, inclusive ○, event-based a double circle round a pentagon; a sequence flow a solid line with a solid arrowhead (a default '
    + 'flow\'s slash, a conditional flow\'s mini-diamond from a task); a message flow, only between pools, dashed with an open circle at its '
    + 'start and an open arrowhead at its end; a data object, a data store and a text annotation joined by a dotted association.',
  fields: {
    lane: 'the lane the step stands in: an item\'s id (the lane is that card) or a plain name',
    pool: 'the pool (participant) the step, or a lane card, stands in: an item\'s id or a plain name; a lane card\'s pool holds its steps',
    step: 'what the step is: task (the default), subprocess, an event (start, intermediate, end), a gateway (exclusive, parallel, inclusive, '
      + 'event-based), or an artifact hung under the step it is linked to (data, store, note)',
    trigger: 'an event\'s trigger, drawn inside its circle: none, message, timer, signal, error, terminate (an end event)',
    mode: 'an intermediate event: catch (the default, its marker open) or throw (its marker filled); an end event always throws',
    task: 'a task\'s type, its marker in the corner: none, user, service, send, receive'
  },
  linkFields: { flow: 'a sequence flow\'s kind: sequence (the default), default (a slash at its start), conditional (a mini-diamond at its start, from a task)' },
  choices: {
    step: LANE_STEPS, trigger: ['none', 'message', 'timer', 'signal', 'error', 'terminate'], mode: ['catch', 'throw'],
    task: ['none', 'user', 'service', 'send', 'receive'], flow: ['sequence', 'default', 'conditional']
  },
  options: { lanes: [], pools: [] },
  draw: drawSwimlane,
  sample: {
    title: 'A task through the PDL',
    items: [
      { id: 'cast-richard', title: 'Richard' },
      { id: 'cast-coord-a', title: 'Coordinator: sandbox', fields: { pool: 'Sandbox' } },
      { id: 'cast-op-a', title: 'Operator: builder', fields: { pool: 'Sandbox' } },
      { id: 'cast-op-b', title: 'Operator: tests', fields: { pool: 'Sandbox' } },
      { id: 'sl-open', title: 'Task opened', fields: { lane: 'cast-coord-a', step: 'start' } },
      { id: 'sl-brief', title: 'Write the brief', fields: { lane: 'cast-coord-a', task: 'user' } },
      { id: 'sl-split', title: 'Split the work', fields: { lane: 'cast-coord-a', step: 'parallel' } },
      { id: 'sl-build', title: 'Build the kind', fields: { lane: 'cast-op-a' } },
      { id: 'sl-cases', title: 'Write the tests', fields: { lane: 'cast-op-b' } },
      { id: 'sl-join', title: 'Both done', fields: { lane: 'cast-op-b', step: 'parallel' } },
      { id: 'sl-run', title: 'Run the gates', fields: { lane: 'cast-op-b', task: 'service' } },
      { id: 'sl-report', title: 'Gate report', fields: { step: 'data' } },
      { id: 'sl-pass', title: 'Gates pass?', fields: { lane: 'cast-op-b', step: 'exclusive' } },
      { id: 'sl-fix', title: 'Fix what failed', fields: { lane: 'cast-op-a' } },
      { id: 'sl-review', title: 'Review the report', fields: { lane: 'cast-coord-a', task: 'user' } },
      { id: 'sl-ask', title: 'Ask for sign-off', fields: { lane: 'cast-coord-a', task: 'send' } },
      { id: 'sl-note', title: 'Only Richard signs off', fields: { step: 'note' } },
      { id: 'sl-wait', title: 'Which comes first?', fields: { lane: 'cast-coord-a', step: 'event-based' } },
      { id: 'sl-signed', title: 'Signed off', fields: { lane: 'cast-coord-a', step: 'intermediate', trigger: 'message' } },
      { id: 'sl-late', title: 'Two days pass', fields: { lane: 'cast-coord-a', step: 'intermediate', trigger: 'timer' } },
      { id: 'sl-done', title: 'Task closed', fields: { lane: 'cast-coord-a', step: 'end' } }
    ],
    links: [
      { from: 'sl-open', to: 'sl-brief' },
      { from: 'sl-brief', to: 'sl-split' },
      { from: 'sl-split', to: 'sl-build' },
      { from: 'sl-split', to: 'sl-cases' },
      { from: 'sl-build', to: 'sl-join' },
      { from: 'sl-cases', to: 'sl-join' },
      { from: 'sl-join', to: 'sl-run' },
      { from: 'sl-run', to: 'sl-report' },
      { from: 'sl-run', to: 'sl-pass' },
      { from: 'sl-pass', to: 'sl-review', label: 'pass' },
      { from: 'sl-pass', to: 'sl-fix', label: 'fail', fields: { flow: 'default' } },
      { from: 'sl-fix', to: 'sl-run', label: 'rerun' },
      { from: 'sl-review', to: 'sl-ask' },
      { from: 'sl-note', to: 'sl-ask' },
      { from: 'sl-ask', to: 'cast-richard', label: 'report' },
      { from: 'sl-ask', to: 'sl-wait' },
      { from: 'sl-wait', to: 'sl-signed' },
      { from: 'sl-wait', to: 'sl-late' },
      { from: 'cast-richard', to: 'sl-signed', label: 'sign-off' },
      { from: 'sl-late', to: 'sl-ask', label: 'remind' },
      { from: 'sl-signed', to: 'sl-done' }
    ],
    options: { lanes: ['cast-coord-a', 'cast-op-a', 'cast-op-b'], pools: ['cast-richard', 'Sandbox'] }
  }
}];
