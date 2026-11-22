/**
 * 3D plot: points in three dimensions, seen from an angle. Each item is a point with `x`, `y` and `z` (z is up).
 * view 'scatter' draws each point with a line dropped to the floor; on an x–y grid, view 'surface' joins the items into
 * facets and view 'wireframe' into the grid's lines only, both coloured by height on a sequential colour map whose
 * lightness only grows with z, with a colour bar for it. `contours` projects contour lines of z onto the floor, the
 * floor dropped below the data to leave room for them (as Matplotlib's `contour(zdir='z', offset=…)` and MATLAB's
 * `surfc` do), each level's value on a plate on its line where the surface leaves room, and a note under the plot
 * saying the levels, why the floor is low and that the surface hides part of the lines; the z axis keeps to the data's
 * range. `yaw` turns the plot about its upright axis and `pitch` tilts it toward the viewer (degrees; the default
 * is MATLAB's 3-D view, azimuth −37.5°, elevation 30°). The projection is orthographic, so equal lengths stay equal at
 * any depth, and nearer shapes are drawn over farther ones. The three far faces of the box carry a grid at the ticks;
 * the near edges of the floor carry the x and y axes, a side edge the z axis, each titled with its unit.
 */
import { TYPE, textWidth, wrap } from '../scene.js';
import { label, numberOf } from '../layout.js';
import {
  P3D_RAMP, P3D_SIZE, P3D_VIEW, p3dAt, p3dBox, p3dCamera, p3dColour, p3dDomain, p3dEdges, p3dFit, p3dFloorAt, p3dMix, p3dPlateRect, p3dProject, p3dRamp,
  p3dRect, p3dRgb, p3dScale, p3dStops, p3dUnit
} from './plot3d-space.js';
import {
  p3dCells, p3dChain, p3dClearOf, p3dContours, p3dCross, p3dDepth, p3dFacet, p3dFollow, p3dGrid, p3dIndexLevels, p3dInside, p3dKnot, p3dLevelLabels, p3dLevelPlaces,
  p3dLevelRuns, p3dLevels, p3dSurface, p3dSurfaceShapes, p3dWire
} from './plot3d-grid.js';

/** The views there are. */
const P3D_VIEWS = ['scatter', 'surface', 'wireframe'];

/** An axis title: its name, and its unit in brackets after it. */
export function p3dTitle(name, unit, fallback) {
  const words = String(name || fallback);
  return unit ? `${words} (${unit})` : words;
}

/** What the plot is drawn from: the points with all three numbers, their scales (z for the box, c for colour), the view, the far side of the box. */
export function p3dModel(input) {
  const { items, options } = input;
  const all = items.map((item) => ({ item, x: numberOf(item, 'x', NaN), y: numberOf(item, 'y', NaN), z: numberOf(item, 'z', NaN) }));
  const pts = all.filter((p) => [p.x, p.y, p.z].every(Number.isFinite));
  if (!pts.length) throw new Error('no item has numbers for x, y and z');
  const view = P3D_VIEWS.includes(options.view) ? options.view : 'scatter';
  const contours = options.contours === true && view !== 'scatter';
  const c = p3dDomain(pts.map((p) => p.z));
  const dom = { x: p3dDomain(pts.map((p) => p.x)), y: p3dDomain(pts.map((p) => p.y)), z: contours ? p3dDomain([c.low - (c.high - c.low) * P3D_SIZE.drop, c.high]) : c, c };
  const cam = p3dCamera(options.yaw, options.pitch);
  const names = { x: p3dTitle(options.xLabel, options.xUnit, 'x'), y: p3dTitle(options.yLabel, options.yUnit, 'y'), z: p3dTitle(options.zLabel, options.zUnit, 'z') };
  const out = all.filter((p) => !pts.includes(p)).map((p) => p.item);
  return { pts, out, dom, cam, view, contours, scale: p3dScale(cam), names, far: { x: cam.sy >= 0 ? 1 : -1, y: cam.cy >= 0 ? 1 : -1 } };
}

/** The z axis's ticks: those within the data's own range, so a floor dropped below the data carries no scale of its own. */
export function p3dZTicks(model) {
  const { low, high } = model.dom.c;
  return model.dom.z.ticks.filter((v) => v >= low - (high - low) * 1e-9 && v <= high + (high - low) * 1e-9);
}

