/**
 * The flowchart symbols of ISO 5807:1985 (clause 9), and the two in common use beyond it (off-page connector, delay):
 * each step's look, its size for its words, its outline, and where a line meets that outline.
 *
 * A symbol the renderer has as a box shape is drawn as that box. Any other is drawn as its outline (a filled polygon
 * and its stroke), with its words in a box inside it whose own edge is not drawn: the words, the card it stands for
 * and its hover all behave as they do on every other step.
 */
import { TONES, TYPE, textWidth, wrap } from '../scene.js';
import { fieldOf } from '../layout.js';

/**
 * Each kind of step: its outline (`shape`), its tone, its name in the key (`name`, as ISO 5807 names it), whether it
 * is from common practice outside the standard (`common`), whether it is a data symbol (ISO 5807 9.1, which may be
 * shown as several overlapping copies), and how many copies it shows by default.
 */
export const WF_STEPS = {
  start: { shape: 'pill', tone: 'green', name: 'Terminator' },
  end: { shape: 'pill', tone: 'green', name: 'Terminator' },
  process: { shape: 'rect', tone: 'blue', name: 'Process' },
  predefined: { shape: 'predefined', tone: 'blue', name: 'Predefined process' },
  manual: { shape: 'manual', tone: 'blue', name: 'Manual operation' },
  preparation: { shape: 'hexagon', tone: 'blue', name: 'Preparation' },
  decision: { shape: 'diamond', tone: 'amber', name: 'Decision' },
  parallel: { shape: 'parallel', tone: 'ink', flat: true, name: 'Parallel mode' },
  loop: { shape: 'loop', tone: 'blue', name: 'Loop limit' },
  'loop-end': { shape: 'loop-end', tone: 'blue', name: 'Loop limit' },
  io: { shape: 'parallelogram', tone: 'violet', data: true, name: 'Data' },
  'manual-input': { shape: 'keyed', tone: 'violet', data: true, name: 'Manual input' },
  display: { shape: 'display', tone: 'violet', data: true, name: 'Display' },
  doc: { shape: 'doc', tone: 'grey', data: true, name: 'Document' },
  docs: { shape: 'doc', tone: 'grey', data: true, stack: 3, name: 'Documents, multiple' },
  data: { shape: 'stored', tone: 'grey', data: true, name: 'Stored data' },
  internal: { shape: 'internal', tone: 'grey', data: true, name: 'Internal storage' },
  sequential: { shape: 'sequential', tone: 'grey', data: true, name: 'Sequential access storage' },
  direct: { shape: 'direct', tone: 'grey', data: true, name: 'Direct access storage' },
  card: { shape: 'card', tone: 'grey', data: true, name: 'Card' },
  'paper-tape': { shape: 'tape', tone: 'grey', data: true, name: 'Punched tape' },
  connector: { shape: 'connector', tone: 'green', name: 'Connector' },
  offpage: { shape: 'offpage', tone: 'green', name: 'Off-page connector', common: true },
  delay: { shape: 'delay', tone: 'blue', name: 'Delay', common: true },
  annotation: { shape: 'annotation', tone: 'grey', name: 'Annotation' },
  ellipsis: { shape: 'ellipsis', tone: 'muted', flat: true, name: 'Ellipsis' }
};

/** The room an outline needs round its words: `l` and `r` as shares of its height, `t` and `b` in units. */
const WF_ROOM = {
  pill: { l: 0.125, r: 0.125 }, parallelogram: { l: 0.3, r: 0.3 }, hexagon: { l: 0.3, r: 0.3 }, doc: { b: 14 },
  predefined: { l: 0.25, r: 0.25 }, internal: { l: 0.25, t: 14 }, stored: { l: 0.2, r: 0.24 }, direct: { l: 0.18, r: 0.36 },
  keyed: { t: 18 }, card: { l: 0.15, t: 8 }, tape: { t: 14, b: 14 }, display: { l: 0.34, r: 0.2 }, manual: { l: 0.3, r: 0.3 },
  loop: { l: 0.15, r: 0.15, t: 8 }, 'loop-end': { l: 0.15, r: 0.15, b: 8 }, offpage: { b: 20 }, delay: { l: 0.06, r: 0.32 }
};

