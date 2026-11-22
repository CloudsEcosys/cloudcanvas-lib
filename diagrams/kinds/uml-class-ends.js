/**
 * UML class diagram, the ends of its relationships (UML 2.5.1, 11.5.4): an open arrowhead on a navigable end, a small
 * x on a non-navigable one, nothing where navigability is not said; the multiplicity and the end's name by it, one
 * each side of the line; a qualifier's box between the line and its class; the triangle that says which way an
 * association's name reads; and the dashed line from an association class to its association.
 */
import { TYPE, midOf, textWidth } from '../scene.js';
import { fieldOf, sideOf } from '../layout.js';
import { UCLS_SHAPE_CONSTANTS, uclsYes } from './uml-class-shape.js';
import { uclsQualSize } from './uml-class-layout.js';

const { UCLS_WORDS } = UCLS_SHAPE_CONSTANTS;

/** The relationships whose ends are association ends, so navigability, ends' names and qualifiers apply. */
const UCLS_ASSOCIATIONS = ['association', 'aggregation', 'composition'];

/** Whether an association's end is navigable, non-navigable or unspecified; `navigable: true` says its `to` end is navigable. */
export function uclsNav(link, side) {
  const said = String(fieldOf(link, `${side}Nav`, '')).trim().toLowerCase();
  if (['navigable', 'non-navigable', 'unspecified'].includes(said)) return said;
  return side === 'to' && uclsYes(fieldOf(link, 'navigable', false)) ? 'navigable' : 'unspecified';
}

/** The marks at a relationship's two ends: its kind's, with an open arrowhead on each navigable association end that has no diamond. */
export function uclsEnds(rel, link, base) {
  if (!UCLS_ASSOCIATIONS.includes(rel)) return base;
  return base.map((mark, k) => (mark === 'none' && uclsNav(link, k ? 'to' : 'from') === 'navigable' ? 'open' : mark));
}

/** The unit step from p toward q. */
export function uclsUnit([px, py], [qx, qy]) {
  const l = Math.hypot(qx - px, qy - py) || 1;
  return [(qx - px) / l, (qy - py) / l];
}

/** A small x across the line near its end at p (the line running on to q), past a diamond when there is one there. */
export function uclsCross(p, q, past) {
  const [ux, uy] = uclsUnit(p, q);
  const [cx, cy] = [p[0] + ux * past, p[1] + uy * past];
  const arm = (a, b) => ({ t: 'line', points: [[cx - a * 6, cy - b * 6], [cx + a * 6, cy + b * 6]], tone: 'line', corner: 0 });
  return [arm((ux - uy) / Math.SQRT2, (uy + ux) / Math.SQRT2), arm((ux + uy) / Math.SQRT2, (uy - ux) / Math.SQRT2)];
}

/** A qualifier: its box against the class at the line's end p (the line running on to q), its attributes one to a line, and where the line now ends. */
export function uclsQualifier(value, p, q) {
  const size = uclsQualSize(value);
  if (!size.w) return { at: p, shapes: [] };
  const [ux, uy] = uclsUnit(p, q);
  const across = Math.abs(ux) >= Math.abs(uy);
  const x = across ? (ux > 0 ? p[0] : p[0] - size.w) : p[0] - size.w / 2;
  const y = across ? p[1] - size.h / 2 : uy > 0 ? p[1] : p[1] - size.h;
  const at = across ? [p[0] + Math.sign(ux) * size.w, p[1]] : [p[0], p[1] + Math.sign(uy) * size.h];
  const words = size.lines.map((line, k) => ({ t: 'text', x: x + size.w / 2, y: y + 6 + TYPE.text * 0.95 + k * TYPE.text * TYPE.line, text: line, size: TYPE.text, anchor: 'middle' }));
  return { at, shapes: [{ t: 'box', x, y, w: size.w, h: size.h, title: '', tone: 'line' }, ...words] };
}

/**
 * Words by the end of a line at p (the line running on to q): a multiplicity above a level run or on the `lean` side
 * of an upright one; an end's name (`other`) below it, or on the other side.
 */
