/**
 * Piping and instrumentation diagram (P&ID), ANSI/ISA-5.1: equipment, fittings and valves along the process left to
 * right; relief valves, and off-page connectors piped to a side nozzle, standing over or under that nozzle; and the
 * instruments in rows above: field instruments nearest the process, each over what it measures, control-room
 * instruments (those with a location line) over them, each row as low as what stands under it lets it be.
 *
 * Each item is equipment, a fitting, a valve or an instrument: `part` names its symbol (`../symbols/pid.mjs`), `tag`
 * is its tag (P-101 under the symbol; an instrument's, read by `./pid-tag.mjs`, letters over loop number in its
 * bubble), `location` puts an instrument's location line on its bubble, `on` is what an instrument measures (a
 * piece's id, or a process line's number), `actuator` stands an actuator on a valve body and `fail` writes its fail
 * position under it. Each link is a line of a kind ISA 5.1 draws (`./pid-lines.mjs`), its label its line number.
 * Equipment draws only the nozzles a line meets; a relief valve's outlet no line leaves is written ATM. Lines are
 * routed by the circuit's router.
 */
import { TYPE, textWidth, wrap } from '../scene.js';
import { fieldOf, ranksOf } from '../layout.js';
import { circEnd, circFit, circNets, circNudge, circPart, circPick, circRoute } from './circuit.js';
import { PID_LINE_ALIASES, PID_LINES, pidIsInstrument, pidLineOf, pidLineShapes, pidMark, pidMarks, pidNumber } from './pid-lines.js';
import {
  PID_ACTUATORS, PID_BODIES, PID_FAILS, PID_INSTRUMENTS, PID_PINS, PID_SIZES, PID_TAPS, PID_VENTS, pidActuatorOf, pidBase, pidFailOf, pidInked,
  pidLined, pidPiece, pidRow, pidSizeOf, pidStubs, pidSymbolOf, pidTapOf, pidTurned, pidUpright, pidVent
} from './pid-parts.js';
import { pidAssign, pidBare, pidEndOf, pidEnds, pidJoin, pidNamed, pidOnLine, pidPins, pidTap, pidUse } from './pid-pins.js';
import { PID_LETTERS, pidIsModifier, pidReadTag, pidRole, pidTag } from './pid-tag.js';

const PID_LAYOUT = { gap: 70, rise: 60, tier: 70, branch: 50, row: 170, spread: 50, caption: 130, reach: 60 };

/** The words under a piece of the process: its tag, then its name. */
export function pidCaption(item) {
  const tag = String(fieldOf(item, 'tag', ''));
  return [tag, ...wrap(item.title, PID_LAYOUT.caption, TYPE.text, 2)].filter(Boolean);
}

/** How far apart two neighbouring columns stand: room for their symbols, the line numbers between, and their captions. */
export function pidSpan(column, next, links, info) {
  const wide = (list, key) => Math.max(0, ...list.map((id) => info.get(id)[key]));
  const words = links.filter((link) => column.includes(link.from) && next.includes(link.to)).map((link) => textWidth(link.label, TYPE.text) + 28);
  const pipe = wide(column, 'size') / 2 + wide(next, 'size') / 2 + Math.max(PID_LAYOUT.gap, ...words);
  return Math.max(pipe, wide(column, 'cap') / 2 + wide(next, 'cap') / 2 + 24);
}

/** The process laid out left to right by its flow: a column to each step, side branches stacked under. */
export function pidColumns(ids, links, info) {
  const { rank } = ranksOf(ids, links);
  const columns = [];
  for (const id of ids) (columns[rank.get(id)] ??= []).push(id);
  const at = new Map();
  let x = 0;
  columns.forEach((column, r) => {
    column.forEach((id, k) => at.set(id, { cx: x, cy: k * PID_LAYOUT.row }));
    x += pidSpan(column, columns[r + 1] ?? [], links, info);
  });
  return at;
}

/**
 * The pieces that stand off a nozzle rather than in the flow: a relief valve fed by one process line, and an
 * off-page connector whose one line names a nozzle facing up or down, or meets a piece that has another line the
 * same way (in, or out) from the flow.
 * @returns a Map of id → { partner, feeds, link } (feeds: its line runs from it into its partner)
 */
