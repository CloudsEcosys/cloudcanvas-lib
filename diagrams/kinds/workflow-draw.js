/**
 * Drawing a flowchart's parts once they stand where they go: a step's copies, a parallel-mode bar or an ellipsis, an
 * annotation and its dashed line, and each link in its ISO 5807 line symbol. Then the whole moved to start at (0, 0).
 */
import { TONES, TYPE, midOf, textWidth } from '../scene.js';
import { shifted } from '../layout.js';
import { wfCopies, wfFigure } from './workflow-shapes.js';
import { wfAt, wfReal } from './workflow-route.js';

/** A step's shapes: its copies back to front, a flat step's bar or dots, or an annotation. */
export function wfNodeShapes(ctx, node) {
  if (node.shape === 'annotation') return wfNoteShapes(ctx, node);
  if (node.flat) return wfFlatShapes(ctx, node);
  return wfCopies(node).flatMap((box, k, all) => wfFigure(node, box, k === all.length - 1));
}

/** A parallel-mode bar (two lines) or an ellipsis (three dots along the flow), and its name when it has one. */
export function wfFlatShapes(ctx, node) {
  const { frame } = ctx;
  const ref = node.item.card ? node.id : undefined;
  const { a, b, aw } = node.c;
  const [run, mid] = [aw - node.side, b + node.mid];
  const at = (pa, pb) => frame.pt(pa, pb);
  const shapes = node.shape === 'parallel'
    ? [-5, 5].map((d) => ({ t: 'poly', points: [at(a, mid + d), at(a + run, mid + d)], tone: node.tone, width: 2, ref }))
    : [-14, 0, 14].map((d) => ({ t: 'dot', ...wfXY(at(a + run / 2, mid + d)), r: 4, tone: node.tone, ref }));
  return node.label ? [...shapes, wfFlatName(ctx, node, run, mid)] : shapes;
}

/**
 * A flat step's name. Top down, a bar's stands over its middle on the side with fewer lines, moved past the line
 * that meets it there when that line would run through it; otherwise the name stands past the end of the run.
 */
export function wfFlatName(ctx, node, run, mid) {
  const { a } = node.c;
  const name = { t: 'text', text: node.label, size: TYPE.text };
  if (!node.over) return { ...name, ...(ctx.frame.down ? { x: a + run + 8, y: mid + 5, anchor: 'start' } : { x: mid, y: a + run + 20, anchor: 'middle' }) };
  const edge = mid + (node.over === 'before' ? -5 : 5);
  const ends = ctx.paths.map((path) => (node.over === 'before' ? path.at(-1) : path[0])).filter(([pa, pb]) => Math.abs(pb - edge) < 1.5 && pa > a - 1 && pa < a + run + 1);
  const [centre, half] = [a + run / 2, textWidth(node.label, TYPE.text) / 2];
  const hit = ends.map(([pa]) => pa).filter((pa) => Math.abs(pa - centre) < half + 10).sort((p, q) => Math.abs(p - centre) - Math.abs(q - centre))[0];
  const y = node.over === 'before' ? edge - 8 : edge + 8 + TYPE.text * 0.75;
  if (hit === undefined) return { ...name, x: centre, y, anchor: 'middle' };
  return hit + 10 + half * 2 <= a + run ? { ...name, x: hit + 10, y, anchor: 'start' } : { ...name, x: hit - 10, y, anchor: 'end' };
}

/** A point as { x, y }. */
export function wfXY([x, y]) {
  return { x, y };
}

/** An annotation: an open bracket facing its step, its words beside the bracket, and a dashed line from the step to it. */
export function wfNoteShapes(ctx, node) {
  const { x, y, w, h } = node.box;
  const ref = node.item.card ? node.id : undefined;
  const bracket = ctx.frame.down ? [[x + 10, y], [x, y], [x, y + h], [x + 10, y + h]] : [[x, y + 10], [x, y], [x + w, y], [x + w, y + 10]];
  const [tx, ty] = ctx.frame.down ? [x + 16, y + 6 + TYPE.text * 0.9] : [x + 6, y + 16 + TYPE.text * 0.9];
  const shapes = [{ t: 'poly', points: bracket, tone: node.tone, width: 2, ref }, { t: 'text', x: tx, y: ty, text: node.lines.join('\n'), size: TYPE.text }];
  const target = ctx.nodes.get(node.target);
  if (!target) return shapes;
  const from = wfAt(ctx, target, 'hi');
  const points = wfReal(ctx, [from, [node.c.a, from[1]]]);
  return [...shapes, { t: 'line', points, ends: ['none', 'none'], dash: 'dashed', tone: node.tone }];
}

