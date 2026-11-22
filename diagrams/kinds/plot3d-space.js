/**
 * The 3D plot's space: scales, the view, the orthographic projection, the height colour map, and the edges of a
 * laid-out scene (which the pie chart shares). Imported by `plot3d.mjs`, whose `FUNCTIONS` and `CONSTANTS` carry these.
 */
import { TONES, TYPE, textWidth } from '../scene.js';
import { ticks } from '../layout.js';

/**
 * The box's size on screen, its height to its width, tick and label spacing, the legend's bar, contour levels, how far
 * a contour floor drops, how far in from the floor's edges (of its half-width) a contour's label may sit, a surface knot's radius.
 */
export const P3D_SIZE = { wide: 560, tall: 420, rise: 0.85, tick: 7, gap: 6, margin: 24, bar: 16, legend: 240, steps: 48, levels: 8, drop: 0.6, inner: 0.8, knot: 2 };

/** The default view: MATLAB's 3-D default (azimuth −37.5°, elevation 30°), the viewer off the low-x, low-y corner. */
export const P3D_VIEW = { yaw: 37.5, pitch: 30 };

/** The height colours, low to high: each a mix of two of the theme's tones. */
export const P3D_RAMP = [['ground', 'blue', 0.5], ['blue', 'blue', 0], ['violet', 'violet', 0], ['violet', 'ink', 0.65]];

/** A scale for some values: their range, pulled out to a round tick when that is within a tenth of it, and its ticks. */
export function p3dDomain(values) {
  let [low, high] = values.reduce(([a, b], v) => [Math.min(a, v), Math.max(b, v)], [Infinity, -Infinity]);
  if (low === high) [low, high] = [low - 1, high + 1];
  const marks = ticks(low, high, 5);
  const step = marks.length > 1 ? marks[1] - marks[0] : high - low;
  const [round, slack] = [(v) => Number(v.toPrecision(12)), (high - low) * 0.1];
  const [down, up] = [round(Math.floor(low / step + 1e-9) * step), round(Math.ceil(high / step - 1e-9) * step)];
  if (low - down <= slack) low = down;
  if (up - high <= slack) high = up;
  return { low, high, ticks: ticks(low, high, 5) };
}

/** A value on a scale, as a place along the box: -1 at its low end, 1 at its high end. */
export function p3dUnit(domain, value) {
  return ((value - domain.low) / (domain.high - domain.low)) * 2 - 1;
}

/** The view: yaw and pitch in degrees, as the cosines and sines the projection uses. */
export function p3dCamera(yaw, pitch) {
  const turn = ((Number.isFinite(Number(yaw)) ? Number(yaw) : P3D_VIEW.yaw) * Math.PI) / 180;
  const tilt = (Math.min(90, Math.max(0, Number.isFinite(Number(pitch)) ? Number(pitch) : P3D_VIEW.pitch)) * Math.PI) / 180;
  return { cy: Math.cos(turn), sy: Math.sin(turn), cp: Math.cos(tilt), sp: Math.sin(tilt) };
}

/** A point of the box (X, Y across the floor, Z up) on screen: [right, down, depth], depth growing away from the viewer. */
export function p3dProject(cam, [X, Y, Z]) {
  const back = X * cam.sy + Y * cam.cy;
  return [X * cam.cy - Y * cam.sy, -(back * cam.sp + Z * cam.cp), back * cam.cp - Z * cam.sp];
}

/** How many units on screen one unit of the box is: the whole box fits the plot's width and height. */
export function p3dScale(cam) {
  const h = P3D_SIZE.rise;
  const corners = [-1, 1].flatMap((X) => [-1, 1].flatMap((Y) => [-h, h].map((Z) => p3dProject(cam, [X, Y, Z]))));
  const span = (k) => Math.max(...corners.map((c) => c[k])) - Math.min(...corners.map((c) => c[k])) || 1;
  return Math.min(P3D_SIZE.wide / span(0), P3D_SIZE.tall / span(1));
}

/** A point of the box on screen, scaled: [x, y, depth]. */
export function p3dBox(model, X, Y, Z) {
  return p3dProject(model.cam, [X, Y, Z]).map((v) => v * model.scale);
}

/** A data point on screen: [x, y, depth]. */
export function p3dAt(model, x, y, z) {
  const { dom } = model;
  return p3dBox(model, p3dUnit(dom.x, x), p3dUnit(dom.y, y), p3dUnit(dom.z, z) * P3D_SIZE.rise);
}

