/**
 * Circuit / wiring diagram: components drawn as their standard symbols (`../symbols/circuit.mjs`: IEEE 315 and
 * IEC 60617, IEEE 91 logic gates), wired pin to pin in runs at right angles that go round the parts, with a dot
 * where three or more wires join.
 *
 * Each item is a component: `part` names its symbol, `value` is written under its designator (the item's title),
 * `rotate` turns it by 0, 90, 180 or 270 degrees. Each link is a wire: `fromPin` and `toPin` are pin numbers from
 * 0 (each symbol's `about` names its pins), else the pins nearest each other (a ground's link takes a pin facing
 * down, a rail's one facing up).
 *
 * Grounds, supply rails and net labels are flags. One the diagram does not place stands at every pin of its net
 * (a ground under each, a rail over each), and that net has no wires; a net label stands at the pin it is linked
 * to, and like-named labels are one net, joined with no wire between them.
 *
 * Placing: given `col` and `row` the parts stand on that grid (nudged a little to straighten a wire between pins
 * that face each other); given none, the layout of `./circuit-place.mjs` draws the schematic as an engineer would:
 * signal left to right, supplies at the top, grounds at the bottom. Parts and flags are `./circuit-parts.mjs`;
 * the router is `./wire.mjs`, shared with the P&ID.
 */
import { CIRCUIT_SYMBOLS } from '../symbols/circuit.js';
import { TYPE } from '../scene.js';
import { fieldOf, numberOf } from '../layout.js';
import {
  CIRC_DIRS, CIRC_FLAG, CIRC_GRID, CIRC_ROLES, CIRC_SIZES, circCells, circEnd, circEscape, circFacing, circFit, circFlag,
  circFlagWords, circInk, circInkStep, circLabel, circLabels, circNets, circNudge, circOverlap, circPart, circPick,
  circRole, circRotation, circTurn, circWords
} from './circuit-parts.js';
import {
  CIRC_PLACE, CIRC_TURNS, CIRC_UNIT, circAcross, circAim, circAllowed, circAloneAt, circAuto, circBest, circBuild,
  circChains, circClassOf, circDown, circEnter, circExtent, circFacingPin, circFeedback, circFlagged, circFlagOf, circFlagsAt,
  circFlow, circHang, circHangAt, circHangKey, circOutward, circPiece, circPlan, circRailPin, circRailRow, circSettle, circSpineGroup,
  circStack, circTurnAll, circTwo, circUnion, circWalk, circWants
} from './circuit-place.js';
import { circRoute } from './wire.js';

export { circEnd, circFit, circLabel, circNets, circNudge, circPart, circPick, circTurn } from './circuit-parts.js';
export { circRoute } from './wire.js';

const CIRC_WRITTEN = { letters: { voltmeter: 'V', ammeter: 'A' }, numbered: ['connector-2', 'connector-3', 'connector-4', 'ic'] };

/** Whether an item has a place on the grid. */
export function circPlaced(item) {
  return Number.isFinite(numberOf(item, 'col', NaN)) && Number.isFinite(numberOf(item, 'row', NaN));
}

/** The parts on the grid: at their own cells, else ranked along the wires after the placed ones. */
export function circGridParts(items, links, names) {
  const cells = circCells(items, links);
  return new Map(items.map((item) => {
    const [name, cell] = [names.get(item.id), cells.get(item.id)];
    return [item.id, circPart(name, cell.col * CIRC_GRID.col + CIRC_GRID.col / 2, cell.row * CIRC_GRID.row + CIRC_GRID.row / 2, CIRC_SIZES[name] ?? CIRC_GRID.size, circRotation(numberOf(item, 'rotate', 0)))];
  }));
}

/** The pin of a part a flag's link takes when none is given: facing down for a ground, up for a rail, else the far end. */
export function circToward(part, role, from) {
  const want = { ground: 1, rail: 3 }[role];
  const facing = part.pins.findIndex((pin) => pin.dir === want);
  if (facing >= 0) return facing;
  return (role === 'label' && from) || role === 'ground' ? part.pins.length - 1 : 0;
}