export function pidBranches(items, links, names, lines) {
  const ends = (id) => links.filter((link, k) => lines[k] === 'process' && link.from !== link.to && (link.from === id || link.to === id));
  const loose = (id) => ['relief-valve', 'off-page'].includes(names.get(id)) && ends(id).length === 1;
  const out = new Map();
  for (const item of items.filter((one) => loose(one.id))) {
    const [link] = ends(item.id);
    const feeds = link.from === item.id;
    const partner = feeds ? link.to : link.from;
    if (pidIsInstrument(names.get(partner)) || loose(partner)) continue;
    const same = ends(partner).filter((other) => other !== link && (feeds ? other.to === partner : other.from === partner));
    const relief = names.get(item.id) === 'relief-valve' && !feeds;
    const named = pidNamed(link, feeds ? 'to' : 'from');
    if (relief || (named !== null && pidUpright(names.get(partner), named)) || same.some((other) => !loose(feeds ? other.from : other.to))) out.set(item.id, { partner, feeds, link });
  }
  return out;
}

/**
 * A branch with no nozzle to stand straight off: over its partner (a relief valve, or a line in) or under it (a line
 * out), past whatever stands there already; a relief valve's inlet straight over the pin it is piped to. @returns { nozzle, piece }
 */
export function pidBranchNear(name, under, size, feeds, parts) {
  const over = name === 'relief-valve' || feeds;
  const there = [...parts.values()].filter((part) => part.box.x + part.box.w > under.cx - size / 2 && part.box.x < under.cx + size / 2);
  const cy = over ? Math.min(...there.map((part) => part.box.y)) - PID_LAYOUT.rise - size / 2 : Math.max(...there.map((part) => part.box.y + part.box.h)) + PID_LAYOUT.rise + size / 2;
  const first = pidPiece(name, '', under.cx, cy, size);
  const [i, j] = feeds
    ? circPick(first, under, null, null, pidUse(first, 'process', 'from'), pidUse(under, 'process', 'to')).reverse()
    : circPick(under, first, null, null, pidUse(under, 'process', 'from'), pidUse(first, 'process', 'to'));
  const dx = name === 'relief-valve' ? under.pins[i].x - first.pins[j].x : 0;
  return { nozzle: i, piece: pidPiece(name, '', first.cx + dx, cy, size) };
}

/**
 * A branch stood straight off a nozzle of its partner that faces up or down: the one its line names, else a free one
 * (`used`: the partner's pins taken): a relief valve over one, a line in from above else below, a line out below else
 * above; an off-page connector is turned to point the way its line flows. Else it stands clear beside its partner
 * (`parts`: what stands already). @returns { nozzle, piece }
 */
export function pidBranchAt(name, under, size, { feeds, link }, used, parts) {
  const free = (pidUse(under, 'process', feeds ? 'to' : 'from') ?? under.pins.map((_, k) => k)).filter((k) => !used.includes(k));
  const dirs = name === 'relief-valve' ? [3] : feeds ? [3, 1] : [1, 3];
  const named = pidNamed(link, feeds ? 'to' : 'from');
  const k = named === null ? dirs.map((dir) => free.find((p) => under.pins[p].dir === dir)).find((p) => p !== undefined) : named;
  if (!dirs.includes(under.pins[k]?.dir)) return pidBranchNear(name, under, size, feeds, parts);
  const [pin, up] = [under.pins[k], under.pins[k].dir === 3];
  const rotate = name === 'off-page' ? (up === feeds ? 90 : 270) : 0;
  const first = pidPiece(name, '', pin.x, pin.y + (up ? -1 : 1) * (PID_LAYOUT.branch + size / 2), size, rotate);
  const own = (pidUse(first, 'process', feeds ? 'from' : 'to') ?? first.pins.map((_, j) => j)).find((j) => first.pins[j].dir === (up ? 1 : 3));
  if (own === undefined) return pidBranchNear(name, under, size, feeds, parts);
  const to = first.pins[own];
  return { nozzle: k, piece: pidPiece(name, '', first.cx + pin.x - to.x, first.cy + pin.y + (up ? -1 : 1) * PID_LAYOUT.branch - to.y, size, rotate) };
}

