/**
 * Gantt chart: a project's tasks against a calendar, scheduled by the precedence diagramming method
 * (`gantt-plan.mjs`, `pert-pass.mjs`). Each task is a row: its work breakdown number (an option) and its name at the
 * left, and a bar on a true time axis (the months named over day or week ticks, a light line at each Monday, the
 * non-working days shaded) from the start of its first day to the end of its last, filled as far as it is done, with
 * how far it is done and its owner on a chip after it. Its baseline, where it has one, is a grey bar under it. A
 * milestone is a diamond. A summary row stands over each group's tasks: its name, and a bar from the first start to
 * the last finish with its ends turned down. Each relation is an arrow out of the end of its predecessor it speaks of
 * (the finish for FS and FF, the start for SS and SF) into the end of its successor (the start for FS and SS, the
 * finish for FF and SF), with its type and lag on a plate where it is more than a plain finish-to-start. The
 * critical path (tasks with no total float, and the relations that drive them) is red. The `today` option is a
 * dashed amber line through that day; nothing here reads the clock. A legend names what the chart uses.
 */
import { TYPE, textWidth, wrap } from '../scene.js';
import { dayOf, fieldOf, numberOf, sceneOf } from '../layout.js';
import * as plan from './gantt-plan.js';
import { GANTT_MONTHS, ganttCalendar, ganttDate, ganttEndDay, ganttFlatten, ganttMonday, ganttSchedule, ganttShort, ganttTree, ganttWorks, ganttYes } from './gantt-plan.js';
import { pertPlate, pertRelWords, pertTidy, pertTight } from './pert-pass.js';

/**
 * Sizes: a row, a bar (and with baselines, the slimmer bar and its baseline), the month band, the whole head, a
 * depth's indent, the names' column bounds, the gutter after it, a line's run out of a bar and into one, the shortest
 * run into a start from its left, how far in from a start a line may drop onto a bar (least and most), what a turn
 * back into a start costs a route, an owner's chip, a milestone's diamond, the units a day, a legend's swatch.
 */
const GANTT_SIZE = { row: 48, bar: 22, slim: 16, base: 6, month: 24, head: 56, indent: 16, least: 150, most: 300, gutter: 20, exit: 10, entry: 16, stub: 14, inset: 6, drop: 18, jog: 24, chip: 22, diamond: 9, scale: 24, swatch: 26 };

export const CONSTANTS = { GANTT_SIZE, ...plan.CONSTANTS };

/** The middle of row k. */
export function ganttCy(k) {
  return GANTT_SIZE.head + (k + 0.5) * GANTT_SIZE.row;
}

/** A row's bar and its baseline: the bar's top, height and middle; the baseline's top and height (none when the chart has no baselines). */
export function ganttBand(cy, baselines) {
  if (!baselines) return { top: cy - GANTT_SIZE.bar / 2, h: GANTT_SIZE.bar, mid: cy, base: 0 };
  return { top: cy - 12, h: GANTT_SIZE.slim, mid: cy - 12 + GANTT_SIZE.slim / 2, base: cy + 6 };
}

/** The width of the names' column: the longest name at its depth, within bounds. */
export function ganttNameWidth(rows) {
  const widths = rows.map((row) => row.depth * GANTT_SIZE.indent + textWidth(row.kind === 'group' ? row.name : row.item.title, TYPE.text) * (row.kind === 'group' ? 1.1 : 1));
  return Math.ceil(Math.min(GANTT_SIZE.most, Math.max(GANTT_SIZE.least, ...widths.map((w) => w + 4))));
}

/** The time axis: whole weeks round every bar and baseline; day ticks for three weeks or less, else week ticks; the columns at its left. */
export function ganttAxis(rows, spans, options) {
  const all = [...spans.values()].flatMap((span) => [[span.start, span.end], ...(span.base ? [[span.base.start, span.base.end]] : [])]);
  const first = Math.min(...all.map(([a]) => a));
  const last = Math.max(...all.map(([a, b]) => Math.max(b, a + 1)));
  const [d0, d1] = [ganttMonday(Math.floor(first)), ganttMonday(Math.ceil(last) + 6)];
  const scale = Math.max(4, Number(options.scale) || GANTT_SIZE.scale);
  const unit = ['day', 'week'].includes(options.unit) ? options.unit : d1 - d0 <= 21 ? 'day' : 'week';
  const wbs = ganttYes(options.wbs) ? Math.ceil(Math.max(textWidth('WBS', TYPE.small), ...rows.map((row) => textWidth(row.wbs, TYPE.text))) + 18) : 0;
  const name = ganttNameWidth(rows);
  return { d0, d1, scale, unit, wbs, name, left: wbs + name + GANTT_SIZE.gutter, baselines: all.length > spans.size };
}

