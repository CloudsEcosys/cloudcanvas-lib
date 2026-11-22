/**
 * The swimlane chart's BPMN 2.0 shapes (OMG BPMN 2.0.2, formal/2013-12-09): what a step is; pools and lanes; tasks
 * (rounded rectangles, with a marker for a user, service, send or receive task, a sub-process's [+]); events (circles:
 * start a single thin line, intermediate a double thin line, end a single thick line; a trigger's marker inside, filled
 * when it throws); gateways (diamonds: exclusive ×, parallel +, inclusive ○, event-based a double circle round a
 * pentagon); data objects, data stores and text annotations; sequence flows (solid, a filled arrowhead; a default
 * flow's slash, a conditional flow's mini-diamond), message flows (dashed, an open circle at the start and an open
 * arrowhead at the end), associations (dotted; a data association's open arrowhead). Part of the swimlane kind.
 */
import { TYPE } from '../scene.js';
import { fieldOf } from '../layout.js';

/** What a step can be, the first the default: activities, events, gateways, artifacts. */
const LANE_STEPS = ['task', 'subprocess', 'start', 'intermediate', 'end', 'exclusive', 'parallel', 'inclusive', 'event-based', 'data', 'store', 'note'];

/** The band a pool's or lane's name stands in, how many sides a drawn circle has, a data object's folded corner. */
const LANE_LOOK = { band: 44, sides: 24, fold: 12 };

export { LANE_LOOK, LANE_STEPS };

/** What a step is: one of LANE_STEPS, a task unless it says. */
export function laneStep(item) {
  const step = String(fieldOf(item, 'step')).toLowerCase();
  return LANE_STEPS.includes(step) ? step : 'task';
}

/** The family a step's kind belongs to: activity, event, gateway or artifact. */
export function laneFamily(step) {
  if (['start', 'intermediate', 'end'].includes(step)) return 'event';
  if (['exclusive', 'parallel', 'inclusive', 'event-based'].includes(step)) return 'gateway';
  return ['data', 'store', 'note'].includes(step) ? 'artifact' : 'activity';
}

/** A circle drawn as a closed outline of `sides` (a star when `inner` differs: a gear), a point at its top. */
export function laneRing(cx, cy, r, look, sides = LANE_LOOK.sides, inner = r) {
  const points = Array.from({ length: sides }, (_, k) => {
    const [a, d] = [(k / sides) * Math.PI * 2 - Math.PI / 2, k % 2 ? inner : r];
    return [cx + d * Math.cos(a), cy + d * Math.sin(a)];
  });
  return { t: 'poly', points, closed: true, width: 1.5, ...look };
}

/** An event's trigger marker inside its circle: filled when the event throws, open when it catches. */
export function laneMarker(trigger, cx, cy, filled, tone) {
  const fill = filled ? 1 : 0;
  const at = (list) => list.map(([x, y]) => [cx + x, cy + y]);
  const marks = {
    message: () => [{ t: 'poly', points: at([[-9, -6], [9, -6], [9, 6], [-9, 6]]), closed: true, fill, tone, width: 1.5 }, { t: 'poly', points: at([[-9, -6], [0, 1], [9, -6]]), tone: filled ? 'ground' : tone, width: 1.5 }],
    timer: () => [laneRing(cx, cy, 10, { tone }), { t: 'poly', points: at([[0, -7], [0, 0], [5, 3]]), tone, width: 1.5 }],
    signal: () => [{ t: 'poly', points: at([[0, -9], [9, 7], [-9, 7]]), closed: true, fill, tone, width: 1.5 }],
    error: () => [{ t: 'poly', points: at([[-8, 8], [-4, -7], [1, 2], [8, -8], [4, 7], [-1, -2]]), closed: true, fill, tone, width: 1.5 }],
    terminate: () => [{ t: 'dot', x: cx, y: cy, r: 11, tone }]
  };
  return (marks[trigger] ?? (() => []))();
}

/** An event: a circle, its line thin (start), double (intermediate) or thick (end), its trigger's marker inside. */
export function laneEventShapes(item, step, box, tone, ref) {
  const [cx, cy, r] = [box.x + box.w / 2, box.y + box.h / 2, box.w / 2];
  const out = [{ t: 'box', ...box, shape: 'circle', title: '', tone, ref }];
  if (step === 'intermediate') out.push(laneRing(cx, cy, r - 4, { tone }));
  if (step === 'end') out.push(laneRing(cx, cy, r - 1.5, { tone, width: 4.5 }));
  const throws = step === 'end' || (step === 'intermediate' && String(fieldOf(item, 'mode')).toLowerCase() === 'throw');
  return [...out, ...laneMarker(String(fieldOf(item, 'trigger')).toLowerCase(), cx, cy, throws, tone)];
}

