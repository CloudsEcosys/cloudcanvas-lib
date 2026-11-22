/**
 * The plan behind a Gantt chart: the working calendar, each task's own dates and length, the relations among the
 * tasks, the rows (summaries over their tasks, numbered as a work breakdown structure), and the schedule by the
 * precedence diagramming method (`pert-pass.mjs`). Dates are whole days (YYYY-MM-DD, UTC), counted as days since
 * 1970; the schedule counts working days from the first task's start.
 */
import { dayOf, fieldOf, numberOf } from '../layout.js';
import { pertRelation, pertSchedule } from './pert-pass.js';

export const GANTT_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** The groups' tones, in order: red is kept for the critical path, amber for today, grey for baselines. */
const GANTT_TONES = ['blue', 'green', 'violet'];
/** The most working days a task, a baseline or a lag may take. */
const GANTT_LONGEST = 3650;

export const CONSTANTS = { GANTT_MONTHS, GANTT_TONES, GANTT_LONGEST };

/** Whether a field says yes: anything but nothing, false, 0 or 'no'. */
export function ganttYes(value) {
  if (value === undefined || value === null || value === false || value === 0) return false;
  return !['', 'false', 'no', '0'].includes(String(value).trim().toLowerCase());
}

/** Words from a field: a list, or words split by commas and spaces. */
export function ganttIds(value) {
  return (Array.isArray(value) ? value : String(value ?? '').split(/[\s,]+/)).map(String).filter(Boolean);
}

/** A day's calendar date (UTC), from its count of days since 1970. */
export function ganttDate(day) {
  const at = new Date(Math.floor(day) * 86400000);
  return { year: at.getUTCFullYear(), month: at.getUTCMonth(), date: at.getUTCDate(), weekday: at.getUTCDay() };
}

/** A day written short: 'Nov 18'. */
export function ganttShort(day) {
  const date = ganttDate(day);
  return `${GANTT_MONTHS[date.month].slice(0, 3)} ${date.date}`;
}

/** The Monday on or before a day. */
export function ganttMonday(day) {
  return day - ((((day + 3) % 7) + 7) % 7);
}

/** The working calendar: the weekdays worked (`workweek` 5: Monday to Friday, 6: to Saturday, 7: every day) and the days off (`off`: dates). */
export function ganttCalendar(options) {
  const week = [5, 6, 7].includes(Number(options.workweek)) ? Number(options.workweek) : 5;
  const off = ganttIds(options.off).map((date) => dayOf({ fields: { date } }, 'date')).filter(Number.isFinite);
  return { week, off: new Set(off) };
}

/** Whether a day is worked. */
export function ganttWorks(cal, day) {
  return (ganttDate(day).weekday + 6) % 7 < cal.week && !cal.off.has(day);
}

/** The first working day on or after a day. */
export function ganttNext(cal, day) {
  let at = day;
  while (!ganttWorks(cal, at)) at += 1;
  return at;
}

/** How many working days there are from one day up to (not with) another. */
export function ganttCount(cal, from, to) {
  let count = 0;
  for (let day = from; day < to; day += 1) if (ganttWorks(cal, day)) count += 1;
  return count;
}

/** The day working day `k` falls on, counting the first working day on or after `from` as 0. */
export function ganttNth(cal, from, k) {
  let day = ganttNext(cal, from);
  for (let left = Math.max(0, k); left > 0; left -= 1) day = ganttNext(cal, day + 1);
  return day;
}

/** Where period `k` of the schedule begins, as a day (a fraction runs into its day). */
export function ganttStartDay(cal, origin, k) {
  const whole = Math.floor(k);
  return ganttNth(cal, origin, whole) + (k - whole);
}

/** Where period `k` ends, as a day: the end of the working day before it (a fraction runs into its day). */
export function ganttEndDay(cal, origin, k) {
  const whole = Math.floor(k);
  if (k !== whole) return ganttNth(cal, origin, whole) + (k - whole);
  return k > 0 ? ganttNth(cal, origin, k - 1) + 1 : ganttNext(cal, origin);
}

/** A task's baseline on the calendar: from its baseline start to the end of its baseline end (or of its baseline days); null without one. */
export function ganttBaseline(item, cal, milestone) {
  const start = dayOf(item, 'baseStart');
  if (!Number.isFinite(start)) return null;
  const at = ganttNext(cal, start);
  if (milestone) return { start: at, end: at };
  const [last, days] = [dayOf(item, 'baseEnd'), numberOf(item, 'baseDays', NaN)];
  if (Number.isFinite(last) && last >= at) return { start: at, end: last + 1 };
  return { start: at, end: ganttEndDay(cal, at, Math.min(GANTT_LONGEST, days > 0 ? days : 1)) };
}

