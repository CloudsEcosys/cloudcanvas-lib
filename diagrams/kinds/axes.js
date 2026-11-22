/**
 * What the bar, line and scatter charts share (no kinds of its own): nice scales over numbers, dates and powers of a
 * base, the gridlines (or tick marks) and tick words along an axis, the axis lines and titles, the legend, error
 * bars, words on plates at the charts' type size, the notes and source under a chart, and the frame of an x–y chart.
 *
 * The conventions held (no single formal standard covers charts): gridlines light and behind the data, the zero line
 * the one emphasised, ticks on round numbers, time axes with tick marks and no gridlines, dates as '7 Sep' with the
 * year under it, legend above and left-aligned, source and notes directly under the chart (ONS data visualisation
 * guidance); axis titles 'Quantity (unit)', or 'Quantity / unit' as the SI Brochure and NIST SP 811 §7.1 prefer; a
 * log axis says it is one and its base, ticked on whole powers (EU data visualisation guide); error bars always say
 * what they show (Cumming, Fidler & Vaux 2007).
 *
 * A scale is `{ lo, hi, ticks, dates, log?, suffix? }`: its domain from `lo` to `hi` (days since 1970 when `dates`),
 * the values its axis marks, the base when it is logarithmic, and words after each tick ('%'). A plot is the box
 * `{ x, y, w, h }` the data is drawn in: x runs left to right, y bottom to top.
 */
import { TYPE, textWidth, wrap } from '../scene.js';
import { dayOf, fieldOf, numberOf, sceneOf } from '../layout.js';

/** The look of the axes: type sizes, the gap from the plot to its words, a tick mark's length, the room one tick wants along x and y, a plate's height, an error bar's dark edge. */
export const AXES_LOOK = { tick: 15, title: 15, legend: 15, note: 15, plate: 15, gap: 8, mark: 6, room: { x: 80, y: 64 }, plateH: 26, edge: 5 };

/** The months, as a date tick names them: short, but June and July in full (ONS chart text). */
export const AXES_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The marker of each series in turn, so a series reads by its shape as well as its tone. */
export const AXES_MARKS = ['circle', 'square', 'diamond', 'triangle'];

/** The steps a date axis may take: whole days (7 and 14 fall on Mondays), else whole months. */
export const AXES_STEPS = { days: [1, 2, 7, 14], months: [1, 2, 3, 6, 12, 24, 60, 120] };

/** A nice step for a span cut into about `count` parts: 1, 2, 2.5 or 5 times a power of ten. */
export function axesStep(span, count) {
  const raw = span / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * power).find((step) => step >= raw * (1 - 1e-9)) ?? power * 10;
}

/** A scale over values from `low` to `high`, widened to whole steps at both ends; with `zero`, it reaches 0. */
export function axesNice(low, high, count = 5, zero = false) {
  let [a, b] = zero ? [Math.min(0, low), Math.max(0, high)] : [low, high];
  if (!Number.isFinite(a) || !Number.isFinite(b)) [a, b] = [0, 1];
  if (a === b) [a, b] = a === 0 ? [0, 1] : [a - Math.abs(a) / 2, b + Math.abs(b) / 2];
  const step = axesStep(b - a, count);
  const [first, last] = [Math.floor(a / step + 1e-9), Math.ceil(b / step - 1e-9)];
  const list = Array.from({ length: last - first + 1 }, (_, k) => Number(((first + k) * step).toPrecision(12)));
  return { lo: list[0], hi: list.at(-1), ticks: list, step, dates: false };
}

/** The base of the log scale an option asks for: 10 for `true`, the number given when it is above 1; 0 for linear. */
export function axesLogBase(given) {
  if (given === true || given === 'true') return 10;
  const base = Number(given);
  return Number.isFinite(base) && base > 1 ? base : 0;
}

/**
 * A log scale over positive values from `low` to `high`: ticks on whole powers of the base (every power, or every
 * few when there are many), and for base 10 over two powers or fewer, 2 and 5 times each between them.
 */
