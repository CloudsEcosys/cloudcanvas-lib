/**
 * Scatter plot: each item a point at `x` (a number or a date) and `y`, named by its title. With `size`, points are
 * bubbles whose area (not radius) is in proportion to it, largest drawn first and ringed so overlaps stay apart, and
 * a key gives two sizes. `series` gives a point its tone (and, without sizes, its marker shape) and the chart a legend.
 *
 * Options: `trend` draws the least-squares line of y on x over the points' span with its r²; points more than two
 * standard deviations of the residuals off that line are outliers, named first on plates, and the note gives the fit
 * without them. `names` says which points are named ('all' where there is room, 'outliers', 'none'); a point left
 * unnamed for want of room is listed in the note. `log` per axis, its base said in the axis title.
 * `jitter` moves each point a small fixed amount so overlapping points show. `xError` and `yError` draw error bars,
 * and the note under the chart says what they show. Gridlines run both ways (ONS: the exception to one way).
 */
import { TYPE, textWidth } from '../scene.js';
import { emptyScene } from '../draw.js';
import { fieldOf, numberOf, ticks } from '../layout.js';
import { AXES_LOOK, AXES_MARKS, axesAt, axesDated, axesErrorNote, axesFoot, axesFrame, axesHit, axesLineBoxes, axesLogBase, axesNotes, axesNumber, axesPlate, axesPlateBox, axesRoom, axesScene, axesSeries, axesTitle, axesValue, axesXY } from './axes.js';
import * as fit from './scatter-fit.js';
import { scatFit, scatFitNote, scatJitter, scatJitterShare, scatOutliers, scatPlain, scatTrend, scatTrendLine, scatWhiskers } from './scatter-fit.js';

/** Sizes: the plot, a point's radius, the largest and least bubble, the share of the span left free each side. */
export const SCAT_LOOK = { w: 600, h: 400, r: 5.5, most: 24, least: 3, pad: 0.08 };

/** The ways the points may be named. */
export const SCAT_NAMES = ['all', 'outliers', 'none'];

/** A point's radius: fixed for plain points; for bubbles, area in proportion to its size, never below the least. */
export function scatRadius(size, most, sized) {
  if (!sized) return SCAT_LOOK.r;
  const share = Number.isFinite(size) && size > 0 && most > 0 ? size / most : 0;
  return Math.max(SCAT_LOOK.least, SCAT_LOOK.most * Math.sqrt(share));
}

/** What the options ask for: the log base of each axis (none for dates), the trend, which points are named, the jitter. */
export function scatLook(options, dated) {
  const asked = axesLogBase(options.log?.x);
  const names = SCAT_NAMES.includes(options.names) ? options.names : 'all';
  return { log: { x: dated ? 0 : asked, y: axesLogBase(options.log?.y) }, askedX: asked, trend: options.trend === true || options.trend === 'true', names, jitter: scatJitterShare(options.jitter) };
}

/** The points, read off the items: x (days when dates), y, size, errors, series, radius; those a log axis cannot show are left out. */
export function scatPoints(items, dated, log) {
  const read = items.map((item) => ({ item, x: axesValue(item, 'x', dated), y: numberOf(item, 'y', NaN), size: numberOf(item, 'size', NaN), ex: Math.abs(numberOf(item, 'xError', NaN)), ey: Math.abs(numberOf(item, 'yError', NaN)) }));
  const finite = read.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  const kept = finite.filter((p) => (!log.x || p.x > 0) && (!log.y || p.y > 0));
  const names = axesSeries(kept.map((p) => p.item), 'series');
  const sized = kept.some((p) => Number.isFinite(p.size));
  const most = Math.max(0, ...kept.map((p) => (Number.isFinite(p.size) ? p.size : 0)));
  const points = kept.map((p) => ({ ...p, s: names.indexOf(String(fieldOf(p.item, 'series', ''))), r: scatRadius(p.size, most, sized) }));
  return { names, sized, most, points, cut: finite.length - kept.length, errored: kept.some((p) => p.ex > 0 || p.ey > 0) };
}

/** The values each axis must hold: every point, the reach of its error bars, and the trend line's ends. */
export function scatReach(points, ends, log) {
  const spread = (value, error) => (error > 0 ? [value - error, value + error] : [value]);
  const shown = (base) => (value) => !base || value > 0;
  return {
    x: [...points.flatMap((p) => spread(p.x, p.ex)), ...ends.map(([x]) => x)].filter(shown(log.x)),
    y: [...points.flatMap((p) => spread(p.y, p.ey)), ...ends.map(([, y]) => y)].filter(shown(log.y))
  };
}

