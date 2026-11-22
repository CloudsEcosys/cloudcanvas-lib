/**
 * Pie chart: the parts of a whole. Each item is a part with a `value`; its wedge's angle is its share of the total,
 * from 12 o'clock clockwise, largest first (or in the items' own order with `keep`). Parts under the `other` share, and
 * past the `most` wedges, are merged into one grey "Other" wedge, last, its parts named in a note. With `total` the
 * whole is that number. Parts that fall short of it are incomplete data, which a pie is not meant for: the kind still
 * draws them, warns in amber, and shows the gap as a hatched "Unaccounted" wedge placed by its size and counted toward
 * `most`; parts that add to more are warned of. Each wedge is named beside the pie on a leader line (`labels:
 * 'direct'`) or in a key (`labels: 'legend'`), with its percent, value or both (`show`), values in `unit`. `explode`
 * pulls the named items' wedges out to stand apart. With `donut` the pie is a ring with the total in its hole. A value
 * below 0 is not part of a whole: it has no wedge, and a warning says so.
 */
import { TONES, TYPE, textWidth, wrap } from '../scene.js';
import { label, numberOf } from '../layout.js';
import { p3dEdges, p3dFit } from './plot3d-space.js';

/**
 * The pie's radius, the ring its names stand off at, how far out their column is, the space between names, how far an
 * exploded wedge moves (of the radius), the key; the hatch's spacing, how far it keeps in from a wedge's edges, and
 * how far in its outline runs (inside the ground line between wedges).
 */
const PIE_SIZE = { r: 130, ring: 16, column: 30, gap: 6, margin: 24, explode: 0.1, swatch: 14, key: 44, note: 420, hatch: 7, inset: 3.5, edge: 1.75 };

/** The items by what their value makes them: parts (above 0), zeros, negatives, and those with no number. */
export function pieSort(items) {
  const all = items.map((item, k) => ({ item, value: numberOf(item, 'value', NaN), k }));
  return {
    parts: all.filter((p) => p.value > 0),
    zero: all.filter((p) => p.value === 0).map((p) => p.item),
    negative: all.filter((p) => p.value < 0),
    none: all.filter((p) => !Number.isFinite(p.value)).map((p) => p.item)
  };
}

/**
 * The parts merged into "Other": every part under the `other` share of the whole when there are two or more, and the
 * smallest past the `most` wedges, `held` of which are already taken (by "Unaccounted").
 */
export function pieMerged(parts, options, whole, held = 0) {
  const least = Math.max(0, Number(options.other) || 0);
  const most = Math.max(0, Math.floor(Number(options.most) || 0));
  const room = most - held;
  const small = [...parts].sort((a, b) => a.value - b.value || b.k - a.k);
  const under = small.filter((p) => p.value / whole < least);
  const over = most > 1 && parts.length > room ? small.slice(0, parts.length - room + 1) : [];
  const merged = new Set([...(under.length > 1 ? under : []), ...over]);
  return merged.size > 1 ? merged : new Set();
}

/**
 * The wedges' parts in order: largest first unless `keep` (with what the parts leave of a stated `total`, "Unaccounted",
 * placed by its size, or after the kept parts), then "Other", last.
 */
export function pieParts(parts, options) {
  const sum = parts.reduce((all, p) => all + p.value, 0);
  const total = Number(options.total) > 0 ? Number(options.total) : sum;
  const missing = total - sum > total * 1e-9 ? total - sum : 0;
  const merged = pieMerged(parts, options, Math.max(sum, total), missing ? 1 : 0);
  const rest = missing ? [{ item: { id: '', title: 'Unaccounted', card: false }, value: missing, k: parts.length, tone: 'ground', hatch: true }] : [];
  const shown = [...parts.filter((p) => !merged.has(p)), ...rest];
  if (options.keep !== true) shown.sort((a, b) => b.value - a.value || a.k - b.k);
  const other = merged.size ? [{ item: { id: '', title: 'Other', card: false }, value: [...merged].reduce((all, p) => all + p.value, 0), tone: 'grey', merged: [...merged] }] : [];
  return { shown: [...shown, ...other], merged: [...merged].sort((a, b) => b.value - a.value || a.k - b.k), sum, total };
}