/** The three far faces of the box (the floor and the two walls behind the data), each with a grid line at every tick. */
export function p3dPanes(model) {
  const [far, h, dom] = [model.far, P3D_SIZE.rise, model.dom];
  const at = (p) => p3dBox(model, ...p).slice(0, 2);
  const faces = [
    [[-1, -1, -h], [1, -1, -h], [1, 1, -h], [-1, 1, -h]],
    [[far.x, -1, -h], [far.x, 1, -h], [far.x, 1, h], [far.x, -1, h]],
    [[-1, far.y, -h], [1, far.y, -h], [1, far.y, h], [-1, far.y, h]]
  ];
  const grid = [
    ...dom.x.ticks.map((v) => p3dUnit(dom.x, v)).flatMap((X) => [[[X, -1, -h], [X, 1, -h]], [[X, far.y, -h], [X, far.y, h]]]),
    ...dom.y.ticks.map((v) => p3dUnit(dom.y, v)).flatMap((Y) => [[[-1, Y, -h], [1, Y, -h]], [[far.x, Y, -h], [far.x, Y, h]]]),
    ...p3dZTicks(model).map((v) => p3dUnit(dom.z, v) * h).flatMap((Z) => [[[far.x, -1, Z], [far.x, 1, Z]], [[-1, far.y, Z], [1, far.y, Z]]])
  ];
  return [
    ...faces.map((face) => ({ t: 'poly', points: face.map(at), tone: 'edge', fill: 0.2, width: 1.5, closed: true })),
    ...grid.map(([a, b]) => ({ t: 'poly', points: [at(a), at(b)], tone: 'edge', width: 1 }))
  ];
}