/** The outlines the renderer draws as a box of that shape; every other is drawn here. */
const WF_NATIVE = ['rect', 'pill', 'diamond', 'parallelogram', 'hexagon', 'doc', 'predefined', 'internal'];

/** Words' widths (a step's, a round symbol's) and how far each copy of a data symbol stands from the next. */
export const WF_TEXT = { inner: 200, round: 100, stack: 8 };

/** A step's look, from its `step` field (a process when it names none or no known kind), with its copies. */
export function wfStepOf(item) {
  const look = WF_STEPS[String(fieldOf(item, 'step', 'process')).toLowerCase()] ?? WF_STEPS.process;
  const asked = fieldOf(item, 'multiple', look.stack ?? 1);
  const copies = asked === true || asked === 'true' ? 3 : Math.round(Number(asked)) || 1;
  return { ...look, stack: look.data ? Math.min(3, Math.max(1, copies)) : 1 };
}

/** The box a step needs: its title (and note) wrapped to fit inside its outline, with room for the outline's own edges. */
export function wfSize(item, shape) {
  if (shape === 'diamond') return wfDiamond(item.title);
  const round = shape === 'sequential' || shape === 'connector';
  const width = round ? WF_TEXT.round : WF_TEXT.inner;
  const note = String(fieldOf(item, 'note'));
  const lines = wrap(item.title, width, TYPE.title, 3);
  const notes = note ? wrap(note, width, TYPE.small, 2) : [];
  const wide = Math.max(...lines.map((line) => textWidth(line, TYPE.title)), ...notes.map((line) => textWidth(line, TYPE.small)));
  const block = (lines.length * TYPE.title + notes.length * TYPE.small) * TYPE.line;
  const words = { title: lines.join('\n'), sub: notes.join('\n') };
  if (round) {
    const side = Math.max(wide + 26, block + 20, 34);
    return { w: Math.round(side * Math.SQRT2), h: Math.round(side * Math.SQRT2), ...words };
  }
  const room = { l: 0, r: 0, t: 0, b: 0, ...WF_ROOM[shape] };
  const h = Math.round(Math.max(56, block + 26) + room.t + room.b);
  return { w: Math.round(Math.max(150, wide + 32 + h * (room.l + room.r))), h, ...words };
}

/** A decision's diamond: wide and tall enough that its words sit inside the slanted sides. */
export function wfDiamond(title) {
  const lines = wrap(title, WF_TEXT.inner * 0.8, TYPE.title, 3);
  const wide = Math.max(...lines.map((line) => textWidth(line, TYPE.title)));
  const block = lines.length * TYPE.title * TYPE.line;
  const h = Math.round(Math.max(88, block * 2.4 + 16));
  return { w: Math.round(Math.max(150, (wide + 16) / (0.92 - block / h))), h, title: lines.join('\n'), sub: '' };
}