/** Where a day begins on the axis. */
export function ganttX(axis, day) {
  return axis.left + (day - axis.d0) * axis.scale;
}

/** A month's name over its days (short, or none, when they are few), and the line where it begins. */
export function ganttMonth(axis, from, to) {
  const date = ganttDate(from);
  const room = (to - from) * axis.scale - 12;
  const words = [`${GANTT_MONTHS[date.month]} ${date.year}`, GANTT_MONTHS[date.month].slice(0, 3)];
  const text = words.find((one) => textWidth(one, TYPE.text) * 1.1 <= room);
  const x = ganttX(axis, from);
  const shapes = from === axis.d0 ? [] : [{ t: 'line', points: [[x, 0], [x, GANTT_SIZE.month]], tone: 'edge', width: 1.5 }];
  if (text) shapes.push({ t: 'text', x: x + 6, y: 17, text, weight: 600 });
  return shapes;
}

/** The head: each month named over its days, the columns' headings, the rule under the head, and a rule over each top group. */
export function ganttHead(axis, rows) {
  const starts = [];
  for (let day = axis.d0; day < axis.d1; day += 1) if (day === axis.d0 || ganttDate(day).date === 1) starts.push(day);
  const right = ganttX(axis, axis.d1);
  const rules = rows.map((row, k) => (row.kind === 'group' && row.depth === 0 && k > 0 ? GANTT_SIZE.head + k * GANTT_SIZE.row : null)).filter((y) => y !== null);
  const heading = (x, text) => ({ t: 'text', x, y: GANTT_SIZE.head - 12, text, size: TYPE.small, weight: 600, muted: true });
  return [
    ...starts.flatMap((day, k) => ganttMonth(axis, day, starts[k + 1] ?? axis.d1)),
    ...(axis.wbs ? [heading(0, 'WBS')] : []), heading(axis.wbs, 'Task'),
    ...[GANTT_SIZE.head, ...rules].map((y) => ({ t: 'line', points: [[0, y], [right, y]], tone: 'edge', width: y === GANTT_SIZE.head ? 1.5 : 1 }))
  ];
}

/** A tick's words: the day of the month, in its day's column (day ticks) or just after its Monday (week ticks). */
export function ganttTickLabel(axis, day) {
  const [x, text, y] = [ganttX(axis, day), String(ganttDate(day).date), GANTT_SIZE.head - 12];
  if (axis.unit === 'day') return { t: 'text', x: x + axis.scale / 2, y, text, size: TYPE.small, anchor: 'middle', muted: true };
  return { t: 'text', x: x + 5, y, text, size: TYPE.small, muted: true };
}

/** The ticks: a light line down the chart at each Monday, a short mark at each other day, and the days named. */
export function ganttTicks(axis, bottom) {
  const shapes = [];
  const every = axis.unit === 'day' ? Math.max(1, Math.ceil(24 / axis.scale)) : 7;
  for (let day = axis.d0; day <= axis.d1; day += 1) {
    const [x, monday] = [ganttX(axis, day), ganttDate(day).weekday === 1];
    if (monday) shapes.push({ t: 'line', points: [[x, GANTT_SIZE.month], [x, bottom]], tone: 'edge', width: 1 });
    else if (axis.scale >= 8) shapes.push({ t: 'line', points: [[x, GANTT_SIZE.head - 6], [x, GANTT_SIZE.head]], tone: 'edge', width: 1 });
    const named = axis.unit === 'day' ? (day - axis.d0) % every === 0 : monday;
    if (named && day < axis.d1) shapes.push(ganttTickLabel(axis, day));
  }
  return shapes;
}

/** Each run of non-working days (the calendar's weekends and days off) shaded down the chart, unless the days are too narrow to see. */
export function ganttOff(axis, bottom, cal) {
  if (axis.scale < 8) return [];
  const shapes = [];
  for (let day = axis.d0; day < axis.d1; day += 1) {
    if (ganttWorks(cal, day) || (day > axis.d0 && !ganttWorks(cal, day - 1))) continue;
    let end = day + 1;
    while (end < axis.d1 && !ganttWorks(cal, end)) end += 1;
    shapes.push({ t: 'area', x: ganttX(axis, day), y: GANTT_SIZE.head, w: (end - day) * axis.scale, h: bottom - GANTT_SIZE.head, tone: 'edge', fill: 0.22, stroke: false, r: 0 });
  }
  return shapes;
}

