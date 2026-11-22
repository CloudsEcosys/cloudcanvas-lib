/**
 * The P&ID's pieces (`./pid.mjs` places them): the symbol an item is drawn as (its part, and an instrument's location),
 * its size, the pins each kind of line may use, a valve body built with its actuator standing on its stem, and the
 * nozzles drawn where lines meet a piece.
 *
 * Sizes are whole tens: the renderer scales a symbol to a tenth, so any other size would draw off its pins.
 */
import { SYMBOLS } from '../symbols.js';
import { TYPE, textWidth } from '../scene.js';
import { fieldOf } from '../layout.js';
import { circPart } from './circuit.js';
import { pidIsInstrument } from './pid-lines.js';

/** Each symbol's drawn size (an instrument's by its kind); anything else is a valve's. */
export const PID_SIZES = {
  tank: 120, 'vessel-vertical': 120, 'vessel-horizontal': 130, column: 150, mixer: 120, pump: 80, 'pump-pd': 80, 'pump-gear': 80,
  compressor: 80, fan: 80, turbine: 100, 'heat-exchanger': 100, 'shell-tube-exchanger': 130, 'plate-exchanger': 110, 'air-cooler': 120,
  filter: 60, 'y-strainer': 70, 'control-valve': 70, 'solenoid-valve': 70, 'relief-valve': 60, 'orifice-plate': 60, venturi: 60,
  'magnetic-flowmeter': 60, reducer: 50, 'blind-flange': 50, 'off-page': 80,
  instrument: 70, 'instrument-shared': 80, 'instrument-computer': 80, 'instrument-plc': 90, valve: 60
};

/** An instrument's kinds, the share of its width its letters may take, and the line each location adds to its symbol's name (ISA 5.1). */
export const PID_INSTRUMENTS = {
  kinds: ['instrument', 'instrument-shared', 'instrument-computer', 'instrument-plc'],
  room: { instrument: 0.7, 'instrument-shared': 0.62, 'instrument-computer': 0.6, 'instrument-plc': 0.4 },
  locations: { field: '', panel: '-panel', behind: '-behind', auxiliary: '-aux', 'auxiliary-behind': '-aux-behind' }
};

/** The valve bodies an actuator stands on, and how far down their 100 × 100 box its stem reaches. */
export const PID_BODIES = {
  valve: 50, 'gate-valve': 10, 'globe-valve': 42, 'ball-valve': 38, 'butterfly-valve': 44, 'plug-valve': 28, 'needle-valve': 26,
  'angle-valve': 50, 'three-way-valve': 50, 'diaphragm-valve': 30
};

/** The actuators (ISA 5.1), each drawn as its `actuator-*` symbol, and a valve's fail positions. */
export const PID_ACTUATORS = ['diaphragm', 'piston', 'motor', 'solenoid', 'hand'];
export const PID_FAILS = ['FO', 'FC', 'FL', 'FI', 'FL/DO', 'FL/DC'];

/** Where an instrument's connection meets a symbol from above, in its 100 × 100 box, where the middle of its top is not on its outline. */
export const PID_TAPS = {
  tank: [62, 20.4], 'vessel-vertical': [62, 9.7], 'vessel-horizontal': [50, 30], column: [58, 7.4], mixer: [68, 20.8], pump: [40, 26.7],
  turbine: [50, 27], 'heat-exchanger': [62, 22.5], 'shell-tube-exchanger': [50, 30], 'plate-exchanger': [50, 12], 'air-cooler': [50, 22],
  'orifice-plate': [50, 36], venturi: [50, 36], reducer: [50, 33], 'blind-flange': [50, 50]
};

/**
 * The pins each kind of line may use, on the symbols that keep them apart: a valve's actuator takes signals only, and
 * a machine or a one-way valve takes the process in at `in` (suction, inlet) and lets it out at `out` (discharge).
 */
export const PID_PINS = {
  'control-valve': { process: [0, 1], signal: [2] }, 'solenoid-valve': { process: [0, 1], signal: [2] },
  pump: { in: [0], out: [1] }, 'pump-pd': { in: [0], out: [1] }, 'pump-gear': { in: [0], out: [1] }, compressor: { in: [0], out: [1] },
  fan: { in: [0], out: [1] }, turbine: { in: [0], out: [1] }, 'check-valve': { in: [0], out: [1] }, 'relief-valve': { in: [0], out: [1] },
  'shell-tube-exchanger': { in: [0, 2], out: [1, 3] }, 'plate-exchanger': { in: [0, 2], out: [1, 3] }, 'off-page': { in: [0], out: [1] }
};

/** The outlet a symbol vents to atmosphere through when no line leaves it, written ATM there (P&ID practice). */
export const PID_VENTS = { 'relief-valve': 1 };

/** An instrument's symbol without its location line: instrument-shared-panel → instrument-shared. */
export function pidBase(name) {
  return String(name).replace(/-(aux-behind|aux|behind|panel)$/, '');
}

/** The symbol an item is drawn as: its part, and for an instrument the line its `location` asks for. */
export function pidSymbolOf(item) {
  const part = String(fieldOf(item, 'part', 'instrument'));
  const line = PID_INSTRUMENTS.locations[String(fieldOf(item, 'location', ''))];
  return pidIsInstrument(part) && line !== undefined ? pidBase(part) + line : part;
}

/** A symbol's drawn size. */
export function pidSizeOf(name) {
  return PID_SIZES[name] ?? PID_SIZES[pidBase(name)] ?? PID_SIZES.valve;
}

/** Which instrument row a symbol stands in: 0 in the field, by the process; 1 in a control room (it has a location line). */
export function pidRow(name) {
  return pidBase(name) === name ? 0 : 1;
}

