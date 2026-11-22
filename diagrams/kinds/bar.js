/**
 * Bar chart: each item a category (its title the category's name) with its `value`; or, with the option `series`
 * naming fields ('2025', '2026'), a bar per series in its own tone, and a legend. `stack` puts a category's series
 * end to end ('stacked', with its total at the tip; parts below zero hang under the baseline and a diamond marks the
 * net total) or as shares of the category's total ('percent', every bar exactly 100%).
 *
 * Bars grow from a zero baseline that is always drawn: the value axis always holds 0, so a bar's length is its
 * value. A `min` other than 0 is refused, and the chart says so (ONS: a bar chart's axis never starts above zero).
 * Grouped bars may carry error bars (`error`, or the fields `errors` names per series), and the note under the chart
 * says what they show. Values stand at the bars' tips (inside the parts when stacked) unless `labels` is off.
 */
import { TYPE, textWidth, wrap } from '../scene.js';
import { emptyScene } from '../draw.js';
import { numberOf } from '../layout.js';
import { AXES_LOOK, axesAt, axesBase, axesBig, axesErrorNote, axesFoot, axesGrid, axesHit, axesLeft, axesLegend, axesNice, axesNotes, axesRoom, axesSay, axesScene, axesTexts, axesTitle, axesTitles, axesWhisker, axesWidest } from './axes.js';

/** Sizes: the least bar thickness up (grouped, stacked) and across (grouped, stacked), the gap in a group, the air between groups, the plot's length, the widest a category's name runs. */
export const BAR_LOOK = { thick: 28, stack: 44, across: 24, stackAcross: 30, gap: 2, air: 36, length: 320, span: 560, name: 150 };

/** The ways a category's series stand: side by side, end to end, or end to end as shares of 100%. */
export const BAR_MODES = ['none', 'stacked', 'percent'];

/** The series a bar chart draws: the fields the option `series` names (a list, or words split by commas), else `value`. */
export function barSeries(options) {
  const given = Array.isArray(options.series) ? options.series : String(options.series ?? '').split(',');
  const names = given.map((name) => String(name).trim()).filter(Boolean);
  return names.length ? names : ['value'];
}

/** How the series stand: the option `stack` ('stacked', 'percent', true), else side by side. */
export function barMode(options) {
  const given = options.stack === true || options.stack === 'true' ? 'stacked' : String(options.stack ?? 'none');
  return BAR_MODES.includes(given) ? given : 'none';
}

/** The field holding each series' ± error: as the option `errors` names them in the series' order; `error` for a lone `value`. */
export function barErrorFields(options, series) {
  const given = Array.isArray(options.errors) ? options.errors : String(options.errors ?? '').split(',');
  const names = given.map((name) => String(name).trim());
  return series.map((name, s) => names[s] || (series.length === 1 && name === 'value' ? 'error' : ''));
}

/** A category's bars side by side: each from 0 to its value, in its own slot, with its error. */
export function barSide(row, errors) {
  return row.map((value, s) => ({ s, slot: s, from: 0, to: value, value, error: errors[s] })).filter((seg) => Number.isFinite(seg.value));
}

/** A category's parts end to end in one slot: those from 0 up, and those below 0 down. */
export function barStack(row) {
  const sums = { up: 0, down: 0 };
  return row.flatMap((value, s) => {
    if (!Number.isFinite(value)) return [];
    const side = value < 0 ? 'down' : 'up';
    const from = sums[side];
    sums[side] += value;
    return [{ s, slot: 0, from, to: sums[side], value, error: NaN }];
  });
}

/** A category's values as shares of its total, in percent. */
export function barShares(row) {
  const total = row.filter(Number.isFinite).reduce((sum, value) => sum + value, 0);
  return row.map((value) => (Number.isFinite(value) && total > 0 ? (value / total) * 100 : NaN));
}

/** A stack's total, when it has two parts or more: the net, its words (said by `say`), and whether its parts lie both sides of zero. */
export function barTotal(list, say) {
  if (list.length < 2) return null;
  const net = list.reduce((sum, seg) => sum + seg.value, 0);
  return { net, text: say(net), mixed: list.some((seg) => seg.value < 0) && list.some((seg) => seg.value >= 0) };
}