export function axesLog(low, high, base, count = 5) {
  const power = (v) => Math.log(v) / Math.log(base);
  const first = Math.floor(power(low) + 1e-9);
  const every = Math.max(1, Math.ceil((Math.ceil(power(high) - 1e-9) - first) / count));
  const steps = Math.max(1, Math.ceil((Math.ceil(power(high) - 1e-9) - first) / every));
  const powers = Array.from({ length: steps + 1 }, (_, k) => Number((base ** (first + k * every)).toPrecision(12)));
  const fine = base === 10 && steps <= 2 ? powers.flatMap((v, k) => (k < steps ? [v, Number((2 * v).toPrecision(12)), Number((5 * v).toPrecision(12))] : [v])) : powers;
  const lo = Math.max(...fine.filter((v) => v <= low * (1 + 1e-9)));
  const hi = Math.min(...fine.filter((v) => v >= high * (1 - 1e-9)));
  return { lo, hi, ticks: fine.filter((v) => v >= lo && v <= hi), log: base, dates: false };
}

/** A date scale from day `low` to day `high`, ticked on whole days, Mondays, or the 1st of months: about `count` ticks. */
export function axesDays(low, high, count = 6) {
  const [lo, hi] = low === high ? [low - 1, high + 1] : [low, high];
  const days = AXES_STEPS.days.find((step) => (hi - lo) / step <= count);
  if (days) return { lo, hi, ticks: axesDayTicks(lo, hi, days), dates: true };
  const months = AXES_STEPS.months.find((step) => (hi - lo) / (step * 30.44) <= count) ?? AXES_STEPS.months.at(-1);
  return { lo, hi, ticks: axesMonthTicks(lo, hi, months), dates: true };
}

/** Ticks every `step` days from `lo` to `hi`; a step of whole weeks falls on Mondays (day 4, 1970-01-05, was one). */
export function axesDayTicks(lo, hi, step) {
  const offset = step % 7 === 0 ? 4 : 0;
  const first = Math.ceil((lo - offset) / step) * step + offset;
  return Array.from({ length: Math.max(0, Math.floor((hi - first) / step) + 1) }, (_, k) => first + k * step);
}

/** Ticks on the 1st of every `step` months from `lo` to `hi`. */
export function axesMonthTicks(lo, hi, step) {
  const start = new Date(Math.ceil(lo) * 86400000);
  const out = [];
  for (let index = Math.floor((start.getUTCFullYear() * 12 + start.getUTCMonth()) / step) * step; axesMonthDay(index) <= hi; index += step) {
    if (axesMonthDay(index) >= lo) out.push(axesMonthDay(index));
  }
  return out;
}

/** The day the month numbered `index` (year × 12 + month) begins. */
export function axesMonthDay(index) {
  return Date.UTC(Math.floor(index / 12), ((index % 12) + 12) % 12, 1) / 86400000;
}

/** A day as a date tick says it: day then short month ('7 Sep'), as ONS chart text has it. */
export function axesDayText(day) {
  const date = new Date(Math.round(day) * 86400000);
  return `${date.getUTCDate()} ${AXES_MONTHS[date.getUTCMonth()]}`;
}

/** The year a day falls in. */
export function axesYear(day) {
  return new Date(Math.round(day) * 86400000).getUTCFullYear();
}

/** A number as an axis says it, one style for the whole axis: in full below 10,000 (`big` its largest), else k or M. */
export function axesNumber(value, big) {
  if (value === 0) return '0';
  if (big >= 1e6) return `${Number((value / 1e6).toPrecision(4))}M`;
  if (big >= 1e4) return `${Number((value / 1e3).toPrecision(4))}k`;
  return String(Number(Number(value).toPrecision(6)));
}

/** How a chart's own values are said, one style for them all: k or M when the axis is large (`big`), else each to the same decimal places (at most 3). */
export function axesSay(values, big) {
  const places = Math.min(3, Math.max(0, ...values.filter(Number.isFinite).map((value) => (String(Number(value.toPrecision(6))).split('.')[1] ?? '').length)));
  return (value) => (big >= 1e4 ? axesNumber(value, big) : value.toFixed(places));
}

/** The largest size of a scale's ticks, which sets how its numbers are said. */
export function axesBig(scale) {
  return Math.max(0, ...scale.ticks.map(Math.abs));
}