/** Today, when it falls on the chart: a dashed amber line through its day, its date under the chart. */
export function ganttToday(axis, bottom, options) {
  const day = dayOf({ fields: { today: options.today } }, 'today');
  if (!(day >= axis.d0 && day < axis.d1)) return [];
  const x = ganttX(axis, day + 0.5);
  return [
    { t: 'line', points: [[x, GANTT_SIZE.head], [x, bottom + 6]], tone: 'amber', width: 2, dash: 'dashed' },
    { t: 'text', x, y: bottom + 22, text: `today, ${ganttShort(day)}`, size: TYPE.small, anchor: 'middle', tone: 'amber' }
  ];
}

/** A row's number and name in the left columns: the name at its depth, its first line and an ellipsis when it is longer. */
export function ganttName(row, cy, axis, look = {}) {
  const [indent, text] = [row.depth * GANTT_SIZE.indent, row.kind === 'group' ? row.name : row.item.title];
  const room = axis.name - indent;
  const fit = textWidth(text, TYPE.text) <= room ? String(text) : `${wrap(text, room - textWidth('…', TYPE.text), TYPE.text, 99)[0] ?? ''}…`;
  const number = axis.wbs ? [{ t: 'text', x: 0, y: cy + 5, text: row.wbs, size: TYPE.text, muted: true }] : [];
  return [...number, { t: 'text', x: axis.wbs + indent, y: cy + 5, text: fit, size: TYPE.text, ...look }];
}

/** What a row says after its mark: a note, its owner, and the tasks its `after` names that are not found. */
export function ganttSay(item, note, ctx) {
  return { note, owner: String(fieldOf(item, 'owner', '')), stray: ctx.stray.get(item.id) ?? [] };
}

/**
 * The words after a bar or a milestone, on its middle: a note (how far done, or the date) beside it, the owner on a
 * chip (the owner's card, when it names one), past the baseline where the chip would stand on it, and in amber the
 * tasks its `after` names that are not found. @returns the shapes and where they end (−∞ for none)
 */
export function ganttWords(x, y, say, byId, base = { lo: Infinity, hi: -Infinity }) {
  const shapes = say.note ? [{ t: 'text', x, y: y + 4.5, text: say.note, size: TYPE.small, muted: true }] : [];
  let at = say.note ? x + textWidth(say.note, TYPE.small) + 10 : x;
  if (say.owner) {
    const card = byId.get(say.owner);
    const [text, h] = [card ? card.title : say.owner, GANTT_SIZE.chip];
    const w = textWidth(text, TYPE.small) + 18;
    if (at < base.hi + 6 && at + w > base.lo - 6) at = Math.max(at, base.hi + GANTT_SIZE.exit * 2);
    shapes.push({ t: 'area', x: at, y: y - h / 2, w, h, r: h / 2, tone: 'grey', fill: 0.16, ref: card?.card ? card.id : undefined });
    shapes.push({ t: 'text', x: at + 9, y: y + 4.5, text, size: TYPE.small });
    at += w + 10;
  }
  if (say.stray.length) {
    const text = `after ${say.stray.join(', ')}: no such task`;
    shapes.push({ t: 'text', x: at, y: y + 4.5, text, size: TYPE.small, tone: 'amber' });
    at += textWidth(text, TYPE.small) + 10;
  }
  return { shapes, end: shapes.length ? at - 10 : -Infinity };
}

/** A task's baseline under its bar: a grey bar, or a small grey diamond for a milestone. @returns the shapes and how far left and right it reaches */
export function ganttBase(span, band, axis) {
  if (!span.base || !band.base) return { shapes: [], lo: Infinity, hi: -Infinity };
  const [x0, x1] = [ganttX(axis, span.base.start), ganttX(axis, span.base.end)];
  if (span.milestone) return { shapes: [{ t: 'dot', x: x0, y: band.base + 3, r: 4.5, shape: 'diamond', tone: 'grey' }], lo: x0 - 6, hi: x0 + 6 };
  return { shapes: [{ t: 'area', x: x0, y: band.base, w: Math.max(2, x1 - x0), h: GANTT_SIZE.base, tone: 'grey', fill: 0.7, stroke: false, r: 2 }], lo: x0, hi: x1 };
}