/** Every branch stood off its partner, each on a nozzle the flow (`straight`, its joins), the pins branches name, and the branches before it leave free. */
export function pidStandBranches(branches, straight, parts, names) {
  const used = new Map();
  const take = (id, pin) => used.set(id, [...(used.get(id) ?? []), pin]);
  for (const { a, b } of straight) [a, b].forEach((end) => take(end.id, end.pin));
  for (const { partner, feeds, link } of branches.values()) take(partner, pidNamed(link, feeds ? 'to' : 'from'));
  for (const [id, branch] of branches) {
    if (!parts.has(branch.partner)) continue;
    const { nozzle, piece } = pidBranchAt(names.get(id), parts.get(branch.partner), pidSizeOf(names.get(id)), branch, used.get(branch.partner) ?? [], parts);
    parts.set(id, piece);
    take(branch.partner, nozzle);
  }
}

/**
 * Where each instrument would stand across: over where it meets what it is `on` (`spots`; right of an upright line it
 * meets from the side), else amid the process it is linked to, else amid the instruments it is linked to (settled a
 * round at a time). @returns a Map of id → x
 */
export function pidWishes(items, links, parts, names, spots) {
  const ids = items.filter((item) => pidIsInstrument(names.get(item.id))).map((item) => item.id);
  const near = (id) => links.flatMap((link) => (link.from === id ? [link.to] : link.to === id ? [link.from] : []));
  const mean = (list) => (list.length ? list.reduce((sum, x) => sum + x, 0) / list.length : null);
  const wish = new Map();
  for (const id of ids) {
    const spot = spots.get(id);
    const x = spot ? spot.x + (spot.dir === 0 ? PID_LAYOUT.reach : 0) : mean(near(id).filter((other) => parts.has(other)).map((other) => parts.get(other).cx));
    if (x !== null) wish.set(id, x);
  }
  for (let round = 0; round < ids.length; round += 1) {
    const known = new Map(wish);
    for (const id of ids.filter((one) => !known.has(one))) {
      const x = mean(near(id).filter((other) => known.has(other)).map((other) => known.get(other)));
      if (x !== null) wish.set(id, x);
    }
  }
  return wish;
}

/** One row of instruments across: each where it wishes, pushed right to keep clear of the one before. @returns a Map of id → x */
export function pidRowXs(list, wish, names) {
  const wanted = list.map((item, k) => [item.id, wish.get(item.id) ?? 0, k]).sort((p, q) => p[1] - q[1] || p[2] - q[2]);
  const xs = new Map();
  let edge = -Infinity;
  for (const [id, x] of wanted) {
    const size = pidSizeOf(names.get(id));
    xs.set(id, Math.max(x, edge + size / 2));
    edge = xs.get(id) + size / 2 + PID_LAYOUT.spread;
  }
  return xs;
}

/** The top of what stands under a row of instruments (each its width and half a spread either side): the highest ink there, or 0. */
export function pidSkyline(xs, names, parts) {
  const spans = [...xs].map(([id, cx]) => [cx - pidSizeOf(names.get(id)) / 2 - PID_LAYOUT.spread / 2, cx + pidSizeOf(names.get(id)) / 2 + PID_LAYOUT.spread / 2]);
  const under = [...parts.values()].filter((part) => spans.some(([x0, x1]) => part.ink.x1 > x0 && part.ink.x0 < x1));
  return Math.min(0, ...under.map((part) => part.ink.y0));
}