/** The numbers drawn: per category its bars or parts (each with its words), the zero-based scale, and what the chart must say of them. */
export function barData(items, series, options, length) {
  const mode = barMode(options);
  const values = items.map((item) => series.map((name) => numberOf(item, name, NaN)));
  const fields = barErrorFields(options, series);
  const errors = items.map((item) => fields.map((name) => (name ? Math.abs(numberOf(item, name, NaN)) : NaN)));
  const rows = mode === 'percent' ? values.map(barShares) : values;
  const segments = rows.map((row, j) => (mode === 'none' ? barSide(row, errors[j]) : barStack(row)));
  const reach = segments.flat().flatMap((seg) => [seg.from, seg.to, ...(seg.error > 0 ? [seg.to - seg.error, seg.to + seg.error] : [])]);
  const count = Math.max(2, Math.round(length / AXES_LOOK.room.y));
  const scale = mode === 'percent' ? { ...axesNice(0, 100, count, true), suffix: '%' } : axesNice(Math.min(0, ...reach), Math.max(0, ...reach), count, true);
  const say = mode === 'percent' ? (value) => `${Math.round(value)}%` : axesSay(values.flat(), axesBig(scale));
  return {
    mode, scale, say, slots: mode === 'none' ? series.length : 1, labels: options.labels !== false && options.labels !== 'false',
    segments: segments.map((list) => list.map((seg) => ({ ...seg, text: say(seg.value) }))),
    negative: reach.some((value) => value < 0), signed: values.flat().some((value) => value < 0), errored: errors.flat().some((error) => error > 0)
  };
}

/** The words that stand outside the bars, past their tips: each grouped bar's value, or each one-signed stack's total. */
export function barOutside(data) {
  if (!data.labels || data.mode === 'percent') return [];
  if (data.mode === 'none') return data.segments.flat().map((seg) => ({ text: seg.text, below: seg.value < 0 }));
  return data.segments.map((list) => barTotal(list, data.say)).filter((total) => total && !total.mixed).map((total) => ({ text: total.text, below: total.net < 0 }));
}

/** Where each bar of a group starts across its band: the group centred, bars `thick` wide with a small gap between. */
export function barOffsets(count, thick, band) {
  const group = count * thick + (count - 1) * BAR_LOOK.gap;
  return Array.from({ length: count }, (_, k) => (band - group) / 2 + k * (thick + BAR_LOOK.gap));
}

/** The width of a band that holds a group of bars. */
export function barGroup(count, thick) {
  return count * thick + (count - 1) * BAR_LOOK.gap;
}

/** The bars' thickness, each category's band, and each slot's offset in it: wide enough for the words on and over the bars, and the names. */
export function barGeometry(data, names, horizontal) {
  const size = TYPE.text;
  const stacked = data.mode !== 'none';
  if (horizontal) {
    const thick = stacked ? BAR_LOOK.stackAcross : BAR_LOOK.across;
    const band = Math.max(barGroup(data.slots, thick) + 16, Math.max(1, ...names.map((lines) => lines.length)) * size * TYPE.line + 12);
    return { thick, band, offsets: barOffsets(data.slots, thick, band), horizontal };
  }
  const words = [...data.segments.flat().map((seg) => seg.text), ...barOutside(data).map((word) => word.text)];
  const thick = Math.max(stacked ? BAR_LOOK.stack : BAR_LOOK.thick, axesWidest(words, size) + (stacked ? 8 : 6));
  const band = Math.max(barGroup(data.slots, thick) + BAR_LOOK.air, axesWidest(names.flat(), size) + 16);
  return { thick, band, offsets: barOffsets(data.slots, thick, band), horizontal };
}

/** Where a slot of a category's band starts across the plot. */
export function barCross(plot, geo, j, slot) {
  return (geo.horizontal ? plot.y : plot.x) + j * geo.band + geo.offsets[slot];
}

/** One bar or part: from `start` to `end` along the value axis, `thick` across from `at`; it stands for its item. */
export function barShape(item, s, at, thick, [start, end], horizontal) {
  const [low, long] = [Math.min(start, end), Math.abs(end - start)];
  const box = horizontal ? { x: low, y: at, w: long, h: thick } : { x: at, y: low, w: thick, h: long };
  return { t: 'area', ...box, tone: s, fill: 0.85, r: 2, ref: item.card ? item.id : undefined };
}

/** Words at a bar's tip, just past the end it grows toward. */
export function barWord(text, at, thick, end, below, horizontal) {
  const size = TYPE.text;
  if (horizontal) return { t: 'text', x: end + (below ? -6 : 6), y: at + thick / 2 + size * 0.35, text, size, anchor: below ? 'end' : 'start' };
  return { t: 'text', x: at + thick / 2, y: below ? end + size + 4 : end - 6, text, size, anchor: 'middle' };
}

