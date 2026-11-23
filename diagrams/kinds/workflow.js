/**
 * Workflow diagram: a flowchart in the symbols of ISO 5807:1985. Each item is a step, drawn in the symbol for its
 * kind: a terminator, a process (plain, predefined, manual), a preparation, a decision, a parallel-mode bar, the two
 * halves of a loop limit, the data symbols (data, stored data, internal, sequential and direct access storage, a
 * document, manual input, a card, paper tape, a display, any of them as overlapping copies), a connector, an
 * annotation and an ellipsis; and, from common practice beyond the standard, an off-page connector and a delay.
 * Each link is a line symbol: a flow line with its arrow and its words (yes, no), or a dashed alternative, a control
 * transfer or a communication link.
 *
 * Steps stand in ranks, top down (or left to right), joined at right angles (`workflow-route.js`). An annotation is
 * not a step: it stands beside the step it comments on, joined to it by a dashed line, and the steps beside it make room.
 */
import { TYPE, textWidth, wrap } from '../scene.js';
import { fieldOf, heldScene, layered, shifted } from '../layout.js';
import { wfLinkShapes, wfNodeShapes, wfPlaced, wfSpan } from './workflow-draw.js';
import { wfKey, wfKeyOn } from './workflow-key.js';
import { WF_SPACE, wfBands, wfFrame, wfRoutes } from './workflow-route.js';
import { WF_STEPS, WF_TEXT, wfSize, wfStepOf } from './workflow-shapes.js';

/** A flat step's name beside it, unless it is only dots (an ellipsis needs none). */
export function wfLabelOf(item) {
  return /^[\s.…⋯⋮]*$/.test(item.title) ? '' : item.title;
}

/** The side of a parallel-mode bar that its name stands on: the one with fewer lines (above a split, below a join). */
export function wfBarSide(id, flows) {
  const ins = flows.filter((link) => link.to === id).length;
  return ins <= flows.filter((link) => link.from === id).length ? 'before' : 'after';
}

/**
 * How a step looks and the box it needs. A flat step's run lies across the flow: top down, a named bar has room for
 * its name over its middle (`over`: the side), and `mid` is how far along its box the bar or the dots stand; an
 * ellipsis's name, or a bar's left to right, stands past the end of its run (`side`: the room for it).
 */
export function wfLook(item, frame, flows = []) {
  const step = wfStepOf(item);
  if (!step.flat) {
    const size = wfSize(item, step.shape);
    const o = WF_TEXT.stack * (step.stack - 1);
    return { item, ...step, ...size, w: size.w + o, h: size.h + o, side: 0 };
  }
  const [label, bar] = [wfLabelOf(item), step.shape === 'parallel'];
  const wide = label ? textWidth(label, TYPE.text) : 0;
  const over = bar && label && frame.down ? wfBarSide(item.id, flows) : '';
  const side = !label || over ? 0 : frame.down ? wide + 12 : 28;
  const along = Math.max(bar ? 18 : 52, frame.down ? 0 : wide + 8) + (over ? 26 : 0);
  const mid = over === 'before' ? along - 9 : over === 'after' ? 9 : along / 2;
  const across = (bar ? 100 : 24) + side;
  return { item, ...step, label, side, over, mid, title: item.title, sub: '', ...(frame.down ? { w: across, h: along } : { w: along, h: across }) };
}

/** A step moved across the ranks by `da`. */
export function wfMove(ctx, node, da) {
  node.c = { ...node.c, a: node.c.a + da };
  node.box = ctx.frame.real(node.c);
}

/** Each parallel-mode bar drawn long enough to reach across every step it joins, where its rank has room. */
export function wfWiden(ctx, flows) {
  const middle = (node) => node.c.a + (node.c.aw - (node.side ?? 0)) / 2;
  for (const node of [...ctx.nodes.values()].filter((each) => each.shape === 'parallel')) {
    const mids = flows.filter((link) => link.from === node.id || link.to === node.id).map((link) => middle(ctx.nodes.get(link.from === node.id ? link.to : link.from)));
    if (!mids.length) continue;
    const a0 = Math.min(node.c.a, Math.min(...mids) - 24);
    const aw = Math.max(node.c.a + node.c.aw - node.side, Math.max(...mids) + 24) - a0 + node.side;
    const mates = [...ctx.nodes.values()].filter((each) => each !== node && each.rank === node.rank);
    if (mates.some((each) => each.c.a < a0 + aw + WF_SPACE.gap / 2 && a0 < each.c.a + each.c.aw + WF_SPACE.gap / 2)) continue;
    node.c = { ...node.c, a: a0, aw };
    node.box = ctx.frame.real(node.c);
  }
}

