/**
 * Line chart: each item a point, `x` a number or a date (YYYY-MM-DD) and `y` a number, on the line of its `series`.
 * One line per series in its own tone and marker shape, joined in order of x; a legend when there are several.
 * The y axis spans the data, not zero: a line shows change, its axis says where it stands (ONS: a line's axis may
 * be cropped; an area's may not). The x axis has tick marks and no gridlines, as a time axis should (ONS).
 *
 * A point with an x and no y is missing data: its line breaks there rather than joining across it, and a light band
 * in its series' tone, said 'no data', shows where (ONS: show gaps, do not fill them). Options: `markers` on or off, `step` (each value
 * holds until the next), `area` (filled down to a zero baseline), `log` per axis with its base said in the axis
 * title, `reference` lines (a target, an average) labelled at the right, and an `annotation` on a point drawn on a plate
 * beside it, its leader never across a reference line. `source` and `note` stand under the chart.
 */
import { TYPE } from '../scene.js';
import { emptyScene } from '../draw.js';
import { fieldOf, numberOf } from '../layout.js';
import { AXES_LOOK, AXES_MARKS, axesAt, axesDated, axesFoot, axesFrame, axesHit, axesLineBoxes, axesLogBase, axesNotes, axesNumber, axesPlate, axesPlateBox, axesRoom, axesScene, axesSeries, axesTitle, axesValue, axesWidest, axesXY } from './axes.js';

/** Sizes: the plot, the markers' radius, the share of the data's span left free at each end, how far a note stands off its point. */
export const LINECHART_LOOK = { w: 640, h: 340, r: 4.5, pad: 0.03, lift: 38 };

/** What the options ask for: markers, step lines, areas (never on a log y, which has no zero), the log base of each axis (never for dates). */
export function lineChartLook(options, dated) {
  const on = (value) => value === true || value === 'true';
  const log = { x: dated ? 0 : axesLogBase(options.log?.x), y: axesLogBase(options.log?.y) };
  const asked = { x: axesLogBase(options.log?.x), area: on(options.area) };
  return { markers: options.markers !== false && options.markers !== 'false', step: on(options.step), area: asked.area && !log.y, log, asked };
}

/** The points: x (days when dates), y, series; those with an x and no y (or none a log y can show) are gaps; those with no x are left out. */
export function lineChartPoints(items, dated, log) {
  const read = items.map((item) => ({ item, x: axesValue(item, 'x', dated), y: numberOf(item, 'y', NaN) }));
  const placed = read.filter((p) => Number.isFinite(p.x) && (!log.x || p.x > 0));
  const names = axesSeries(placed.map((p) => p.item), 'series');
  const all = placed.map((p) => ({ ...p, s: names.indexOf(String(fieldOf(p.item, 'series', ''))), cut: Boolean(log.y) && p.y <= 0 }));
  const gaps = all.filter((p) => !Number.isFinite(p.y) || p.cut);
  return { names, points: all.filter((p) => !gaps.includes(p)), gaps, lost: read.filter((p) => Number.isFinite(p.x) && !placed.includes(p)).length };
}

/** Each series' runs of points in order of x, broken wherever one of its values is missing. */
export function lineChartRuns(points, gaps, count) {
  return Array.from({ length: count }, (_, s) => {
    const mine = [...points, ...gaps].filter((p) => p.s === s).sort((a, b) => a.x - b.x);
    return mine.reduce((runs, p) => (gaps.includes(p) ? [...runs, []] : [...runs.slice(0, -1), [...runs.at(-1), p]]), [[]]).filter((run) => run.length);
  });
}

/** A run's path: straight from point to point, or in steps, each value held until the next point. */
export function lineChartPath(run, place, step) {
  const pts = run.map(place);
  return step ? pts.flatMap((p, k) => (k === 0 ? [p] : [[p[0], pts[k - 1][1]], p])) : pts;
}

/** A point's mark, standing for its item: its series' marker, or with markers off a speck no wider than the line. */
export function lineChartDot(p, [x, y], shown) {
  const mark = shown ? { r: LINECHART_LOOK.r, ring: true } : { r: 1 };
  return { t: 'dot', x, y, ...mark, shape: AXES_MARKS[p.s % AXES_MARKS.length], tone: p.s, ref: p.item.card ? p.item.id : undefined };
}