/** Points round an ellipse centred at (cx, cy), from angle a0 to a1 (degrees, clockwise from 3 o'clock). */
export function wfArc(cx, cy, rx, ry, a0, a1, steps = 12) {
  return Array.from({ length: steps + 1 }, (_, k) => {
    const a = ((a0 + ((a1 - a0) * k) / steps) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
}

/**
 * The outline of a symbol the renderer has no box shape for (and a document's, for the key), as a closed run of
 * points. Its corners and waves keep their size on a step (never under 56 tall) and shrink with a smaller box.
 */
export function wfOutline(shape, { x, y, w, h }) {
  const [cy, hh, k] = [y + h / 2, h / 2, Math.min(1, h / 56)];
  const wave = (top) => Array.from({ length: 17 }, (_, n) => [x + (w * n) / 16, (top ? y + 7 * k : y + h - 7 * k) + 7 * k * Math.sin((Math.PI * n) / 8)]);
  const [c, s] = [14 * k, 18 * k];
  const outlines = {
    stored: () => [...wfArc(x + w, cy, h * 0.18, hh, 270, 90), ...wfArc(x + h * 0.18, cy, h * 0.18, hh, 90, 270)],
    direct: () => [...wfArc(x + w - h * 0.15, cy, h * 0.15, hh, 270, 450), ...wfArc(x + h * 0.15, cy, h * 0.15, hh, 90, 270)],
    keyed: () => [[x, y + s], [x + w, y], [x + w, y + h], [x, y + h]],
    card: () => [[x + c, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y + c]],
    tape: () => [...wave(true), ...wave(false).reverse()],
    doc: () => [[x, y], [x + w, y], ...Array.from({ length: 17 }, (_, n) => [x + w - (w * n) / 16, y + h - 6 * k - 6 * k * Math.sin((Math.PI * n) / 8)])],
    display: () => [[x, cy], [x + h * 0.3, y], ...wfArc(x + w - h * 0.25, cy, h * 0.25, hh, 270, 450), [x + h * 0.3, y + h]],
    manual: () => [[x, y], [x + w, y], [x + w - h * 0.25, y + h], [x + h * 0.25, y + h]],
    loop: () => [[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h], [x, y + c]],
    'loop-end': () => [[x, y], [x + w, y], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c]],
    offpage: () => [[x, y], [x + w, y], [x + w, y + h - 20 * k], [x + w / 2, y + h], [x, y + h - 20 * k]],
    delay: () => [[x, y], ...wfArc(x + w - h * 0.5, cy, h * 0.5, hh, 270, 450), [x, y + h]],
    sequential: () => wfArc(x + w / 2, cy, w / 2, hh, 0, 360, 48),
    connector: () => wfArc(x + w / 2, cy, w / 2, hh, 0, 360, 48)
  };
  return (outlines[shape] ?? outlines.card)();
}

/** The strokes inside or beside an outline: a predefined process's sides, internal storage's corner, a tape's tail, a drum's end. */
export function wfMarks(shape, { x, y, w, h }) {
  const k = Math.min(1, h / 56);
  const marks = {
    predefined: [[[x + 10 * k, y], [x + 10 * k, y + h]], [[x + w - 10 * k, y], [x + w - 10 * k, y + h]]],
    internal: [[[x, y + 12 * k], [x + w, y + 12 * k]], [[x + 12 * k, y], [x + 12 * k, y + h]]],
    sequential: [[[x + w / 2, y + h], [x + w + 4, y + h]]],
    direct: [wfArc(x + w - h * 0.15, y + h / 2, h * 0.15, h / 2, 270, 90)]
  };
  return marks[shape] ?? [];
}

/** The box inside an outline that holds its words. */
export function wfInner(shape, { x, y, w, h }) {
  if (shape === 'sequential' || shape === 'connector') {
    const side = w / Math.SQRT2;
    return { x: x + (w - side) / 2 + 3, y: y + (h - side) / 2 + 3, w: side - 6, h: side - 6 };
  }
  const room = { l: 0, r: 0, t: 0, b: 0, ...WF_ROOM[shape] };
  return { x: x + room.l * h + 3, y: y + room.t + 3, w: w - (room.l + room.r) * h - 6, h: h - room.t - room.b - 6 };
}

/** How far a symbol's outline is from its middle, out through a side ('top', 'bottom', 'left', 'right'), `off` along it. */
export function wfReach(shape, box, side, off = 0) {
  const flat = side === 'top' || side === 'bottom';
  const [hw, hh, h] = [box.w / 2, box.h / 2, box.h];
  const u = Math.min(1, Math.abs(off) / (flat ? hw : hh));
  const round = Math.sqrt(1 - Math.min(1, Math.abs(off) / hh) ** 2);
  const t = 0.5 + off / box.w;
  const slant = h * 0.3 * (side === 'left' ? 0.5 - off / h : 0.5 + off / h);
  const reach = {
    diamond: (flat ? hh : hw) * (1 - u),
    pill: flat ? hh : hw - hh + Math.sqrt(Math.max(0, hh * hh - off * off)),
    parallelogram: flat ? hh : hw - slant,
    hexagon: flat ? hh : hw - h * 0.3 * u,
    doc: side === 'bottom' ? hh - 8 - Math.sign(off) * 24 * u * (1 - u) : flat ? hh : hw,
    stored: flat ? hh : side === 'left' ? hw - h * 0.18 * (1 - round) : hw - h * 0.18 * round,
    direct: flat ? hh : hw - h * 0.15 * (1 - round),
    keyed: side === 'top' ? hh - 18 * (1 - t) : flat ? hh : hw,
    tape: side === 'top' ? hh - 7 - 7 * Math.sin(2 * Math.PI * t) : side === 'bottom' ? hh - 7 + 7 * Math.sin(2 * Math.PI * t) : hw,
    display: flat ? hh : side === 'left' ? hw - h * 0.3 * u : hw - h * 0.25 * (1 - round),
    manual: flat ? hh : hw - h * 0.25 * (0.5 + off / h),
    offpage: side === 'bottom' ? hh - 20 * u : flat ? hh : hw,
    delay: side === 'right' ? hw - h * 0.5 * (1 - round) : flat ? hh : hw,
    sequential: Math.sqrt(Math.max(0, hh * hh - off * off)),
    connector: Math.sqrt(Math.max(0, hh * hh - off * off))
  };
  return reach[shape] ?? (flat ? hh : hw);
}

/** A step's front copy and its back copy: lines meet the front one below and left, the back one above and right. */
export function wfCopies(node) {
  const o = WF_TEXT.stack * (node.stack - 1);
  const { x, y, w, h } = node.box;
  return Array.from({ length: node.stack }, (_, k) => {
    const back = WF_TEXT.stack * (node.stack - 1 - k);
    return { x: x + back, y: y + o - back, w: w - o, h: h - o };
  });
}

/** Where a line meets a step's outline: on a side ('top', 'bottom', 'left', 'right'), `off` from that side's middle. */
export function wfPort(node, side, off = 0) {
  const copies = wfCopies(node);
  const box = side === 'top' || side === 'right' ? copies[0] : copies.at(-1);
  const [cx, cy] = [box.x + box.w / 2, box.y + box.h / 2];
  const flat = side === 'top' || side === 'bottom';
  const at = off + (flat ? node.box.x + node.box.w / 2 - cx : node.box.y + node.box.h / 2 - cy);
  const reach = wfReach(node.shape, box, side, at);
  if (flat) return [cx + at, cy + (side === 'bottom' ? reach : -reach)];
  return [cx + (side === 'right' ? reach : -reach), cy + at];
}

/** One copy of a step: its box (or outline, with its words in a box inside), and its marks. Only the front copy has words. */
export function wfFigure(node, box, front) {
  const ref = node.item.card ? node.id : undefined;
  const marks = wfMarks(node.shape, box).map((points) => ({ t: 'poly', points, tone: node.tone, width: 2 }));
  const words = front ? { title: node.title, sub: node.sub || undefined } : { title: '' };
  if (WF_NATIVE.includes(node.shape)) {
    const shape = node.shape === 'predefined' || node.shape === 'internal' ? 'rect' : node.shape;
    return [{ t: 'box', ...box, shape, ...words, tone: node.tone, ref }, ...marks];
  }
  const points = wfOutline(node.shape, box);
  const outline = [{ t: 'poly', points, tone: TONES.panel, fill: 1, width: 0, ref }, { t: 'poly', points, tone: node.tone, closed: true, ref }];
  const inner = front ? [{ t: 'box', ...wfInner(node.shape, box), shape: 'rect', ...words, tone: TONES.panel, ref }] : [];
  return [...outline, ...marks, ...inner];
}

export const FUNCTIONS = [wfStepOf, wfSize, wfDiamond, wfArc, wfOutline, wfMarks, wfInner, wfReach, wfCopies, wfPort, wfFigure];

export const CONSTANTS = { WF_STEPS, WF_ROOM, WF_NATIVE, WF_TEXT };