/** The key to bubble sizes, on a row of its own: its title, then two round sizes no larger than the largest, each at its true area. */
export function scatSizeKey(most, title) {
  const round = ticks(0, most, 3).filter((value) => value > 0);
  const kept = round.length > 1 ? [round[0], round.at(-1)] : round;
  return [{ name: `${title || 'size'}:`, mark: 'none', row: true }, ...kept.map((value) => ({ name: axesNumber(value, most), mark: 'size', r: scatRadius(value, most, true), tone: 'grey' }))];
}

/** The legend: a marker per series when there are several, the trend line with its r² when drawn, then the key to sizes when the points are bubbles. */
export function scatLegend(read, options, fitted) {
  const shape = (s) => (read.sized ? 'circle' : AXES_MARKS[s % AXES_MARKS.length]);
  const series = read.names.length > 1 ? read.names.map((name, s) => ({ name: name || 'other', tone: s, mark: 'dot', shape: shape(s), ring: true })) : [];
  const line = fitted ? [{ name: `Least-squares fit, r² = ${fitted.r2.toFixed(2)}`, mark: 'line', tone: 'ink', shape: 'none', dash: 'dashed' }] : [];
  return [...series, ...line, ...(read.sized && read.most > 0 ? scatSizeKey(read.most, axesTitle(options, 'size', 'y')) : [])];
}

/** Each point placed on the plot, in the items' order, moved by its jitter. */
export function scatPlaced(read, scales, plot, jitter) {
  return read.points.map((p) => {
    const [dx, dy] = scatJitter(p.item.id, jitter, plot);
    return { p, x: axesAt(scales.x, p.x, plot, 'x') + dx, y: axesAt(scales.y, p.y, plot, 'y') + dy, r: p.r, dx, dy };
  });
}

/** A placed point's mark, ringed so overlapping marks stay apart: a disc for a bubble, else its series' marker; it stands for its item. */
export function scatDot({ p, x, y, r }, sized) {
  return { t: 'dot', x, y, r, shape: sized ? 'circle' : AXES_MARKS[p.s % AXES_MARKS.length], tone: p.s, ring: true, ref: p.item.card ? p.item.id : undefined };
}

/** The places a name `h` high may try beside a mark, nearest first: right, left (level, or a touch low or high), over, under, off each corner, then right and left half a line low or high. */
export function scatTries(mark, level, h) {
  const [side, corner] = [mark.r + 5, mark.r * 0.7 + 8];
  const beside = (dy) => [[mark.x + side, 'start', level + dy], [mark.x - side, 'end', level + dy]];
  const square = [[mark.x, 'middle', mark.y - mark.r - 3 - h], [mark.x, 'middle', mark.y + mark.r + 3]];
  const corners = [[mark.x + corner, 'start', mark.y - corner - h], [mark.x + corner, 'start', mark.y + corner], [mark.x - corner, 'end', mark.y - corner - h], [mark.x - corner, 'end', mark.y + corner]];
  return [...[0, 3, -3].flatMap(beside), ...square, ...corners, ...[h / 2 + 3, -h / 2 - 3].flatMap(beside)];
}

/** Where a point's name can stand (as words, or on a plate): the first of its tries inside the plot and clear of every box taken. */
export function scatSpot(mark, taken, plot) {
  const size = mark.plate ? AXES_LOOK.plate : TYPE.text;
  const [w, h] = mark.plate ? [axesPlateBox(mark.name, 0, 0).w, AXES_LOOK.plateH] : [textWidth(mark.name, size), size * 1.1];
  for (const [x, anchor, top] of scatTries(mark, mark.plate ? mark.y - h / 2 : mark.y - size * 0.45, h)) {
    const box = { x: x - { start: 0, end: w, middle: w / 2 }[anchor], y: top, w, h };
    const inside = box.x >= plot.x && box.x + box.w <= plot.x + plot.w && box.y >= plot.y && box.y + box.h <= plot.y + plot.h;
    if (!inside || taken.some((other) => axesHit(other, box))) continue;
    return { box, shapes: mark.plate ? axesPlate(mark.name, box.x + w / 2, top + h / 2, mark.tone) : [{ t: 'text', x, y: top + size * 0.8, text: mark.name, size, anchor }] };
  }
  return null;
}