/** A gateway: a diamond with its marker, × exclusive, + parallel, ○ inclusive, a double circle round a pentagon event-based. */
export function laneGatewayShapes(step, box, tone, ref) {
  const [cx, cy] = [box.x + box.w / 2, box.y + box.h / 2];
  const bar = (points, width) => ({ t: 'poly', points: points.map(([x, y]) => [cx + x, cy + y]), tone, width });
  const marks = {
    exclusive: () => [bar([[-9, -9], [9, 9]], 4), bar([[-9, 9], [9, -9]], 4)],
    parallel: () => [bar([[0, -12], [0, 12]], 4), bar([[-12, 0], [12, 0]], 4)],
    inclusive: () => [laneRing(cx, cy, 11, { tone, width: 3.5 })],
    'event-based': () => [laneRing(cx, cy, 14, { tone }), laneRing(cx, cy, 11, { tone }), laneRing(cx, cy, 7, { tone }, 5)]
  };
  return [{ t: 'box', ...box, shape: 'diamond', title: '', tone, ref }, ...marks[step]()];
}

/** A task's marker in its top-left corner: a user's figure, a service's gear, a send task's filled envelope, a receive task's open one. */
export function laneTaskMarker(kind, box, tone) {
  const [x, y] = [box.x + 10, box.y + 8];
  const at = (list) => list.map(([a, b]) => [x + a, y + b]);
  const envelope = (fill) => [{ t: 'poly', points: at([[0, 0], [18, 0], [18, 12], [0, 12]]), closed: true, fill, tone, width: 1.5 }, { t: 'poly', points: at([[0, 0], [9, 6], [18, 0]]), tone: fill ? 'ground' : tone, width: 1.5 }];
  const marks = {
    send: () => envelope(1),
    receive: () => envelope(0),
    user: () => [laneRing(x + 9, y + 5, 4.5, { tone }), { t: 'poly', points: at([[0, 19], [1, 13], [5, 11], [13, 11], [17, 13], [18, 19]]), closed: true, tone, width: 1.5 }],
    service: () => [laneRing(x + 9, y + 9, 9, { tone }, 16, 6.5), laneRing(x + 9, y + 9, 3, { tone }, 12)]
  };
  return (marks[kind] ?? (() => []))();
}

/** A task or sub-process: a rounded box, its type's marker, and a sub-process's [+] at its foot. */
export function laneActivityShapes(item, step, box, tone, ref) {
  const out = [{ t: 'box', ...box, shape: 'round', title: item.title, tone, ref }, ...laneTaskMarker(String(fieldOf(item, 'task')).toLowerCase(), box, tone)];
  if (step !== 'subprocess') return out;
  const [x, y] = [box.x + box.w / 2 - 7, box.y + box.h - 19];
  const bar = (points) => ({ t: 'poly', points: points.map(([a, b]) => [x + a, y + b]), tone, width: 1.5 });
  return [...out, { ...bar([[0, 0], [14, 0], [14, 14], [0, 14]]), closed: true }, bar([[7, 3], [7, 11]]), bar([[3, 7], [11, 7]])];
}

/** An artifact: a data object (a page with its corner folded), a data store (a cylinder), or a text annotation (an open bracket and its words). */
export function laneArtifactShapes(item, step, box, ref) {
  if (step === 'store') return [{ t: 'box', ...box, shape: 'cylinder', title: '', tone: 'grey', ref }];
  if (step === 'data') {
    const [x, y, f] = [box.x + box.w, box.y, LANE_LOOK.fold];
    return [{ t: 'box', ...box, shape: 'note', title: '', tone: 'grey', ref }, { t: 'poly', points: [[x - f - 2, y], [x - f - 2, y + f + 2], [x, y + f + 2]], tone: 'grey', width: 1.5 }];
  }
  const bracket = { t: 'poly', points: [[box.x + 12, box.y], [box.x, box.y], [box.x, box.y + box.h], [box.x + 12, box.y + box.h]], tone: 'grey', width: 2, ref };
  return [bracket, { t: 'text', x: box.x + 10, y: box.y + 5 + TYPE.text, text: item.wrapped.join('\n'), size: TYPE.text }];
}