/** The lines (and their areas), and each point's mark (shown alone when its run is one point). */
export function lineChartMarks(read, look, scales, plot) {
  const place = (p) => [axesAt(scales.x, p.x, plot, 'x'), axesAt(scales.y, p.y, plot, 'y')];
  const paths = lineChartRuns(read.points, read.gaps, read.names.length).flatMap((runs, s) => runs.map((run) => ({ s, run, pts: lineChartPath(run, place, look.step) })));
  const zero = look.area ? axesAt(scales.y, 0, plot, 'y') : 0;
  const areas = look.area ? paths.filter(({ pts }) => pts.length > 1).map(({ s, pts }) => ({ t: 'poly', points: [...pts, [pts.at(-1)[0], zero], [pts[0][0], zero]], tone: s, fill: 0.16, width: 0 })) : [];
  const lines = paths.filter(({ pts }) => pts.length > 1).map(({ s, pts }) => ({ t: 'poly', points: pts, tone: s, width: 2 }));
  const alone = new Set(paths.filter(({ run }) => run.length === 1).map(({ run }) => run[0]));
  const dots = read.points.map((p) => lineChartDot(p, place(p), look.markers || alone.has(p)));
  return [...areas, ...lines, ...dots];
}

/** A missing value's band: from half-way to the value before to half-way to the one after (as wide both sides at an end), within the plot. */
export function lineChartBand(m, before, after, plot) {
  const [left, right] = [m.x - before, after - m.x].map((step) => step / 2);
  const [l, r] = [Number.isFinite(left) ? left : right, Number.isFinite(right) ? right : left].map((half) => (Number.isFinite(half) ? half : 12));
  const [x0, x1] = [Math.max(plot.x, m.x - l), Math.min(plot.x + plot.w, m.x + r)];
  return { item: m.p.item, x: x0, y: plot.y, w: Math.max(2, x1 - x0), h: plot.h };
}

/** Each series' stretches of missing values, in order of x: its tone, its name, and a band for each value missing. */
export function lineChartHoles(read, at, plot) {
  return read.names.flatMap((name, s) => {
    const mine = [...read.points, ...read.gaps].filter((p) => p.s === s).sort((a, b) => a.x - b.x).map((p) => ({ p, x: at(p.x), gap: read.gaps.includes(p) }));
    const bands = mine.map((m, k) => (m.gap ? lineChartBand(m, mine[k - 1]?.x, mine[k + 1]?.x, plot) : null));
    return bands.reduce((holes, band, k) => (!band ? holes : bands[k - 1] ? [...holes.slice(0, -1), { ...holes.at(-1), bands: [...holes.at(-1).bands, band] }] : [...holes, { s, name, bands: [band] }]), []);
  });
}

/** A stretch's words, 'no data' (under its series' name when there are several), in its tone: in its band at the foot of the plot, else the top, else the middle, clear of every box taken. */
export function lineChartHoleLabel(hole, plot, taken, named) {
  const size = AXES_LOOK.note;
  const lines = named ? [hole.name || 'other', 'no data'] : ['no data'];
  const [w, h] = [axesWidest(lines, size), lines.length * size * TYPE.line];
  const x = (hole.bands[0].x + hole.bands.at(-1).x + hole.bands.at(-1).w) / 2;
  for (const top of [plot.y + plot.h - h - 6, plot.y + 6, plot.y + (plot.h - h) / 2]) {
    const box = { x: x - w / 2, y: top, w, h };
    if (!taken.some((other) => axesHit(other, box))) return { box, shape: { t: 'text', x, y: top + size * 0.8, text: lines.join('\n'), size, anchor: 'middle', tone: hole.s } };
  }
  return null;
}

/** Where values are missing: the bands, each standing for its item, and each stretch's words. @returns bands, labels, and the labels' boxes */
export function lineChartHoleShapes(read, scales, plot, taken) {
  const holes = lineChartHoles(read, (x) => axesAt(scales.x, x, plot, 'x'), plot);
  const bands = holes.flatMap((hole) => hole.bands.map(({ item, ...box }) => ({ t: 'area', ...box, tone: hole.s, fill: 0.14, stroke: false, r: 0, ref: item.card ? item.id : undefined })));
  const labels = [];
  for (const hole of holes) {
    const label = lineChartHoleLabel(hole, plot, [...taken, ...labels.map((each) => each.box)], read.names.length > 1);
    if (label) labels.push(label);
  }
  return { bands, labels: labels.map((each) => each.shape), boxes: labels.map((each) => each.box) };
}