/** The points' names: outliers first, on plates; then (naming all) the rest as words, each clear of every point, name and box to `avoid`. @returns their shapes, and the names that found no room */
export function scatNames(placed, plot, names, outliers, avoid = []) {
  const taken = avoid.concat(placed.map((m) => ({ x: m.x - m.r - 1, y: m.y - m.r - 1, w: m.r * 2 + 2, h: m.r * 2 + 2 })));
  const first = names === 'none' ? [] : placed.filter((m) => outliers.has(m.p)).map((m) => ({ ...m, plate: true }));
  const rest = names === 'all' ? placed.filter((m) => !outliers.has(m.p)) : [];
  const out = { shapes: [], unnamed: [] };
  for (const m of [...first, ...rest]) {
    const spot = scatSpot({ ...m, name: m.p.item.title, tone: m.p.s }, taken, plot);
    if (!spot) {
      out.unnamed.push(`${m.p.item.title} (${fieldOf(m.p.item, 'x')}, ${fieldOf(m.p.item, 'y')})`);
      continue;
    }
    taken.push(spot.box);
    out.shapes.push(...spot.shapes);
  }
  return out;
}

/** What the chart says under itself of its own: what it left out, how it fitted and named, the names it had no room for, the jitter, and what its error bars show. */
export function scatOwnNotes(read, look, { dated, options, line, outliers, unnamed }) {
  const logged = look.log.x || look.log.y;
  return [
    ...(read.cut ? [`${read.cut} point${read.cut > 1 ? 's' : ''} at or below zero cannot stand on a log scale and ${read.cut > 1 ? 'are' : 'is'} left out.`] : []),
    ...(dated && look.askedX ? ['Dates take no log scale: x is linear.'] : []),
    ...(look.trend && !line ? ['No trend line: it needs 3 points or more, spread in both x and y.'] : []),
    ...(line && logged ? ['The least-squares line is fitted to the logs of the values on the log axes, so it is straight as drawn.'] : []),
    ...(outliers.size && look.names !== 'none' ? ['Named on plates: points more than 2 standard deviations of the residuals off the least-squares line of y on x.'] : []),
    ...scatFitNote(read.points, line, outliers, look.log),
    ...(unnamed.length ? [`Not named, for want of room: ${unnamed.join(', ')}.`] : []),
    ...(look.jitter ? [`Points are jittered by up to ${Math.round(look.jitter * 100)}% of each axis so overlaps show; their values are unchanged.`] : []),
    ...(read.errored ? [axesErrorNote(options)] : [])
  ];
}

/** The chart: the frame (legend and keys, gridlines, ticks, axes, titles), the trend line, error bars, the points, their names clear of all of it, and the notes under it. */
export function scatDraw(input) {
  const { items, options } = input;
  const dated = axesDated(items, 'x');
  const look = scatLook(options, dated);
  const read = scatPoints(items, dated, look.log);
  if (!read.points.length) return emptyScene('no points yet: give each item an x and a y');
  const line = scatFit(read.points.map((p) => [scatPlain(p.x, look.log.x), scatPlain(p.y, look.log.y)]));
  const ends = look.trend && line ? scatTrend(line, look.log) : [];
  const outliers = scatOutliers(read.points, line, look.log);
  const scales = axesXY(scatReach(read.points, ends, look.log), SCAT_LOOK, { dated, log: look.log, pad: SCAT_LOOK.pad });
  const titles = { x: axesTitle(options, 'x', 'y', look.log.x), y: axesTitle(options, 'y', 'y', look.log.y) };
  const fitted = ends.length ? line : null;
  const frame = axesFrame(scales, titles, scatLegend(read, options, fitted), SCAT_LOOK);
  const placed = scatPlaced(read, scales, frame.plot, look.jitter);
  const dots = [...placed].sort((a, b) => b.r - a.r).map((m) => scatDot(m, read.sized));
  const lines = [...(ends.length ? [scatTrendLine(ends, scales, frame.plot)] : []), ...scatWhiskers(placed, scales, frame.plot)];
  const named = scatNames(placed, frame.plot, look.names, outliers, lines.flatMap((s) => axesLineBoxes(s.points, Boolean(s.ends))));
  const own = scatOwnNotes(read, look, { dated, options, line: fitted, outliers, unnamed: named.unnamed });
  const shapes = [...frame.shapes, ...lines, ...dots, ...named.shapes];
  const foot = axesFoot(axesNotes(options, own), 0, frame.h, Math.max(frame.w, axesRoom(input.title, shapes)));
  return axesScene([...shapes, ...foot.shapes], frame.w, frame.h + foot.h);
}