/** What a line crossing a row must keep clear of: its marks and words, and the runs its own lines take into its start and out of its end. */
export function ganttKeep(lo, hi, end) {
  return [lo - GANTT_SIZE.stub, Math.max(hi + GANTT_SIZE.exit * 2, end)];
}

/** Where the part done ends: after done × its working days, counted on the working calendar from its start. */
export function ganttReach(span, done, axis, ctx) {
  return ganttX(axis, ganttEndDay(ctx.cal, ctx.origin, span.time.es + done * span.time.dur));
}

/** A task's row: its name, its baseline, its bar (red when critical), the part done, and its words. @returns the shapes, what a line must not cross, and where lines meet it (and may drop onto it, near its start) */
export function ganttTask(row, k, axis, ctx) {
  const [item, span, cy] = [row.item, ctx.spans.get(row.item.id), ganttCy(k)];
  const band = ganttBand(cy, axis.baselines);
  const [x0, x1] = [ganttX(axis, span.start), ganttX(axis, span.end)];
  const done = Math.min(1, Math.max(0, numberOf(item, 'done', 0)));
  const tone = ctx.mark && span.time.critical ? 'red' : row.tone;
  const bar = { t: 'area', x: x0, y: band.top, w: Math.max(2, x1 - x0), h: band.h, tone, fill: 0.28, r: 4, ref: item.card ? item.id : undefined };
  const filled = done > 0 ? [{ ...bar, w: Math.max(2, Math.min(x1, ganttReach(span, done, axis, ctx)) - x0), fill: 0.85, stroke: false }] : [];
  const base = ganttBase(span, band, axis);
  const words = ganttWords(x1 + GANTT_SIZE.exit * 2, band.mid, ganttSay(item, done > 0 ? `${Math.round(done * 100)}%` : '', ctx), ctx.byId, base);
  const [lo, hi] = [Math.min(x0, base.lo), Math.max(x1, base.hi)];
  const { inset, drop } = GANTT_SIZE;
  const land = x1 - x0 >= 2 * inset ? [x0 + inset, Math.min(x1 - inset, x0 + drop)] : [(x0 + x1) / 2, (x0 + x1) / 2];
  const anchor = { id: item.id, start: x0, end: x1, lo, hi, cy: band.mid, top: band.top, row: k, land, landY: band.top };
  return { shapes: [...ganttName(row, cy, axis), ...base.shapes, bar, ...filled, ...words.shapes], spans: [ganttKeep(lo, hi, words.end)], anchor };
}

/** A milestone's row: its name, its baseline, a diamond on its date (red when critical), the date beside it, and its owner. */
export function ganttMilestone(row, k, axis, ctx) {
  const [item, span, cy] = [row.item, ctx.spans.get(row.item.id), ganttCy(k)];
  const band = ganttBand(cy, axis.baselines);
  const [x, r] = [ganttX(axis, span.start), axis.baselines ? 8 : GANTT_SIZE.diamond];
  const base = ganttBase(span, band, axis);
  const [lo, hi] = [Math.min(x - r * 1.3, base.lo), Math.max(x + r * 1.3, base.hi)];
  const words = ganttWords(x + r * 1.3 + GANTT_SIZE.exit * 2, band.mid, ganttSay(item, ganttShort(span.date), ctx), ctx.byId, base);
  const tone = ctx.mark && span.time.critical ? 'red' : row.tone;
  const diamond = { t: 'dot', x, y: band.mid, r, shape: 'diamond', tone, ref: item.card ? item.id : undefined };
  const anchor = { id: item.id, start: x - r * 1.3, end: x + r * 1.3, lo, hi, cy: band.mid, top: band.mid, row: k, land: [x, x], landY: band.mid - r };
  return { shapes: [...ganttName(row, cy, axis), ...base.shapes, diamond, ...words.shapes], spans: [ganttKeep(lo, hi, words.end)], anchor };
}