/** The boxes words keep clear of: every marker, every line (in short steps along it), and every plate. */
export function lineChartTaken(shapes) {
  const dots = shapes.filter((s) => s.t === 'dot').map((s) => ({ x: s.x - 6, y: s.y - 6, w: 12, h: 12 }));
  const runs = shapes.filter((s) => (s.t === 'poly' || s.t === 'line') && !s.fill).flatMap((s) => s.points.slice(1).flatMap((p, k) => axesLineBoxes([s.points[k], p])));
  const plates = shapes.filter((s) => s.t === 'area' && s.tone === 'ground').map(({ x, y, w, h }) => ({ x, y, w, h }));
  return [...dots, ...runs, ...plates];
}

/** The reference lines the option asks for (a number, { value, label }, or a list of them), those its y axis can show. */
export function lineChartRules(options, logY) {
  const given = Array.isArray(options.reference) ? options.reference : options.reference === undefined || options.reference === '' ? [] : [options.reference];
  const rules = given.map((rule) => (typeof rule === 'object' && rule ? { value: Number(rule.value), label: String(rule.label ?? '') } : { value: Number(rule), label: '' }));
  return rules.filter((rule) => Number.isFinite(rule.value) && (!logY || rule.value > 0));
}

/** Each reference line dashed across the plot, its label on a plate just right of it, labels kept clear of each other. @returns the shapes, and where each line stands */
export function lineChartRuleShapes(rules, scale, plot) {
  const placed = rules.map((rule) => ({ ...rule, at: axesAt(scale, rule.value, plot, 'y') })).sort((a, b) => a.at - b.at);
  let last = -Infinity;
  const shapes = placed.flatMap((rule) => {
    const text = rule.label || axesNumber(rule.value, Math.abs(rule.value));
    last = Math.max(rule.at, last + AXES_LOOK.plateH + 4);
    const plate = axesPlate(text, plot.x + plot.w + 10 + axesPlateBox(text, 0, 0).w / 2, last);
    return [{ t: 'line', points: [[plot.x, rule.at], [plot.x + plot.w, rule.at]], tone: 'muted', dash: 'dashed', width: 2, corner: 0 }, ...plate];
  });
  return { shapes, at: placed.map((rule) => rule.at) };
}

/**
 * Where an annotation's plate can stand: above its point, else below, else further off; inside the plot, clear of
 * every box taken, its leader across no reference line (at `rules`).
 */
export function lineChartSpot(anchor, taken, plot, rules = []) {
  const [half, lift] = [axesPlateBox(anchor.text, 0, 0).w / 2, LINECHART_LOOK.lift];
  const x = Math.min(Math.max(anchor.x, plot.x + half + 2), plot.x + plot.w - half - 2);
  for (const y of [anchor.y - lift, anchor.y + lift, anchor.y - lift * 1.8, anchor.y + lift * 1.8]) {
    const box = axesPlateBox(anchor.text, x, y);
    const edge = y < anchor.y ? box.y + box.h : box.y;
    const crosses = rules.some((at) => at >= Math.min(anchor.y, edge) - 2 && at <= Math.max(anchor.y, edge) + 2);
    const inside = box.y >= plot.y && box.y + box.h <= plot.y + plot.h;
    if (inside && !crosses && !taken.some((other) => axesHit(other, box))) return { box, y, edge };
  }
  return null;
}

/** The annotations, each on a plate joined to its point by a leader, clear of every box taken and of each other. @returns shapes, and how many found no room */
export function lineChartNotes(anchors, taken, plot, rules) {
  const [boxes, shapes] = [[...taken], []];
  for (const anchor of anchors) {
    const spot = lineChartSpot(anchor, boxes, plot, rules);
    if (!spot) continue;
    boxes.push(spot.box);
    const leader = { t: 'line', points: [[anchor.x, anchor.y + Math.sign(spot.edge - anchor.y) * 6], [spot.box.x + spot.box.w / 2, spot.edge]], tone: 'muted', width: 1, corner: 0 };
    shapes.push(leader, ...axesPlate(anchor.text, spot.box.x + spot.box.w / 2, spot.y, 'muted', anchor.ref));
  }
  return { shapes, lost: anchors.length - boxes.length + taken.length };
}

