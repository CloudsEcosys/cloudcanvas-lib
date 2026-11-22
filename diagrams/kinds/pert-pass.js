/**
 * The schedule the plans share (`pert`, `gantt`): the precedence diagramming method's forward and backward pass
 * over activities and the relations among them, the critical path, a relation's words, and the points of a
 * connector made tidy. A relation is finish-to-start (FS), start-to-start (SS), finish-to-finish (FF) or
 * start-to-finish (SF), with a lag in periods; a lead is a negative lag. Times count periods from the project's
 * start: an activity's start is the beginning of a period, its finish the end of one (ES + duration = EF).
 *
 * Forward:  FS ES(b) ≥ EF(a) + lag   SS ES(b) ≥ ES(a) + lag   FF EF(b) ≥ EF(a) + lag   SF EF(b) ≥ ES(a) + lag
 * Backward: FS LF(a) ≤ LS(b) − lag   SS LS(a) ≤ LS(b) − lag   FF LF(a) ≤ LF(b) − lag   SF LS(a) ≤ LF(b) − lag
 * Total float (slack) is LS − ES; an activity with none is critical.
 */
import { TYPE, textWidth } from '../scene.js';
import { label, ranksOf } from '../layout.js';

/** The relation types, finish-to-start first (the one a relation is when it says none). */
const PERT_TYPES = ['FS', 'SS', 'FF', 'SF'];

export const CONSTANTS = { PERT_TYPES };

/** A number without the noise of adding fractions. */
export function pertRound(n) {
  return Math.round(n * 1e6) / 1e6;
}

/** A relation's type (FS when it names none) and its lag in periods (a lead is negative; a '−' reads as minus). */
export function pertRelation(type, lag) {
  const kind = String(type ?? '').trim().toUpperCase();
  const by = Number(String(lag ?? 0).replace('−', '-').replace(/d$/i, ''));
  return { type: PERT_TYPES.includes(kind) ? kind : 'FS', lag: Number.isFinite(by) ? by : 0 };
}

/** The earliest start a relation allows its successor (of duration `dur`), from its predecessor's early times. */
export function pertEarliest(rel, p, dur) {
  const from = rel.type[0] === 'S' ? p.es : p.ef;
  return pertRound(from + rel.lag - (rel.type[1] === 'F' ? dur : 0));
}

/** The latest finish a relation allows its predecessor (of duration `dur`), from its successor's late times. */
export function pertLatest(rel, q, dur) {
  const to = rel.type[1] === 'S' ? q.ls : q.lf;
  return pertRound(to - rel.lag + (rel.type[0] === 'S' ? dur : 0));
}

/** Relations without repeats, and without those that close a loop. @returns the relations kept and each id's rank */
export function pertKept(ids, rels) {
  const { rank, forward } = ranksOf(ids, rels);
  const keep = new Set(forward.map(([a, b]) => `${a}\n${b}`));
  const same = (p, q) => p.from === q.from && p.to === q.to && p.type === q.type && p.lag === q.lag;
  return { rank, rels: rels.filter((rel, k) => keep.has(`${rel.from}\n${rel.to}`) && rels.findIndex((one) => same(one, rel)) === k) };
}

/**
 * The forward and backward pass. `acts` are [{ id, dur, from? }] (`from`: the earliest it may start, else the
 * project's start); `rels` are [{ from, to, type, lag }]. @returns each activity's times (dur, es, ef, ls, lf, slack,
 * critical), the project's start and end, each id's rank, and the relations kept
 */
export function pertSchedule(acts, rels, start = 0) {
  const ids = acts.map((act) => act.id);
  const kept = pertKept(ids, rels);
  const order = [...ids].sort((a, b) => kept.rank.get(a) - kept.rank.get(b));
  const times = new Map(acts.map((act) => [act.id, { dur: Math.max(0, act.dur), from: Number.isFinite(act.from) ? act.from : start }]));
  for (const id of order) {
    const t = times.get(id);
    t.es = Math.max(start, t.from, ...kept.rels.filter((rel) => rel.to === id).map((rel) => pertEarliest(rel, times.get(rel.from), t.dur)));
    t.ef = pertRound(t.es + t.dur);
  }
  const end = Math.max(start, ...[...times.values()].map((t) => t.ef));
  for (const id of [...order].reverse()) {
    const t = times.get(id);
    t.lf = Math.min(end, ...kept.rels.filter((rel) => rel.from === id).map((rel) => pertLatest(rel, times.get(rel.to), t.dur)));
    [t.ls, t.slack] = [pertRound(t.lf - t.dur), pertRound(t.lf - t.dur - t.es)];
    t.critical = t.slack <= 0;
  }
  return { times, start, end, rank: kept.rank, rels: kept.rels };
}