/** What a task says of itself: its first day (on to a working day), its length in working days (0 for a milestone), whether it says when, and its baseline. */
export function ganttOwn(item, cal) {
  const given = dayOf(item, 'start');
  const start = Number.isFinite(given) ? ganttNext(cal, given) : NaN;
  const [last, days] = [dayOf(item, 'end'), numberOf(item, 'days', NaN)];
  const milestone = ganttYes(fieldOf(item, 'milestone', false)) || days === 0;
  const counted = Number.isFinite(start) && Number.isFinite(last) && last >= start ? ganttCount(cal, start, last + 1) : NaN;
  const dur = milestone ? 0 : Math.min(GANTT_LONGEST, counted > 0 ? counted : days > 0 ? days : 1);
  return { start, dur, milestone, dated: Number.isFinite(start) || days >= 0 || milestone, base: ganttBaseline(item, cal, milestone) };
}

/** The tasks a task follows, from its `after` field: ids split by commas or spaces, each with its relation after it where it names one ('gt-a SS+2', 'gt-b FF', 'gt-c -1'). */
export function ganttPreds(value) {
  const out = [];
  for (const word of ganttIds(value)) {
    const rel = /^(FS|SS|FF|SF)?([+−-]\d+(?:\.\d+)?)?d?$/i.exec(word);
    if (rel && (rel[1] || rel[2]) && out.length) Object.assign(out.at(-1), pertRelation(rel[1] ?? out.at(-1).type, rel[2] ?? out.at(-1).lag));
    else out.push({ id: word, type: 'FS', lag: 0 });
  }
  return out;
}

/** Every relation among the items: by each one's `after`, and by each link whose fields say `dep` or a `type`; lags within bounds. */
export function ganttRels(items, links) {
  const rels = items.flatMap((item) => ganttPreds(fieldOf(item, 'after', '')).map((pred) => ({ from: pred.id, to: item.id, type: pred.type, lag: pred.lag })));
  for (const link of links.filter((one) => ganttYes(one.fields?.dep) || one.fields?.type)) rels.push({ from: link.from, to: link.to, ...pertRelation(link.fields.type, link.fields.lag) });
  return rels.filter((rel) => rel.from !== rel.to).map((rel) => ({ ...rel, lag: Math.max(-GANTT_LONGEST, Math.min(GANTT_LONGEST, rel.lag)) }));
}

/** Whether an item says anything of when it is: a start, an end, days, a milestone, a task before it or a baseline. */
export function ganttSays(item) {
  return ['start', 'end', 'days', 'milestone', 'after', 'baseStart'].some((name) => fieldOf(item, name, '') !== '');
}

/** The group an item stands in: '' for none, 'id:…' for a summary item, 'name:…' for a named group; none for a summary that would stand in itself. */
export function ganttParentKey(item, byId) {
  const group = String(fieldOf(item, 'group', ''));
  if (!group) return '';
  if (!byId.has(group)) return `name:${group}`;
  const seen = new Set();
  for (let at = group; byId.has(at) && !seen.has(at); at = String(fieldOf(byId.get(at), 'group', ''))) {
    if (at === item.id) return '';
    seen.add(at);
  }
  return `id:${group}`;
}

/**
 * The tree of rows: tasks under no group first, then each group, in the order they come. A group is a name, or the
 * id of an item: that item is its summary, and may stand in a group itself. An item with nothing to say of its dates
 * that is only named as an owner is no row.
 */
export function ganttTree(items) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const summaries = new Set(items.map((item) => String(fieldOf(item, 'group', ''))).filter((id) => byId.has(id)));
  const owners = new Set(items.map((item) => String(fieldOf(item, 'owner', ''))));
  const nodes = new Map([['', { kind: 'root', kids: [] }]]);
  const ensure = (key) => {
    if (nodes.has(key)) return nodes.get(key);
    const item = key.startsWith('id:') ? byId.get(key.slice(3)) : null;
    const node = { kind: 'group', name: item ? item.title : key.slice(5), item, kids: [] };
    nodes.set(key, node);
    ensure(item ? ganttParentKey(item, byId) : '').kids.push(node);
    return node;
  };
  for (const item of items) {
    if (summaries.has(item.id)) ensure(`id:${item.id}`);
    else if (!owners.has(item.id) || ganttSays(item)) ensure(ganttParentKey(item, byId)).kids.push({ kind: 'task', item });
  }
  return [...nodes.get('').kids].sort((a, b) => (a.kind === 'task' ? 0 : 1) - (b.kind === 'task' ? 0 : 1));
}