/** The words of a scale's ticks: dates, each power on its own terms on a log scale, else one style for the axis. */
export function axesTexts(scale) {
  const big = axesBig(scale);
  const say = (value) => (scale.log ? axesNumber(value, Math.abs(value)) : axesNumber(value, big));
  return scale.ticks.map((value) => (scale.dates ? axesDayText(value) : `${say(value)}${scale.suffix ?? ''}`));
}

/** How wide the widest of some words is at a size. */
export function axesWidest(texts, size) {
  return Math.max(0, ...texts.map((text) => textWidth(text, size)));
}

/** Whether a field holds dates (YYYY-MM-DD) on every item that has it. */
export function axesDated(items, name) {
  const given = items.map((item) => fieldOf(item, name, '')).filter((value) => value !== '');
  return given.length > 0 && given.every((value) => /^\d{4}-\d{2}-\d{2}/.test(String(value)));
}

/** A field as a place on its axis: days since 1970 for dates, else the number; NaN when it is neither. */
export function axesValue(item, name, dated) {
  return dated ? dayOf(item, name) : numberOf(item, name, NaN);
}

/** The series names, in the order they first appear (an item that names none is in the series ''). */
export function axesSeries(items, name = 'series') {
  return [...new Set(items.map((item) => String(fieldOf(item, name, ''))))];
}

/**
 * An axis title: its name from the option `axis` (names by axis, or one string for the value axis), with its unit
 * from `unit`: 'Name (unit)', or with the option `units: 'solidus'` the SI form 'Name / unit'. On a log axis it
 * says so, and its base.
 */
export function axesTitle(options, which, valueAxis, base = 0) {
  const pick = (given) => (typeof given === 'string' ? (which === valueAxis ? given : '') : String(given?.[which] ?? ''));
  const [name, unit] = [pick(options.axis).trim(), pick(options.unit).trim()];
  const solidus = options.units === 'solidus' ? `${name} / ${/[\s/]/.test(unit) ? `(${unit})` : unit}` : `${name} (${unit})`;
  const title = !unit ? name : !name ? unit : solidus;
  return base ? `${title}${title ? ', ' : ''}log scale (base ${base})` : title;
}

/** Where a value stands along a plot: left to right for 'x', bottom to top for 'y'; in proportion to its log on a log scale. */
export function axesAt(scale, value, plot, along) {
  const f = scale.log ? Math.log : (v) => v;
  const share = (f(value) - f(scale.lo)) / (f(scale.hi) - f(scale.lo) || 1);
  return along === 'x' ? plot.x + share * plot.w : plot.y + plot.h - share * plot.h;
}

/** The line at a tick: a gridline across the plot, or with `marks` a short tick mark outside it. */
export function axesTickLine(at, plot, along, marks) {
  const foot = plot.y + plot.h;
  if (along === 'y') return { t: 'line', points: marks ? [[plot.x - AXES_LOOK.mark, at], [plot.x, at]] : [[plot.x, at], [plot.x + plot.w, at]], tone: marks ? 'muted' : 'edge', width: 1, corner: 0 };
  return { t: 'line', points: marks ? [[at, foot], [at, foot + AXES_LOOK.mark]] : [[at, plot.y], [at, foot]], tone: marks ? 'muted' : 'edge', width: 1, corner: 0 };
}

/** A scale's gridlines (or tick marks) and each tick's words outside the plot, with the year under a date when it turns. */
export function axesGrid(scale, plot, along, marks = false) {
  const [size, gap, texts] = [AXES_LOOK.tick, AXES_LOOK.gap, axesTexts(scale)];
  return scale.ticks.flatMap((value, k) => {
    const at = axesAt(scale, value, plot, along);
    if (along === 'y') return [axesTickLine(at, plot, along, marks), { t: 'text', x: plot.x - gap, y: at + size * 0.35, text: texts[k], size, anchor: 'end', muted: true }];
    const under = plot.y + plot.h + gap + size * 0.8;
    const year = scale.dates && (k === 0 || axesYear(value) !== axesYear(scale.ticks[k - 1]));
    const shapes = [axesTickLine(at, plot, along, marks), { t: 'text', x: at, y: under, text: texts[k], size, anchor: 'middle', muted: true }];
    return year ? [...shapes, { t: 'text', x: at, y: under + size * TYPE.line, text: String(axesYear(value)), size, anchor: 'middle', muted: true }] : shapes;
  });
}