export function uclsMark(value, [px, py], [qx, qy], lean = 1, other = false) {
  const text = String(value ?? '').trim();
  if (!text) return [];
  if (Math.abs(qx - px) >= Math.abs(qy - py)) return [{ t: 'text', x: px + Math.sign(qx - px) * 8, y: py + (other ? 23 : -12), text, size: UCLS_WORDS, anchor: qx > px ? 'start' : 'end' }];
  const side = other ? -lean : lean;
  return [{ t: 'text', x: px + side * 10, y: py + (qy > py ? 24 : -9), text, size: UCLS_WORDS, anchor: side > 0 ? 'start' : 'end' }];
}

/** Everything at one end of a relationship: its multiplicity, its name, and the x of a non-navigable end. */
export function uclsEndMarks(link, rel, side, [p, q], lean, mark) {
  const words = [...uclsMark(fieldOf(link, `${side}Mult`), p, q, lean), ...uclsMark(fieldOf(link, `${side}Role`), p, q, lean, true)];
  const cross = UCLS_ASSOCIATIONS.includes(rel) && uclsNav(link, side) === 'non-navigable' ? uclsCross(p, q, ['diamond', 'odiamond'].includes(mark) ? 30 : 12) : [];
  return [...words, ...cross];
}

/** The triangle that says which way an association reads, pointing along the run its name stands on: toward `to`, or back. */
export function uclsGlyph(points, reading) {
  const way = String(reading ?? '').trim().toLowerCase();
  if (!['forward', 'backward'].includes(way)) return '';
  const lengths = points.slice(1).map((p, k) => Math.hypot(p[0] - points[k][0], p[1] - points[k][1]));
  let [left, k] = [lengths.reduce((a, b) => a + b, 0) / 2, 0];
  while (k < lengths.length - 1 && left > lengths[k]) [left, k] = [left - lengths[k], k + 1];
  const sign = way === 'forward' ? 1 : -1;
  const [dx, dy] = [(points[k + 1][0] - points[k][0]) * sign, (points[k + 1][1] - points[k][1]) * sign];
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? '▶' : '◀';
  return dy > 0 ? '▼' : '▲';
}

/**
 * An association class's dashed line to its association: straight down from the run above the row it stands in
 * between its ends; else from the middle of the association to the class's nearest side.
 */
export function uclsJoin(points, box) {
  const cx = box.x + box.w / 2;
  const runs = points.slice(1).map((p, k) => [points[k], p]).filter(([a, b]) => a[1] === b[1] && Math.min(a[0], b[0]) < cx && Math.max(a[0], b[0]) > cx && a[1] < box.y);
  if (runs.length) return { t: 'line', points: [[cx, runs[0][0][1]], [cx, box.y]], dash: 'dashed', tone: 'line', corner: 0 };
  const mid = midOf(points);
  return { t: 'line', points: [mid, sideOf(box, mid)], dash: 'dashed', tone: 'line', corner: 0 };
}

/** A line's words on a dark plate centred on a point, edged so it reads as the line's: at the adornments' size, over whatever runs under it. */
export function uclsPlate(text, [x, y]) {
  const w = textWidth(text, UCLS_WORDS) + 14;
  const box = { x: x - w / 2, y: y - 13, w, h: 26, r: 5 };
  return [{ t: 'area', ...box, tone: 'ground', fill: 1, stroke: false }, { t: 'area', ...box, tone: 'edge', fill: 0 }, { t: 'text', x, y: y + 6, text, size: UCLS_WORDS, anchor: 'middle' }];
}

/** How wide words stand from their anchor, for the reach of a package's frame. */
export function uclsSpan(s) {
  const w = textWidth(s.text, s.size ?? TYPE.text);
  const left = s.anchor === 'end' ? s.x - w : s.anchor === 'middle' ? s.x - w / 2 : s.x;
  return { x0: left, x1: left + w, y0: s.y - (s.size ?? TYPE.text), y1: s.y + 4 };
}

export const UCLS_ENDS_FUNCTIONS = [uclsNav, uclsEnds, uclsUnit, uclsCross, uclsQualifier, uclsMark, uclsEndMarks, uclsGlyph, uclsJoin, uclsPlate, uclsSpan];

export const UCLS_ENDS_CONSTANTS = { UCLS_ASSOCIATIONS };