/** The three axes: x and y along the near edges of the floor, z up the side edge farther left from the data's low; each with its ticks and the way out from the box. */
export function p3dAxisSpecs(model) {
  const [far, h] = [model.far, P3D_SIZE.rise];
  const screen = (p) => p3dBox(model, ...p);
  const dir = (from, to) => {
    const [a, b] = [screen(from), screen(to)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  };
  const sides = [[far.x, -far.y], [-far.x, far.y]];
  const [cx, cy] = screen([...sides[0], -h])[0] <= screen([...sides[1], -h])[0] ? sides[0] : sides[1];
  const { dom } = model;
  return [
    { key: 'x', from: [-1, -far.y, -h], to: [1, -far.y, -h], along: (v) => [p3dUnit(dom.x, v), -far.y, -h], out: dir([0, 0, -h], [0, -far.y, -h]), ticks: dom.x.ticks },
    { key: 'y', from: [-far.x, -1, -h], to: [-far.x, 1, -h], along: (v) => [-far.x, p3dUnit(dom.y, v), -h], out: dir([0, 0, -h], [-far.x, 0, -h]), ticks: dom.y.ticks },
    {
      key: 'z', from: [cx, cy, p3dUnit(dom.z, dom.c.low) * h], to: [cx, cy, h], along: (v) => [cx, cy, p3dUnit(dom.z, v) * h],
      out: [Math.sign(screen([cx, cy, 0])[0] - screen([0, 0, 0])[0]) || -1, 0], ticks: p3dZTicks(model)
    }
  ];
}

/** Words placed just off a point in a direction: anchored so they lean away from it. */
export function p3dWords(text, [x, y], out, size, look = {}) {
  const anchor = out[0] > 0.35 ? 'start' : out[0] < -0.35 ? 'end' : 'middle';
  return { t: 'text', x, y: y + size * 0.35 + out[1] * size * 0.45, text, size, anchor, ...look };
}

/** One axis: its line, a tick mark and a value at every tick, and its title past the values (the z title over its top). */
export function p3dAxis(model, spec) {
  const at = (p) => p3dBox(model, ...p).slice(0, 2);
  const [ox, oy] = spec.out;
  const reach = P3D_SIZE.tick + P3D_SIZE.gap;
  const places = spec.ticks.map((v) => [v, at(spec.along(v))]);
  const lines = [
    { t: 'poly', points: [at(spec.from), at(spec.to)], tone: 'muted', width: 1.5 },
    ...places.map(([, [x, y]]) => ({ t: 'poly', points: [[x, y], [x + ox * P3D_SIZE.tick, y + oy * P3D_SIZE.tick]], tone: 'muted', width: 1.5 }))
  ];
  const marks = places.map(([v, [x, y]]) => p3dWords(label(v), [x + ox * reach, y + oy * reach], spec.out, TYPE.small, { muted: true }));
  const deep = Math.max(0, ...marks.map((m) => textWidth(m.text, TYPE.small) * Math.abs(ox) + TYPE.small * Math.abs(oy)));
  const name = model.names[spec.key];
  if (spec.key === 'z') {
    const [x, y] = at(spec.to);
    return { lines, names: [p3dWords(name, [x, y - reach], [0, -1], TYPE.text, { weight: 600 })], marks };
  }
  const [mx, my] = at(spec.along((model.dom[spec.key].low + model.dom[spec.key].high) / 2));
  const off = reach + deep + 12;
  return { lines, names: [p3dWords(name, [mx + ox * off, my + oy * off], spec.out, TYPE.text, { weight: 600 })], marks };
}

/** Labels in order of importance, each kept only if it overlaps none kept before it. */
export function p3dClear(labels) {
  const kept = [];
  const hits = (a, b) => a[0] < b[2] + 2 && b[0] < a[2] + 2 && a[1] < b[3] + 1 && b[1] < a[3] + 1;
  for (const s of labels) if (!kept.some((k) => hits(p3dRect(k), p3dRect(s)))) kept.push(s);
  return kept;
}

/** The axes drawn: their lines, then their titles and tick values, none on another (z's values first where a corner is shared). */
export function p3dAxes(model) {
  const axes = p3dAxisSpecs(model).map((spec) => p3dAxis(model, spec));
  return { lines: axes.flatMap((a) => a.lines), labels: p3dClear([...axes.flatMap((a) => a.names), ...[...axes].reverse().flatMap((a) => a.marks)]) };
}

/** Each point, farthest first: a line dropped to the floor and the point over it, ringed; the floor marks under all of them. */
export function p3dScatter(model) {
  const marks = model.pts.map((p) => ({ p, at: p3dAt(model, p.x, p.y, p.z), base: p3dFloorAt(model, p.x, p.y) })).sort((a, b) => b.at[2] - a.at[2]);
  return [
    ...marks.map((m) => ({ t: 'dot', x: m.base[0], y: m.base[1], r: 2.5, tone: 'muted' })),
    ...marks.flatMap(({ p, at, base }) => [
      { t: 'poly', points: [[at[0], at[1]], [base[0], base[1]]], tone: 'muted', width: 1 },
      { t: 'dot', x: at[0], y: at[1], r: 6, tone: 0, ring: true, ref: p.item.card ? p.item.id : undefined }
    ])
  ];
}

/** The colour bar: the colour map from the data's lowest z to its highest, its ticks, and the z title over it. */
export function p3dLegend(model, left, middle) {
  const { bar, legend, steps } = P3D_SIZE;
  const { low, high, ticks: marks } = model.dom.c;
  const top = middle - legend / 2;
  const rect = (y0, y1) => [[left, y0], [left + bar, y0], [left + bar, y1], [left, y1]];
  const strip = Array.from({ length: steps }, (_, k) => ({ t: 'poly', points: rect(top + legend * (1 - (k + 1) / steps), top + legend * (1 - k / steps)), tone: p3dRamp((k + 0.5) / steps), fill: 1, width: 0.6, closed: true }));
  const yOf = (v) => top + legend * (1 - (v - low) / (high - low));
  return [
    ...strip,
    { t: 'poly', points: rect(top, top + legend), tone: 'edge', width: 1, closed: true },
    ...marks.flatMap((v) => [
      { t: 'poly', points: [[left + bar, yOf(v)], [left + bar + 5, yOf(v)]], tone: 'muted', width: 1.5 },
      { t: 'text', x: left + bar + 9, y: yOf(v) + TYPE.small * 0.35, text: label(v), size: TYPE.small, muted: true }
    ]),
    { t: 'text', x: left, y: top - 12, text: model.names.z, size: TYPE.text, weight: 600 }
  ];
}

/** The notes under the plot, wrapped to its width: the contour levels and the floor they lie on, then the items not shown. */
export function p3dNotes(model, edges) {
  const levels = model.contours ? p3dLevels(model) : [];
  const every = levels.length > 1 ? ` every ${label(levels[1] - levels[0])},` : '';
  const hides = model.view === 'surface' ? ', and the surface hides part of them' : '';
  const notes = [
    ...(levels.length ? [`Contours of z on the floor${every} ${label(levels[0])} to ${label(levels.at(-1))}: the floor is set below the data to hold them${hides}.`] : []),
    ...(model.out.length ? [`Not shown, no number for x, y or z: ${model.out.map((item) => item.title).join(', ')}`] : [])
  ];
  const lines = notes.flatMap((text) => wrap(text, Math.max(360, edges.right - edges.left), TYPE.small, 4));
  return lines.map((text, k) => ({ t: 'text', x: edges.left, y: edges.bottom + TYPE.small * (2 + k * TYPE.line), text, size: TYPE.small, muted: true }));
}

/** The plot: the box's far faces, contours and their levels on its floor, the points, surface or wireframe, the axes over them, a colour bar for a grid view, the notes. */
export function drawPlot3d(input) {
  const model = p3dModel(input);
  const axes = p3dAxes(model);
  const data = { scatter: p3dScatter, surface: p3dSurfaceShapes, wireframe: p3dWire }[model.view](model);
  const floor = model.contours ? [...p3dContours(model), ...p3dLevelLabels(model, axes.labels)] : [];
  const shapes = [...p3dPanes(model), ...floor, ...data, ...axes.lines, ...axes.labels];
  const edges = p3dEdges(shapes);
  if (model.view !== 'scatter') shapes.push(...p3dLegend(model, edges.right + 36, (edges.top + edges.bottom) / 2));
  shapes.push(...p3dNotes(model, p3dEdges(shapes)));
  return p3dFit(shapes, P3D_SIZE.margin);
}

export const FUNCTIONS = [
  p3dDomain, p3dUnit, p3dCamera, p3dProject, p3dScale, p3dBox, p3dAt, p3dFloorAt, p3dRgb, p3dMix, p3dStops, p3dRamp, p3dColour, p3dRect, p3dPlateRect,
  p3dEdges, p3dFit, p3dGrid, p3dCells, p3dDepth, p3dFacet, p3dSurface, p3dKnot, p3dSurfaceShapes, p3dWire, p3dLevels, p3dCross, p3dChain, p3dFollow,
  p3dLevelRuns, p3dContours, p3dIndexLevels, p3dLevelPlaces, p3dInside, p3dClearOf, p3dLevelLabels, p3dTitle, p3dModel, p3dZTicks, p3dPanes, p3dAxisSpecs, p3dWords,
  p3dAxis, p3dClear, p3dAxes, p3dScatter, p3dLegend, p3dNotes, drawPlot3d
];

export const CONSTANTS = { P3D_SIZE, P3D_VIEW, P3D_RAMP, P3D_VIEWS };

/**
 * The sample's heights: z = cos x · sin y on a 9 × 9 grid, x from -1.6 to 1.6 in steps of 0.4, y from -2 to 2 in steps
 * of 0.5 (rows by x, columns by y). One trough in front rising to one crest behind, along y, the way the default view
 * looks most: nothing near the viewer stands in front of anything lower behind it, so the shape reads at once.
 */
const P3D_SAMPLE = [
  [0.03, 0.03, 0.02, 0.01, 0, -0.01, -0.02, -0.03, -0.03],
  [-0.33, -0.36, -0.3, -0.17, 0, 0.17, 0.3, 0.36, 0.33],
  [-0.63, -0.69, -0.59, -0.33, 0, 0.33, 0.59, 0.69, 0.63],
  [-0.84, -0.92, -0.78, -0.44, 0, 0.44, 0.78, 0.92, 0.84],
  [-0.91, -1, -0.84, -0.48, 0, 0.48, 0.84, 1, 0.91],
  [-0.84, -0.92, -0.78, -0.44, 0, 0.44, 0.78, 0.92, 0.84],
  [-0.63, -0.69, -0.59, -0.33, 0, 0.33, 0.59, 0.69, 0.63],
  [-0.33, -0.36, -0.3, -0.17, 0, 0.17, 0.3, 0.36, 0.33],
  [0.03, 0.03, 0.02, 0.01, 0, -0.01, -0.02, -0.03, -0.03]
];

export const KINDS = [{
  name: 'plot3d', title: '3D plot', area: 'charts',
  about: 'points in three dimensions seen from an angle: each item a point at x, y and z, as a scatter or, on an x–y grid, a surface or wireframe coloured by height, with contours on the floor if asked',
  standard: 'No formal standard: accepted practice of MATLAB (surf, mesh, surfc, colorbar, default view az −37.5° el 30°) and Matplotlib mplot3d (plot_surface, plot_wireframe, contour projected with zdir and offset, sequential colour maps of growing lightness)',
  fields: { x: 'across the floor: a number', y: 'into the floor: a number', z: 'up: a number' },
  linkFields: {},
  choices: { view: P3D_VIEWS },
  options: { view: 'scatter', yaw: P3D_VIEW.yaw, pitch: P3D_VIEW.pitch, contours: false, xLabel: 'x', yLabel: 'y', zLabel: 'z', xUnit: '', yUnit: '', zUnit: '' },
  draw: drawPlot3d,
  sample: {
    title: 'z = cos x · sin y',
    items: P3D_SAMPLE.flatMap((row, i) => row.map((z, j) => {
      const [x, y] = [Number((-1.6 + i * 0.4).toFixed(1)), -2 + j * 0.5];
      return { id: `p3-${i}-${j}`, title: `x ${x}, y ${y}`, fields: { x, y, z } };
    })),
    links: [],
    options: { view: 'surface', contours: true, xUnit: 'rad', yUnit: 'rad' }
  }
}];