/** Each link's two pins: those asked for, else the nearest pair; a flag the diagram does not place meets its part at the pin it wants. */
export function circJoins(links, parts, names) {
  const pin = (link, field) => (Number.isInteger(numberOf(link, field, NaN)) ? numberOf(link, field) : null);
  return links.flatMap((link) => {
    const [a, b, from, to] = [parts.get(link.from), parts.get(link.to), pin(link, 'fromPin'), pin(link, 'toPin')];
    if (a && b) {
      const [i, j] = circPick(a, b, from, to);
      return [{ a: { id: link.from, pin: i }, b: { id: link.to, pin: j } }];
    }
    if (!a && !b) return [];
    const ask = (part, want, flag, isFrom) => (Number.isInteger(want) && part.pins[want] ? want : circToward(part, circRole(names.get(flag)), isFrom));
    return [{ a: { id: link.from, pin: a ? ask(a, from, link.to, true) : 0 }, b: { id: link.to, pin: b ? ask(b, to, link.from, false) : 0 } }];
  });
}

/** The wires to route: joins between parts, except on a net its flags draw. */
export function circWiresOf(plan, parts) {
  const wired = plan.joins.filter(({ a, b }) => parts.has(a.id) && parts.has(b.id) && !circFlagged(plan, plan.netOf.get(`${a.id}:${a.pin}`)));
  const end = ({ id, pin }) => circEnd(parts.get(id), parts.get(id).pins[pin]);
  return wired.map(({ a, b }) => ({ a: end(a), b: end(b), net: plan.netOf.get(`${a.id}:${a.pin}`) }));
}

/** A placed part (or flag) as the symbol the renderer draws, in the wires' ink, standing for its card. */
export function circSymbolShape(part, item, tone) {
  return { t: 'symbol', name: part.name, x: part.box.x, y: part.box.y, w: part.size, h: part.size, rotate: part.rotate || undefined, tone, ref: item.card ? item.id : undefined };
}

/** The words in a symbol, upright whatever its turn: a meter's letter, a connector's or an IC's pin numbers (as large as a designator). */
export function circWritten(part) {
  const letter = CIRC_WRITTEN.letters[part.name];
  const out = letter ? [{ t: 'text', x: part.cx, y: part.cy + TYPE.title * 0.36, text: letter, size: TYPE.title, anchor: 'middle', weight: 600 }] : [];
  if (!CIRC_WRITTEN.numbered.includes(part.name)) return out;
  const at = [[-12, -5, 'middle'], [6, -6, 'start'], [12, -5, 'middle'], [6, 17, 'start']];
  return [...out, ...part.pins.map((pin, k) => ({ t: 'text', x: pin.x + at[pin.dir][0], y: pin.y + at[pin.dir][1], text: String(k + 1), size: CIRC_GRID.label, anchor: at[pin.dir][2] }))];
}

/** The drawing: wires routed round the parts, their labels and flags, then the symbols, wires and symbols in one ink, and every word over them. */
export function circDrawn(plan, parts, solid, tone) {
  const flags = [...parts].flatMap(([id, part]) => part.pins.flatMap((pin, k) => circFlagOf(plan, id, k, pin).map((flag) => ({ ...flag, id: plan.flags.get(`${id}:${k}`) }))));
  const labels = circLabels(solid, parts, flags.flatMap((flag) => flag.rects));
  const stubs = flags.filter((flag) => flag.stub);
  const blocks = [...[...parts.values()].map((part) => part.box), ...labels.map(({ rect }) => ({ x: rect.x - 3, y: rect.y - 3, w: rect.w + 6, h: rect.h + 6 })), ...flags.flatMap((flag) => flag.rects)];
  const pins = [...[...parts.values()].flatMap((part) => part.pins), ...stubs.map((flag) => ({ x: flag.stub[1][0], y: flag.stub[1][1] }))];
  const routed = circRoute(circWiresOf(plan, parts), blocks, pins, true);
  return circFit([
    ...[...routed.lines, ...stubs.map((flag) => flag.stub)].map((points) => ({ t: 'line', points, corner: 0, tone })),
    ...routed.dots.map(([x, y]) => ({ t: 'dot', x, y, r: 4.5, tone })),
    ...solid.map((item) => circSymbolShape(parts.get(item.id), item, tone)),
    ...flags.map((flag) => circSymbolShape(flag.part, plan.byId.get(flag.id), tone)),
    ...solid.flatMap((item) => circWritten(parts.get(item.id))),
    ...labels.flatMap((label) => label.shapes),
    ...flags.flatMap((flag) => flag.words)
  ]);
}

