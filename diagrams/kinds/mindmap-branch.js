/**
 * The mind map's marks in the radiant (Buzan) style: each idea's words printed on its branch, the branch a curve
 * that tapers from thick near the centre (where it starts under the centre's rim) to thin at the tips and runs on
 * under the words; a code (marker) before an idea's words; and cross-links, dashed arrows with their words: round
 * the edge of the map between ideas on one side, over (or under) the centre between the two sides.
 */
import { TYPE, textWidth, wrap } from '../scene.js';

/**
 * Branch widths by depth (where it leaves, where its words start, where they end); how far in from the centre's rim
 * a main branch's thick end starts; a marker's radius and room; a cross-link's way out past the edge, its bends, and how far
 * its arch clears the centre.
 */
const MIND_TAPER = { widths: [[14, 5, 4], [4, 3, 2.5], [2.5, 2, 2]], tuck: 4, marker: 12, room: 32, bow: 44, corner: 30, arch: 30 };

/** The size of an idea's words: a main branch's larger, the rest at title size, all legible far out. */
const MIND_SIZES = { main: 22, idea: 18 };

/** The codes an idea may carry, each a mark on a dot of its own tone. */
const MIND_MARKERS = {
  1: { mark: '1', tone: 'red' }, 2: { mark: '2', tone: 'amber' }, 3: { mark: '3', tone: 'blue' },
  done: { mark: '✓', tone: 'green' }, question: { mark: '?', tone: 'violet' }, star: { mark: '★', tone: 'amber' }, warning: { mark: '!', tone: 'red' }
};

/** Points along a smooth curve from one point to another, leaving and arriving level. */
export function mindCurve([x0, y0], [x1, y1]) {
  const mid = (x0 + x1) / 2;
  const at = (t) => {
    const [a, b, c, d] = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3];
    return [Math.round((a * x0 + (b + c) * mid + d * x1) * 10) / 10, Math.round(((a + b) * y0 + (c + d) * y1) * 10) / 10];
  };
  return Array.from({ length: 17 }, (_, k) => at(k / 16));
}

/** Where a main branch leaves the centre: on the ellipse's rim, on its side, a little toward the branch's height. */
export function mindRim(root, [, ty], sign) {
  const [cx, cy, a, b] = [root.x + root.w / 2, root.y + root.h / 2, root.w / 2, root.h / 2];
  const dy = Math.max(-b * 0.6, Math.min(b * 0.6, (ty - cy) * 0.3));
  return [cx + sign * a * Math.sqrt(1 - (dy / b) ** 2), cy + dy];
}

/** Where a main branch starts: under the centre's rim, far enough in that both corners of its thick end stay under it. */
export function mindRoot(root, [, y], sign) {
  const [cx, cy, a, b] = [root.x + root.w / 2, root.y + root.h / 2, root.w / 2, root.h / 2];
  const corner = Math.min(b, Math.abs(y - cy) + MIND_TAPER.widths[0][0] / 2);
  return [cx + sign * (a * Math.sqrt(1 - (corner / b) ** 2) - MIND_TAPER.tuck), y];
}

/** An idea's words on its branch: larger and bolder on a main branch, room before them for a marker. */
export function mindWords(title, depth, marker) {
  const size = depth === 1 ? MIND_SIZES.main : MIND_SIZES.idea;
  const lines = wrap(title, size * 11, size, 2);
  const room = MIND_MARKERS[marker] ? MIND_TAPER.room : 0;
  const wide = Math.max(...lines.map((line) => textWidth(line, size)));
  return { w: Math.round(wide + 18 + room), h: Math.round(lines.length * size * TYPE.line + 8), shape: 'words', title: lines.join('\n'), size, room, marker };
}