/**
 * Where a line symbol's mark goes: on its longest run, at its middle, or else near its start or its end, wherever it
 * keeps clearest of the plate with the line's words (at `words`); `room` below 0 when no place keeps clear of it,
 * and then the mark stays at the middle and the words go aside (`wfAside`).
 */
export function wfMark(points, label, words = midOf(points)) {
  const lengths = points.slice(1).map((p, k) => Math.hypot(p[0] - points[k][0], p[1] - points[k][1]));
  const k = lengths.indexOf(Math.max(...lengths));
  const [[x0, y0], len] = [points[k], lengths[k] || 1];
  const u = [(points[k + 1][0] - x0) / len, (points[k + 1][1] - y0) / len];
  const along = (words[0] - x0) * u[0] + (words[1] - y0) * u[1];
  const half = Math.abs(u[0]) > 0.5 ? (textWidth(label, TYPE.small) + 12) / 2 : 11;
  const clear = (m) => (label ? Math.min(12, Math.abs(m - along) - half - 12) : 0);
  const best = [len / 2, 16, len - 26].reduce((one, each) => (clear(each) > clear(one) + 1 ? each : one));
  const m = clear(best) < 0 ? len / 2 : best;
  return { k, at: [x0 + u[0] * m, y0 + u[1] * m], u, room: clear(best) };
}

/** Where a line's words go when its run has no room for them beside its mark: over a run across, right of a run down. */
export function wfAside({ at: [x, y], u: [ux] }, text) {
  return Math.abs(ux) > 0.5 ? [x, y - 25] : [x + (textWidth(text, TYPE.small) + 12) / 2 + 14, y];
}

/**
 * Where a decision's words for a branch go (ISO 5807 9.2.2.4: the result beside the line it names): on a plate just
 * past the point where the branch leaves the diamond, on the first run with room for it, clear of the diamond's box
 * and of the other lines (`lines`, real points).
 */
export function wfExitAt(box, points, text, lines = []) {
  const w = textWidth(text, TYPE.small) + 12;
  const apart = (r, [[x0, y0], [x1, y1]]) => Math.max(x0, x1) < r.x - 2 || Math.min(x0, x1) > r.x + r.w + 2 || Math.max(y0, y1) < r.y - 2 || Math.min(y0, y1) > r.y + r.h + 2;
  const runs = lines.flatMap((line) => line.slice(1).map((p, k) => [line[k], p]));
  const off = ([x, y]) => x + w / 2 < box.x - 3 || x - w / 2 > box.x + box.w + 3 || y + 11 < box.y - 3 || y - 11 > box.y + box.h + 3;
  const clear = ([x, y]) => off([x, y]) && runs.every((run) => apart({ x: x - w / 2, y: y - 11, w, h: 22 }, run));
  for (let k = 0; k < points.length - 1; k += 1) {
    const [[x0, y0], [x1, y1]] = [points[k], points[k + 1]];
    const [len, half] = [Math.hypot(x1 - x0, y1 - y0), Math.abs(x1 - x0) > Math.abs(y1 - y0) ? w / 2 : 11];
    const last = len - half - 14;
    const spots = Array.from({ length: Math.max(0, Math.floor((last - half - 6) / 4) + 1) }, (_, n) => half + 6 + n * 4);
    const spot = spots.map((d) => [x0 + ((x1 - x0) * d) / len, y0 + ((y1 - y0) * d) / len]).find(clear);
    if (spot) return spot;
  }
  return midOf(points);
}

/** A communication link: the line with a zigzag across its longest run. */
export function wfBolt(points, { k, at: [x, y], u: [ux, uy] }) {
  const [vx, vy] = [-uy, ux];
  const p = (along, across) => [x + ux * along + vx * across, y + uy * along + vy * across];
  return [...points.slice(0, k + 1), p(-12, 0), p(4, 11), p(-4, -11), p(12, 0), ...points.slice(k + 1)];
}

/** A control transfer: an open triangle on the line, pointing the way control passes. */
export function wfTriangle({ at: [x, y], u: [ux, uy] }) {
  const [vx, vy] = [-uy, ux];
  const points = [[x + ux * 10, y + uy * 10], [x - ux * 8 + vx * 9, y - uy * 8 + vy * 9], [x - ux * 8 - vx * 9, y - uy * 8 - vy * 9]];
  return [{ t: 'poly', points, tone: TONES.panel, fill: 1, width: 0 }, { t: 'poly', points, tone: 'line', closed: true, width: 2 }];
}

