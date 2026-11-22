/**
 * An instrument's tag read by ANSI/ISA-5.1 (`./pid.mjs` draws it in the bubble): its first letter the measured or
 * initiating variable, perhaps a modifier of it, then its readout or passive functions, its output functions and
 * their modifiers, then its loop number. PID_LETTERS holds the letters ISA 5.1 defines, by the place they stand in.
 *
 * How a tag is read (letters first, case ignored, then the loop number after a space or a hyphen: FIC-101, PDIT 2001):
 * - the first letter is the variable; every letter A to Z is one (C, D, G, M, N, O are the user's choice);
 * - the second is the variable's modifier when it can be nothing else (D, F, J, M, Q), and S is the safety modifier
 *   before V or E (PSV, PSE); otherwise it is read as a function (PSH: S is switch);
 * - each letter after is a readout or output function, or modifies the one before it: H and M always modify,
 *   L is light as the first function and low after one (LL, LAL);
 * - a letter that fits none of these places is unknown: it is drawn as written, in red, and listed in `unknown`.
 */
import { TYPE } from '../scene.js';

/** The identification letters of ISA 5.1, by the place they stand in a tag. */
export const PID_LETTERS = {
  variable: {
    A: 'analysis', B: 'burner, combustion', C: 'user’s choice', D: 'user’s choice', E: 'voltage', F: 'flow rate', G: 'user’s choice',
    H: 'hand', I: 'current (electrical)', J: 'power', K: 'time, time schedule', L: 'level', M: 'user’s choice', N: 'user’s choice',
    O: 'user’s choice', P: 'pressure, vacuum', Q: 'quantity', R: 'radiation', S: 'speed, frequency', T: 'temperature',
    U: 'multivariable', V: 'vibration, mechanical analysis', W: 'weight, force', X: 'unclassified', Y: 'event, state or presence',
    Z: 'position, dimension'
  },
  modifier: {
    D: 'differential', F: 'ratio (fraction)', J: 'scan', K: 'time rate of change', M: 'momentary', Q: 'integrate, totalize',
    S: 'safety', X: 'X axis', Y: 'Y axis', Z: 'Z axis'
  },
  readout: {
    A: 'alarm', B: 'user’s choice', E: 'sensor (primary element)', G: 'glass, viewing device', I: 'indicate', L: 'light',
    N: 'user’s choice', O: 'orifice, restriction', P: 'point (test connection)', R: 'record', U: 'multifunction', W: 'well',
    X: 'unclassified'
  },
  output: {
    B: 'user’s choice', C: 'control', K: 'control station', N: 'user’s choice', S: 'switch', T: 'transmit', U: 'multifunction',
    V: 'valve, damper, louver', X: 'unclassified', Y: 'relay, compute, convert', Z: 'driver, actuator'
  },
  functionModifier: { B: 'user’s choice', H: 'high', L: 'low', M: 'middle, intermediate', N: 'user’s choice', U: 'multifunction', X: 'unclassified' }
};

/** Whether the letter after the variable modifies it (FQI, PDT, PSV) rather than starting the functions (PSH, FIC). */
export function pidIsModifier(letters) {
  const [second, third] = [letters[1], letters[2]];
  return 'DFJMQ'.includes(second ?? '-') || (second === 'S' && 'VE'.includes(third ?? '-'));
}

/** One letter after the variable (and its modifier): what it is there, given how many functions come before it; null when ISA 5.1 has no such letter there. */
export function pidRole(letter, before) {
  const { readout, output, functionModifier } = PID_LETTERS;
  if (letter === 'L') return before ? { letter, role: 'modifier', means: functionModifier.L } : { letter, role: 'readout', means: readout.L };
  if ('HM'.includes(letter)) return before ? { letter, role: 'modifier', means: functionModifier[letter] } : null;
  if (readout[letter] && output[letter]) return { letter, role: 'readout or output', means: readout[letter] };
  if (readout[letter]) return { letter, role: 'readout', means: readout[letter] };
  return output[letter] ? { letter, role: 'output', means: output[letter] } : null;
}

/**
 * A tag read into its parts. @returns { letters, loop, variable, modifier, functions, unknown }: `variable` and
 * `modifier` are { letter, means } (modifier null when there is none), each function { letter, role, means }, `unknown`
 * the letters ISA 5.1 has no place for. `letters` is '' when the words are not a tag (no letters, or no number after them).
 */
export function pidReadTag(tag) {
  const [, letters = '', loop = ''] = String(tag ?? '').trim().toUpperCase().match(/^([A-Z]{1,8})(?:[\s-]*(\d[\w./-]*))?$/) ?? [];
  const reading = { letters, loop, variable: null, modifier: null, functions: [], unknown: [] };
  if (!letters) return reading;
  reading.variable = { letter: letters[0], means: PID_LETTERS.variable[letters[0]] };
  if (pidIsModifier(letters)) reading.modifier = { letter: letters[1], means: PID_LETTERS.modifier[letters[1]] };
  for (const letter of letters.slice(reading.modifier ? 2 : 1)) {
    const role = pidRole(letter, reading.functions.length);
    if (role) reading.functions.push(role);
    else reading.unknown.push(letter);
  }
  return reading;
}

/**
 * An instrument's tag in its bubble: the letters over the loop number, over and under its location line if it has one
 * (`lined`, 2 for a double line). The letters are as large as `room` lets them be: title, else text, else small.
 */
export function pidTag(part, tag, lined, room) {
  const reading = pidReadTag(tag);
  if (!reading.letters) return [{ t: 'text', x: part.cx, y: part.cy + 5, text: String(tag), size: TYPE.small, anchor: 'middle' }];
  const size = [TYPE.title, TYPE.text].find((one) => reading.letters.length * one * 0.68 <= room) ?? TYPE.small;
  const flag = reading.unknown.length ? { tone: 'red' } : {};
  const gap = lined === 2 ? 3 : 0;
  const high = reading.loop || lined;
  const shapes = [{ t: 'text', x: part.cx, y: part.cy + (high ? -5 - gap : size * 0.36), text: reading.letters, size, anchor: 'middle', weight: 700, ...flag }];
  if (reading.loop) shapes.push({ t: 'text', x: part.cx, y: part.cy + 17 + gap, text: reading.loop, size: TYPE.text, anchor: 'middle' });
  return shapes;
}