/** A filled outline around a run of points, as wide at each point as `widthAt(k)` says. */
export function mindTaper(points, widthAt) {
  const normal = (k) => {
    const [a, b] = [points[Math.max(0, k - 1)], points[Math.min(points.length - 1, k + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  const side = (sign) => points.map(([x, y], k) => {
    const [nx, ny] = normal(k);
    const half = (sign * widthAt(k)) / 2;
    return [Math.round((x + nx * half) * 10) / 10, Math.round((y + ny * half) * 10) / 10];
  });
  return [...side(1), ...side(-1).reverse()];
}

/** The branch into an idea: from its parent's line end (or from under the centre's rim), curving to run on under its words, tapering. */
export function mindBranch(up, down, tone, ref) {
  const [inner, outer] = down.sign > 0 ? [down.x, down.x + down.w] : [down.x + down.w, down.x];
  const line = down.y + down.h;
  const start = up.depth === 0 ? mindRoot(up, mindRim(up, [inner, line], down.sign), down.sign) : [up.sign > 0 ? up.x + up.w : up.x, up.y + up.h];
  const points = [...mindCurve(start, [inner, line]), [outer, line]];
  const [w0, w1, w2] = MIND_TAPER.widths[Math.min(2, down.depth - 1)];
  const widthAt = (k) => (k < points.length - 1 ? w0 + ((w1 - w0) * k) / (points.length - 2) : w2);
  return { t: 'poly', points: mindTaper(points, widthAt), tone, fill: 1, width: 0.5, ref };
}

/** An idea's words over its branch, and its marker before them (to their left, on either side of the map). */
export function mindLabel(box, look, tone) {
  const lines = look.title.split('\n');
  const first = box.y + box.h - 7 - (lines.length - 1) * look.size * TYPE.line;
  const out = [{ t: 'text', x: box.x + (box.w + look.room) / 2, y: first, text: look.title, size: look.size, weight: box.depth === 1 ? 700 : 600, anchor: 'middle', ...(box.depth === 1 ? { tone } : {}) }];
  const marker = MIND_MARKERS[look.marker];
  if (!marker) return out;
  return [...out, ...mindMarker(box.x + 6 + MIND_TAPER.marker, box.y + box.h - 7 - look.size * 0.35, marker)];
}

/** A marker: its mark on a dot of its tone. */
export function mindMarker(x, y, marker) {
  return [
    { t: 'dot', x, y, r: MIND_TAPER.marker, tone: marker.tone, ring: true },
    { t: 'text', x, y: y + TYPE.text * 0.36, text: marker.mark, size: TYPE.text, weight: 700, anchor: 'middle', tone: 'ground' }
  ];
}

/**
 * A cross-link between two ideas on one side: out from the ends of both ideas' lines (the outer sides of their
 * boxes, when `boxed`) past that side's furthest reach, and between them there. Runs at right angles, its bends
 * rounded wide (`MIND_TAPER.corner`).
 */
export function mindCross(a, b, edges, boxed) {
  const end = (box) => [box.sign >= 0 ? box.x + box.w : box.x, box.y + (boxed ? box.h / 2 : box.h)];
  const out = (box) => (box.sign >= 0 ? edges.right + MIND_TAPER.bow : edges.left - MIND_TAPER.bow);
  const [p, q] = [end(a), end(b)];
  return [p, [out(a), p[1]], [out(b), q[1]], q];
}

/**
 * An arch from point p to point q round the centre, over its top (or under its bottom), its highest point `lift`
 * clear of it; its bends pull `pull` of the way from the ends toward the centre's sides. @returns points along it
 */
export function mindArch(p, q, root, { over, lift, pull }) {
  const apex = over ? root.y - lift : root.y + root.h + lift;
  const y = (8 * apex - p[1] - q[1]) / 6;
  const side = (from, x) => from[0] + (x - from[0]) * pull;
  const [near, far] = p[0] < q[0] ? [root.x, root.x + root.w] : [root.x + root.w, root.x];
  const bends = [p, [side(p, near), y], [side(q, far), y], q];
  const at = (t) => bends.reduce((sum, [x0, y0], k) => {
    const weight = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3][k];
    return [sum[0] + weight * x0, sum[1] + weight * y0];
  }, [0, 0]).map((v) => Math.round(v * 10) / 10);
  return Array.from({ length: 49 }, (_, k) => at(k / 48));
}

/** How many ideas an arch runs into (not its own two; the centre by its ellipse), then how long it is, in thousands. */
export function mindArchCost(points, boxes, ends) {
  const hit = (box) => points.some(([x, y]) => {
    if (box.depth === 0) return ((x - box.x - box.w / 2) / (box.w / 2 + 8)) ** 2 + ((y - box.y - box.h / 2) / (box.h / 2 + 8)) ** 2 < 1;
    return x > box.x - 4 && x < box.x + box.w + 4 && y > box.y - 4 && y < box.y + box.h + 4;
  });
  const length = points.slice(1).reduce((sum, [x, y], k) => sum + Math.hypot(x - points[k][0], y - points[k][1]), 0);
  return boxes.filter((box) => !ends.includes(box) && hit(box)).length + length / 1000;
}

/**
 * A cross-link between the two sides: an arch over the centre (under it, when both ideas stand low) from beside
 * one idea's words to beside the other's, at their inner ends (else from their top or bottom corners there); of the
 * arches tried, the one that runs into fewest ideas.
 */
export function mindArchOf(a, b, boxes) {
  const root = boxes.find((box) => box.depth === 0);
  const over = a.y + a.h / 2 + b.y + b.h / 2 < 2 * (root.y + root.h / 2);
  const end = (box, gap, rim) => [box.sign > 0 ? box.x - gap : box.x + box.w + gap, rim ? (over ? box.y : box.y + box.h) : box.y + box.h / 2];
  const tried = [false, true].flatMap((rim) => [30, 60, 90].flatMap((lift) => [1, 0.6, 0.2].map((pull) => {
    const points = mindArch(end(a, 0, rim), end(b, 6, rim), root, { over, lift, pull });
    return { points, cost: mindArchCost(points, boxes, [a, b]) + (rim ? 0.5 : 0) };
  })));
  return tried.reduce((best, one) => (one.cost < best.cost ? one : best)).points;
}

/** Every cross-link: a dashed arrow in muted ink, its words on a plate at its middle; an arch keeps clear of boxes' markers too (`marked`, their ids). */
export function mindCrossLines(cross, at, boxed, marked = []) {
  const r = MIND_TAPER.marker;
  const dots = boxed ? marked.filter((id) => at.has(id)).map((id) => ({ x: at.get(id).x - r, y: at.get(id).y - r, w: 2 * r, h: 2 * r, depth: -1 })) : [];
  const boxes = [...at.values()];
  const edges = {
    left: Math.min(...boxes.map((box) => box.x)), right: Math.max(...boxes.map((box) => box.x + box.w)),
    top: Math.min(...boxes.map((box) => box.y)), bottom: Math.max(...boxes.map((box) => box.y + box.h))
  };
  return cross.filter((link) => at.has(link.from) && at.has(link.to)).map((link) => {
    const [a, b] = [at.get(link.from), at.get(link.to)];
    const arch = a.sign * b.sign < 0;
    const points = arch ? mindArchOf(a, b, [...boxes, ...dots]) : mindCross(a, b, edges, boxed);
    return { t: 'line', points, ...(arch ? { curve: true } : { corner: MIND_TAPER.corner }), dash: 'dashed', tone: 'muted', ends: ['none', 'arrow'], ...(link.label ? { label: link.label } : {}) };
  });
}

export { MIND_TAPER, MIND_MARKERS, MIND_SIZES };