/** Each part's wedge: its share, its angles (radians from 12 o'clock, clockwise, the last closing at 2π), its colour. */
export function pieWedges(shown) {
  const whole = shown.reduce((sum, p) => sum + p.value, 0);
  let [at, coloured] = [0, 0];
  return shown.map((p, k) => {
    const [share, a0] = [p.value / whole, at];
    at += share * Math.PI * 2;
    // Five colours go round the parts, grey kept for "Other": the last wedge, which touches the first, never takes the first's colour.
    const c = p.tone ? 0 : coloured++;
    const tone = p.tone ?? (c > 0 && k === shown.length - 1 && c % 5 === 0 ? 2 : c % 5);
    return { ...p, share, a0, a1: k === shown.length - 1 ? Math.PI * 2 : at, tone };
  });
}

/** Whether a point (from the pie's centre) is inside a wedge, at least `PIE_SIZE.inset` in from each of its edges. */
export function pieInside(w, r, hole, [x, y]) {
  const [rho, m] = [Math.hypot(x, y), PIE_SIZE.inset];
  const a = (Math.atan2(x, -y) + Math.PI * 2) % (Math.PI * 2);
  const off = (turn) => (turn < Math.PI / 2 ? rho * Math.sin(turn) : rho);
  return rho >= hole + m && rho <= r - m && a >= w.a0 && a <= w.a1 && off(a - w.a0) >= m && off(w.a1 - a) >= m;
}

/** One hatch line, `d` across from the centre, rising at 45°: the runs along it, sampled every unit, where `inside` holds. */
export function pieRuns(inside, d, reach) {
  const at = (t) => [(d + t) / Math.SQRT2, (d - t) / Math.SQRT2];
  const ts = Array.from({ length: 2 * Math.ceil(reach) + 1 }, (_, k) => k - Math.ceil(reach));
  const hits = ts.map((t) => inside(at(t)));
  const runs = [];
  ts.forEach((t, k) => {
    if (hits[k] && k > 0 && hits[k - 1]) runs.at(-1)[1] = at(t);
    else if (hits[k]) runs.push([at(t), at(t)]);
  });
  return runs.filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) >= 2);
}

/** Hatching over a region round (0, 0): lines rising at 45°, `PIE_SIZE.hatch` apart, within `reach`, where `inside` holds. */
export function pieHatch(inside, reach) {
  const count = Math.floor(reach / PIE_SIZE.hatch);
  return Array.from({ length: count * 2 + 1 }, (_, k) => (k - count) * PIE_SIZE.hatch).flatMap((d) => pieRuns(inside, d, reach));
}

/** A wedge's outline, `PIE_SIZE.edge` in from its edges: along its rim, then back along the hole (or to its tip near the centre). */
export function pieOutline(w, r, hole) {
  const [m, span, mid] = [PIE_SIZE.edge, w.a1 - w.a0, (w.a0 + w.a1) / 2];
  const turn = (rad) => Math.min(Math.asin(Math.min(1, m / rad)), span / 2);
  const along = (rad, from, to) => {
    const n = Math.max(2, Math.ceil(Math.abs(to - from) / 0.04));
    return Array.from({ length: n + 1 }, (_, k) => from + ((to - from) * k) / n).map((a) => [rad * Math.sin(a), -rad * Math.cos(a)]);
  };
  const tip = Math.min(span < Math.PI ? m / Math.sin(span / 2) : m, r - m);
  const inner = hole ? along(hole + m, w.a1 - turn(hole + m), w.a0 + turn(hole + m)) : [[tip * Math.sin(mid), -tip * Math.cos(mid)]];
  return [...along(r - m, w.a0 + turn(r - m), w.a1 - turn(r - m)), ...inner];
}

/** The marks of a wedge no part accounts for: hatched and outlined in the light muted tone, apart from the parts and from grey "Other". */
export function pieHatched(w, r, hole) {
  const [dx, dy] = w.push;
  const move = (points) => points.map(([x, y]) => [x + dx, y + dy]);
  const lines = pieHatch((p) => pieInside(w, r, hole, p), r).map((run) => ({ t: 'poly', points: move(run), tone: 'muted', width: 1.2 }));
  return [...lines, { t: 'poly', points: move(pieOutline(w, r, hole)), tone: 'muted', width: 1.5, closed: true }];
}