export const FUNCTIONS = [scatRadius, scatLook, scatPoints, scatReach, scatSizeKey, scatLegend, scatPlaced, scatDot, scatTries, scatSpot, scatNames, scatOwnNotes, scatDraw, ...fit.FUNCTIONS];

export const CONSTANTS = { SCAT_LOOK, SCAT_NAMES, ...fit.CONSTANTS };

export const KINDS = [{
  name: 'scatter', title: 'Scatter plot', area: 'charts',
  about: 'how two measures go together: each item a point at x and y, named by its title; a size makes it a bubble, a series gives it a tone; a least-squares trend with r² on request',
  standard: 'No formal standard; accepted charting practice: ONS data visualisation guidance (gridlines both ways on a scatter plot, light, behind the data; a scatter axis may be cropped; legend above, left-aligned; source and notes under the chart); a bubble\'s area, not its radius, in proportion to its size; the least-squares line of y on x (NIST/SEMATECH e-Handbook of Statistical Methods §4.4.3.1), not drawn past the data, with r², the coefficient of determination; jitter small beside what the data show (Cleveland, The Elements of Graphing Data); a log axis says so and its base (EU data visualisation guide); error bars say what they show (Cumming, Fidler & Vaux 2007); axis titles "Quantity (unit)", or the SI form "Quantity / unit" (SI Brochure, NIST SP 811 §7.1)',
  fields: {
    x: 'where it stands along x: a number, or a date (YYYY-MM-DD)',
    y: 'where it stands up y (a number)',
    size: 'optional, a number from 0: the bubble\'s area',
    series: 'optional, the group it is in',
    xError: 'optional, the ± error of x: an error bar across',
    yError: 'optional, the ± error of y: an error bar up and down'
  },
  linkFields: {},
  choices: { names: SCAT_NAMES, units: ['parentheses', 'solidus'] },
  options: { trend: false, names: 'all', log: { x: false, y: false }, jitter: 0, errorMeaning: '', unit: '', units: 'parentheses', axis: { x: '', y: '', size: '' }, source: '', note: '' },
  draw: scatDraw,
  sample: {
    title: 'What each feature cost against how many use it',
    items: [
      { id: 'sc-undo', title: 'Undo', fields: { x: 3, y: 88, size: 40, series: 'Board' } },
      { id: 'sc-search', title: 'Search', fields: { x: 8, y: 64, size: 120, series: 'Board' } },
      { id: 'sc-export', title: 'Export', fields: { x: 12, y: 40, size: 85, series: 'Board' } },
      { id: 'sc-themes', title: 'Themes', fields: { x: 5, y: 70, size: 30, series: 'Board' } },
      { id: 'sc-minimap', title: 'Minimap', fields: { x: 9, y: 52, size: 18, series: 'Board' } },
      { id: 'sc-comments', title: 'Comments', fields: { x: 14, y: 38, size: 140, series: 'Board' } },
      { id: 'sc-links', title: 'Links', fields: { x: 4, y: 78, size: 60, series: 'Sandbox' } },
      { id: 'sc-templates', title: 'Templates', fields: { x: 11, y: 49, size: 95, series: 'Sandbox' } },
      { id: 'sc-snapping', title: 'Snapping', fields: { x: 2, y: 84, size: 25, series: 'Sandbox' } },
      { id: 'sc-history', title: 'History', fields: { x: 16, y: 30, size: 70, series: 'Sandbox' } },
      { id: 'sc-presence', title: 'Presence', fields: { x: 19, y: 81, size: 110, series: 'Sandbox' } },
      { id: 'sc-zoom', title: 'Zoom', fields: { x: 1, y: 90, size: 15, series: 'Sandbox' } }
    ],
    links: [],
    options: {
      trend: true, unit: { x: 'days', y: '% of users', size: 'count' }, axis: { x: 'Build effort', y: 'Adoption', size: 'Feature requests' },
      source: 'Sandbox build log and usage survey, autumn 2026'
    }
  }
}];