/** One step drawn, in its lane's colour, with its name under it (or above it) when it has one there. */
export function laneNodeShapes(item, frame, ctx) {
  const [box, step, tag] = [frame.at.get(item.id), ctx.steps.get(item.id), frame.tags.get(item.id)];
  const tone = ctx.laneOf.get(ctx.plan.anchors.get(item.id) ?? item.id);
  const ref = item.card ? item.id : undefined;
  const family = laneFamily(step);
  const shapes = family === 'event' ? laneEventShapes(item, step, box, tone, ref)
    : family === 'gateway' ? laneGatewayShapes(step, box, tone, ref)
      : family === 'artifact' ? laneArtifactShapes({ ...item, wrapped: ctx.feet.get(item.id).note }, step, box, ref) : laneActivityShapes(item, step, box, tone, ref);
  const words = tag ? [{ t: 'text', x: box.x + box.w / 2, y: tag.y + TYPE.text, text: ctx.feet.get(item.id).lines.join('\n'), size: TYPE.text, anchor: 'middle' }] : [];
  return [...shapes, ...words];
}

/**
 * The pools and lanes: a pool with lanes named up its band at the left, a line between its name and its lanes; each
 * lane named up its left side, with no line (BPMN keeps a lane's name and its steps together), a pool's one unnamed
 * lane not drawn; a black-box pool one band named along its top. The one pool no step names has no boundary of its own.
 */
export function laneBands(frame) {
  const out = [];
  for (const pool of frame.pools) {
    const named = pool.key !== 'name:';
    if (!pool.lanes.length) out.push({ t: 'area', x: 0, y: pool.y, w: frame.w, h: pool.h, title: pool.title, tone: 'edge', fill: 0.16, r: 0, ref: pool.ref });
    if (!pool.lanes.length || !named) continue;
    out.push({ t: 'area', x: 0, y: pool.y, w: frame.w, h: pool.h, title: pool.title, side: 'left', tone: 'edge', fill: 0.04, r: 0, ref: pool.ref });
    out.push({ t: 'line', points: [[LANE_LOOK.band, pool.y], [LANE_LOOK.band, pool.y + pool.h]], tone: 'edge', width: 1.5 });
  }
  frame.lanes.forEach((lane, i) => {
    const x = frame.pools[lane.pool].key === 'name:' ? 0 : LANE_LOOK.band;
    if (lane.title) out.push({ t: 'area', x, y: lane.y, w: frame.w - x, h: lane.h, title: lane.title, side: 'left', tone: 'edge', fill: i % 2 ? 0.14 : 0.06, r: 0, ref: lane.ref });
  });
  return out;
}

/** The associations: dotted lines, a data association's open arrowhead toward the data's reader. */
export function laneAssocShapes(links, routes, ctx) {
  return routes.map((route, k) => {
    const data = [links[k].from, links[k].to].some((id) => ['data', 'store'].includes(ctx.steps.get(id)));
    return { t: 'line', points: route.points, ends: ['none', data ? 'open' : 'none'], dash: 'dotted', tone: 'line', width: 2, corner: 0 };
  });
}

/** The slash across a default flow, near its start. */
export function laneSlash(points) {
  const [[x0, y0], [x1, y1]] = points;
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const [ux, uy, cx, cy] = [(x1 - x0) / len, (y1 - y0) / len, x0 + ((x1 - x0) / len) * 14, y0 + ((y1 - y0) / len) * 14];
  return { t: 'poly', points: [[cx - ux * 4 - uy * 7, cy - uy * 4 + ux * 7], [cx + ux * 4 + uy * 7, cy + uy * 4 - ux * 7]], tone: 'line', width: 2 };
}

/** A message flow: dashed, an open circle at its start, an open arrowhead at its end. */
export function laneMessageShapes(route) {
  const [[x0, y0], [x1, y1]] = route.points;
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const [ux, uy] = [(x1 - x0) / len, (y1 - y0) / len];
  const points = [[x0 + ux * 10, y0 + uy * 10], ...route.points.slice(1)];
  return [laneRing(x0 + ux * 5, y0 + uy * 5, 5, { tone: 'line', width: 1.5 }, 16), { t: 'line', points, ends: ['none', 'open'], dash: 'dashed', tone: 'line', width: 1.5, corner: 4 }];
}

/** The sequence flows (solid, a filled arrowhead; a default flow's slash; from a task, a conditional flow's mini-diamond) and the message flows. */
export function laneFlowShapes(flows, lines, ctx) {
  const seq = lines.seq.flatMap((route, k) => {
    const [kind, from] = [String(flows.seq[k].fields?.flow ?? '').toLowerCase(), ctx.steps.get(flows.seq[k].from)];
    const diamond = kind === 'conditional' && laneFamily(from) === 'activity';
    return [{ t: 'line', points: route.points, ends: [diamond ? 'odiamond' : 'none', 'arrow'], tone: 'line' }, ...(kind === 'default' ? [laneSlash(route.points)] : [])];
  });
  return [...seq, ...lines.msg.flatMap(laneMessageShapes)];
}