/** The instruments in rows: field instruments over what stands under them, control-room instruments over them. */
export function pidInstruments(items, links, parts, names, spots) {
  const wish = pidWishes(items, links, parts, names, spots);
  let floor = Infinity;
  for (const row of [0, 1]) {
    const list = items.filter((item) => pidIsInstrument(names.get(item.id)) && pidRow(names.get(item.id)) === row);
    if (!list.length) continue;
    const xs = pidRowXs(list, wish, names);
    const high = Math.max(...list.map((item) => pidSizeOf(names.get(item.id))));
    const top = Math.min(pidSkyline(xs, names, parts), floor) - (row ? PID_LAYOUT.tier : PID_LAYOUT.rise);
    for (const [id, cx] of xs) parts.set(id, pidPiece(names.get(id), '', cx, top - high / 2, pidSizeOf(names.get(id))));
    floor = top - high;
  }
}

/** Every piece placed: the process by its flow and straightened, actuators on their valves, branches off their nozzles, instruments above. */
export function pidPlace(input, names, lines) {
  const { items, links } = input;
  const branches = pidBranches(items, links, names, lines);
  const process = items.filter((item) => !pidIsInstrument(names.get(item.id)) && !branches.has(item.id));
  const flow = links.filter((link, k) => lines[k] === 'process');
  const size = (id) => pidSizeOf(names.get(id));
  const info = new Map(process.map((item) => [item.id, { size: size(item.id), cap: Math.max(0, ...pidCaption(item).map((line) => textWidth(line, TYPE.text) * 1.05)) }]));
  const at = pidColumns(process.map((item) => item.id), flow, info);
  const parts = new Map([...at].map(([id, { cx, cy }]) => [id, circPart(names.get(id), cx, cy, size(id))]));
  const fixed = pidPins(flow, flow.map(() => 'process'), parts);
  const straight = flow.filter((link) => parts.has(link.from) && parts.has(link.to)).map((link) => pidJoin(link, parts, 'process', fixed, flow.indexOf(link)));
  circNudge(parts, straight, PID_LAYOUT.reach);
  const actuators = new Map(items.map((item) => [item.id, pidActuatorOf(item, names.get(item.id))]));
  for (const [id, part] of parts) parts.set(id, pidPiece(part.name, actuators.get(id), part.cx, part.cy, part.size));
  pidStandBranches(branches, straight, parts, names);
  pidInstruments(items, links, parts, names, pidSpots(items, links, parts, names, lines));
  return parts;
}

/**
 * Where each instrument meets what it is `on`, when that is placed: a piece at its tap point, a process line (named by
 * its number) midway along it. @returns a Map of instrument id → wire end
 */
export function pidSpots(items, links, parts, names, lines) {
  const fixed = pidPins(links, lines, parts);
  const spots = new Map();
  for (const item of items.filter((one) => pidIsInstrument(names.get(one.id)))) {
    const on = String(fieldOf(item, 'on', ''));
    const k = links.findIndex((link, n) => on && lines[n] === 'process' && link.label === on && parts.has(link.from) && parts.has(link.to));
    if (on !== item.id && parts.has(on)) spots.set(item.id, circEnd(parts.get(on), pidTapOf(parts.get(on))));
    else if (k >= 0) spots.set(item.id, pidOnLine(pidJoin(links[k], parts, 'process', fixed, k), parts));
  }
  return spots;
}

/**
 * Every line to route: the links, each between the pins it joins (a signal to bare equipment at its tap point, a net
 * of its own), then each instrument's connection to what it is on. @returns { wires, used: id → the pins lines meet }
 */
export function pidWires(items, links, parts, names, lines) {
  const spots = pidSpots(items, links, parts, names, lines);
  const ids = [...spots.keys()];
  const taps = ids.map((id, k) => pidTap(parts.get(id), spots.get(id), links.length + k));
  const fixed = pidPins(links, lines, parts, new Map(ids.map((id, k) => [id, taps[k].pin])));
  const joins = links.map((link, k) => pidJoin(link, parts, lines[k], fixed, k));
  const own = (end, k) => (pidBare(parts.get(end.id), lines[k]) ? { id: end.id, pin: `tap ${k}` } : end);
  const nets = circNets(joins.map((join, k) => ({ a: own(join.a, k), b: own(join.b, k) })));
  const end = ({ id, pin }, k) => pidEndOf(parts.get(id), pin, lines[k]);
  const used = new Map([...parts.keys()].map((id) => [id, new Set()]));
  joins.forEach((join, k) => [join.a, join.b].filter((one) => !pidBare(parts.get(one.id), lines[k])).forEach((one) => used.get(one.id).add(one.pin)));
  ids.forEach((id, k) => used.get(id).add(taps[k].pin));
  const wires = [...joins.map((join, k) => ({ a: end(join.a, k), b: end(join.b, k), net: nets[k], line: lines[k], label: links[k].label })), ...taps];
  return { wires, used };
}

