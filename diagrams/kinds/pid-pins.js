/**
 * Which pins the P&ID's lines join (`./pid.mjs` routes them): those a line names, else those its kind may use (a
 * signal to an actuator, the process out of a discharge and into a suction), given out so that no two lines share
 * a pin while the piece has another free, nearest, taken together, to what each line goes to.
 */
import { fieldOf } from '../layout.js';
import { circEnd, circPick } from './circuit.js';
import { PID_LINES, pidIsInstrument } from './pid-lines.js';
import { PID_PINS, pidTapOf } from './pid-parts.js';

/** The pins a line of a kind (`process` or `signal`) may use at one end (`from` or `to`) of a piece, or null for any. */
export function pidUse(part, use, end = 'from') {
  if (Number.isInteger(part.actuated)) return use === 'process' ? part.pins.slice(0, part.actuated).map((_, k) => k) : [part.actuated];
  const pins = PID_PINS[part.name] ?? {};
  if (use !== 'process') return pins.signal ?? null;
  return pins[end === 'from' ? 'out' : 'in'] ?? pins.process ?? null;
}

/** A pin a line names at one end, or null. */
export function pidNamed(link, end) {
  const n = Number(fieldOf(link, end === 'from' ? 'fromPin' : 'toPin', NaN));
  return Number.isInteger(n) ? n : null;
}

/**
 * The cheapest pins for a piece's line ends, each its own while one is free (`costs[e][p]`: end e on pin p, Infinity
 * where it may not go). Past six ends each takes the cheapest free pin in turn. @returns each end's pin
 */
export function pidAssign(costs) {
  const open = (e, used) => {
    const can = costs[e].map((_, p) => p).filter((p) => Number.isFinite(costs[e][p]));
    const free = can.filter((p) => !used.includes(p));
    return free.length ? free : can;
  };
  const cheapest = (e, used) => open(e, used).reduce((best, p) => (costs[e][p] < costs[e][best] ? p : best), open(e, used)[0]);
  if (costs.length > 6) return costs.reduce((pick, _, e) => [...pick, cheapest(e, pick)], []);
  let best = { cost: Infinity, pick: [] };
  const walk = (e, cost, pick) => {
    if (cost >= best.cost) return;
    if (e === costs.length) return void (best = { cost, pick });
    for (const p of open(e, pick)) walk(e + 1, cost + costs[e][p], [...pick, p]);
  };
  walk(0, 0, []);
  return best.pick;
}

/** The connection from an instrument down to what it measures: from its nearest pin to `end`, where it meets a piece or a line. */
export function pidTap(instrument, end, net) {
  const far = (pin) => Math.hypot(pin.x - end.x, pin.y - end.y);
  const k = instrument.pins.reduce((best, pin, n) => (far(pin) < far(instrument.pins[best]) ? n : best), 0);
  return { a: circEnd(instrument, instrument.pins[k]), b: end, net, line: 'connection', pin: k };
}

/**
 * Where an instrument meets a process line it is on (`join`, the pins the line joins): on the edge of its stroke
 * midway between pins that are level (from above) or upright (from its right), else at the piece the line leaves.
 */
export function pidOnLine(join, parts) {
  const [from, to] = [parts.get(join.a.id), parts.get(join.b.id)];
  const [a, b] = [from.pins[join.a.pin], to.pins[join.b.pin]];
  const [half, round] = [PID_LINES.process.width / 2, (n) => Math.round(n * 10) / 10];
  if (Math.abs(a.y - b.y) < 0.05) return { x: round((a.x + b.x) / 2), y: a.y - half, dir: 3, ex: round((a.x + b.x) / 2), ey: a.y - half };
  if (Math.abs(a.x - b.x) < 0.05) return { x: a.x + half, y: round((a.y + b.y) / 2), dir: 0, ex: a.x + half, ey: round((a.y + b.y) / 2) };
  return circEnd(from, pidTapOf(from));
}

/** The ends of lines at a piece that need a pin: [key `k:end`, the other piece's id, process or signal, end]. */
export function pidEnds(links, lines, id) {
  const ends = [];
  links.forEach((link, k) => {
    const use = lines[k] === 'process' ? 'process' : 'signal';
    if (link.from === id && link.to !== id && pidNamed(link, 'from') === null) ends.push([`${k}:from`, link.to, use, 'from']);
    if (link.to === id && link.from !== id && pidNamed(link, 'to') === null) ends.push([`${k}:to`, link.from, use, 'to']);
  });
  return ends;
}

/** Every line end's pin, piece by piece; `taps` holds the pin each instrument's connection to the process keeps. @returns a Map of `k:end` → pin */
export function pidPins(links, lines, parts, taps = new Map()) {
  const fixed = new Map();
  for (const [id, part] of parts) {
    const held = [taps.get(id) ?? -1, ...links.flatMap((link) => [[link.from, 'from'], [link.to, 'to']].filter(([one]) => one === id).map(([, end]) => pidNamed(link, end)))];
    const ends = pidEnds(links, lines, id).filter(([, other, use]) => parts.has(other) && !pidBare(part, use));
    const costs = ends.map(([, other, use, end]) => {
      const allow = pidUse(part, use, end) ?? part.pins.map((_, p) => p);
      const there = parts.get(other);
      return part.pins.map((pin, p) => (allow.includes(p) ? Math.abs(pin.x - there.cx) + Math.abs(pin.y - there.cy) + (held.includes(p) ? 1e6 : 0) : Infinity));
    });
    pidAssign(costs).forEach((pin, e) => fixed.set(ends[e][0], pin));
  }
  return fixed;
}

/** The pins a line joins: its own `fromPin` and `toPin`, else those `fixed` gives it, else the nearest of those its kind of line may use. */
export function pidJoin(link, parts, line, fixed = new Map(), k = -1) {
  const use = line === 'process' ? 'process' : 'signal';
  const pin = (end) => pidNamed(link, end) ?? fixed.get(`${k}:${end}`) ?? null;
  const [a, b] = [parts.get(link.from), parts.get(link.to)];
  const [i, j] = circPick(a, b, pin('from'), pin('to'), pidUse(a, use, 'from'), pidUse(b, use, 'to'));
  return { a: { id: link.from, pin: i }, b: { id: link.to, pin: j } };
}

/** Whether a signal (any line but process) meets a piece away from its pins: equipment with no pin for a signal takes it at its tap point. */
export function pidBare(part, line) {
  return line !== 'process' && !pidIsInstrument(part.name) && pidUse(part, 'signal') === null;
}

/** Where a line meets a piece: at its pin, or at its tap point when the line is a signal it has no pin for. */
export function pidEndOf(part, pin, line) {
  return circEnd(part, pidBare(part, line) ? pidTapOf(part) : part.pins[pin]);
}