/** The points (and gaps) that carry an annotation, where they stand on the plot. */
export function lineChartAnchors(read, scales, plot) {
  const at = (p) => [axesAt(scales.x, p.x, plot, 'x'), read.gaps.includes(p) ? plot.y + plot.h : axesAt(scales.y, p.y, plot, 'y')];
  return [...read.points, ...read.gaps].filter((p) => String(fieldOf(p.item, 'annotation', '')).trim()).map((p) => {
    const [x, y] = at(p);
    return { x, y, text: String(fieldOf(p.item, 'annotation', '')).trim(), ref: p.item.card ? p.item.id : undefined };
  });
}

/** What the chart says under itself of its own: where lines break, what it could not show, and what it would not draw. */
export function lineChartOwnNotes(read, look, dated, lostNotes) {
  const cut = read.gaps.filter((p) => p.cut).length;
  return [
    ...(read.gaps.length > cut ? ['Lines break where a value is missing; a light band in the line\'s tone marks where.'] : []),
    ...(cut ? [`${cut} value${cut > 1 ? 's' : ''} at or below zero cannot stand on a log scale: the line breaks there.`] : []),
    ...(read.lost ? [`${read.lost} point${read.lost > 1 ? 's' : ''} at or below zero cannot stand on a log x scale and ${read.lost > 1 ? 'are' : 'is'} left out.`] : []),
    ...(dated && look.asked.x ? ['Dates take no log scale: x is linear.'] : []),
    ...(look.asked.area && !look.area ? ['An area needs a zero baseline, which a log scale lacks: drawn as lines.'] : []),
    ...(lostNotes ? [`${lostNotes} annotation${lostNotes > 1 ? 's' : ''} had no room and ${lostNotes > 1 ? 'are' : 'is'} not shown.`] : [])
  ];
}

/** The chart: the frame (legend, gridlines, ticks, axes, titles), bands where values are missing, areas, lines, markers, reference lines, annotations, and the notes under it. */
export function lineChartDraw(input) {
  const { items, options } = input;
  const dated = axesDated(items, 'x');
  const look = lineChartLook(options, dated);
  const read = lineChartPoints(items, dated, look.log);
  if (!read.points.length) return emptyScene('no points yet: give each item an x and a y');
  const rules = lineChartRules(options, look.log.y);
  const values = { x: [...read.points, ...read.gaps].map((p) => p.x), y: [...read.points.map((p) => p.y), ...rules.map((rule) => rule.value)] };
  const scales = axesXY(values, LINECHART_LOOK, { dated, log: look.log, zero: look.area, pad: LINECHART_LOOK.pad });
  const titles = { x: axesTitle(options, 'x', 'y', look.log.x), y: axesTitle(options, 'y', 'y', look.log.y) };
  const legend = read.names.length > 1 ? read.names.map((name, s) => ({ name: name || 'other', tone: s, mark: 'line', shape: look.markers ? AXES_MARKS[s % AXES_MARKS.length] : 'none', ring: true })) : [];
  const frame = axesFrame(scales, titles, legend, LINECHART_LOOK, { marks: true });
  const marks = lineChartMarks(read, look, scales, frame.plot);
  const ruled = lineChartRuleShapes(rules, scales.y, frame.plot);
  const taken = lineChartTaken([...marks, ...ruled.shapes]);
  const holes = lineChartHoleShapes(read, scales, frame.plot, taken);
  const notes = lineChartNotes(lineChartAnchors(read, scales, frame.plot), [...taken, ...holes.boxes], frame.plot, ruled.at);
  const shapes = [...frame.shapes, ...holes.bands, ...marks, ...ruled.shapes, ...holes.labels, ...notes.shapes];
  const foot = axesFoot(axesNotes(options, lineChartOwnNotes(read, look, dated, notes.lost)), 0, frame.h, Math.max(frame.w, axesRoom(input.title, shapes)));
  return axesScene([...shapes, ...foot.shapes], frame.w, frame.h + foot.h);
}

export const FUNCTIONS = [lineChartLook, lineChartPoints, lineChartRuns, lineChartPath, lineChartDot, lineChartMarks, lineChartBand, lineChartHoles, lineChartHoleLabel, lineChartHoleShapes, lineChartTaken, lineChartRules, lineChartRuleShapes, lineChartSpot, lineChartNotes, lineChartAnchors, lineChartOwnNotes, lineChartDraw];