/** Where lines are known to run before they are routed: a stretch out of each end, and straight between ends that line up. @returns rects */
export function pidRuns(wires) {
  const rect = ([x0, y0], [x1, y1]) => ({ x: Math.min(x0, x1) - 3, y: Math.min(y0, y1) - 3, w: Math.abs(x1 - x0) + 6, h: Math.abs(y1 - y0) + 6 });
  const out = ({ x, y, dir }) => rect([x, y], [x + [16, 0, -16, 0][dir], y + [0, 16, 0, -16][dir]]);
  return wires.flatMap(({ a, b }) => [out(a), out(b), ...(a.x === b.x || a.y === b.y ? [rect([a.x, a.y], [b.x, b.y])] : [])]);
}

/** A valve's fail position written under its body (ISA 5.1: FO, FC, FL, FI). */
export function pidFail(part, fail) {
  const w = textWidth(fail, TYPE.text) + 4;
  const y = part.ink.y1 + 2;
  return { rect: { x: part.cx - w / 2, y, w, h: TYPE.text + 3 }, shapes: [{ t: 'text', x: part.cx, y: y + TYPE.text, text: fail, size: TYPE.text, anchor: 'middle', weight: 700 }] };
}

/**
 * Words beside a piece (the first `bold` lines bold): under it, right, left or above, on no side a line leaves it by
 * (`dirs`), else under it slid left or right of a line leaving its bottom; the first clear of `taken`.
 */
export function pidLabel(part, lines, taken, dirs, bold) {
  const size = TYPE.text;
  const [w, h] = [Math.max(...lines.map((line) => textWidth(line, size) * 1.05)), lines.length * size * TYPE.line];
  const { ink, cx, cy } = part;
  const at = [{ x: ink.x1 + 8, y: cy - h / 2 }, { x: cx - w / 2, y: ink.y1 + 6 }, { x: ink.x0 - 8 - w, y: cy - h / 2 }, { x: cx - w / 2, y: ink.y0 - 6 - h }];
  const sides = [1, 0, 2, 3].filter((side) => !dirs.includes(side)).map((side) => ({ side, ...at[side] }));
  const spots = [...sides, ...[-1, 1].map((sign) => ({ side: 1, x: cx - w / 2 + sign * (w / 2 + 4), y: ink.y1 + 6 }))];
  const hit = (q) => taken.some((r) => q.x < r.x + r.w && r.x < q.x + w && q.y < r.y + r.h && r.y < q.y + h);
  const spot = spots.find((one) => !hit(one)) ?? spots[0];
  const x = [spot.x, spot.x + w / 2, spot.x + w, spot.x + w / 2][spot.side];
  const anchor = ['start', 'middle', 'end', 'middle'][spot.side];
  return { rect: { x: spot.x, y: spot.y, w, h }, shapes: lines.map((text, k) => ({ t: 'text', x, y: spot.y + size * 0.85 + k * size * TYPE.line, text, size, anchor, weight: k < bold ? 600 : 400 })) };
}