/** A summary row: its name in its tone, a bar from its first task's start to its last task's finish with its ends turned down, and how far its tasks are done (by their days). */
export function ganttGroup(row, k, axis, ctx) {
  const cy = ganttCy(k);
  const shapes = ganttName(row, cy, axis, { weight: 700, tone: row.tone });
  const mine = row.tasks.map((id) => [id, ctx.spans.get(id)]).filter(([, span]) => span);
  if (!mine.length) return { shapes, spans: [] };
  const [x0, x1] = [ganttX(axis, Math.min(...mine.map(([, s]) => s.start))), ganttX(axis, Math.max(...mine.map(([, s]) => s.end)))];
  const ref = row.item?.card ? row.item.id : undefined;
  const [top, foot] = [cy - 5, cy + 3];
  shapes.push({ t: 'area', x: x0, y: top, w: Math.max(2, x1 - x0), h: foot - top, tone: row.tone, fill: 0.9, stroke: false, r: 1, ref });
  shapes.push({ t: 'poly', points: [[x0, foot], [x0 + 9, foot], [x0, foot + 8]], tone: row.tone, fill: 0.9, closed: true, width: 1 });
  shapes.push({ t: 'poly', points: [[x1, foot], [x1 - 9, foot], [x1, foot + 8]], tone: row.tone, fill: 0.9, closed: true, width: 1 });
  const days = mine.map(([id, span]) => [span.time.dur, Math.min(1, Math.max(0, numberOf(ctx.byId.get(id), 'done', 0)))]);
  const total = days.reduce((sum, [d]) => sum + d, 0);
  const done = total > 0 ? days.reduce((sum, [d, part]) => sum + d * part, 0) / total : 0;
  const words = ganttWords(x1 + GANTT_SIZE.exit * 2, cy, { note: done > 0 ? `${Math.round(done * 100)}%` : '', owner: '', stray: [] }, ctx.byId);
  return { shapes: [...shapes, ...words.shapes], spans: [[x0, Math.max(x1, words.end)]] };
}

/** A row for an item with no dates: its name (standing for its card), words saying so, and any task its `after` names that is not found. */
export function ganttUndated(row, k, axis, ctx) {
  const [top, cy] = [GANTT_SIZE.head + k * GANTT_SIZE.row, ganttCy(k)];
  const cell = row.item.card ? [{ t: 'area', x: axis.wbs, y: top + 4, w: axis.name, h: GANTT_SIZE.row - 8, fill: 0, stroke: false, ref: row.item.id }] : [];
  const words = ganttWords(axis.left + 6, cy, { ...ganttSay(row.item, 'no dates', ctx), owner: '' }, ctx.byId);
  return { shapes: [...cell, ...ganttName(row, cy, axis), ...words.shapes], spans: [[axis.left, words.end + 6]] };
}

/** One row drawn, by what it is. */
export function ganttRow(row, k, axis, ctx) {
  if (row.kind === 'group') return ganttGroup(row, k, axis, ctx);
  const span = ctx.spans.get(row.item.id);
  if (!span) return ganttUndated(row, k, axis, ctx);
  return span.milestone ? ganttMilestone(row, k, axis, ctx) : ganttTask(row, k, axis, ctx);
}

/** Where a line leaves its predecessor: out of its finish (FS, FF) at its middle and on from the bar's end; out of its start (SS, SF) along its top edge and left, past its baseline when it runs down. */
export function ganttExit(rel, a, down) {
  const { exit, entry } = GANTT_SIZE;
  if (rel.type[0] === 'F') return { x0: a.end, ya: a.cy, xa: a.end + exit };
  return { x0: a.start, ya: a.top, xa: (down ? a.lo : a.start) - exit - entry };
}

/**
 * How a line enters its successor from a run down (or up) at x. Into a start (FS, SS), coming down: from the left at
 * its middle when x is far enough left of it, or dropped straight onto its top near its start (a milestone's top
 * point); coming up: from the left, clear of its baseline. Into a finish (FF, SF): along its top edge from just past
 * its end. @returns `land(x)`: the points after the run, or null where it cannot enter from there; `xb`: the run it
 * turns back to when it cannot; `spots`: the runs worth trying
 */
export function ganttInto(rel, b, down) {
  const { entry, stub } = GANTT_SIZE;
  if (rel.type[1] === 'F') {
    const xb = (down ? b.end : b.hi) + entry;
    return { xb, land: (x) => (x === xb ? [[xb, b.top], [b.end, b.top]] : null), spots: [xb] };
  }
  const left = down ? b.start : b.lo;
  const [lo, hi] = down ? b.land : [Infinity, -Infinity];
  const land = (x) => (x <= left - stub ? [[x, b.cy], [b.start, b.cy]] : x >= lo && x <= hi ? [[x, b.landY]] : null);
  return { xb: left - entry, land, spots: [left - stub, lo, hi] };
}

