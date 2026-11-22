/**
 * The named symbols a diagram can draw (`{ t: 'symbol', name }` in `scene.mjs`): circuit and wiring parts, and the
 * parts of piping and instrumentation. Each is an outline in a 100 × 100 box, stroked in the shape's tone (filled
 * too when `fill` is true), with the points where wires or pipes meet it (`pins`, in the same box) and a line on
 * what it is and which standard it follows.
 *
 *   name: { d: '<SVG path data in a 100 × 100 box>', fill?: true, pins: [[x, y], …], about: '…' }
 *
 * Data only: the renderer draws them, and the kinds that use them place them and run their wires to the pins.
 * Paths use absolute commands only. A symbol with `fill` fills every closed part of its outline, so its open
 * outlines (a transistor's envelope, a valve's body) are drawn twice, once each way round, which leaves them
 * unfilled; its leads are single straight runs, which fill nothing. A pin faces out of the box side nearest it.
 * Two-pin parts lie left to right (pin 0 on the left); sources, the motor and ground stand upright (pin 0 at the top).
 *
 * The sets: `symbols/circuit.mjs` (IEEE 315 / IEC 60617) and `symbols/pid.mjs` (ISA 5.1). A name is used once across them.
 */
import { CIRCUIT_SYMBOLS } from './symbols/circuit.js';
import { PID_SYMBOLS } from './symbols/pid.js';

export const SYMBOLS = { ...CIRCUIT_SYMBOLS, ...PID_SYMBOLS };