/** The circuit: parts on their grid places, or laid out as a schematic when none has one; flags at their pins; wired. */
export function drawCircuit(input) {
  const { items, links, options } = input;
  const names = new Map(items.map((item) => [item.id, String(fieldOf(item, 'part', 'ic'))]));
  const flag = (id) => ['ground', 'rail', 'label'].includes(circRole(names.get(id)));
  const linked = new Set(links.flatMap((link) => (flag(link.from) === flag(link.to) ? [] : [link.from, link.to])));
  const loose = new Set(items.filter((item) => flag(item.id) && linked.has(item.id) && !circPlaced(item)).map((item) => item.id));
  const solid = items.filter((item) => !loose.has(item.id));
  const grid = circGridParts(solid, links, names);
  const plan = circPlan(items, circJoins(links, grid, names), names, loose);
  if (items.some(circPlaced)) circNudge(grid, plan.joins.filter(({ a, b }) => grid.has(a.id) && grid.has(b.id)), CIRC_GRID.reach);
  const parts = items.some(circPlaced) ? grid : new Map([...circAuto(plan)].map(([id, p]) => [id, circPart(names.get(id), p.cx, p.cy, p.size, p.rotate)]));
  return circDrawn(plan, parts, solid, options.tone ?? 'ink');
}

export const FUNCTIONS = [
  circInk, circInkStep, circFacing, circTurn, circRotation, circPart, circEscape, circPick, circNudge, circNets, circEnd, circOverlap,
  circLabel, circCells, circRole, circFlag, circFlagWords, circLabels, circWords, circFit,
  circPlan, circUnion, circClassOf, circFlagsAt, circFlagged, circAllowed, circWants, circBest, circTwo, circRailPin, circWalk,
  circChains, circHang, circFacingPin, circFlow, circHangKey, circPiece, circOutward, circStack, circSpineGroup, circFeedback, circBuild,
  circFlagOf, circExtent, circAcross, circAim, circEnter, circSettle, circHangAt, circAloneAt, circRailRow, circDown, circTurnAll, circAuto,
  circPlaced, circGridParts, circToward, circJoins, circWiresOf, circSymbolShape, circWritten, circDrawn, drawCircuit
];

export const CONSTANTS = { CIRC_GRID, CIRC_SIZES, CIRC_ROLES, CIRC_FLAG, CIRC_DIRS, CIRC_PLACE, CIRC_TURNS, CIRC_UNIT, CIRC_WRITTEN };

const CIRC_PARTS = Object.keys(CIRCUIT_SYMBOLS);