/** The x a line runs at across the rows between its ends: clear of their bars and words, and the cheapest: the least run sideways, landing straight where it can. */
export function ganttPick(xa, into, between, least) {
  const clear = (x) => Number.isFinite(x) && x >= least && between.every(([lo, hi]) => x < lo - 6 || x > hi + 6);
  const cost = (x) => Math.abs(x - xa) + (into.land(x) ? 0 : Math.abs(x - into.xb) + GANTT_SIZE.jog);
  const [lo, hi] = [into.spots[1] ?? xa, into.spots[2] ?? xa];
  const spots = [xa, into.xb, ...into.spots, Math.min(Math.max(xa, lo), hi)];
  for (let k = 1; k <= 400; k += 1) spots.push(xa - k * 4, xa + k * 4, into.xb - k * 4, into.xb + k * 4);
  const fine = spots.filter(clear);
  return fine.reduce((best, x) => (cost(x) < cost(best) ? x : best), fine[0] ?? xa);
}

/**
 * A relation's points: out of the predecessor's finish (FS, FF) or start (SS, SF), down (or up) at the cheapest x clear
 * of the rows between, and into the successor's start (FS, SS) or finish (FF, SF). A successor that starts at or after
 * the end the line leaves is met straight: from its left, or dropped onto its top near its start; one that starts
 * before it is met by turning back along the line between rows.
 */
export function ganttRoute(rel, a, b, drawn, axis) {
  const { row, head } = GANTT_SIZE;
  const down = b.row > a.row;
  const [out, into] = [ganttExit(rel, a, down), ganttInto(rel, b, down)];
  const [g1, g2] = [head + (a.row + (down ? 1 : 0)) * row, head + (b.row + (down ? 0 : 1)) * row];
  const between = drawn.slice(Math.min(a.row, b.row) + 1, Math.max(a.row, b.row)).flatMap((one) => one.spans);
  const x = ganttPick(out.xa, into, between, axis.left);
  const tail = into.land(x) ?? [[x, g2], [into.xb, g2], ...into.land(into.xb)];
  return pertTidy([[out.x0, out.ya], [out.xa, out.ya], [out.xa, g1], [x, g1], ...tail]);
}

/** The relations drawn: the plain ones first and the critical ones (red) over them, and a plate on each that is more than a plain finish-to-start, clear of the rows' bars and words. */
export function ganttLinks(pass, drawn, axis, mark) {
  const anchors = new Map(drawn.filter((one) => one.anchor).map((one) => [one.anchor.id, one.anchor]));
  const rels = pass.rels.filter((rel) => anchors.has(rel.from) && anchors.has(rel.to));
  const tight = (rel) => mark && pertTight(pass, rel);
  const order = [...rels.filter((rel) => !tight(rel)), ...rels.filter(tight)];
  const lines = order.map((rel) => ({ t: 'line', points: ganttRoute(rel, anchors.get(rel.from), anchors.get(rel.to), drawn, axis), ends: ['none', 'arrow'], tone: tight(rel) ? 'red' : 'muted', width: tight(rel) ? 2.5 : 1.5, corner: 4 }));
  const avoid = drawn.flatMap((one, k) => one.spans.map(([lo, hi]) => ({ x: lo, y: ganttCy(k) - 12, w: hi - lo, h: 24 })));
  const plates = [];
  order.forEach((rel, k) => {
    const words = pertRelWords(rel);
    if (!words) return;
    const placed = pertPlate(lines[k].points, words, avoid, lines[k].tone);
    [avoid.push(placed.box), plates.push(placed.plate)];
  });
  return { lines, plates };
}