/** A part's value inside it, dark on its fill, where it fits; else nothing. */
export function barInside(text, cross, geo, [a, b]) {
  const size = TYPE.text;
  const [long, middle, word] = [Math.abs(b - a), (a + b) / 2, { text, size, anchor: 'middle', tone: 'ground', weight: 600 }];
  if (geo.horizontal) return long >= textWidth(text, size) + 8 ? { t: 'text', x: middle, y: cross + geo.thick / 2 + size * 0.35, ...word } : null;
  return long >= size * 1.3 && textWidth(text, size) <= geo.thick - 4 ? { t: 'text', x: cross + geo.thick / 2, y: middle + size * 0.35, ...word } : null;
}

/** Every bar and part: each category a band along the category axis, each series in its tone. */
export function barMarks(items, data, plot, geo) {
  const at = (value) => axesAt(data.scale, value, plot, geo.horizontal ? 'x' : 'y');
  return items.flatMap((item, j) => data.segments[j].map((seg) => barShape(item, seg.s, barCross(plot, geo, j, seg.slot), geo.thick, [at(seg.from), at(seg.to)], geo.horizontal)));
}

/** Each grouped bar's error bar: capped, from its value less its error to its value plus it, on a dark edge so it reads on any fill. */
export function barWhiskers(data, plot, geo) {
  const along = geo.horizontal ? 'x' : 'y';
  const at = (value) => axesAt(data.scale, value, plot, along);
  return data.segments.flatMap((list, j) => list.filter((seg) => seg.error > 0).flatMap((seg) => axesWhisker(barCross(plot, geo, j, seg.slot) + geo.thick / 2, at(seg.to - seg.error), at(seg.to + seg.error), along, 'ink', true)));
}

/** The values: past each grouped bar's tip (and its error bar), inside each part of a stack. */
export function barLabels(data, plot, geo) {
  const at = (value) => axesAt(data.scale, value, plot, geo.horizontal ? 'x' : 'y');
  return data.segments.flatMap((list, j) => list.map((seg) => {
    const cross = barCross(plot, geo, j, seg.slot);
    if (data.mode !== 'none') return barInside(seg.text, cross, geo, [at(seg.from), at(seg.to)]);
    const tip = seg.to + (seg.error > 0 ? (seg.value < 0 ? -seg.error : seg.error) : 0);
    return barWord(seg.text, cross, geo.thick, at(tip), seg.value < 0, geo.horizontal);
  })).filter(Boolean);
}

/** Each stack's total: at its tip when its parts lie one side of zero, else a diamond at its net total. */
export function barTotals(data, plot, geo) {
  if (data.mode !== 'stacked') return [];
  const at = (value) => axesAt(data.scale, value, plot, geo.horizontal ? 'x' : 'y');
  return data.segments.flatMap((list, j) => {
    const [total, middle] = [barTotal(list, data.say), barCross(plot, geo, j, 0) + geo.thick / 2];
    if (!total) return [];
    if (total.mixed) return [{ t: 'dot', ...(geo.horizontal ? { x: at(total.net), y: middle } : { x: middle, y: at(total.net) }), r: 6, shape: 'diamond', tone: 'ink', ring: true }];
    return data.labels ? [barWord(total.text, barCross(plot, geo, j, 0), geo.thick, at(total.net), total.net < 0, geo.horizontal)] : [];
  });
}

/** The values that a net total's diamond would cover, left out: the diamond says more. */
export function barClear(words, totals) {
  const marks = totals.filter((s) => s.t === 'dot').map((s) => ({ x: s.x - s.r * 1.4, y: s.y - s.r * 1.4, w: s.r * 2.8, h: s.r * 2.8 }));
  const boxOf = (s) => ({ x: s.x - textWidth(s.text, s.size) / 2, y: s.y - s.size * 0.8, w: textWidth(s.text, s.size), h: s.size * 1.1 });
  return words.filter((s) => s.anchor !== 'middle' || !marks.some((mark) => axesHit(mark, boxOf(s))));
}

/** The categories' names: under each band (up), or left of it ending at `edge` (across), each in at most two lines. */
export function barNames(names, plot, band, horizontal, edge) {
  const size = TYPE.text;
  return names.map((lines, j) => {
    const middle = (horizontal ? plot.y : plot.x) + j * band + band / 2;
    if (horizontal) return { t: 'text', x: edge, y: middle - ((lines.length - 1) * size * TYPE.line) / 2 + size * 0.35, text: lines.join('\n'), size, anchor: 'end' };
    return { t: 'text', x: middle, y: edge + size * 0.8, text: lines.join('\n'), size, anchor: 'middle' };
  });
}