export const CONSTANTS = { LINECHART_LOOK };

export const KINDS = [{
  name: 'line', title: 'Line chart', area: 'charts',
  about: 'how values change along x (a number or a date): each item a point with x and y, one line per series; a point with no y is a gap in its line',
  standard: 'No formal standard; accepted charting practice: ONS data visualisation guidance (time on x with tick marks and no gridlines; light value gridlines with the zero line emphasised; markers for few or irregular points; gaps shown, never filled; step lines for values that hold between changes; an area\'s axis starts at zero; legend above, left-aligned; source and notes under the chart); a log axis says so and its base (EU data visualisation guide); axis titles "Quantity (unit)", or the SI form "Quantity / unit" (SI Brochure, NIST SP 811 §7.1)',
  fields: {
    x: 'where the point stands along x: a number, or a date (YYYY-MM-DD)',
    y: 'its value (a number); left empty, the point is missing data: its line breaks there and a band marks it',
    series: 'the name of the line it is on',
    annotation: 'optional: a few words drawn on a plate beside the point (an event, a change)'
  },
  linkFields: {},
  choices: { units: ['parentheses', 'solidus'] },
  options: { markers: true, step: false, area: false, log: { x: false, y: false }, reference: [], unit: '', units: 'parentheses', axis: { x: '', y: '' }, source: '', note: '' },
  draw: lineChartDraw,
  sample: {
    title: 'Weekly active users, autumn 2026',
    items: [
      { id: 'ln-web-1', title: 'Web, 2026-09-07', fields: { x: '2026-09-07', y: 1240, series: 'Web' } },
      { id: 'ln-web-2', title: 'Web, 2026-09-14', fields: { x: '2026-09-14', y: 1310, series: 'Web' } },
      { id: 'ln-web-3', title: 'Web, 2026-09-21', fields: { x: '2026-09-21', y: 1295, series: 'Web' } },
      { id: 'ln-web-4', title: 'Web, 2026-09-28', fields: { x: '2026-09-28', y: 1380, series: 'Web' } },
      { id: 'ln-web-5', title: 'Web, 2026-10-05', fields: { x: '2026-10-05', y: 1460, series: 'Web', annotation: 'Release 2.0' } },
      { id: 'ln-web-6', title: 'Web, 2026-10-12', fields: { x: '2026-10-12', y: 1440, series: 'Web' } },
      { id: 'ln-web-7', title: 'Web, 2026-10-19', fields: { x: '2026-10-19', y: 1525, series: 'Web' } },
      { id: 'ln-web-8', title: 'Web, 2026-10-26', fields: { x: '2026-10-26', y: 1610, series: 'Web' } },
      { id: 'ln-mobile-1', title: 'Mobile, 2026-09-07', fields: { x: '2026-09-07', y: 860, series: 'Mobile' } },
      { id: 'ln-mobile-2', title: 'Mobile, 2026-09-14', fields: { x: '2026-09-14', y: 905, series: 'Mobile' } },
      { id: 'ln-mobile-3', title: 'Mobile, 2026-09-21', fields: { x: '2026-09-21', y: 990, series: 'Mobile' } },
      { id: 'ln-mobile-4', title: 'Mobile, 2026-09-28', fields: { x: '2026-09-28', y: 1040, series: 'Mobile' } },
      { id: 'ln-mobile-5', title: 'Mobile, 2026-10-05', fields: { x: '2026-10-05', series: 'Mobile' } },
      { id: 'ln-mobile-6', title: 'Mobile, 2026-10-12', fields: { x: '2026-10-12', y: 1120, series: 'Mobile' } },
      { id: 'ln-mobile-7', title: 'Mobile, 2026-10-19', fields: { x: '2026-10-19', y: 1190, series: 'Mobile' } },
      { id: 'ln-mobile-8', title: 'Mobile, 2026-10-26', fields: { x: '2026-10-26', y: 1265, series: 'Mobile' } }
    ],
    links: [],
    options: {
      axis: { x: 'Week starting', y: 'Weekly active users' }, reference: [{ value: 1500, label: 'Target 1,500' }],
      source: 'Sandbox usage log, weekly distinct users', note: 'Mobile figures for the week of 5 Oct were lost in a logging outage.'
    }
  }
}];
