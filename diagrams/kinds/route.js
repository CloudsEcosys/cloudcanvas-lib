/**
 * Right-angle routing and label placement the swimlane and block kinds share: whether a run of segments keeps clear of
 * boxes, the upright runs in each gap between columns set side by side in the order that crosses fewest, a line's
 * words placed on a plate where they read clear, and a scene sized to hold its plates. No kinds of its own.
 *
 * A route is `{ points, ups }`: its points at right angles, and `ups`, its upright runs that stand in a gap between
 * columns, each `{ gap, k }` (the run from `points[k]` to `points[k + 1]`, with a level run on either side of it).
 */
import { midOf, TYPE, textWidth } from '../scene.js';
import { sceneOf } from '../layout.js';

/** A plate as the renderer draws one: its words' margin and its height; the steps along a run a label tries, middle first. */
const ROUTE_PLATE = { pad: 12, h: 22, tries: [0.5, 0.3, 0.7, 0.4, 0.6, 0.2, 0.8, 0.1, 0.9, 0, 1] };

export const CONSTANTS = { ROUTE_PLATE };

/** The size of the plate a line's words stand on. */
export function routePlateSize(text) {
  return { w: textWidth(text, TYPE.small) + ROUTE_PLATE.pad, h: ROUTE_PLATE.h };
}

/** Whether a run of right-angled segments keeps `m` clear of every box given. */
export function routeClear(points, boxes, m) {
  return points.slice(1).every(([x1, y1], k) => {
    const [x0, y0] = points[k];
    return !boxes.some((b) => Math.max(x0, x1) > b.x - m && Math.min(x0, x1) < b.x + b.w + m && Math.max(y0, y1) > b.y - m && Math.min(y0, y1) < b.y + b.h + m);
  });
}

/** An upright run of a path: its two ends, and to which side the level run at each end goes (-1 left, 1 right). */
export function routeUpright(points, k, order) {
  const [prev, top, bottom, next] = [points[k - 1], points[k], points[k + 1], points[k + 2]];
  return { points, k, order, y0: top[1], y1: bottom[1], ends: [[top[1], Math.sign(prev[0] - top[0])], [bottom[1], Math.sign(next[0] - bottom[0])]] };
}

/** How many times two upright runs would cross (or run along) each other's level runs, with `p` standing left of `q`. */
export function routeCrossings(p, q) {
  const inside = (y, s) => y > Math.min(s.y0, s.y1) + 0.5 && y < Math.max(s.y0, s.y1) - 0.5;
  const along = p.ends.filter(([y, side]) => side > 0 && q.ends.some(([v, other]) => other < 0 && Math.abs(v - y) < 0.5)).length;
  return p.ends.filter(([y, side]) => side > 0 && inside(y, q)).length + q.ends.filter(([y, side]) => side < 0 && inside(y, p)).length + 2 * along;
}

/** The upright runs in each gap set side by side, `track` apart, in the order that crosses fewest. */
export function routeTracks(routes, track) {
  const gaps = new Map();
  routes.forEach((route, r) => route.ups.forEach(({ gap, k }) => gaps.set(gap, [...(gaps.get(gap) ?? []), routeUpright(route.points, k, r * 8 + k)])));
  for (const list of gaps.values()) {
    list.sort((p, q) => routeCrossings(p, q) - routeCrossings(q, p) || p.order - q.order);
    list.forEach((up, i) => [up.points[up.k], up.points[up.k + 1]].forEach((point) => { point[0] += (i - (list.length - 1) / 2) * track; }));
  }
}

/**
 * The places along a line where a plate `size` could stand on it, `m` clear of its bends and its arrowhead: on each
 * run, middle first. `order` 'near' tries the runs from the line's start; 'long' tries the longest first; 'start' as
 * 'near', but on the first run nearest the start first.
 */
export function routeSpots(points, size, m, order) {
  const length = ([[x0, y0], [x1, y1]]) => Math.hypot(x1 - x0, y1 - y0);
  const runs = points.slice(1).map((end, k) => [points[k], end, k]);
  if (order === 'long') runs.sort((p, q) => length(q) - length(p));
  return runs.flatMap(([[x0, y0], [x1, y1], k]) => {
    const [len, half] = [Math.hypot(x1 - x0, y1 - y0), (y0 === y1 ? size.w / 2 : size.h / 2) + m];
    const room = len - 2 * half - (k === points.length - 2 ? 16 : 0);
    const tries = order === 'start' && k === 0 ? [...ROUTE_PLATE.tries].sort((p, q) => p - q) : ROUTE_PLATE.tries;
    return room < 0 ? [] : tries.map((t) => [x0 + ((x1 - x0) * (half + room * t)) / len, y0 + ((y1 - y0) * (half + room * t)) / len]);
  });
}

/**
 * A line's words on a plate where they read clear: on one of its own runs, off every other line, box and plate given
 * (the renderer's own label stands at a line's middle, which may sit on a neighbouring line), twice `m` off other lines
 * where it can be (`order` 'start': the nearest spot `m` off). The plate placed is added to `placed`. `opts`: `m` the
 * clearance, `order` as `routeSpots` takes it, `tone` the plate's.
 */
export function routeLabel(points, text, others, boxes, placed, { m = 6, order = 'near', tone = 'line' } = {}) {
  const size = routePlateSize(text);
  const near = (r, b, n) => r.x < b.x + b.w + n && r.x + r.w > b.x - n && r.y < b.y + b.h + n && r.y + r.h > b.y - n;
  const free = (n) => ([x, y]) => {
    const r = { x: x - size.w / 2, y: y - size.h / 2, ...size };
    return ![...boxes, ...placed].some((b) => near(r, b, m)) && others.every((line) => routeClear(line, [{ x: r.x - n, y: r.y - n, w: size.w + 2 * n, h: size.h + 2 * n }], m));
  };
  const spots = routeSpots(points, size, m, order);
  const tests = (order === 'start' ? [m, 1] : [2 * m, m, 1]).map(free);
  const [x, y] = tests.reduce((spot, test) => spot ?? spots.find(test), undefined) ?? midOf(points);
  placed.push({ x: x - size.w / 2, y: y - size.h / 2, ...size });
  return { t: 'plate', x, y, text, tone };
}

/** The box a plate covers, from its middle. */
export function routePlateBox(plate) {
  const size = routePlateSize(plate.text);
  return { x: plate.x - size.w / 2, y: plate.y - size.h / 2, ...size };
}

/** A scene sized to hold its shapes, plates whole (the base sizes a plate by its middle alone). */
export function routeScene(shapes, margin) {
  const scene = sceneOf(shapes, margin);
  const plates = shapes.filter((s) => s.t === 'plate').map(routePlateBox);
  return { ...scene, w: Math.ceil(Math.max(scene.w, ...plates.map((b) => b.x + b.w + margin))), h: Math.ceil(Math.max(scene.h, ...plates.map((b) => b.y + b.h + margin))) };
}

export const FUNCTIONS = [routePlateSize, routeClear, routeUpright, routeCrossings, routeTracks, routeSpots, routeLabel, routePlateBox, routeScene];
export const KINDS = [];