/**
 * A link in its line symbol: a flow line, a dashed alternative, a control transfer or a communication link. No arrow
 * into an ellipsis. A decision's words stand at the branch's start; a communication link's at its middle, off the zigzag.
 */
export function wfLinkShapes(ctx, { link, points }) {
  const real = wfReal(ctx, points);
  const kind = String(link.fields?.line ?? 'flow').toLowerCase();
  const from = ctx.nodes.get(link.from);
  const end = ctx.nodes.get(link.to).shape === 'ellipsis' ? 'none' : 'arrow';
  const placed = Boolean(link.label) && (from.shape === 'diamond' || kind === 'comm');
  const others = ctx.paths.filter((path) => path !== points).map((path) => wfReal(ctx, path));
  const at = placed && from.shape === 'diamond' ? wfExitAt(from.box, real, link.label, others) : midOf(real);
  const words = placed ? [{ t: 'plate', ...wfXY(at), text: link.label }] : [];
  const line = { t: 'line', points: real, ends: ['none', end], ...(link.label && !placed ? { label: link.label } : {}) };
  if (kind === 'alternative') return [{ ...line, dash: 'dashed' }, ...words];
  if (kind !== 'comm' && kind !== 'control') return [line, ...words];
  const mark = wfMark(real, link.label, at);
  const [bare, said] = link.label ? wfSaid(line, words, mark, link.label) : [line, words];
  if (kind === 'control') return [bare, ...wfTriangle(mark), ...said];
  return [{ t: 'line', points: wfBolt(real, mark), ends: line.ends, corner: 0 }, ...said];
}

/** A marked line and its words: as they are, or, when its run has no room for both, the words moved aside on a plate. */
export function wfSaid(line, words, mark, text) {
  if (mark.room >= 0) return [line, words];
  return [Object.fromEntries(Object.entries(line).filter(([key]) => key !== 'label')), [{ t: 'plate', ...wfXY(wfAside(mark, text)), text }]];
}

/** How far a shape reaches: a box, a line with the plate of words at its middle, a polygon, a dot, a run of text. */
export function wfSpan(s) {
  const points = (list) => [Math.min(...list.map((p) => p[0])), Math.min(...list.map((p) => p[1])), Math.max(...list.map((p) => p[0])), Math.max(...list.map((p) => p[1]))];
  if (s.t === 'poly') return points(s.points);
  if (s.t === 'dot') return [s.x - s.r, s.y - s.r, s.x + s.r, s.y + s.r];
  if (s.t === 'plate') return [s.x - (textWidth(s.text, TYPE.small) + 12) / 2, s.y - 11, s.x + (textWidth(s.text, TYPE.small) + 12) / 2, s.y + 11];
  if (s.t === 'text') {
    const lines = String(s.text).split('\n');
    const wide = Math.max(...lines.map((line) => textWidth(line, s.size)));
    const x0 = s.anchor === 'middle' ? s.x - wide / 2 : s.anchor === 'end' ? s.x - wide : s.x;
    return [x0, s.y - s.size, x0 + wide, s.y + (lines.length - 1) * s.size * TYPE.line + s.size * 0.3];
  }
  if (s.t !== 'line') return [s.x, s.y, s.x + s.w, s.y + s.h];
  const [mx, my] = midOf(s.points);
  const [half, tall] = s.label ? [(textWidth(s.label, TYPE.small) + 12) / 2, 11] : [0, 0];
  const [x0, y0, x1, y1] = points(s.points);
  return [Math.min(x0, mx - half), Math.min(y0, my - tall), Math.max(x1, mx + half), Math.max(y1, my + tall)];
}

/** The scene: every shape moved so the drawing starts at (0, 0), sized to hold it and its words, with a margin. */
export function wfPlaced(shapes) {
  const spans = shapes.map(wfSpan);
  const [x0, y0] = [Math.min(...spans.map((s) => s[0])), Math.min(...spans.map((s) => s[1]))];
  const [x1, y1] = [Math.max(...spans.map((s) => s[2])), Math.max(...spans.map((s) => s[3]))];
  return { w: Math.ceil(x1 - x0 + TYPE.text), h: Math.ceil(y1 - y0 + TYPE.text), shapes: shifted(shapes, -x0, -y0) };
}

export const FUNCTIONS = [wfNodeShapes, wfFlatShapes, wfFlatName, wfXY, wfNoteShapes, wfMark, wfAside, wfExitAt, wfBolt, wfTriangle, wfLinkShapes, wfSaid, wfSpan, wfPlaced];

export const CONSTANTS = {};