/** An instrument's location line: 0 none, 1 single, 2 double (auxiliary). */
export function pidLined(name) {
  return pidRow(name) ? (/-aux/.test(name) ? 2 : 1) : 0;
}

/** An item's actuator, when it is a valve body that takes one. */
export function pidActuatorOf(item, name) {
  const actuator = String(fieldOf(item, 'actuator', '')).toLowerCase();
  return PID_BODIES[name] !== undefined && PID_ACTUATORS.includes(actuator) ? actuator : '';
}

/** An item's fail position, when it is a valve with an actuator (its own, or one standing on it). */
export function pidFailOf(item, part) {
  const fail = String(fieldOf(item, 'fail', '')).toUpperCase();
  const moved = Number.isInteger(part.actuated) || Boolean(PID_PINS[part.name]?.signal);
  return moved && PID_FAILS.includes(fail) ? fail : '';
}

/**
 * A piece placed: its symbol at (cx, cy), turned by `rotate`, and its actuator standing on it when it has one: the
 * actuator's pin comes after the body's (its number is `actuated`), and its box and outline join the body's.
 * `symbols` are what is drawn.
 */
export function pidPiece(name, actuator, cx, cy, size, rotate = 0) {
  const part = circPart(name, cx, cy, size, rotate);
  const body = { name, x: part.box.x, y: part.box.y, size, rotate };
  if (!actuator) return { ...part, symbols: [body] };
  const foot = part.box.y + (PID_BODIES[name] * size) / 100;
  const top = circPart(`actuator-${actuator}`, cx, foot - size / 2, size);
  const box = { x: part.box.x, y: top.box.y, w: size, h: part.box.y + size - top.box.y };
  const ink = { x0: Math.min(part.ink.x0, top.ink.x0), y0: top.ink.y0, x1: Math.max(part.ink.x1, top.ink.x1), y1: part.ink.y1 };
  return { ...part, pins: [...part.pins, ...top.pins], ink, box, actuated: part.pins.length, symbols: [body, { name: top.name, x: top.box.x, y: top.box.y, size }] };
}

/** Where an instrument's connection meets a piece, from above: its tap point, a bare valve body where its stem would, an actuator's top, else the top of its outline. */
export function pidTapOf(part) {
  const at = PID_TAPS[part.name] ?? (Number.isInteger(part.actuated) || PID_BODIES[part.name] === undefined ? null : [50, PID_BODIES[part.name]]);
  const round = (n) => Math.round(n * 10) / 10;
  if (!at) return { x: part.cx, y: round(part.ink.y0), dir: 3 };
  return { x: round(part.box.x + (at[0] * part.size) / 100), y: round(part.box.y + part.box.h - part.size + (at[1] * part.size) / 100), dir: 3 };
}

/** Whether a symbol's pin faces up or down (it is nearer its box's top or bottom than its sides). */
export function pidUpright(name, pin) {
  const at = SYMBOLS[name]?.pins[pin];
  return Boolean(at) && Math.min(at[1], 100 - at[1]) < Math.min(at[0], 100 - at[0]);
}

/** A piece's used nozzles (`used`: its pin numbers a line meets): each a short stroke from its outline out to its pin, drawn as the symbol is. */
export function pidStubs(part, used) {
  const nozzles = SYMBOLS[part.name]?.nozzles ?? [];
  return [...used].filter((k) => nozzles[k] && part.pins[k]).map((k) => ({ t: 'poly', points: [pidTurned(part, nozzles[k]), [part.pins[k].x, part.pins[k].y]], width: 2, tone: 'ink' }));
}

/** A point of a piece's 100 × 100 box, where it is drawn. */
export function pidTurned(part, [px, py]) {
  const [dx, dy] = [((px - 50) * part.size) / 100, ((py - 50) * part.size) / 100];
  const [c, s] = [[1, 0], [0, 1], [-1, 0], [0, -1]][Math.round((part.rotate ?? 0) / 90) % 4];
  return [Math.round((part.cx + dx * c - dy * s) * 10) / 10, Math.round((part.cy + dx * s + dy * c) * 10) / 10];
}

/** A piece whose outline reaches out to the pins it uses: its nozzles are drawn there, so words keep clear of them. */
export function pidInked(part, used) {
  const pins = [...used].map((k) => part.pins[k]).filter(Boolean);
  const ink = { x0: Math.min(part.ink.x0, ...pins.map((p) => p.x)), y0: Math.min(part.ink.y0, ...pins.map((p) => p.y)), x1: Math.max(part.ink.x1, ...pins.map((p) => p.x)), y1: Math.max(part.ink.y1, ...pins.map((p) => p.y)) };
  return { ...part, ink };
}

/** ATM written past a vent left open (a relief valve's outlet no line leaves), or null. @returns { rect, shapes } */
export function pidVent(part, used) {
  const k = PID_VENTS[part.name];
  const pin = part.pins[k];
  if (k === undefined || !pin || used.has(k)) return null;
  const w = textWidth('ATM', TYPE.text);
  const x = [pin.x + 6, pin.x - w / 2, pin.x - 6 - w, pin.x - w / 2][pin.dir];
  const y = [pin.y - TYPE.text / 2, pin.y + 4, pin.y - TYPE.text / 2, pin.y - 4 - TYPE.text][pin.dir];
  return { rect: { x, y, w, h: TYPE.text + 2 }, shapes: [{ t: 'text', x, y: y + TYPE.text * 0.85, text: 'ATM', size: TYPE.text, anchor: 'start', weight: 600 }] };
}