/** The axis line of a scale, over the grid: at zero when the scale holds it, emphasised; else at its low end, plain. */
export function axesBase(scale, plot, along) {
  const zero = !scale.log && !scale.dates && scale.lo <= 0 && scale.hi >= 0;
  const at = axesAt(scale, zero ? 0 : scale.lo, plot, along);
  const points = along === 'y' ? [[plot.x, at], [plot.x + plot.w, at]] : [[at, plot.y], [at, plot.y + plot.h]];
  return { t: 'line', points, tone: zero ? 'muted' : 'edge', width: zero ? 2 : 1.5, corner: 0 };
}

/** The room left of a plot: the y title up the side, then the widest tick word. */
export function axesLeft(texts, title) {
  return (title ? AXES_LOOK.title * 1.8 : 0) + axesWidest(texts, AXES_LOOK.tick) + AXES_LOOK.gap * 1.5;
}

/** The axis titles: x centred under the plot below `under`, y up the left side from `left`. */
export function axesTitles(plot, titles, { left, under }) {
  const size = AXES_LOOK.title;
  const out = [];
  if (titles.x) out.push({ t: 'text', x: plot.x + plot.w / 2, y: under + size * 1.4, text: titles.x, size, anchor: 'middle', weight: 600 });
  if (titles.y) out.push({ t: 'text', x: left + size, y: plot.y + plot.h / 2, text: titles.y, size, anchor: 'middle', weight: 600, rotate: -90 });
  return out;
}

/** An entry's mark, centred on y: a swatch for bars, a stroke (and marker, unless its shape is 'none') for lines, a marker for points, a disc for a size. */
export function axesKey(entry, x, y) {
  if (entry.mark === 'bar') return [{ t: 'area', x, y: y - 8, w: 22, h: 16, tone: entry.tone, fill: 0.85, r: 2 }];
  if (entry.mark === 'size') return [{ t: 'dot', x: x + entry.r, y, r: entry.r, tone: entry.tone, ring: true }];
  if (entry.mark === 'none') return [];
  const dot = { t: 'dot', x: x + 11, y, r: 5, shape: entry.shape ?? 'circle', tone: entry.tone, ring: entry.ring };
  const stroke = { t: 'poly', points: [[x, y], [x + 22, y]], tone: entry.tone, width: 2, dash: entry.dash };
  if (entry.mark === 'line') return entry.shape === 'none' ? [stroke] : [stroke, dot];
  return [dot];
}

/** How wide an entry's mark is. */
export function axesKeyWidth(entry) {
  return { size: entry.r * 2, none: 0 }[entry.mark] ?? 22;
}

/** The legend: entries in rows from (x, y), a new row past `width` or at an entry marked `row`; each its mark, then its name. @returns its shapes and height */
export function axesLegend(entries, x, y, width) {
  const size = AXES_LOOK.legend;
  const row = Math.max(size * 1.7, ...entries.map((entry) => (entry.mark === 'size' ? entry.r * 2 + 6 : 0)));
  const shapes = [];
  let [cx, cy] = [x, y];
  for (const entry of entries) {
    const mark = axesKeyWidth(entry);
    const w = mark + (mark ? 8 : 0) + textWidth(entry.name, size);
    if (cx > x && (entry.row || cx + w > x + width)) [cx, cy] = [x, cy + row];
    shapes.push(...axesKey(entry, cx, cy + row / 2), { t: 'text', x: cx + mark + (mark ? 8 : 0), y: cy + row / 2 + size * 0.35, text: entry.name, size });
    cx += w + 22;
  }
  return { shapes, h: entries.length ? cy - y + row : 0 };
}

/**
 * An error bar: a capped whisker from `from` to `to`, up and down at x = `at` (along 'y') or across at y = `at`
 * (along 'x'). With `edge`, it stands on a dark edge, so it reads over a light fill as over the dark ground.
 */