/** Whether a relation drives its successor: the successor's early times stand exactly where it puts them. */
export function pertDrives(pass, rel) {
  const [p, q] = [pass.times.get(rel.from), pass.times.get(rel.to)];
  return pertRound(q.es - pertEarliest(rel, p, q.dur)) === 0;
}

/** Whether a relation is on the critical path: both its ends critical, and it drives the second. */
export function pertTight(pass, rel) {
  const [p, q] = [pass.times.get(rel.from), pass.times.get(rel.to)];
  return p.critical && q.critical && pertDrives(pass, rel);
}

/**
 * The critical path: critical activities joined by critical relations, ending at the project's finish. Where the
 * critical activities fork, the chain with the most variance (each activity's, from `varianceOf`), the first of
 * equals. @returns its ids in order, its variance, and whether it holds every critical activity
 */
export function pertCriticalPath(pass, varianceOf = () => 0) {
  const ids = [...pass.times.keys()].filter((id) => pass.times.get(id).critical).sort((a, b) => pass.rank.get(a) - pass.rank.get(b));
  const tight = pass.rels.filter((rel) => pertTight(pass, rel));
  const best = new Map();
  for (const id of ids) {
    const before = tight.filter((rel) => rel.to === id && best.has(rel.from)).map((rel) => rel.from);
    const from = before.reduce((top, one) => (top === undefined || best.get(one).sum > best.get(top).sum ? one : top), undefined);
    best.set(id, { sum: pertRound(varianceOf(id) + (from === undefined ? 0 : best.get(from).sum)), from });
  }
  const ends = ids.filter((id) => pass.times.get(id).ef === pass.end);
  const last = ends.reduce((top, one) => (top === undefined || best.get(one).sum > best.get(top).sum ? one : top), undefined);
  const path = [];
  for (let id = last; id !== undefined; id = best.get(id).from) path.unshift(id);
  return { ids: path, variance: last === undefined ? 0 : best.get(last).sum, whole: path.length === ids.length };
}

/** A relation's words where it is more than a plain finish-to-start: its type and its lag or lead ('SS', 'FS +2', 'FF −1'). */
export function pertRelWords(rel) {
  if (rel.type === 'FS' && rel.lag === 0) return '';
  return rel.lag === 0 ? rel.type : `${rel.type} ${rel.lag > 0 ? '+' : '−'}${label(Math.abs(rel.lag))}`;
}

/** Points without repeats, and without the middle of three in a straight run. */
export function pertTidy(points) {
  const kept = points.filter((p, k) => k === 0 || p[0] !== points[k - 1][0] || p[1] !== points[k - 1][1]);
  const inline = (a, b, c) => (a[0] === b[0] && b[0] === c[0]) || (a[1] === b[1] && b[1] === c[1]);
  return kept.filter((p, k) => k === 0 || k === kept.length - 1 || !inline(kept[k - 1], p, kept[k + 1]));
}

/**
 * A plate with a relation's words on its line: at the middle of the line's longest run where the plate is clear of
 * every box in `avoid` ({ x, y, w, h }), else the next run, else at a quarter or three quarters along one; where none
 * is clear, the one that covers least. @returns the plate, and the box it takes (for the next plate to avoid)
 */
export function pertPlate(points, text, avoid, tone) {
  const [w, h] = [textWidth(text, TYPE.small) + 16, 24];
  const length = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const runs = points.slice(1).map((p, k) => [points[k], p]).sort((p, q) => length(q) - length(p));
  const spots = [0.5, 0.25, 0.75].flatMap((f) => runs.map(([a, b]) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]));
  const across = (lo, size, from, span) => Math.max(0, Math.min(lo + size, from + span) - Math.max(lo, from));
  const covered = ([x, y]) => avoid.reduce((sum, b) => sum + across(x - w / 2, w, b.x, b.w) * across(y - h / 2, h, b.y, b.h), 0);
  const [x, y] = spots.reduce((best, spot) => (covered(spot) < covered(best) ? spot : best), spots[0]);
  return { plate: { t: 'plate', x, y, text, tone }, box: { x: x - w / 2, y: y - h / 2, w, h } };
}

export const FUNCTIONS = [pertRound, pertRelation, pertEarliest, pertLatest, pertKept, pertSchedule, pertDrives, pertTight, pertCriticalPath, pertRelWords, pertTidy, pertPlate];
