/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * The graph's edges, drawn as SVG under the nodes: a `parent` edge a solid
 * curve from the parent's right edge to the child's left, a `related` edge a
 * dashed curve, a `depends-on` edge an accent curve with an arrowhead at what
 * it depends on; a label on its curve - a chip, in the surface's colour, so
 * no line runs through its words - standing at the curve's middle, or the
 * nearest place along it where it touches no other label (`./labels.js`).
 * Under a selection the edges off its path dim. While a link is being drawn,
 * a dashed line runs from the node's right edge to the pointer (`drawDraft`),
 * over the nodes, in a layer of its own.
 */
import { svg } from '../dom.js';
import { NODE_HEIGHT, NODE_WIDTH, edgeLit, edgePath, edgePoint } from './layout.js';
import { mindCurve, mindRim, mindTaper } from './geometry.js';
import { placeLabels } from './labels.js';
import { matchesQuery } from './marks.js';

const PART = 'cloudcanvas-ui-graph';

function arrowDefs(g) {
  const marker = svg(g.doc, 'marker', { id: g.markerId, viewBox: '0 0 10 10', refX: 10, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
  marker.append(svg(g.doc, 'path', { d: 'M0,0 L10,5 L0,10 z', class: `${PART}-arrow` }));
  const defs = svg(g.doc, 'defs', {});
  defs.append(marker);
  return defs;
}

/** Whether an edge dims: off the selection's path, or with neither end matching the search. */
function dimmed(g, edge, emphasis) {
  const hits = g.searchHits;
  if (hits) return hits.matches.size > 0 && !(hits.path.has(edge.from) && hits.path.has(edge.to));
  if (emphasis && !edgeLit(edge, g.state.selectedId, emphasis)) return true;
  const label = (id) => g.byId.get(id)?.label ?? '';
  return !matchesQuery(label(edge.from), g.state.query) && !matchesQuery(label(edge.to), g.state.query);
}

const coords = ([x, y]) => Math.round(x * 10) / 10 + ' ' + Math.round(y * 10) / 10;

/** Organic hubs are capsules, not ellipses. Distribute exits over the rounded
 * side to avoid a common knot and keep incoming arrowheads clear of the face. */
function hubPort(box, side, toward) {
  const a = box.width / 2, b = box.height / 2, r = Math.min(a, b);
  const dy = .84 * b * Math.tanh((toward - box.y - b) / (100 + b));
  const cap = Math.max(0, Math.abs(dy) - (b - r));
  const dx = a - r + Math.sqrt(r * r - cap * cap);
  return [box.x + a + side * dx, box.y + b + dy];
}

function sides(a, b, underline, live) {
  const ay = a.y + a.height / 2;
  const by = b.y + b.height / 2;
  const sign = b.x + b.width / 2 >= a.x + a.width / 2 ? 1 : -1;
  function end(box, side, toward) {
    if (box.shape === 'ellipse') {
      if (live) return hubPort(box, side, toward);
      return mindRim({ ...box, w: box.width, h: box.height }, [0, toward], side);
    }
    const line = underline && box.shape === 'plain' && box.depth > 0;
    return [side > 0 ? box.x + box.width : box.x, box.y + box.height / (line ? 1 : 2)];
  }
  return [end(a, sign, by), end(b, -sign, ay)];
}

function ports(g, a, b, primary) {
  const horizontal = b.x >= a.x + a.width || a.x >= b.x + b.width;
  const vertical = b.y >= a.y + a.height || a.y >= b.y + b.height;
  const treeDown = g.state.layout === 'tree' && g.state.orientation === 'vertical';
  const below = vertical && (!horizontal || treeDown && primary);
  if (!below) return sides(a, b, primary && g.state.layout === 'organic', g.layoutCache?.live);
  const down = b.y > a.y;
  return [[a.x + a.width / 2, down ? a.y + a.height : a.y], [b.x + b.width / 2, down ? b.y : b.y + b.height]];
}

function bend(start, end, vertical, elbow) {
  const [x, y] = start, [u, v] = end;
  const mx = (x + u) / 2, my = (y + v) / 2;
  const path = vertical ? [[x, my], [u, my]] : [[mx, y], [mx, v]];
  if (elbow) return { d: 'M' + [start, ...path, end].map(coords).join(' L'), points: [start, ...path, end] };
  const flip = ([a, b]) => [b, a];
  const points = vertical ? mindCurve(flip(start), flip(end)).map(flip) : mindCurve(start, end);
  return { d: 'M' + coords(start) + ' C' + [...path, end].map(coords).join(' '), points };
}

function along(points, t) {
  const n = (points.length - 1) * t;
  const a = points[Math.floor(n)], b = points[Math.ceil(n)];
  const f = n - Math.floor(n);
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f };
}

function taper(points, to, live) {
  const path = points.slice();
  const start = live ? Math.max(1.5, 6 / 2 ** (to.depth - 1)) : to.depth === 1 ? 9 : to.depth === 2 ? 4 : 2.5;
  const end = to.depth === 1 ? 3 : live ? 1.5 : 1.8;
  const width = i => start + (end - start) * Math.min(1, i / (points.length - 1));
  if (to.shape === 'plain') {
    const [x, y] = path.at(-1);
    path.push([x < to.x + to.width / 2 ? to.x + to.width : to.x, y]);
  }
  return 'M' + mindTaper(path, width).map(coords).join(' L') + ' Z';
}

/** The lane outside this port can extend up or down until it reaches a different box. */
function lane(box, sign, boxes) {
  const x = sign > 0 ? box.r : box.l, y = (box.t + box.b) / 2;
  const outer = x + sign * 14;
  let top = -Infinity, bottom = Infinity;
  for (const other of boxes) {
    if (outer < other.l - 6 || outer > other.r + 6) continue;
    if (other.b + 6 <= y) top = Math.max(top, other.b + 6);
    else if (other.t - 6 >= y) bottom = Math.min(bottom, other.t - 6);
    else return null;
  }
  return { x, y, outer, top, bottom };
}

/** Find the nearest free strip spanning both ports, in one pass over the sorted obstacles. */
function corridor(a, b, boxes) {
  const low = Math.min(a.outer, b.outer), high = Math.max(a.outer, b.outer);
  const end = Math.min(a.bottom, b.bottom), middle = (a.y + b.y) / 2;
  let start = Math.max(a.top, b.top), best;
  function consider(until) {
    if (start > until) return;
    const y = Math.max(start, Math.min(middle, until));
    if (best == null || Math.abs(y - middle) < Math.abs(best - middle)) best = y;
  }
  for (const box of boxes) {
    if (box.l > high + 6 || box.r < low - 6 || box.b + 6 < start) continue;
    consider(Math.min(end, box.t - 6));
    start = Math.max(start, box.b + 6);
    if (start > end) break;
  }
  consider(end);
  if (best == null) return;
  const cost = high - low + Math.abs(a.y - best) + Math.abs(b.y - best);
  return { cost, points: [[a.x, a.y], [a.outer, a.y], [a.outer, best], [b.outer, best], [b.outer, b.y], [b.x, b.y]] };
}

function lanes(boxes, vertical) {
  const rect = ({ x, y, width, height }) => vertical ? { l: y, r: y + height, t: x, b: x + width }
    : { l: x, r: x + width, t: y, b: y + height };
  const walls = boxes.map(rect).sort((a, b) => a.t - b.t);
  const ports = box => [-1, 1].map(sign => lane(rect(box), sign, walls)).filter(Boolean);
  return (from, to, best) => {
    const targets = ports(to);
    for (const a of ports(from)) for (const b of targets) {
      const next = corridor(a, b, walls);
      if (next && (!best || next.cost < best.cost)) best = { ...next, vertical };
    }
    return best;
  };
}

/** Round turns inside the 6px clearance. Keep label positions on the long, clear part of the run. */
function rounded({ points, vertical }) {
  const path = vertical ? points.map(([x, y]) => [y, x]) : points;
  const step = (a, b) => a.map((x, i) => x + Math.sign(b[i] - x) * Math.min(4, Math.abs(b[i] - x) / 2));
  let d = 'M' + coords(path[0]);
  for (let i = 1; i < path.length - 1; i++) {
    const p = path[i];
    d += ' L' + coords(step(p, path[i - 1])) + ' Q' + coords(p) + ' ' + coords(step(p, path[i + 1]));
  }
  return { d: d + ' L' + coords(path.at(-1)), at: t => along(path, t) };
}

/** Only reroute when the natural curve would cross a topic. Both axes share one obstacle index per draw. */
function detours(g) {
  const boxes = [], moved = [];
  for (const id of g.visibleIds ?? g.positions.keys()) {
    const box = g.positions.get(id);
    boxes.push(box);
    if (box !== g.layoutCache.base.get(id)) moved.push(box);
  }
  if (g.center) boxes.push(g.center);
  let across, down;
  return (a, b, points, natural) => {
    const blocks = box => box !== a && box !== b && points.some(([x, y], i) => {
      const [u, v] = points[i + 1] ?? points[i];
      return Math.max(x, u) > box.x - 6 && Math.min(x, u) < box.x + box.width + 6
        && Math.max(y, v) > box.y - 6 && Math.min(y, v) < box.y + box.height + 6;
    });
    // A natural branch owns its channel. Only a displaced topic can occupy it.
    if (!(natural ? moved : boxes).some(blocks)) return;
    across ??= lanes(boxes, false);
    down ??= lanes(boxes, true);
    const best = down(a, b, across(a, b));
    return best && rounded(best);
  };
}

/** Keep links across two sides out of the centre, even though it has no model edge. */
function across(g, a, b) {
  if (g.state.layout !== 'organic') return null;
  const root = g.center ?? g.positions.get(g.forest.roots[0]);
  const left = box => box.x + box.width < root.x;
  const right = box => box.x > root.x + root.width;
  if (!(left(a) && right(b) || left(b) && right(a))) return null;
  const over = a.y + b.y < root.y * 2;
  const exit = box => [box.x + box.width / 2, over ? box.y : box.y + box.height];
  const p = exit(a), q = exit(b);
  const y = over ? Math.min(p[1], q[1], root.y) - 86 : Math.max(p[1], q[1], root.y + root.height) + 86;
  const d = 'M' + coords(p) + ' C' + [[p[0], y], [q[0], y], q].map(coords).join(' ');
  const at = t => ({ x: p[0] + (q[0] - p[0]) * t * t * (3 - 2 * t),
    y: p[1] * (1 - t) ** 3 + 3 * y * t * (1 - t) + q[1] * t ** 3 });
  return { d, at };
}

function route(g, a, b, primary, detour, natural = false) {
  if (!g.state.layout) return { d: edgePath(a, b).d, at: t => edgePoint(a, b, t) };
  const style = g.state.appearance?.connector ?? 'curve';
  const [p, q] = ports(g, a, b, primary);
  if (style === 'line') return detour?.(a, b, [p, q], natural)
    ?? { d: 'M' + coords(p) + ' L' + coords(q), at: t => along([p, q], t) };
  const cross = !detour && !primary && style === 'curve' && across(g, a, b);
  if (cross) return cross;
  const vertical = p[1] === a.y || p[1] === a.y + a.height && p[0] === a.x + a.width / 2;
  const curve = bend(p, q, vertical, style === 'elbow');
  const reroute = detour?.(a, b, curve.points, natural);
  if (reroute) return reroute;
  const tapered = primary && g.state.layout === 'organic' && style === 'curve' && !vertical;
  return { d: tapered ? taper(curve.points, b, g.layoutCache?.live) : curve.d, tapered, at: t => along(curve.points, t) };
}

/** An edge's curve, and when it has a label: the words, how it dims, and where along the curve a chip may stand. */
function edgeShapes(g, edge, emphasis, detour) {
  const from = g.positions.get(edge.from);
  const to = g.positions.get(edge.to);
  if (!from || !to) return null;
  const parent = edge.kind === 'parent';
  const primary = parent && g.forest.parent.get(edge.to) === edge.from;
  const { inward, base } = g.layoutCache ?? {};
  // Draw structural ink outward from the subject, even on the ancestors' side.
  // The stored edge keeps its direction. Never reverse a dependency arrow.
  const reverse = primary && inward?.get(edge.from) === edge.to;
  const branch = primary && (!inward || reverse || inward.get(edge.to) === edge.from);
  const natural = branch && base?.get(edge.from) === from && base.get(edge.to) === to;
  const outer = reverse ? from : to;
  const { d, at, tapered } = route(g, reverse ? to : from, outer, branch, detour, natural);
  const dim = dimmed(g, edge, emphasis) ? ' is-dim' : '';
  const extra = parent && !primary && g.state.layout ? ' is-cross' : tapered ? ' is-tapered' : '';
  const path = svg(g.doc, 'path', { d, class: `${PART}-edge is-${edge.kind}${dim}${extra}`, 'data-kind': edge.kind });
  if (g.state.layout) path.setAttribute('data-edge-id', edge.id);
  if (g.state.layout && primary) path.style.setProperty('--graph-branch', g.branchColor(outer));
  if (edge.kind === 'depends-on') path.setAttribute('marker-end', `url(#${g.markerId})`);
  return { path, label: edge.label ? { text: edge.label, dim, at } : null };
}

/** The chip of a label: a backing in the surface's colour, the words on it, both centred where the chip stands. */
function labelNode(g, { text, dim }, chip) {
  const group = svg(g.doc, 'g', { class: `${PART}-edge-label${dim}` });
  group.append(svg(g.doc, 'rect', { class: `${PART}-edge-label-back`, x: chip.x - chip.width / 2, y: chip.y - chip.height / 2, width: chip.width, height: chip.height, rx: 4 }));
  const words = svg(g.doc, 'text', { class: `${PART}-edge-label-text`, x: chip.x, y: chip.y, 'text-anchor': 'middle', 'dominant-baseline': 'central' });
  words.textContent = text;
  group.append(words);
  return group;
}

/** The neutral hub has no data-kind or edge ID; its guides never become relationships. */
function guides(g, detour) {
  if (!g.center || g.state.layout === 'network') return [];
  const roots = g.visibleIds ? g.forest.roots.filter(id => g.visibleIds.has(id)) : g.forest.roots;
  return roots.map(id => {
    const to = g.positions.get(id);
    const { d, tapered } = route(g, g.center, to, true, detour, g.layoutCache?.base.get(id) === to);
    const color = g.branchColor(to);
    return svg(g.doc, 'path', { d, class: `${PART}-guide`, fill: tapered ? color : 'none', opacity: 0.72,
      stroke: color, 'stroke-width': tapered ? 0.5 : 2 });
  });
}

function overview(g) {
  if (!g.overviewRows) return [];
  const groups = new Map();
  for (const { id } of g.overviewRows) {
    if (g.visibleIds.has(id)) continue;
    const box = g.positions.get(id);
    const color = g.state.selectedIds.has(id) ? 'var(--cc-accent, #2087ba)' : g.branchColor(box);
    if (!groups.has(color)) groups.set(color, []);
    groups.get(color).push(`M${coords([box.x, box.y])}h${box.width}v${box.height}h-${box.width}Z`);
  }
  return [...groups].map(([fill, runs]) => svg(g.doc, 'path', { d: runs.join(''), fill, opacity: 0.75, class: `${PART}-marks` }));
}

/** Keep in-window edges and a bounded fan towards offscreen branches at high-degree hubs. */
function displayedEdges(g) {
  if (!g.visibleIds) return g.state.edges;
  let outside = 80;
  return g.state.edges.filter(edge => {
    const from = g.visibleIds.has(edge.from);
    const to = g.visibleIds.has(edge.to);
    return from && to || (from || to) && !g.overviewRows && outside-- > 0;
  });
}

function obstacles(g) {
  if (!g.state.layout) return [];
  const boxes = g.visibleIds ? Array.from(g.visibleIds, id => g.positions.get(id)) : [...g.positions.values()];
  if (g.center) boxes.push(g.center);
  return boxes.map(({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2, width, height }));
}

/** Draw edges in model order. At distance keep directions and branch colors rather than unreadable labels. */
export function drawEdges(g, emphasis) {
  const detour = g.layoutCache?.live && !g.drag ? detours(g) : undefined;
  const shapes = displayedEdges(g).map(edge => edgeShapes(g, edge, emphasis, detour)).filter(Boolean);
  const labels = shapes.map(shape => shape.label).filter(Boolean);
  const wanted = g.visibleIds ? labels.slice(0, 80) : labels;
  const taken = wanted.length ? obstacles(g) : [];
  const chips = placeLabels(wanted, taken);
  const labelsToDraw = [];
  g.chips = [];
  for (const [i, chip] of chips.entries()) {
    if (detour && taken.some(box => Math.abs(chip.x - box.x) * 2 < chip.width + box.width
      && Math.abs(chip.y - box.y) * 2 < chip.height + box.height)) continue;
    g.chips.push(chip);
    taken.push(chip);
    labelsToDraw.push(labelNode(g, wanted[i], chip));
  }
  g.svg.replaceChildren(arrowDefs(g), ...guides(g, detour), ...shapes.map(shape => shape.path), ...overview(g),
    ...labelsToDraw);
}

/** The link in progress from node `fromId` to the world point `to`, or none when `to` is null. */
export function drawDraft(g, fromId, to) {
  if (to === null) {
    g.draft?.remove();
    g.draft = null;
    return;
  }
  const start = g.positions.get(fromId);
  if (!start) return;
  const side = g.state.layout && to.x < start.x + start.width / 2 ? -1 : 1;
  const sx = start.x + (side > 0 ? (start.width ?? NODE_WIDTH) : 0);
  const sy = start.y + (start.height ?? NODE_HEIGHT) / 2;
  const bend = side * Math.round(Math.max(24, Math.abs(to.x - sx) / 2));
  if (!g.draft) {
    g.draft = svg(g.doc, 'path', { class: `${PART}-draft` });
    g.overlay.append(g.draft);
  }
  g.draft.setAttribute('d', `M${sx} ${sy} C${sx + bend} ${sy} ${Math.round(to.x - bend)} ${Math.round(to.y)} ${Math.round(to.x)} ${Math.round(to.y)}`);
}