/** A key's swatch for a hatched wedge: the same hatch and outline in a square of the swatch's size at (x, y). */
export function pieHatchSwatch(x, y) {
  const half = PIE_SIZE.swatch / 2;
  const [cx, cy] = [x + half, y + half];
  const lines = pieHatch(([px, py]) => Math.max(Math.abs(px), Math.abs(py)) <= half - 2, half * 1.5).map((run) => ({ t: 'poly', points: run.map(([px, py]) => [px + cx, py + cy]), tone: 'muted', width: 1.2 }));
  const box = [[x + 1, y + 1], [x + PIE_SIZE.swatch - 1, y + 1], [x + PIE_SIZE.swatch - 1, y + PIE_SIZE.swatch - 1], [x + 1, y + PIE_SIZE.swatch - 1]];
  return [...lines, { t: 'poly', points: box, tone: 'muted', width: 1.5, closed: true }];
}

/** A share as a whole percent; under half a percent is "<1%", and a share short of the whole is never "100%". */
export function piePercent(share) {
  const pct = share * 100;
  if (pct > 0 && pct < 0.5) return '<1%';
  if (pct >= 99.5 && share < 1) return '>99%';
  return `${Math.round(pct)}%`;
}

/** An amount in the chart's unit: "18 h", or "18" with no unit. */
export function pieAmount(value, unit) {
  return unit ? `${label(value)} ${unit}` : label(value);
}

/** A wedge's words: its name, then its percent, its value, or its value with the percent after it (`say`: show, unit). */
export function pieWords(w, say) {
  const amount = pieAmount(w.value, say.unit);
  const figure = { value: amount, both: `${amount} (${piePercent(w.share)})` }[say.show] ?? piePercent(w.share);
  return `${w.item.title} · ${figure}`;
}

/** Where a wedge's centre stands: the pie's, or moved out along its middle when it is exploded. */
export function piePush(w, exploded, r) {
  if (!w.item.id || !exploded.includes(w.item.id)) return [0, 0];
  const mid = (w.a0 + w.a1) / 2;
  return [Math.sin(mid) * r * PIE_SIZE.explode, -Math.cos(mid) * r * PIE_SIZE.explode];
}

/**
 * Labels on one side, sorted top to bottom, moved as little as they can be so each is at least `step` below the one
 * above: a label that would overlap the one before joins its group, and each group centres on where its labels want to be.
 */
export function pieSpread(list, step) {
  const top = (group) => group.sum / group.members.length;
  const join = (a, b) => ({ members: [...a.members, ...b.members], sum: a.sum + b.sum - b.members.length * a.members.length * step });
  const groups = [];
  for (const one of list) {
    groups.push({ members: [one], sum: one.y });
    while (groups.length > 1 && top(groups.at(-2)) + groups.at(-2).members.length * step > top(groups.at(-1))) groups.push(join(...groups.splice(-2, 2)));
  }
  groups.forEach((group) => group.members.forEach((one, k) => { one.y = top(group) + k * step; }));
  return list;
}

/** One wedge's words in its column, and its leader: straight out from its rim, then across to the words. */
export function pieLabel({ w, mid, y }, sign, r, say) {
  const [dx, dy] = w.push;
  const ring = r + PIE_SIZE.ring;
  const column = sign * (ring + PIE_SIZE.column + r * PIE_SIZE.explode);
  const [sin, cos] = [Math.sin(mid), -Math.cos(mid)];
  return [
    { t: 'line', points: [[dx + r * sin, dy + r * cos], [dx + ring * sin, dy + ring * cos], [column - sign * 6, y]], tone: 'muted', width: 1, corner: 0 },
    { t: 'text', x: column, y: y + TYPE.text * 0.35, text: pieWords(w, say), size: TYPE.text, anchor: sign > 0 ? 'start' : 'end' }
  ];
}

/** Every wedge's label: right-hand wedges named on the right, left-hand on the left, none overlapping. */
export function pieLabels(wedges, r, say) {
  const ring = r + PIE_SIZE.ring;
  const step = TYPE.text * TYPE.line + PIE_SIZE.gap;
  const sides = [[], []];
  for (const w of wedges) {
    const mid = (w.a0 + w.a1) / 2;
    sides[Math.sin(mid) >= 0 ? 0 : 1].push({ w, mid, y: w.push[1] - ring * Math.cos(mid) });
  }
  return sides.flatMap((side, s) => pieSpread(side.sort((a, b) => a.y - b.y), step).flatMap((one) => pieLabel(one, s ? -1 : 1, r, say)));
}