/** An annotation's words, wrapped, and the room they take in the routing frame (`room`: the most it may take along the ranks). */
export function wfNoteLook(item, frame, room) {
  const lines = wrap(item.title, frame.down ? WF_TEXT.inner : Math.max(110, room - 24), TYPE.text, 5);
  const wide = Math.max(...lines.map((line) => textWidth(line, TYPE.text)));
  const tall = lines.length * TYPE.text * TYPE.line;
  return frame.down ? { lines, aw: wide + 24, bh: tall + 12 } : { lines, aw: tall + 24, bh: wide + 12 };
}

/** The step an annotation comments on: named by its `on` field, else joined to it by a link. */
export function wfNoteTarget(ctx, item, links) {
  const linked = links.find((link) => (link.from === item.id && ctx.nodes.has(link.to)) || (link.to === item.id && ctx.nodes.has(link.from)));
  const other = linked ? (linked.from === item.id ? linked.to : linked.from) : '';
  return ctx.nodes.get(String(fieldOf(item, 'on'))) ?? ctx.nodes.get(other) ?? null;
}

/** An annotation put beside its step (past it across the ranks), the steps further along its rank moved over to make room. */
export function wfNote(ctx, item, links) {
  const target = wfNoteTarget(ctx, item, links);
  const steps = [...ctx.nodes.values()];
  const anchor = target ?? steps.filter((node) => node.rank === 0).sort((p, q) => q.c.a + q.c.aw - p.c.a - p.c.aw)[0];
  const look = wfNoteLook(item, ctx.frame, Math.max(150, anchor?.c.bh ?? 150));
  const gap = WF_SPACE.gap * 0.7;
  const c = anchor ? { a: anchor.c.a + anchor.c.aw + gap, b: anchor.c.b + anchor.c.bh / 2 - look.bh / 2, aw: look.aw, bh: look.bh } : { a: 0, b: 0, aw: look.aw, bh: look.bh };
  for (const node of steps.filter((each) => anchor && each !== anchor && each.rank === anchor.rank && each.c.a > anchor.c.a)) wfMove(ctx, node, look.aw + gap);
  const step = wfStepOf(item);
  ctx.nodes.set(item.id, { id: item.id, item, ...step, stack: 1, side: 0, rank: anchor?.rank ?? 0, c, box: ctx.frame.real(c), lines: look.lines, target: target?.id ?? null });
}

/** The steps laid out in ranks, each with its look, its box, its rank and its box in the routing frame; then the bars and annotations. */
export function wfContext(items, links, dir, pins) {
  const frame = wfFrame(dir);
  const isNote = (item) => wfStepOf(item).shape === 'annotation';
  const steps = items.filter((item) => !isNote(item));
  const ids = new Set(steps.map((item) => item.id));
  const flows = links.filter((link) => ids.has(link.from) && ids.has(link.to));
  const looks = new Map(steps.map((item) => [item.id, wfLook(item, frame, flows)]));
  const { at, rank } = layered([...ids], flows, (id) => looks.get(id), { dir, gap: WF_SPACE.gap, level: WF_SPACE.level, pins });
  const nodes = new Map([...at].map(([id, r]) => [id, { id, ...looks.get(id), box: { x: r.x, y: r.y, w: r.w, h: r.h }, rank: rank.get(id), c: frame.box(r) }]));
  const ctx = { frame, nodes, flows, uses: new Map(), corners: new Set(), channels: { lo: [], hi: [] }, vertex: new Map(), tracks: [], paths: [] };
  wfWiden(ctx, flows);
  items.filter(isNote).forEach((item) => wfNote(ctx, item, links));
  ctx.bands = wfBands(nodes);
  return ctx;
}

/** The steps in parts, each joined within by links (and an annotation to its step): a connector pair splits a flow into two. */
export function wfParts(items, links) {
  const root = new Map(items.map((item) => [item.id, item.id]));
  const find = (id) => (root.get(id) === id ? id : find(root.get(id)));
  const join = (a, b) => { if (root.has(a) && root.has(b)) root.set(find(a), find(b)); };
  links.forEach((link) => join(link.from, link.to));
  items.forEach((item) => join(item.id, String(fieldOf(item, 'on'))));
  const parts = new Map();
  for (const item of items) parts.set(find(item.id), [...(parts.get(find(item.id)) ?? []), item]);
  return [...parts.values()];
}

/**
 * One part of the flowchart: each step in its symbol, and each link in its line symbol, loops around the outside.
 * @returns its shapes, and the extent of everything drawn for each step (its words aside), by id, with `bar` for a
 * parallel-mode bar
 */