export function axesWhisker(at, from, to, along, tone = 'ink', edge = false) {
  if (!(Math.abs(to - from) > 1)) return [];
  const place = (a, b) => (along === 'y' ? [a, b] : [b, a]);
  const whisker = { t: 'line', points: [place(at, from), place(at, to)], ends: ['bar', 'bar'], tone, width: edge ? 2 : 1.5, corner: 0 };
  if (!edge) return [whisker];
  const caps = [from + Math.sign(to - from) * 2, to - Math.sign(to - from) * 2].map((end) => ({ t: 'line', points: [place(at - 8, end), place(at + 8, end)], tone: 'ground', width: AXES_LOOK.edge, corner: 0 }));
  return [{ t: 'line', points: whisker.points, tone: 'ground', width: AXES_LOOK.edge, corner: 0 }, ...caps, whisker];
}

/** The box a plate of words takes, centred on (x, y). */
export function axesPlateBox(text, x, y) {
  const [w, h] = [textWidth(text, AXES_LOOK.plate) + 14, AXES_LOOK.plateH];
  return { x: x - w / 2, y: y - h / 2, w, h };
}

/** Words on a dark plate at the charts' own type size, centred on (x, y), its edge in a tone; it may stand for a card. */
export function axesPlate(text, x, y, tone = 'muted', ref = undefined) {
  const box = axesPlateBox(text, x, y);
  return [
    { t: 'area', ...box, tone: 'ground', fill: 1, stroke: false, r: 5, ref },
    { t: 'area', ...box, tone, fill: 0, r: 5 },
    { t: 'text', x, y: y + AXES_LOOK.plate * 0.35, text, size: AXES_LOOK.plate, anchor: 'middle' }
  ];
}

/** The note every chart with error bars carries: what they show, as the option `errorMeaning` says, or that it was not said. */
export function axesErrorNote(options) {
  const meaning = String(options.errorMeaning ?? '').trim();
  return meaning ? `Error bars show ${meaning}.` : 'Error bars: what they show (a standard deviation, a standard error, a confidence interval) was not stated.';
}

/** The lines under a chart: its source, then its notes (the option `note`'s, then the chart's own), numbered when there are several. */
export function axesNotes(options, own = []) {
  const given = (Array.isArray(options.note) ? options.note : [options.note]).map((note) => String(note ?? '').trim()).filter(Boolean);
  const notes = [...given, ...own];
  const source = String(options.source ?? '').trim();
  const lines = source ? [`Source: ${source}`] : [];
  if (notes.length === 1) return [...lines, `Note: ${notes[0]}`];
  return [...lines, ...(notes.length ? ['Notes:'] : []), ...notes.map((note, k) => `${k + 1}. ${note}`)];
}

/** A line of words wrapped to a width, never leaving one word alone on its last row: narrower until two go down, in as many rows. */
export function axesWrap(line, width, size) {
  const rows = wrap(line, width, size, 4);
  if (rows.length < 2 || /\s/.test(rows.at(-1))) return rows;
  const tries = [0.95, 0.9, 0.85, 0.8, 0.75, 0.7].map((share) => wrap(line, width * share, size, 4));
  return tries.find((each) => each.length === rows.length && /\s/.test(each.at(-1))) ?? rows;
}

/** The width a chart's notes may take: as wide as the shapes above them, or as its frame's title (the frame is as wide as its title, less the scene's margin). */
export function axesRoom(title, shapes = []) {
  return Math.max(sceneOf(shapes, 0).w, textWidth(String(title ?? ''), TYPE.title + 2) * 1.08 - 16);
}

/** The notes under a chart from `top`, left-aligned at x, each wrapped to `width`. @returns their shapes and height */
export function axesFoot(lines, x, top, width) {
  const size = AXES_LOOK.note;
  const rows = lines.flatMap((line) => axesWrap(line, Math.max(width, 240), size));
  const shapes = rows.map((row, k) => ({ t: 'text', x, y: top + size * 1.2 + k * size * TYPE.line, text: row, size, anchor: 'start', tone: 'muted' }));
  return { shapes, h: rows.length ? size * 0.6 + rows.length * size * TYPE.line : 0 };
}

/** A range of values widened by a share of its span each side, never across zero when it keeps to one side of it. */
export function axesPad(list, pad) {
  const [low, high] = [Math.min(...list), Math.max(...list)];
  const room = (high - low) * pad;
  return [low >= 0 ? Math.max(0, low - room) : low - room, high <= 0 ? Math.min(0, high + room) : high + room];
}