/** The key beside the pie: a swatch in each wedge's colour (hatched for a hatched wedge) and its words, in the wedges' order, top to bottom. */
export function pieKey(wedges, r, say) {
  const step = TYPE.text * TYPE.line + PIE_SIZE.gap;
  const [x, top] = [r * (1 + PIE_SIZE.explode) + PIE_SIZE.key, -((wedges.length - 1) * step) / 2];
  return wedges.flatMap((w, k) => [
    { t: 'area', x, y: top + k * step - PIE_SIZE.swatch / 2, w: PIE_SIZE.swatch, h: PIE_SIZE.swatch, tone: w.tone, fill: 0.85, r: 3 },
    ...(w.hatch ? pieHatchSwatch(x, top + k * step - PIE_SIZE.swatch / 2) : []),
    { t: 'text', x: x + PIE_SIZE.swatch + 8, y: top + k * step + TYPE.text * 0.35, text: pieWords(w, say), size: TYPE.text }
  ]);
}

/** The hole of a donut: `donut` at 1 or less is a share of the radius, above 1 a radius in units; never more than 0.8 of it. */
export function pieHole(donut, r) {
  const value = Number(donut);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.min(value <= 1 ? value * r : value, r * 0.8);
}

/** The total in the donut's hole, with its unit, as large as fits; if it fits at no size, under the pie. */
export function pieTotal(total, hole, r, unit) {
  const text = pieAmount(total, unit);
  const size = [TYPE.title + 10, TYPE.title, TYPE.small].find((each) => textWidth(text, each) <= hole * 1.5 && each * 2.4 <= hole * 1.7);
  if (!size) return [{ t: 'text', x: 0, y: r + PIE_SIZE.ring + TYPE.text * 2, text: `Total ${text}`, size: TYPE.text, anchor: 'middle', weight: 600 }];
  return [
    { t: 'text', x: 0, y: size * 0.3, text, size, anchor: 'middle', weight: 700 },
    { t: 'text', x: 0, y: size * 0.3 + TYPE.small * 1.5, text: 'total', size: TYPE.small, anchor: 'middle', muted: true }
  ];
}

/** A list of items as words: each name, with its value in brackets when it has one. */
export function pieNames(list, unit) {
  return list.map((p) => (p.item ? `${p.item.title} (${pieAmount(p.value, unit)})` : p.title)).join(', ');
}

/**
 * What the chart has to say under it: warnings (in amber) when the values are not parts of one whole, or not all of
 * it, then what has no wedge of its own.
 */
export function pieNotes(sorted, parts, unit) {
  const { negative, zero, none } = sorted;
  const [over, rest, a] = [parts.sum > parts.total * (1 + 1e-9), parts.total > parts.sum * (1 + 1e-9), (v) => pieAmount(v, unit)];
  return [
    ...(negative.length ? [{ text: `Not parts of a whole: ${pieNames(negative, unit)} ${negative.length > 1 ? 'are' : 'is'} below 0, so a pie has no wedge for ${negative.length > 1 ? 'them' : 'it'}.`, warn: true }] : []),
    ...(over ? [{ text: `Not a whole: the parts add to ${a(parts.sum)}, more than the total of ${a(parts.total)}; the wedges show shares of ${a(parts.sum)}.`, warn: true }] : []),
    ...(rest ? [{ text: `Incomplete: the parts add to ${a(parts.sum)} of a stated total of ${a(parts.total)}; the hatched Unaccounted wedge is the ${a(parts.total - parts.sum)} no part accounts for. A pie is meant for a complete whole: a bar chart may suit these values better.`, warn: true }] : []),
    ...(parts.merged.length ? [{ text: `Other: ${pieNames(parts.merged, unit)}.` }] : []),
    ...(zero.length ? [{ text: `No wedge, value 0: ${pieNames(zero, unit)}.` }] : []),
    ...(none.length ? [{ text: `No wedge, no number for its value: ${pieNames(none, unit)}.` }] : [])
  ];
}