/** The legend under the chart: a swatch and a name for each mark the chart uses. */
export function ganttLegend(y, uses) {
  const { swatch } = GANTT_SIZE;
  const marks = {
    critical: [{ t: 'area', x: 0, y: y - 7, w: swatch, h: 14, tone: 'red', fill: 0.85, stroke: false, r: 3 }],
    done: [{ t: 'area', x: 0, y: y - 7, w: swatch, h: 14, tone: 'blue', fill: 0.28, r: 3 }, { t: 'area', x: 0, y: y - 7, w: swatch / 2, h: 14, tone: 'blue', fill: 0.85, stroke: false, r: 3 }],
    baseline: [{ t: 'area', x: 0, y: y - 3, w: swatch, h: GANTT_SIZE.base, tone: 'grey', fill: 0.7, stroke: false, r: 2 }],
    milestone: [{ t: 'dot', x: swatch / 2, y, r: 7, shape: 'diamond', tone: 'ink' }],
    summary: [{ t: 'area', x: 0, y: y - 5, w: swatch, h: 7, tone: 'ink', fill: 0.9, stroke: false, r: 1 }, { t: 'poly', points: [[0, y + 2], [7, y + 2], [0, y + 8]], tone: 'ink', fill: 0.9, closed: true, width: 1 }, { t: 'poly', points: [[swatch, y + 2], [swatch - 7, y + 2], [swatch, y + 8]], tone: 'ink', fill: 0.9, closed: true, width: 1 }],
    today: [{ t: 'line', points: [[swatch / 2, y - 10], [swatch / 2, y + 10]], tone: 'amber', width: 2, dash: 'dashed' }],
    off: [{ t: 'area', x: 0, y: y - 10, w: swatch, h: 20, tone: 'edge', fill: 0.5, stroke: false, r: 0 }]
  };
  const names = { critical: 'Critical path', done: 'Done', baseline: 'Baseline', milestone: 'Milestone', summary: 'Summary', today: 'Today', off: 'Non-working day' };
  const shapes = [];
  let x = 0;
  for (const key of Object.keys(names).filter((one) => uses[one])) {
    shapes.push(...marks[key].map((s) => (s.points ? { ...s, points: s.points.map(([px, py]) => [px + x, py]) } : { ...s, x: s.x + x })));
    shapes.push({ t: 'text', x: x + swatch + 8, y: y + 4.5, text: names[key], size: TYPE.small, muted: true });
    x += swatch + 8 + textWidth(names[key], TYPE.small) + 28;
  }
  return shapes;
}

/** What the chart uses, for its legend. */
export function ganttUses(rows, spans, axis, marks) {
  const tasks = rows.filter((row) => row.kind === 'task' && spans.has(row.item.id));
  return {
    critical: marks.critical && tasks.some((row) => spans.get(row.item.id).time.critical), done: tasks.some((row) => numberOf(row.item, 'done', 0) > 0),
    baseline: axis.baselines, milestone: tasks.some((row) => spans.get(row.item.id).milestone), summary: rows.some((row) => row.kind === 'group' && row.tasks.some((id) => spans.has(id))),
    today: marks.today, off: marks.off
  };
}

/** The chart: the head and the calendar behind, the relations, each row, today, the relations' plates, and the legend. */
export function drawGantt(input) {
  const { items, links, options } = input;
  const cal = ganttCalendar(options);
  const rows = ganttFlatten(ganttTree(items));
  const { spans, pass, origin, stray } = ganttSchedule(rows, items, links, cal);
  const axis = ganttAxis(rows, spans, options);
  const bottom = GANTT_SIZE.head + rows.length * GANTT_SIZE.row;
  const ctx = { byId: new Map(items.map((item) => [item.id, item])), spans, cal, origin, stray, mark: ganttYes(options.critical ?? true) };
  const drawn = rows.map((row, k) => ganttRow(row, k, axis, ctx));
  const { lines, plates } = ganttLinks(pass, drawn, axis, ctx.mark);
  const [off, today] = [ganttOff(axis, bottom, cal), ganttToday(axis, bottom, options)];
  const back = [...off, ...ganttTicks(axis, bottom), ...ganttHead(axis, rows)];
  const legend = ganttLegend(bottom + 54, ganttUses(rows, spans, axis, { critical: ctx.mark, today: today.length > 0, off: off.length > 0 }));
  return sceneOf([...back, ...lines, ...drawn.flatMap((one) => one.shapes), ...today, ...plates, ...legend], TYPE.text);
}

export const FUNCTIONS = [
  ...plan.FUNCTIONS, ganttCy, ganttBand, ganttNameWidth, ganttAxis, ganttX, ganttMonth, ganttHead, ganttTickLabel, ganttTicks, ganttOff,
  ganttToday, ganttName, ganttSay, ganttWords, ganttBase, ganttKeep, ganttReach, ganttTask, ganttMilestone, ganttGroup, ganttUndated, ganttRow,
  ganttExit, ganttInto, ganttPick, ganttRoute, ganttLinks, ganttLegend, ganttUses, drawGantt
];