/** The ids of every task under a group, at any depth. */
export function ganttLeaves(node) {
  return node.kids.flatMap((kid) => (kid.kind === 'task' ? [kid.item.id] : ganttLeaves(kid)));
}

/** The rows, depth first: each with its depth, its number in the work breakdown structure (its own `wbs` where it gives one) and its group's tone. */
export function ganttFlatten(kids, depth = 0, prefix = '', tone = 'line') {
  return kids.flatMap((node, k) => {
    const wbs = String(fieldOf(node.item, 'wbs', '') || `${prefix}${k + 1}`);
    if (node.kind === 'task') return [{ kind: 'task', item: node.item, depth, wbs, tone }];
    const mine = depth === 0 ? GANTT_TONES[kids.slice(0, k).filter((one) => one.kind === 'group').length % GANTT_TONES.length] : tone;
    const head = { kind: 'group', name: node.name, item: node.item, depth, wbs, tone: mine, tasks: ganttLeaves(node) };
    return [head, ...ganttFlatten(node.kids, depth + 1, `${prefix}${k + 1}.`, mine)];
  });
}

/** A task's span on the calendar from its times; a milestone stands at the start of its own date, or at the end of the day it follows when the tasks before it set it (its `date`). */
export function ganttSpanOf(time, own, cal, origin) {
  const start = ganttStartDay(cal, origin, time.es);
  if (!own.milestone) return { start, end: ganttEndDay(cal, origin, time.ef), milestone: false, time, base: own.base };
  const pinned = Number.isFinite(own.start) && ganttCount(cal, origin, own.start) === time.es;
  const at = pinned || time.es === 0 ? start : ganttEndDay(cal, origin, time.es);
  return { start: at, end: at, milestone: true, date: pinned || time.es === 0 ? Math.floor(at) : Math.ceil(at) - 1, time, base: own.base };
}

/**
 * The schedule: each dated task's times by the forward and backward pass, in working days from the first task's
 * start (a task's own start is the earliest it may start: it starts later where the tasks before it say so; one with
 * no start starts when they let it), and its span on the calendar. A task with no start, no days and nothing before
 * it has no dates. A relation from an id that is no task is left out, and kept by its task to be shown. @returns
 * spans by id, the pass, the first day it counts from, and the ids not found by the task that names them
 */
export function ganttSchedule(rows, items, links, cal) {
  const own = new Map(rows.filter((row) => row.kind === 'task').map((row) => [row.item.id, ganttOwn(row.item, cal)]));
  const all = ganttRels(items, links).filter((rel) => own.has(rel.to));
  const rels = all.filter((rel) => own.has(rel.from));
  const stray = new Map();
  for (const rel of all.filter((one) => !own.has(one.from))) stray.set(rel.to, [...new Set([...(stray.get(rel.to) ?? []), rel.from])]);
  const dated = new Set([...own].filter(([, mine]) => mine.dated).map(([id]) => id));
  for (let size = -1; size !== dated.size;) {
    size = dated.size;
    rels.forEach((rel) => dated.has(rel.from) && dated.add(rel.to));
  }
  const starts = [...dated].map((id) => own.get(id).start).filter(Number.isFinite);
  if (!starts.length) throw new Error('no task has a start date');
  const origin = Math.min(...starts);
  const acts = [...dated].map((id) => ({ id, dur: own.get(id).dur, from: Number.isFinite(own.get(id).start) ? ganttCount(cal, origin, own.get(id).start) : undefined }));
  const pass = pertSchedule(acts, rels.filter((rel) => dated.has(rel.from) && dated.has(rel.to)), 0);
  return { spans: new Map([...dated].map((id) => [id, ganttSpanOf(pass.times.get(id), own.get(id), cal, origin)])), pass, origin, stray };
}

export const FUNCTIONS = [
  ganttYes, ganttIds, ganttDate, ganttShort, ganttMonday, ganttCalendar, ganttWorks, ganttNext, ganttCount, ganttNth, ganttStartDay,
  ganttEndDay, ganttBaseline, ganttOwn, ganttPreds, ganttRels, ganttSays, ganttParentKey, ganttTree, ganttLeaves, ganttFlatten, ganttSpanOf, ganttSchedule
];