/** A scale for values along an axis of a length: a log scale, dates, or nice numbers (reaching 0 with `zero`), widened by `pad`. */
export function axesScaleFor(values, { dated = false, log = 0, zero = false, pad = 0, length = 400, room = 64 } = {}) {
  const count = Math.max(2, Math.round(length / room));
  if (log) return axesLog(Math.min(...values), Math.max(...values), log, count);
  const [low, high] = axesPad(values, pad);
  return dated ? axesDays(low, high, count) : axesNice(low, high, count, zero);
}

/** The scales of an x–y chart from the values each axis must hold, ticked for a plot's size. */
export function axesXY(values, plot, { dated = false, log = { x: 0, y: 0 }, zero = false, pad = 0 } = {}) {
  return {
    x: axesScaleFor(values.x, { dated, log: log.x, pad, length: plot.w, room: AXES_LOOK.room.x }),
    y: axesScaleFor(values.y, { log: log.y, zero, pad, length: plot.h, room: AXES_LOOK.room.y })
  };
}

/**
 * The frame of an x–y chart of a size: the legend above, the gridlines (x with tick marks only, when `marks`), and
 * the axis lines and titles. The notes go under it, from its height, once the chart knows them all.
 */
export function axesFrame(scales, titles, legend, size, { marks = false } = {}) {
  const left = axesLeft(axesTexts(scales.y), titles.y);
  const key = axesLegend(legend, left, 0, size.w);
  const plot = { x: left, y: key.h + (key.h ? 14 : 0) + AXES_LOOK.gap, w: size.w, h: size.h };
  const under = plot.y + plot.h + AXES_LOOK.gap + (marks ? AXES_LOOK.mark : 0) + (scales.x.dates ? 2 : 1) * AXES_LOOK.tick * TYPE.line;
  const grid = [...axesGrid(scales.x, plot, 'x', marks), ...axesGrid(scales.y, plot, 'y'), axesBase(scales.x, plot, 'x'), axesBase(scales.y, plot, 'y')];
  const right = plot.x + plot.w + axesWidest(axesTexts(scales.x).slice(-1), AXES_LOOK.tick) / 2 + AXES_LOOK.gap;
  const bottom = under + (titles.x ? AXES_LOOK.title * 2 : 0) + AXES_LOOK.gap;
  return { plot, shapes: [...grid, ...axesTitles(plot, titles, { left: 0, under }), ...key.shapes], w: right, h: bottom };
}

/** Whether two boxes overlap. */
export function axesHit(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** Small boxes along a straight line, every few units, and with `capped` one over each cap: what words keep clear of so none sits on it. */
export function axesLineBoxes([[x0, y0], [x1, y1]], capped = false) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8));
  const along = Array.from({ length: steps + 1 }, (_, k) => ({ x: x0 + ((x1 - x0) * k) / steps - 2, y: y0 + ((y1 - y0) * k) / steps - 2, w: 4, h: 4 }));
  const cap = ([x, y]) => (x0 === x1 ? { x: x - 9, y: y - 3, w: 18, h: 6 } : { x: x - 3, y: y - 9, w: 6, h: 18 });
  return capped ? [...along, cap([x0, y0]), cap([x1, y1])] : along;
}

/** A chart's scene: sized to hold its shapes, and at least the size the chart laid itself out in. */
export function axesScene(shapes, w, h) {
  const scene = sceneOf(shapes, 16);
  return { ...scene, w: Math.max(scene.w, Math.ceil(w + 16)), h: Math.max(scene.h, Math.ceil(h + 16)) };
}

export const FUNCTIONS = [axesStep, axesNice, axesLogBase, axesLog, axesDays, axesDayTicks, axesMonthTicks, axesMonthDay, axesDayText, axesYear, axesNumber, axesSay, axesBig, axesTexts, axesWidest, axesDated, axesValue, axesSeries, axesTitle, axesAt, axesTickLine, axesGrid, axesBase, axesLeft, axesTitles, axesKey, axesKeyWidth, axesLegend, axesWhisker, axesPlateBox, axesPlate, axesErrorNote, axesNotes, axesWrap, axesRoom, axesFoot, axesPad, axesScaleFor, axesXY, axesFrame, axesHit, axesLineBoxes, axesScene];

export const CONSTANTS = { AXES_LOOK, AXES_MONTHS, AXES_MARKS, AXES_STEPS };

export const KINDS = [];