/** What stands on the plot, in drawing order: the gridlines, bars, error bars, baseline, values and totals. */
export function barPlotShapes(items, data, plot, geo) {
  const along = geo.horizontal ? 'x' : 'y';
  const totals = barTotals(data, plot, geo);
  const words = data.labels ? barClear(barLabels(data, plot, geo), totals) : [];
  return [...axesGrid(data.scale, plot, along), ...barMarks(items, data, plot, geo), ...barWhiskers(data, plot, geo), axesBase(data.scale, plot, along), ...words, ...totals];
}

/** Bars standing up: categories along x, values up y, the legend over the plot, room above and below for the values, the notes under all, as wide as `room` lets them. */
export function barUp(items, data, titles, legend, notes, room) {
  const size = TYPE.text;
  const names = items.map((item) => wrap(item.title, BAR_LOOK.name, size, 2));
  const geo = barGeometry(data, names, false);
  const x = axesLeft(axesTexts(data.scale), titles.value);
  const key = axesLegend(legend, x, 0, Math.max(items.length * geo.band, 320));
  const plot = { x, y: key.h + (key.h ? 12 : 0) + size * 1.8, w: items.length * geo.band, h: BAR_LOOK.length };
  const edge = plot.y + plot.h + AXES_LOOK.gap + (data.negative ? size * 1.8 : 0);
  const under = edge + Math.max(1, ...names.map((lines) => lines.length)) * size * TYPE.line;
  const bottom = under + (titles.category ? AXES_LOOK.title * 2 : 0) + AXES_LOOK.gap;
  const foot = axesFoot(notes, 0, bottom, Math.max(plot.x + plot.w, 480, room));
  const shapes = [
    ...barPlotShapes(items, data, plot, geo), ...barNames(names, plot, geo.band, false, edge),
    ...axesTitles(plot, { x: titles.category, y: titles.value }, { left: 0, under }), ...key.shapes, ...foot.shapes
  ];
  return axesScene(shapes, plot.x + plot.w, bottom + foot.h);
}

/** Bars lying across: categories down y, values along x, the categories' names left of the plot, the values past the tips, the notes under all, as wide as `room` lets them. */
export function barAcross(items, data, titles, legend, notes, room) {
  const size = TYPE.text;
  const names = items.map((item) => wrap(item.title, BAR_LOOK.name, size, 2));
  const geo = barGeometry(data, names, true);
  const outside = barOutside(data);
  const words = (below) => axesWidest(outside.filter((word) => word.below === below).map((word) => word.text), size);
  const edge = (titles.category ? AXES_LOOK.title * 1.8 : 0) + axesWidest(names.flat(), size);
  const x = edge + AXES_LOOK.gap * 1.5 + (data.negative ? words(true) + 8 : 0);
  const key = axesLegend(legend, x, 0, BAR_LOOK.span);
  const plot = { x, y: key.h + (key.h ? 12 : 0) + AXES_LOOK.gap, w: BAR_LOOK.span, h: items.length * geo.band };
  const under = plot.y + plot.h + AXES_LOOK.gap + size * TYPE.line;
  const bottom = under + (titles.value ? AXES_LOOK.title * 2 : 0) + AXES_LOOK.gap;
  const foot = axesFoot(notes, 0, bottom, Math.max(plot.x + plot.w, room));
  const shapes = [
    ...barPlotShapes(items, data, plot, geo), ...barNames(names, plot, geo.band, true, edge),
    ...axesTitles(plot, { x: titles.value, y: titles.category }, { left: 0, under }), ...key.shapes, ...foot.shapes
  ];
  return axesScene(shapes, plot.x + plot.w + words(false) + 8, bottom + foot.h);
}

/** The axis titles: the category axis's, and the value axis's with its unit (for 100% bars, the share of the total). */
export function barTitles(options, percent) {
  const category = axesTitle(options, 'category', 'value');
  if (!percent) return { category, value: axesTitle(options, 'value', 'value') };
  const name = axesTitle({ axis: options.axis }, 'value', 'value') || 'Share';
  return { category, value: axesTitle({ axis: name, unit: '% of total', units: options.units }, 'value', 'value') };
}

/** The legend: a swatch per series when there are several, and the net total's diamond when a stack lies both sides of zero. */
export function barLegend(series, data) {
  const entries = series.length > 1 ? series.map((name, s) => ({ name, tone: s, mark: 'bar' })) : [];
  const mixed = data.mode === 'stacked' && data.segments.some((list) => barTotal(list, String)?.mixed);
  return mixed ? [...entries, { name: 'Net total', mark: 'dot', shape: 'diamond', tone: 'ink', ring: true }] : entries;
}