export function wfPart(items, links, dir, pins) {
  const ctx = wfContext(items, links, dir, pins);
  const lines = wfRoutes(ctx, ctx.flows).flatMap((route) => wfLinkShapes(ctx, route));
  const drawn = [...ctx.nodes.values()].map((node) => [node, wfNodeShapes(ctx, node)]);
  const steps = drawn.filter(([node]) => node.shape !== 'annotation').map(([node, own]) => [node.id, { ...wfExtent(own.filter((s) => s.t !== 'text')), bar: node.shape === 'parallel' }]);
  return { shapes: [...drawn.flatMap(([, own]) => own), ...lines], steps: new Map(steps) };
}

/** The extent of a part's shapes, once placed: { x0, y0, x1, y1 }. */
export function wfExtent(shapes) {
  const spans = shapes.map(wfSpan);
  return { x0: Math.min(...spans.map((s) => s[0])), y0: Math.min(...spans.map((s) => s[1])), x1: Math.max(...spans.map((s) => s[2])), y1: Math.max(...spans.map((s) => s[3])) };
}

/**
 * Where a part stands across the flow: `move`, how far it moves, on past the parts before it (`at`); or, given the pins
 * as the person left them (`anchors`), so its first pinned step held across (a parallel-mode bar is not: it follows the
 * steps it joins) stands at its pin, though never so far back that the part crosses the page's edge. `next` is where
 * the part after it starts.
 */
export function wfAcross(shapes, steps, { at, anchors, down }) {
  const { x0, y0, x1, y1 } = wfExtent(shapes);
  const [lead, far] = down ? [x0, x1] : [y0, y1];
  const held = [...steps].find(([id, own]) => !own.bar && Number.isFinite(anchors?.[id]?.x) && Number.isFinite(anchors?.[id]?.y));
  if (!held) return { move: at - lead, next: at + (far - lead + WF_SPACE.gap) };
  const [id, own] = held;
  const move = Math.max(-lead, down ? anchors[id].x - own.x0 : anchors[id].y - own.y0);
  return { move, next: far + move + WF_SPACE.gap };
}

/** A scene given room before it, `dx` to its left and `dy` above it. */
export function wfRoom(scene, dx, dy) {
  if (!dx && !dy) return scene;
  return { w: Math.ceil(scene.w + dx), h: Math.ceil(scene.h + dy), shapes: shifted(scene.shapes, dx, dy) };
}

/**
 * The flowchart with its steps laid out at `pins`: its parts side by side across the flow (top down, they stand in
 * columns; left to right, in rows), and its key; given `anchors` (the pins as the person left them), a part that holds
 * one stands where its pin says, and the room that leaves before the drawing is kept. @returns the scene, and where the
 * box round each step's symbol stands in it
 */
export function wfDraw(input, pins, anchors) {
  const down = input.options.dir !== 'right';
  const [all, parts, boxes] = [[], [], new Map()];
  let at = 0;
  for (const part of wfParts(input.items, input.links)) {
    const { shapes, steps } = wfPart(part, input.links, down ? 'down' : 'right', pins);
    const { move, next } = wfAcross(shapes, steps, { at, anchors, down });
    const [dx, dy] = down ? [move, 0] : [0, move];
    const placed = shifted(shapes, dx, dy);
    all.push(...placed);
    parts.push(wfExtent(placed));
    for (const [id, own] of steps) boxes.set(id, { x: own.x0 + dx, y: own.y0 + dy });
    at = next;
  }
  const ids = new Set(input.items.filter((item) => wfStepOf(item).shape !== 'annotation').map((item) => item.id));
  const key = wfKeyOn(input.options.key) ? wfKey(input.items, input.links.filter((link) => ids.has(link.from) && ids.has(link.to)), parts, down) : [];
  const { x0, y0 } = wfExtent([...all, ...key]);
  const [ox, oy] = anchors ? [Math.min(x0, 0), Math.min(y0, 0)] : [x0, y0];
  return { scene: wfRoom(wfPlaced([...all, ...key]), x0 - ox, y0 - oy), boxes: new Map([...boxes].map(([id, box]) => [id, { x: box.x - ox, y: box.y - oy }])) };
}

/**
 * The flowchart, each pinned step's box at its pin in the drawn scene, though each part and the whole move after they
 * are laid out: a part that holds a pin stands where it says, a pin that would push the drawing past the top or left
 * edge held as near as the page allows.
 */
export function drawWorkflow(input) {
  return heldScene((pins, anchors) => wfDraw(input, pins, anchors), input.options.pins);
}