/** The notes laid out under the chart from its left edge, each wrapped to the chart's width. */
export function pieNoteShapes(notes, shapes) {
  const { left, right, bottom } = p3dEdges(shapes);
  const width = Math.max(PIE_SIZE.note, right - left);
  const lines = notes.flatMap((note) => wrap(note.text, width, TYPE.small, 4).map((text) => ({ text, warn: note.warn })));
  return lines.map((line, k) => ({
    t: 'text', x: left, y: bottom + TYPE.small * (2.2 + k * TYPE.line), text: line.text, size: TYPE.small, ...(line.warn ? { tone: TONES.amber } : { muted: true })
  }));
}

/** The ids named by `explode`: one id, a list, or ids split by commas. */
export function pieExploded(option) {
  return (Array.isArray(option) ? option : String(option ?? '').split(',')).map((id) => String(id).trim()).filter(Boolean);
}

/** The chart: wedges, their labels or key, the total in a donut's hole, and the notes under it. */
export function drawPie(input) {
  const { options } = input;
  const sorted = pieSort(input.items);
  if (!sorted.parts.length) throw new Error('no item has a value above 0, so there is no whole to divide');
  const parts = pieParts(sorted.parts, options);
  const [r, say, exploded] = [PIE_SIZE.r, { show: options.show, unit: String(options.unit ?? '').trim() }, pieExploded(options.explode)];
  const hole = pieHole(options.donut, r);
  const wedges = pieWedges(parts.shown).map((w) => ({ ...w, push: piePush(w, exploded, r) }));
  const shapes = wedges.map((w) => ({ t: 'arc', cx: w.push[0], cy: w.push[1], r, ...(hole ? { r0: hole } : {}), a0: w.a0, a1: w.a1, tone: w.tone, ref: w.item.card ? w.item.id : undefined }));
  shapes.push(...wedges.filter((w) => w.hatch).flatMap((w) => pieHatched(w, r, hole)));
  shapes.push(...(options.labels === 'legend' ? pieKey(wedges, r, say) : pieLabels(wedges, r, say)));
  if (hole) shapes.push(...pieTotal(parts.total, hole, r, say.unit));
  shapes.push(...pieNoteShapes(pieNotes(sorted, parts, say.unit), shapes));
  return p3dFit(shapes, PIE_SIZE.margin);
}

export const FUNCTIONS = [
  pieSort, pieMerged, pieParts, pieWedges, pieInside, pieRuns, pieHatch, pieOutline, pieHatched, pieHatchSwatch, piePercent, pieAmount, pieWords, piePush,
  pieSpread, pieLabel, pieLabels, pieKey, pieHole, pieTotal, pieNames, pieNotes, pieNoteShapes, pieExploded, drawPie
];

export const CONSTANTS = { PIE_SIZE };

export const KINDS = [{
  name: 'pie', title: 'Pie chart', area: 'charts',
  about: 'the parts of a whole: each item is a part, its wedge its share of the total, named with its percent or value; small parts merged into "Other"',
  standard: 'No formal standard: accepted practice of the ONS Service Manual and the UK Government Analysis Function (a few parts, six at most, of one complete whole, largest first clockwise from 12 o\'clock, the smallest merged into "Other" placed last, labelled directly, a key only where room is short; no pie for incomplete data, so a stated total the parts fall short of is warned of and its gap hatched), with Google Charts\' slice threshold, residue slice and offset and Matplotlib\'s explode',
  fields: { value: 'how much of the whole this part is: a number above 0' },
  linkFields: {},
  choices: { labels: ['direct', 'legend'], show: ['percent', 'value', 'both'] },
  options: { keep: false, donut: 0, other: 0.03, most: 6, labels: 'direct', show: 'percent', explode: '', total: 0, unit: '' },
  draw: drawPie,
  sample: {
    title: 'Where the sandbox week\'s logged hours went',
    items: [
      { id: 'pie-build', title: 'Building kinds', fields: { value: 18 } },
      { id: 'pie-tests', title: 'Tests', fields: { value: 9 } },
      { id: 'pie-review', title: 'Review', fields: { value: 6 } },
      { id: 'pie-preview', title: 'Previews', fields: { value: 4.5 } },
      { id: 'pie-docs', title: 'Docs', fields: { value: 2.5 } },
      { id: 'pie-standup', title: 'Stand-ups', fields: { value: 1 } },
      { id: 'pie-admin', title: 'Admin', fields: { value: 0.75 } }
    ],
    links: [],
    options: { donut: 0.55, show: 'both', explode: 'pie-tests', unit: 'h' }
  }
}];