/** A point of the data's floor on screen: x and y where they are, at the bottom of the box. */
export function p3dFloorAt(model, x, y) {
  return p3dBox(model, p3dUnit(model.dom.x, x), p3dUnit(model.dom.y, y), -P3D_SIZE.rise);
}

/** A #rrggbb colour as its red, green and blue, 0 to 255. */
export function p3dRgb(hex) {
  return [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
}

/** Two tones mixed: `t` of the way from a to b, as #rrggbb. */
export function p3dMix(a, b, t) {
  const [p, q] = [p3dRgb(a), p3dRgb(b)];
  return `#${p.map((v, k) => Math.round(v + (q[k] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** The ramp's colours, low to high: no channel of one falls below the one before it, so lightness only grows. */
export function p3dStops() {
  const stops = P3D_RAMP.map(([a, b, share]) => p3dRgb(p3dMix(TONES[a], TONES[b], share)));
  return stops.map((rgb, k) => `#${rgb.map((v, c) => Math.max(v, ...stops.slice(0, k).map((s) => s[c])).toString(16).padStart(2, '0')).join('')}`);
}

/** The colour for a height, `t` from 0 (lowest) to 1 (highest). */
export function p3dRamp(t) {
  const stops = p3dStops();
  const at = Math.min(1, Math.max(0, Number.isFinite(t) ? t : 0)) * (stops.length - 1);
  const k = Math.min(stops.length - 2, Math.floor(at));
  return p3dMix(stops[k], stops[k + 1], at - k);
}

/** The colour of a height on the colour scale (the data's own z range). */
export function p3dColour(model, z) {
  const { low, high } = model.dom.c;
  return p3dRamp((z - low) / (high - low));
}

/** The rectangle a text covers, near enough to tell overlaps. */
export function p3dRect(s) {
  const wide = textWidth(s.text, s.size ?? TYPE.text);
  const left = s.x - (s.anchor === 'end' ? wide : s.anchor === 'middle' ? wide / 2 : 0);
  return [left, s.y - (s.size ?? TYPE.text) * 0.8, left + wide, s.y + (s.size ?? TYPE.text) * 0.25];
}

/** The rectangle words on a plate cover, centred on a point: [left, top, right, bottom]. */
export function p3dPlateRect(text, [x, y]) {
  const half = (textWidth(text, TYPE.small) + 12) / 2;
  return [x - half, y - 11, x + half, y + 11];
}

/** The left, top, right and bottom edges of shapes laid out round (0, 0): runs of points, wedges, dots, swatches, plates and words. */
export function p3dEdges(shapes) {
  const boxes = shapes.map((s) => {
    if (s.points) return [0, 1].flatMap((k) => [Math.min(...s.points.map((p) => p[k])), Math.max(...s.points.map((p) => p[k]))]);
    if (s.t === 'plate') return [0, 2, 1, 3].map((k) => p3dPlateRect(s.text, [s.x, s.y])[k]);
    if (s.t === 'arc') return [s.cx - s.r, s.cx + s.r, s.cy - s.r, s.cy + s.r];
    if (s.t === 'dot') return [s.x - (s.r ?? 5), s.x + (s.r ?? 5), s.y - (s.r ?? 5), s.y + (s.r ?? 5)];
    if (s.t === 'area') return [s.x, s.x + s.w, s.y, s.y + s.h];
    const [x0, y0, x1, y1] = p3dRect(s);
    return [x0, x1, y0, y1];
  });
  const [x0, x1, y0, y1] = [0, 1, 2, 3].map((k) => boxes.map((b) => b[k]));
  return { left: Math.min(...x0), right: Math.max(...x1), top: Math.min(...y0), bottom: Math.max(...y1) };
}

/** A scene from shapes laid out round (0, 0): moved so their edges sit a margin in, and sized to them. */
export function p3dFit(shapes, margin) {
  const { left, top, right, bottom } = p3dEdges(shapes);
  const [dx, dy] = [margin - left, margin - top];
  const moved = shapes.map((s) => {
    if (s.points) return { ...s, points: s.points.map(([x, y]) => [x + dx, y + dy]) };
    if (s.t === 'arc') return { ...s, cx: s.cx + dx, cy: s.cy + dy };
    return { ...s, x: s.x + dx, y: s.y + dy };
  });
  return { w: Math.ceil(right - left + margin * 2), h: Math.ceil(bottom - top + margin * 2), shapes: moved };
}