/** The sample's steps: id, title, step, and any other fields. */
const sampleItems = [
  ['wf-brief', 'Brief arrives', 'start'], ['wf-read', 'Read the brief', 'io'], ['wf-setup', 'Set up the worktree', 'preparation'],
  ['wf-each', 'Task loop', 'loop', { note: 'until no task is left' }], ['wf-build', 'Build the change', 'process', { note: 'Engineer: builder' }],
  ['wf-suite', 'Run the test suite', 'predefined'], ['wf-cache', 'Build cache', 'internal'], ['wf-more', '…', 'ellipsis'],
  ['wf-tests', 'Tests pass?', 'decision'], ['wf-logs', 'Failure logs', 'docs'], ['wf-keep', 'Kept for 30 days, then cleared', 'annotation', { on: 'wf-logs' }],
  ['wf-review', 'Review the change', 'manual', { note: 'Engineer: tests' }], ['wf-clean', 'Review clean?', 'decision'],
  ['wf-next', 'Task loop', 'loop-end', { note: 'next task' }], ['wf-to-a', 'A', 'connector'], ['wf-from-a', 'A', 'connector'], ['wf-wait', 'Wait for CI', 'delay'],
  ['wf-board', 'CI board', 'display'], ['wf-sign', 'Type the sign-off', 'manual-input'], ['wf-card', 'Sign-off card', 'card'],
  ['wf-split', 'Record and release', 'parallel'], ['wf-record', 'Record in the log', 'direct'], ['wf-history', 'Task history', 'data'],
  ['wf-backup', 'Nightly backup', 'sequential'], ['wf-audit', 'Audit trail', 'paper-tape'], ['wf-notes', 'Release notes', 'doc'],
  ['wf-release', 'Release, page 2', 'offpage'], ['wf-done', 'Done', 'end']
].map(([id, title, step, more]) => ({ id, title, fields: { step, ...more } }));

/** The sample's links: from, to, label, line symbol. */
const sampleLinks = [
  ['wf-brief', 'wf-read'], ['wf-read', 'wf-setup'], ['wf-setup', 'wf-each'], ['wf-each', 'wf-build'], ['wf-build', 'wf-suite', 'call', 'control'],
  ['wf-suite', 'wf-cache', '', 'alternative'], ['wf-suite', 'wf-more'], ['wf-more', 'wf-tests'], ['wf-tests', 'wf-review', 'yes'],
  ['wf-tests', 'wf-logs', 'no'], ['wf-logs', 'wf-build'], ['wf-review', 'wf-clean'], ['wf-clean', 'wf-next', 'yes'], ['wf-clean', 'wf-build', 'no'],
  ['wf-next', 'wf-to-a'], ['wf-from-a', 'wf-wait'], ['wf-wait', 'wf-board', 'webhook', 'comm'], ['wf-board', 'wf-sign'], ['wf-sign', 'wf-card'],
  ['wf-card', 'wf-split'], ['wf-split', 'wf-record'], ['wf-split', 'wf-notes'], ['wf-split', 'wf-audit'], ['wf-record', 'wf-history'],
  ['wf-record', 'wf-backup'], ['wf-notes', 'wf-release'], ['wf-backup', 'wf-done']
].map(([from, to, label, line]) => ({ from, to, ...(label ? { label } : {}), ...(line ? { fields: { line } } : {}) }));

export const KINDS = [{
  name: 'workflow', title: 'Workflow diagram', area: 'flows',
  about: 'a flowchart in ISO 5807 symbols: each item a step in the symbol for its kind, each link a line symbol (yes, no where a decision\'s branch leaves it); loops run around the outside without crossing, annotations stand beside their step, and a key names each symbol used (key: false leaves it out)',
  standard: 'ISO 5807:1985, documentation symbols and conventions for data, program and system flowcharts (its symbols and conventions, as GOST 19.701-90 reproduces them); off-page connector and delay from common practice, outside the standard',
  fields: {
    step: 'the symbol: start | end (terminator), process, predefined (a process defined elsewhere), manual (manual operation), preparation, decision, parallel (parallel mode: a bar that splits or joins), loop | loop-end (the two halves of a loop limit, both given the same name), io (data), manual-input, display, doc, docs (several documents), data (stored data), internal (internal storage), sequential (sequential access storage, a tape), direct (direct access storage, a disk), card, paper-tape, connector (its letter as its name; a pair breaks a long line), offpage (off-page connector), delay, annotation (a comment), ellipsis (steps left out). Default process',
    note: 'words under the step\'s name (who does it, what it makes)',
    multiple: 'a data symbol drawn as overlapping copies (several files, copies or media): 2 or 3',
    on: 'an annotation\'s step: the id of the step it comments on (else a link between them)'
  },
  linkFields: {
    line: 'the line symbol: flow (default: a line with its arrow), alternative (dashed: an alternative relationship), control (control transfer: a triangle, the kind of transfer — call, request, event — as the label), comm (communication link: a zigzag)'
  },
  choices: { step: Object.keys(WF_STEPS), multiple: [1, 2, 3], line: ['flow', 'alternative', 'control', 'comm'], dir: ['down', 'right'], key: [true, false] },
  options: { dir: 'down', key: true },
  draw: drawWorkflow,
  sample: { title: 'From brief to done', items: sampleItems, links: sampleLinks, options: {} }
}];