export const KINDS = [{
  name: 'gantt', title: 'Gantt chart', area: 'plans',
  about: 'a project\'s tasks on a working calendar, scheduled from their starts, days and relations (FS, SS, FF, SF, with lag or lead): each item a bar from its start to its finish under its group\'s summary bar, filled as far as it is done, its baseline under it, milestones as diamonds, the critical path red, with arrows from each task to those that follow it',
  standard: 'PMI Practice Standard for Scheduling: a bar chart of a precedence-diagramming-method schedule: FS, SS, FF and SF relations with lag and lead drawn between the bar ends they join; milestones as diamonds; summary bars over their work breakdown structure; baseline bars beside the current bars; the critical path (zero total float) in red; percent complete; a status (today) line; non-working time shaded; a task-name column with an optional WBS column',
  fields: {
    start: 'the task\'s first day (YYYY-MM-DD); with tasks before it, the earliest it may start: it starts later where they say so',
    end: 'the task\'s last day (YYYY-MM-DD); or give days',
    days: 'how many working days the task lasts; 0 is a milestone; a task with days and no start starts when the tasks before it let it',
    group: 'the group the task stands under: a name, or the id of an item, which is then the group\'s summary (and may have a group itself)',
    done: 'how far the task is done, from 0 to 1',
    after: 'the ids of the tasks this one follows, split by commas, each with its relation after it where it is not a plain FS: \'gt-a SS+2, gt-b FF\', \'gt-c -1\' (a lead); a link with fields.dep or fields.type says the same',
    milestone: 'true for a milestone: a diamond on its date',
    owner: 'who does it, after the bar: an item\'s id (shown by its title, standing for its card) or a name',
    baseStart: 'the baseline\'s first day (YYYY-MM-DD): the plan the task is measured against',
    baseEnd: 'the baseline\'s last day (YYYY-MM-DD); or give baseDays',
    baseDays: 'how many working days the baseline lasts',
    wbs: 'the task\'s number in the work breakdown structure, over the one counted from its place'
  },
  linkFields: {
    dep: 'true: the link is a relation from the task before to the task after (finish-to-start unless it gives a type)',
    type: 'the relation: FS finish-to-start, SS start-to-start, FF finish-to-finish, SF start-to-finish',
    lag: 'working days between the two ends the relation joins; negative for a lead'
  },
  choices: { type: ['FS', 'SS', 'FF', 'SF'] },
  options: { today: '', scale: 24, unit: 'auto', workweek: 5, off: [], wbs: false, critical: true },
  draw: drawGantt,
  sample: {
    title: 'Diagram library, release 2',
    items: [
      { id: 'gt-contract', title: 'Kind contract', fields: { group: 'Design', start: '2026-11-02', days: 3, done: 1, owner: 'cast-coord-a', baseStart: '2026-11-02', baseDays: 3 } },
      { id: 'gt-layout', title: 'Layout helpers', fields: { group: 'Design', after: 'gt-contract', days: 5, done: 1, owner: 'cast-op-a', baseStart: '2026-11-05', baseDays: 4 } },
      { id: 'gt-kinds', title: 'Draw the kinds', fields: { group: 'Build', after: 'gt-layout', days: 7, done: 0.7, owner: 'cast-op-a', baseStart: '2026-11-11', baseDays: 6 } },
      { id: 'gt-preview', title: 'Preview pictures', fields: { group: 'Build', after: 'gt-kinds FF+2', days: 3, owner: 'cast-op-a' } },
      { id: 'gt-tests', title: 'Kind tests', fields: { group: 'Build', after: 'gt-kinds SS+2', days: 8, done: 0.3, owner: 'cast-op-b', baseStart: '2026-11-13', baseDays: 7 } },
      { id: 'gt-ship', title: 'Ship' },
      { id: 'gt-qa', title: 'Consolidated QA', fields: { group: 'gt-ship', after: 'gt-tests', days: 3, owner: 'cast-coord-a', baseStart: '2026-11-24', baseDays: 3 } },
      { id: 'gt-signoff', title: 'Sign-off', fields: { group: 'gt-ship', after: 'gt-qa', milestone: true, baseStart: '2026-11-27' } },
      { id: 'gt-release', title: 'Release', fields: { group: 'gt-ship', after: 'gt-signoff', days: 2, owner: 'cast-op-a' } },
      { id: 'gt-freeze', title: 'Change freeze', fields: { group: 'gt-ship', after: 'gt-qa SS', days: 2 } },
      { id: 'cast-coord-a', title: 'Coordinator: sandbox' },
      { id: 'cast-op-a', title: 'Operator: builder' },
      { id: 'cast-op-b', title: 'Operator: tests' }
    ],
    links: [{ from: 'gt-release', to: 'gt-freeze', fields: { type: 'SF' } }],
    options: { today: '2026-11-18', off: ['2026-11-26'], wbs: true }
  }
}];