/** The words beside each piece of the process: a valve's fail position under it, ATM at a vent left open, then its tag and name, clear of everything placed and of where lines run. */
export function pidNotes(items, parts, names, used, runs) {
  const notes = [];
  const inks = [...parts].map(([id, { ink }]) => [id, { x: ink.x0 - 2, y: ink.y0 - 2, w: ink.x1 - ink.x0 + 4, h: ink.y1 - ink.y0 + 4 }]);
  for (const item of items.filter((one) => !pidIsInstrument(names.get(one.id)))) {
    const part = parts.get(item.id);
    const fail = pidFailOf(item, part);
    const under = fail ? pidFail(part, fail) : null;
    notes.push(...[under, pidVent(part, used.get(item.id))].filter(Boolean));
    const below = under ? { ...part, ink: { ...part.ink, y1: under.rect.y + under.rect.h } } : part;
    const dirs = [...used.get(item.id)].map((k) => part.pins[k]?.dir);
    const taken = [...inks.filter(([id]) => id !== item.id).map(([, rect]) => rect), ...runs, ...notes.map((note) => note.rect)];
    notes.push(pidLabel(below, pidCaption(item), taken, dirs, fieldOf(item, 'tag', '') ? 1 : 0));
  }
  return notes;
}

/** The P&ID: everything placed, piped and wired, nozzles drawn where lines meet them, captioned, instruments tagged. */
export function drawPid(input) {
  const { items, links } = input;
  const names = new Map(items.map((item) => [item.id, pidSymbolOf(item)]));
  const lines = links.map((link) => pidLineOf(link, names));
  const placed = pidPlace(input, names, lines);
  const { wires, used } = pidWires(items, links, placed, names, lines);
  const parts = new Map([...placed].map(([id, part]) => [id, pidInked(part, used.get(id))]));
  const notes = pidNotes(items, parts, names, used, pidRuns(wires));
  const blocks = [...[...parts.values()].map((part) => part.box), ...notes.map(({ rect }) => ({ x: rect.x - 3, y: rect.y - 3, w: rect.w + 6, h: rect.h + 6 }))];
  const routed = circRoute(wires, blocks, [...parts.values()].flatMap((part) => part.pins), false);
  const symbols = items.flatMap((item) => parts.get(item.id).symbols.map((s) => ({ t: 'symbol', name: s.name, x: s.x, y: s.y, w: s.size, h: s.size, rotate: s.rotate || undefined, ref: item.card ? item.id : undefined })));
  const tag = (item, name) => pidTag(parts.get(item.id), fieldOf(item, 'tag', item.title), pidLined(name), pidSizeOf(name) * (PID_INSTRUMENTS.room[pidBase(name)] ?? 0.6));
  const tags = items.filter((item) => pidIsInstrument(names.get(item.id))).flatMap((item) => tag(item, names.get(item.id)));
  const runs = routed.lines.flatMap((points) => points.slice(1).map((p, k) => [points[k], p]));
  const taken = [...blocks, ...runs.map(([a, b]) => ({ x: Math.min(a[0], b[0]) - 2, y: Math.min(a[1], b[1]) - 2, w: Math.abs(b[0] - a[0]) + 4, h: Math.abs(b[1] - a[1]) + 4 }))];
  return circFit([
    ...routed.lines.flatMap((points, k) => pidLineShapes(points, wires[k].line, wires[k].label, taken)),
    ...[...parts].flatMap(([id, part]) => pidStubs(part, used.get(id))), ...symbols, ...tags, ...notes.flatMap((note) => note.shapes)
  ]);
}

export const FUNCTIONS = [
  pidIsInstrument, pidLineOf, pidMark, pidMarks, pidNumber, pidLineShapes,
  pidBase, pidSymbolOf, pidSizeOf, pidRow, pidLined, pidActuatorOf, pidFailOf, pidPiece, pidTapOf, pidUpright, pidStubs, pidTurned, pidInked, pidVent,
  pidUse, pidNamed, pidAssign, pidTap, pidOnLine, pidEnds, pidPins, pidJoin, pidBare, pidEndOf,
  pidIsModifier, pidRole, pidReadTag, pidTag,
  pidCaption, pidSpan, pidColumns, pidBranches, pidBranchNear, pidBranchAt, pidStandBranches, pidWishes, pidRowXs, pidSkyline, pidInstruments,
  pidPlace, pidSpots, pidWires, pidRuns, pidFail, pidLabel, pidNotes, drawPid
];

export const CONSTANTS = { PID_LAYOUT, PID_LINES, PID_LINE_ALIASES, PID_SIZES, PID_INSTRUMENTS, PID_BODIES, PID_ACTUATORS, PID_FAILS, PID_PINS, PID_TAPS, PID_VENTS, PID_LETTERS };