/** What the chart says under itself of its own: a refused axis start, and what its error bars show (or that stacks carry none). */
export function barOwnNotes(options, data) {
  const min = Number(options.min);
  return [
    ...(Number.isFinite(min) && min !== 0 ? [`The value axis starts at 0, not ${min}: a bar's length stands for its value, so a bar chart's axis is never cut short or broken.`] : []),
    ...(data.errored && data.mode === 'none' ? [axesErrorNote(options)] : []),
    ...(data.errored && data.mode !== 'none' ? ['Error bars are not drawn on stacked bars: a part\'s error does not stand at its end.'] : [])
  ];
}

/** The chart: bars up (or across), grouped or stacked by series, from a zero baseline, with its notes under it. */
export function barDraw(input) {
  const { items, options } = input;
  const series = barSeries(options);
  const horizontal = options.horizontal === true || options.horizontal === 'true';
  const data = barData(items, series, options, horizontal ? BAR_LOOK.span : BAR_LOOK.length);
  if (data.mode === 'percent' && data.signed) return emptyScene('a 100% stacked bar cannot show parts below zero: stack or group them instead');
  const notes = axesNotes(options, barOwnNotes(options, data));
  return (horizontal ? barAcross : barUp)(items, data, barTitles(options, data.mode === 'percent'), barLegend(series, data), notes, axesRoom(input.title));
}

export const FUNCTIONS = [barSeries, barMode, barErrorFields, barSide, barStack, barShares, barTotal, barData, barOutside, barOffsets, barGroup, barGeometry, barCross, barShape, barWord, barInside, barMarks, barWhiskers, barLabels, barTotals, barClear, barNames, barPlotShapes, barUp, barAcross, barTitles, barLegend, barOwnNotes, barDraw];

export const CONSTANTS = { BAR_LOOK, BAR_MODES };

export const KINDS = [{
  name: 'bar', title: 'Bar chart', area: 'charts',
  about: 'a value for each category, as bars from a zero baseline: each item a category with its value, or a value for each series the option names (grouped, stacked, or 100% stacked, with a legend)',
  standard: 'No formal standard; accepted charting practice: ONS data visualisation guidance (a bar chart\'s axis always starts at zero and is never cut; light gridlines kept even when bars are labelled, the zero line emphasised; categories on the vertical axis for horizontal bars; stacked parts below zero hang under the axis with the net total marked; 100% bars total exactly 100%; legend above, left-aligned; source and notes under the chart); error bars say what they show (Cumming, Fidler & Vaux 2007, J Cell Biol 177:7); axis titles "Quantity (unit)", or the SI form "Quantity / unit" (SI Brochure, NIST SP 811 §7.1)',
  fields: {
    value: 'the bar\'s value (a number); with the option series, a number in each field it names instead',
    error: 'optional, the ± error of a lone value (with series, the option errors names a field per series)'
  },
  linkFields: {},
  choices: { stack: BAR_MODES, units: ['parentheses', 'solidus'] },
  options: { series: [], stack: 'none', horizontal: false, labels: true, errors: [], errorMeaning: '', min: 0, unit: '', units: 'parentheses', axis: { category: '', value: '' }, source: '', note: '' },
  draw: barDraw,
  sample: {
    title: 'Satisfaction by quarter, 2025 vs 2026',
    items: [
      { id: 'bar-q1', title: 'Q1', fields: { 2025: 6.8, 2026: 7.2, ci2025: 0.2, ci2026: 0.18 } },
      { id: 'bar-q2', title: 'Q2', fields: { 2025: 7.1, 2026: 7.6, ci2025: 0.19, ci2026: 0.17 } },
      { id: 'bar-q3', title: 'Q3', fields: { 2025: 6.5, 2026: 7.9, ci2025: 0.23, ci2026: 0.16 } },
      { id: 'bar-q4', title: 'Q4', fields: { 2025: 7.0, 2026: 8.1, ci2025: 0.2, ci2026: 0.15 } }
    ],
    links: [],
    options: {
      series: ['2025', '2026'], errors: ['ci2025', 'ci2026'], errorMeaning: 'the 95% confidence interval of the mean',
      unit: 'score 0–10', axis: { category: 'Quarter', value: 'Mean satisfaction' }, source: 'Sandbox user survey',
      note: 'Replies (n), Q1 to Q4: 412, 398, 405 and 391 in 2025; 420, 433, 409 and 417 in 2026.'
    }
  }
}];