export const KINDS = [{
  name: 'circuit', title: 'Circuit diagram', area: 'engineering',
  about: 'a circuit or wiring diagram: each item a component drawn as its standard symbol, each link a wire from pin to pin (fromPin, toPin: pin numbers from 0, else the nearest), run at right angles round the parts, a dot where three or more join; grounds, rails and net labels stand as flags at their pins; with no col and row, laid out as a schematic: signal left to right, supplies up, grounds down',
  standard: 'IEEE 315-1975 with 315A-1986 (and IEC 60617 where they agree) for the symbols; IEEE 91-1984 distinctive shapes for logic gates; junction dots at tees (IEEE 315 3.1.6.3)',
  fields: {
    part: `the symbol: ${CIRC_PARTS.join(', ')}`,
    value: 'what it is rated, written under its designator (the title): 10 kΩ, 100 nF, 2N3904; a rail or a net label writes its title instead; a relay\'s contact is titled with its coil\'s designator and a letter (K1A) and rated for what it switches (10 A 30 V DC)',
    col: 'its grid column, from 0 (with row; when no item has one, the schematic is laid out for it)', row: 'its grid row, from 0',
    rotate: 'turned clockwise: 0, 90, 180 or 270 (else turned to suit the wiring)'
  },
  linkFields: {
    fromPin: 'the pin the wire leaves, numbered from 0 as the symbol\'s about names them (else the nearest)',
    toPin: 'the pin the wire reaches, numbered from 0 (else the nearest)'
  },
  choices: { part: CIRC_PARTS, rotate: [0, 90, 180, 270] },
  options: { tone: 'ink' },
  draw: drawCircuit,
  sample: {
    title: 'Dark-activated relay',
    items: [
      { id: 'cc-j1', title: 'J1', fields: { part: 'connector-2', value: '12 V in' } },
      { id: 'cc-vcc', title: '+12 V', fields: { part: 'vcc' } },
      { id: 'cc-gnd', title: 'GND', fields: { part: 'ground' } },
      { id: 'cc-q1', title: 'Q1', fields: { part: 'phototransistor', value: 'PT334' } },
      { id: 'cc-rv1', title: 'RV1', fields: { part: 'potentiometer', value: '100 kΩ' } },
      { id: 'cc-u1', title: 'U1', fields: { part: 'schmitt-inverter', value: 'CD40106B' } },
      { id: 'cc-dark-a', title: 'DARK', fields: { part: 'net-label' } },
      { id: 'cc-dark-b', title: 'DARK', fields: { part: 'net-label' } },
      { id: 'cc-r1', title: 'R1', fields: { part: 'resistor', value: '4.7 kΩ' } },
      { id: 'cc-q2', title: 'Q2', fields: { part: 'npn', value: '2N2222' } },
      { id: 'cc-k1', title: 'K1', fields: { part: 'relay-coil', value: '12 V' } },
      { id: 'cc-d1', title: 'D1', fields: { part: 'schottky', value: '1N5819' } },
      { id: 'cc-k1a', title: 'K1A', fields: { part: 'relay-no', value: '10 A 30 V DC' } },
      { id: 'cc-la1', title: 'LA1', fields: { part: 'lamp', value: '12 V 5 W' } }
    ],
    links: [
      { from: 'cc-j1', to: 'cc-vcc', fields: { fromPin: 0 } },
      { from: 'cc-j1', to: 'cc-gnd', fields: { fromPin: 1 } },
      { from: 'cc-vcc', to: 'cc-q1', fields: { toPin: 0 } },
      { from: 'cc-q1', to: 'cc-rv1', fields: { fromPin: 1, toPin: 0 } },
      { from: 'cc-rv1', to: 'cc-gnd', fields: { fromPin: 1 } },
      { from: 'cc-rv1', to: 'cc-u1', fields: { fromPin: 2, toPin: 0 } },
      { from: 'cc-u1', to: 'cc-dark-a', fields: { fromPin: 1 } },
      { from: 'cc-dark-b', to: 'cc-r1', fields: { toPin: 0 } },
      { from: 'cc-r1', to: 'cc-q2', fields: { fromPin: 1, toPin: 0 } },
      { from: 'cc-vcc', to: 'cc-k1', fields: { toPin: 0 } },
      { from: 'cc-q2', to: 'cc-k1', fields: { fromPin: 1, toPin: 1 } },
      { from: 'cc-q2', to: 'cc-d1', fields: { fromPin: 1, toPin: 0 } },
      { from: 'cc-d1', to: 'cc-vcc', fields: { fromPin: 1 } },
      { from: 'cc-q2', to: 'cc-gnd', fields: { fromPin: 2 } },
      { from: 'cc-vcc', to: 'cc-k1a', fields: { toPin: 0 } },
      { from: 'cc-k1a', to: 'cc-la1', fields: { fromPin: 1, toPin: 0 } },
      { from: 'cc-la1', to: 'cc-gnd', fields: { fromPin: 1 } }
    ],
    options: {}
  }
}];