export const KINDS = [{
  name: 'pid', title: 'P&ID', area: 'engineering',
  about: 'piping and instrumentation (ISA 5.1): equipment, fittings, valves and instruments as their symbols, the process left to right, relief valves and side connections off their nozzles, instruments in rows above what they measure, tags in their bubbles; each link a line of the kind ISA 5.1 draws, labelled with its line number',
  standard: 'ANSI/ISA-5.1-2009, Instrumentation Symbols and Identification: instrument bubbles and their location lines, tag letters, instrument lines, valve bodies, actuators, fail positions and flow elements. ISA 5.1 does not draw process equipment or fittings: vessels, pumps, exchangers, strainers and connectors are drawn as P&ID legends draw them',
  fields: {
    part: 'its symbol (choices.part): equipment, fitting, valve, flow element or instrument. Equipment draws only the nozzles a line meets',
    tag: 'its tag: P-101 or FV-101, written over its name under it. An instrument’s is ISA 5.1 letters then its loop number (FIC-101), drawn in its bubble, the letters over the number; letters ISA 5.1 has no place for are drawn in red',
    location: 'for an instrument, where it is (ISA 5.1): field (no line), panel (the main control room, a line), behind (behind the panel, a dashed line), auxiliary (a double line), auxiliary-behind (a double dashed line)',
    on: 'for an instrument, what it measures: the id of a piece, or the number of a process line (a link’s label). It stands above it, joined by a thin process-connection line to the piece’s top or midway along the line',
    actuator: 'for a valve body, what moves it, drawn on its stem: diaphragm, piston, motor, solenoid or hand (control-valve and solenoid-valve carry their own)',
    fail: 'for a valve with an actuator, where it goes if its power fails, written under it: FO open, FC closed, FL locked, FI indeterminate, FL/DO and FL/DC locked, drifting open or closed'
  },
  linkFields: {
    line: 'its kind (ISA 5.1): process (thick, an arrow), connection (thin: an impulse line or supply), pneumatic (//), electric (dashed), hydraulic (L), capillary (X), electromagnetic (a wave: guided EM or sonic), data (small circles: software or data link), mechanical (a dot in a circle). signal and electrical read as electric; left out: process between two pieces of the process, else electric. A relief valve, or an off-page connector on a second line in or out of a piece, stands over or under the nozzle its line meets; a relief valve’s outlet no line leaves is written ATM',
    fromPin: 'the pin it leaves, from 0 (each symbol’s about names its pins); else the nearest its kind of line may use',
    toPin: 'the pin it ends on, from 0; else the nearest'
  },
  choices: {
    part: [
      'tank', 'vessel-vertical', 'vessel-horizontal', 'column', 'mixer', 'pump', 'pump-pd', 'pump-gear', 'compressor', 'fan', 'turbine',
      'heat-exchanger', 'shell-tube-exchanger', 'plate-exchanger', 'air-cooler', 'filter', 'y-strainer', 'reducer', 'blind-flange', 'off-page',
      'orifice-plate', 'venturi', 'magnetic-flowmeter',
      'valve', 'gate-valve', 'globe-valve', 'ball-valve', 'check-valve', 'butterfly-valve', 'plug-valve', 'needle-valve', 'angle-valve',
      'three-way-valve', 'diaphragm-valve', 'control-valve', 'solenoid-valve', 'relief-valve',
      'instrument', 'instrument-shared', 'instrument-computer', 'instrument-plc'
    ],
    location: ['field', 'panel', 'behind', 'auxiliary', 'auxiliary-behind'],
    actuator: ['diaphragm', 'piston', 'motor', 'solenoid', 'hand'],
    fail: ['FO', 'FC', 'FL', 'FI', 'FL/DO', 'FL/DC'],
    line: ['process', 'connection', 'pneumatic', 'electric', 'hydraulic', 'capillary', 'electromagnetic', 'data', 'mechanical']
  },
  options: {},
  draw: drawPid,
  sample: {
    title: 'Product cooling loop',
    items: [
      { id: 'pid-tk', title: 'Feed tank', fields: { part: 'tank', tag: 'TK-101' } },
      { id: 'pid-hv', title: 'Suction valve', fields: { part: 'gate-valve', tag: 'HV-101' } },
      { id: 'pid-p', title: 'Feed pump', fields: { part: 'pump', tag: 'P-101' } },
      { id: 'pid-ck', title: 'Check valve', fields: { part: 'check-valve', tag: 'NRV-101' } },
      { id: 'pid-fe', title: 'Orifice plate', fields: { part: 'orifice-plate', tag: 'FE-101' } },
      { id: 'pid-fv', title: 'Flow control valve', fields: { part: 'globe-valve', tag: 'FV-101', actuator: 'diaphragm', fail: 'FC' } },
      { id: 'pid-e', title: 'Product cooler', fields: { part: 'shell-tube-exchanger', tag: 'E-101' } },
      { id: 'pid-d', title: 'Product drum', fields: { part: 'vessel-horizontal', tag: 'D-101' } },
      { id: 'pid-psv', title: 'Relief valve', fields: { part: 'relief-valve', tag: 'PSV-101' } },
      { id: 'pid-out', title: 'To product storage', fields: { part: 'off-page', tag: 'P&ID 102' } },
      { id: 'pid-cws', title: 'Cooling water supply', fields: { part: 'off-page', tag: 'P&ID 201' } },
      { id: 'pid-cwr', title: 'Cooling water return', fields: { part: 'off-page', tag: 'P&ID 201' } },
      { id: 'pid-ft', title: 'Flow transmitter', fields: { part: 'instrument', tag: 'FT-101', on: 'pid-fe' } },
      { id: 'pid-fic', title: 'Flow controller', fields: { part: 'instrument-shared', location: 'panel', tag: 'FIC-101' } },
      { id: 'pid-fy', title: 'I/P converter', fields: { part: 'instrument', tag: 'FY-101' } },
      { id: 'pid-tt', title: 'Temperature transmitter', fields: { part: 'instrument', tag: 'TT-102', on: '2"-P-106' } },
      { id: 'pid-tic', title: 'Temperature controller', fields: { part: 'instrument-shared', location: 'panel', tag: 'TIC-102' } }
    ],
    links: [
      { from: 'pid-tk', to: 'pid-hv', label: '3"-P-100', fields: { line: 'process' } },
      { from: 'pid-hv', to: 'pid-p', label: '3"-P-101', fields: { line: 'process' } },
      { from: 'pid-p', to: 'pid-ck', label: '2"-P-102', fields: { line: 'process' } },
      { from: 'pid-ck', to: 'pid-fe', label: '2"-P-103', fields: { line: 'process' } },
      { from: 'pid-fe', to: 'pid-fv', label: '2"-P-104', fields: { line: 'process' } },
      { from: 'pid-fv', to: 'pid-e', label: '2"-P-105', fields: { line: 'process' } },
      { from: 'pid-e', to: 'pid-d', label: '2"-P-106', fields: { line: 'process' } },
      { from: 'pid-d', to: 'pid-out', label: '2"-P-107', fields: { line: 'process' } },
      { from: 'pid-d', to: 'pid-psv', label: '1"-P-108', fields: { line: 'process' } },
      { from: 'pid-cws', to: 'pid-e', label: '3"-CWS-201', fields: { line: 'process' } },
      { from: 'pid-e', to: 'pid-cwr', label: '3"-CWR-201', fields: { line: 'process' } },
      { from: 'pid-ft', to: 'pid-fic', fields: { line: 'electric' } },
      { from: 'pid-fic', to: 'pid-fy', fields: { line: 'electric' } },
      { from: 'pid-fy', to: 'pid-fv', fields: { line: 'pneumatic' } },
      { from: 'pid-tt', to: 'pid-tic', fields: { line: 'electric' } },
      { from: 'pid-tic', to: 'pid-fic', fields: { line: 'data' } }
    ],
    options: {}
  }
}];
