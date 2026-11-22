/**
 * UML sequence diagram (UML 2.5.1): an interaction in its frame, tagged sd and its name. Each item is a lifeline (a
 * head over a dashed line, left to right in their order), a combined fragment round the messages it holds, an
 * interaction use, or a note; each link is a message, top to bottom by its `order`. A call opens an activation bar
 * its reply closes; a creation points at the head of the lifeline it makes, which stands at that height; a
 * destruction ends its lifeline in an X; found and lost messages start or end in a dot; gates are on the frame.
 */
import { TYPE, textWidth, wrap } from '../scene.js';
import { fieldOf, nodeSize, numberOf, sceneOf, shifted } from '../layout.js';
import { uclsYes } from './uml-class-shape.js';
import { USEQ_PARTS_CONSTANTS, USEQ_PARTS_FUNCTIONS, useqAcross, useqArrow, useqBar, useqBox, useqChip, useqCross, useqDot, useqEdge, useqGuard, useqHalf, useqNote, useqRef, useqSelf, useqTag, useqTagWidth, useqWords } from './uml-sequence-parts.js';
import { USEQ_ROWS_FUNCTIONS, useqBars, useqBounds, useqColumns, useqGuardOn, useqNest, useqPlace, useqReach, useqRows, useqSizes } from './uml-sequence-rows.js';

const { USEQ_SIZE, USEQ_KEYWORDS } = USEQ_PARTS_CONSTANTS;

/** What an item can be. */
const USEQ_TYPES = ['lifeline', 'fragment', 'note'];

/** A lifeline's head: a rectangle, an actor's figure, or one of the analysis icons. */
const USEQ_HEADS = ['object', 'actor', 'boundary', 'control', 'entity'];

/** The interaction operators of a combined fragment (17.6.3), and ref for an interaction use (17.7). */
const USEQ_OPERATORS = ['alt', 'opt', 'loop', 'par', 'break', 'critical', 'neg', 'assert', 'strict', 'seq', 'ignore', 'consider', 'ref'];

/** The sorts of message (17.4.3): a call, a signal, a reply, a creation, a deletion. */
const USEQ_KINDS = ['sync', 'async', 'reply', 'create', 'destroy'];

/** A message with one end off the lifelines: found (no known sender), lost (no known receiver), or through a gate on the frame. */
const USEQ_OUTSIDE = ['found', 'lost', 'gate-in', 'gate-out'];

/** The diagram: the layout, the parts drawn in it, then the frame round it all with the messages through its gates. */
export function useqDraw(input) {
  const lay = useqLayout(input);
  const drawn = useqScene(lay);
  const gated = lay.messages.filter((m) => m.outside.startsWith('gate'));
  const rooms = gated.map((m) => lay.cols.get(m.receiver ?? m.sender) + useqSide(m, lay) * (textWidth(m.label, USEQ_SIZE.words) + 50));
  const reach = [...drawn.under, ...drawn.lines, ...drawn.over].map(useqAcross);
  const [low, high] = [Math.min(...reach.map((r) => r[0]), ...rooms), Math.max(...reach.map((r) => r[1]), ...rooms)];
  const name = useqName(lay.title, lay.options.name);
  const frame = { x0: low - USEQ_SIZE.inset, x1: Math.max(high + USEQ_SIZE.inset, low + useqTagWidth(name) + 24) };
  const gates = gated.map((m) => useqGate(m, lay, frame));
  const box = lay.framed ? [{ t: 'area', x: frame.x0, y: 0, w: frame.x1 - frame.x0, h: lay.rows.end + 12, tone: 'line', fill: 0, r: 0 }] : [];
  const shapes = [...box, ...drawn.under, ...drawn.lines, ...gates.flatMap((g) => g.lines), ...drawn.over, ...gates.flatMap((g) => g.words), ...(lay.framed ? useqTag(name, frame.x0, 0) : [])];
  return sceneOf(shifted(shapes, -frame.x0, 0), 8);
}

/** The frame's name: sd and the interaction's own name, the `name` option else the title without the kind's words before it ("UML sequence diagram: …"). */
export function useqName(title, name) {
  const own = String(name ?? '').trim() || String(title ?? '').replace(/^\s*(uml\s+)?sequence\s+diagram\s*:\s*/i, '').trim();
  return `sd ${own || 'interaction'}`;
}

/** What an item is: its `type`, else a fragment when it names an operator, else a lifeline. */
export function useqType(item) {
  const type = String(fieldOf(item, 'type', '')).trim().toLowerCase();
  if (USEQ_TYPES.includes(type)) return type;
  return fieldOf(item, 'operator', '') !== '' ? 'fragment' : 'lifeline';
}

/** A fragment's operator: as written, opt when it names none. */
export function useqOperator(item) {
  return String(fieldOf(item, 'operator', 'opt')).trim().toLowerCase() || 'opt';
}

/** A message's sort: sync when it names none there is; a return is a reply, a delete a destroy. */
export function useqKind(link) {
  const kind = String(fieldOf(link, 'kind', 'sync')).trim().toLowerCase();
  const said = { return: 'reply', delete: 'destroy' }[kind] ?? kind;
  return USEQ_KINDS.includes(said) ? said : 'sync';
}

/** Which end of a message is off the lifelines, if one is. */
export function useqOutside(link) {
  const outside = String(fieldOf(link, 'outside', '')).trim().toLowerCase();
  return USEQ_OUTSIDE.includes(outside) ? outside : '';
}

/** The lifelines a field names (a list, or ids split by commas), in the order given. */
export function useqIds(value, ids) {
  return (Array.isArray(value) ? value : String(value ?? '').split(',')).map((id) => String(id).trim()).filter((id) => ids.has(id));
}

/** A guard in square brackets. */
export function useqBracket(text) {
  const words = String(text ?? '').trim();
  if (!words) return '';
  return /^\[.*\]$/.test(words) ? words : `[${words}]`;
}

/** A message as an event: its sort, its outside end, whether it calls itself, and who sends and receives it. */
export function useqRead(link, k) {
  const [kind, outside] = [useqKind(link), useqOutside(link)];
  const self = link.from === link.to && !outside && kind !== 'destroy';
  const sender = ['found', 'gate-in'].includes(outside) ? null : link.from;
  const receiver = ['lost', 'gate-out'].includes(outside) ? null : link.to;
  return { type: 'message', k, order: numberOf(link, 'order', Infinity), from: link.from, to: link.to, label: link.label, kind, outside, self, sender, receiver };
}

/** A note (over the lifelines it is `on`, the first by default) or an interaction use (over those it `covers`, all by default), as an event. */
export function useqBoxed(item, type, k, ids) {
  const named = useqIds(fieldOf(item, type === 'note' ? 'on' : 'covers', ''), ids);
  const base = { type, k, order: numberOf(item, 'order', Infinity), item };
  if (type === 'ref') return { ...base, on: named.length ? named : [...ids], w: Math.ceil(textWidth(item.title, TYPE.text) * 1.05 + useqTagWidth('ref') * 2 + 40), h: USEQ_SIZE.ref };
  const lines = wrap(String(fieldOf(item, 'text', item.title)), 260, TYPE.text, 6);
  return { ...base, on: named.length ? named : [[...ids][0]], lines, w: Math.ceil(Math.max(...lines.map((line) => textWidth(line, TYPE.text))) + 30), h: Math.ceil(lines.length * TYPE.text * TYPE.line + 20) };
}

/** The events top to bottom: messages, notes and interaction uses by `order` (a note or ref before a message of the same), each tie as given. */
export function useqEvents(items, links, ids) {
  const messages = links.filter((link) => ids.has(link.from) && ids.has(link.to)).map(useqRead);
  const notes = items.filter((item) => useqType(item) === 'note').map((item, k) => useqBoxed(item, 'note', links.length + k, ids));
  const refs = items.filter((item) => useqType(item) === 'fragment' && useqOperator(item) === 'ref').map((item, k) => useqBoxed(item, 'ref', links.length + items.length + k, ids));
  const rank = (event) => (event.type === 'message' ? 1 : 0);
  return [...messages, ...notes, ...refs].sort((a, b) => (a.order === b.order ? rank(a) - rank(b) || a.k - b.k : a.order < b.order ? -1 : 1));
}

/** A fragment's tag: its operator, with a loop's bounds loop(min,max) or the messages ignore {a, b} considers. */
export function useqTagText(operator, args) {
  const said = String(args ?? '').trim().replace(/^[({]\s*|\s*[)}]$/g, '');
  if (!said) return operator;
  if (operator === 'loop') return `loop(${said})`;
  return ['ignore', 'consider'].includes(operator) ? `${operator} {${said}}` : operator;
}

/** A fragment's operands: the first from where it starts with its `guard`, each other from the event its `at` names. */
export function useqOperands(item, events, i0, i1) {
  const list = Array.isArray(fieldOf(item, 'operands', [])) ? fieldOf(item, 'operands', []) : [];
  const index = (at) => {
    const i = events.findIndex((event) => event.order >= Number(at ?? -Infinity));
    return i < 0 ? Infinity : Math.max(i0, i);
  };
  const given = list.map((op) => ({ i: index(op?.at), guard: useqBracket(op?.guard) })).filter((op) => op.i <= i1);
  const later = given.filter((op, k) => op.i > i0 && given.findIndex((other) => other.i === op.i) === k).sort((a, b) => a.i - b.i);
  return [{ i: i0, guard: given.find((op) => op.i === i0)?.guard || useqBracket(fieldOf(item, 'guard', '')) }, ...later];
}

/** A fragment's name as shown beside its tag: its title, unless that only repeats its operator. */
export function useqCaption(title, operator, tag) {
  const said = String(title ?? '').trim();
  return [operator, tag.toLowerCase()].includes(said.toLowerCase()) ? '' : said;
}

/** The combined fragments: each round the events from its `start` to its `end` (orders), with its tag, its name and its operands. */
export function useqFragments(items, events, ids) {
  return items.filter((item) => useqType(item) === 'fragment' && useqOperator(item) !== 'ref').flatMap((item) => {
    const [start, end] = [numberOf(item, 'start', -Infinity), numberOf(item, 'end', Infinity)];
    const inside = events.map((event, i) => (event.order >= start && event.order <= end ? i : -1)).filter((i) => i >= 0);
    if (!inside.length) return [];
    const operator = useqOperator(item);
    const [i0, i1, tag] = [inside[0], inside.at(-1), useqTagText(operator, fieldOf(item, 'args', ''))];
    return [{ item, operator, tag, caption: useqCaption(item.title, operator, tag), i0, i1, operands: useqOperands(item, events, i0, i1), covers: useqIds(fieldOf(item, 'covers', ''), ids) }];
  });
}

/** A lifeline's head kind: its `head`, or an actor when `actor` says so, else a rectangle. */
export function useqHeadKind(item) {
  const head = String(fieldOf(item, 'head', '')).trim().toLowerCase();
  if (USEQ_HEADS.includes(head)) return head;
  return uclsYes(fieldOf(item, 'actor', false)) ? 'actor' : 'object';
}

/** A lifeline's head: its kind, its size, and how far under its top the lifeline starts. */
export function useqHead(item) {
  const head = useqHeadKind(item);
  if (head === 'object') {
    const box = nodeSize(item.title, { least: 130, most: 210 });
    return { head, ...box, bottom: box.h };
  }
  const keyword = USEQ_KEYWORDS[head] ?? '';
  const w = Math.round(Math.min(210, Math.max(head === 'boundary' ? 96 : 72, textWidth(item.title, TYPE.title) + 24, textWidth(keyword, TYPE.text) + 16)));
  const lines = wrap(item.title, w - 16, TYPE.title, 3).length;
  const h = head === 'actor' ? USEQ_SIZE.actor : USEQ_SIZE.icon * 2;
  return { head, w, h, bottom: h + 26 + (lines - 1) * TYPE.title * TYPE.line + (keyword ? TYPE.text * TYPE.line + 2 : 0) };
}

/** The lifelines a creation makes, each with the event that makes it. */
export function useqCreated(events) {
  const made = new Map();
  events.forEach((event, i) => {
    if (event.type === 'message' && event.kind === 'create' && event.receiver && !event.self && !made.has(event.receiver)) made.set(event.receiver, i);
  });
  return made;
}

/** Everything placed: lifelines across, events down, fragments round them, activation bars. */
export function useqLayout(input) {
  const { items, links, options } = input;
  const lifelines = items.filter((item) => useqType(item) === 'lifeline');
  if (!lifelines.length) throw new Error('none of its items is a lifeline');
  const ids = new Set(lifelines.map((item) => item.id));
  const events = useqEvents(items, links, ids);
  const fragments = useqNest(useqFragments(items, events, ids));
  const heads = new Map(lifelines.map((item) => [item.id, useqHead(item)]));
  const cols = useqColumns(lifelines, heads, events, fragments);
  const framed = uclsYes(options.frame ?? true);
  const top = framed ? USEQ_SIZE.tag + 16 : 0;
  const created = useqCreated(events);
  const start = top + Math.max(0, ...lifelines.filter((item) => !created.has(item.id)).map((item) => heads.get(item.id).bottom)) + 18;
  const rows = useqRows(events, fragments, start, useqSizes(events, heads));
  const messages = events.map((event, i) => ({ ...event, y: rows.ys[i] })).filter((event) => event.type === 'message');
  return { lifelines, events, fragments, heads, cols, framed, top, created, rows, messages, bars: useqBars(messages), bounds: useqBounds(fragments, events, cols, heads), title: input.title, options };
}

/** Where a lifeline's head stands: at the top, or, made by a creation, centred on that message. */
export function useqTop(lay, id) {
  return lay.created.has(id) ? lay.rows.ys[lay.created.get(id)] - lay.heads.get(id).h / 2 : lay.top;
}

/** A lifeline: dashed down from its head to the foot of the diagram, or to the X that destroys it. */
export function useqLifeline(lay, id) {
  const x = lay.cols.get(id);
  const gone = lay.messages.find((m) => m.kind === 'destroy' && m.receiver === id);
  const from = useqTop(lay, id) + lay.heads.get(id).bottom + 4;
  return { t: 'line', points: [[x, from], [x, gone ? gone.y : lay.rows.end]], dash: 'dashed', tone: 'grey', width: 1.5, corner: 0 };
}

/** Which side of the frame a gate stands on: the one nearer its lifeline (-1 left, 1 right). */
export function useqSide(m, lay) {
  const k = lay.lifelines.findIndex((item) => item.id === (m.receiver ?? m.sender));
  return k <= (lay.lifelines.length - 1) / 2 ? -1 : 1;
}

/** Where a message's arrowhead meets what receives it: a created head's side, short of a destruction's X, else the bar or lifeline. */
export function useqTip(m, lay, x, dir) {
  if (m.kind === 'create') {
    const [left, right] = useqHalf(lay.heads.get(m.receiver));
    return dir > 0 ? x - left : x + right;
  }
  if (m.kind === 'destroy') return x - dir * 12;
  return useqEdge(lay.bars, m.receiver, x, m.y, -dir);
}

/** A message's arrow and words: between its lifelines, from a found message's dot, to a lost message's dot, or round to itself. */
export function useqMessage(m, lay) {
  const label = m.label || { create: '«create»', destroy: '«destroy»' }[m.kind] || '';
  if (m.kind === 'destroy' && m.from === m.to && !m.outside) return { lines: [], words: [] };
  if (m.self) return useqSelf({ ...m, label }, m.y, lay.cols.get(m.from), lay.bars);
  const [xa, xb] = [lay.cols.get(m.from), lay.cols.get(m.to)];
  const dir = m.outside === 'found' || m.outside === 'lost' ? 1 : Math.sign(xb - xa) || 1;
  const x0 = m.outside === 'found' ? xb - useqReach(m) : useqEdge(lay.bars, m.from, xa, m.y, dir);
  const x1 = m.outside === 'lost' ? xa + useqReach(m) : useqTip(m, lay, xb, dir);
  const tip = m.outside === 'lost' ? x1 - USEQ_SIZE.dot - 1 : x1;
  const dots = m.outside === 'found' ? [useqDot(x0, m.y)] : m.outside === 'lost' ? [useqDot(x1, m.y)] : [];
  const crossing = [...lay.cols.values()].some((x) => x > Math.min(x0, x1) + 8 && x < Math.max(x0, x1) - 8);
  return { lines: [useqArrow(m.kind, x0, tip, m.y), ...dots], words: useqWords(label, (x0 + x1) / 2, m.y, crossing) };
}

/** A message through a gate: from the frame's edge to its receiver, or from its sender to the edge. */
export function useqGate(m, lay, frame) {
  const edge = useqSide(m, lay) < 0 ? frame.x0 : frame.x1;
  const x = lay.cols.get(m.receiver ?? m.sender);
  const dir = m.receiver ? Math.sign(x - edge) : Math.sign(edge - x);
  const [x0, x1] = m.receiver ? [edge, useqTip(m, lay, x, dir)] : [useqEdge(lay.bars, m.sender, x, m.y, dir), edge];
  const crossing = [...lay.cols.values()].some((one) => one > Math.min(x0, x1) + 8 && one < Math.max(x0, x1) - 8);
  return { lines: [useqArrow(m.kind, x0, x1, m.y)], words: useqWords(m.label, (x0 + x1) / 2, m.y, crossing) };
}

/** A combined fragment's frame and its operands' dashed separators, under the lifelines. */
export function useqFrameOf(f, lay) {
  const [span, bound] = [lay.rows.spans.get(f), lay.bounds.get(f)];
  const frame = { t: 'area', x: bound.x0, y: span.top, w: bound.x1 - bound.x0, h: span.bottom - span.top, tone: 'line', fill: 0.03, r: 0, ref: f.item.card ? f.item.id : undefined };
  return [frame, ...span.seps.map((sep) => ({ t: 'line', points: [[bound.x0, sep.y], [bound.x1, sep.y]], dash: 'dashed', tone: 'line', width: 1.5, corner: 0 }))];
}

/**
 * A combined fragment's tag in its corner with its name beside it; each operand's guard over the lifeline its first
 * event occurs on (17.6.4.2): the first's on the row under the tag, each other's under its separator.
 */
export function useqTags(f, lay) {
  const [span, bound] = [lay.rows.spans.get(f), lay.bounds.get(f)];
  const at = (op) => lay.cols.get(useqGuardOn(op, lay.events)) - 8;
  const first = useqGuard(f.operands[0].guard, at(f.operands[0]), span.top + USEQ_SIZE.tag + 21);
  const others = span.seps.flatMap((sep) => useqGuard(sep.guard, at(sep), sep.y + 22));
  return [...useqTag(f.tag, bound.x0, span.top), ...useqChip(f.caption, bound.x0 + useqTagWidth(f.tag) + 10, span.top + 18), ...first, ...others];
}

/** The parts: fragments under everything; heads, lifelines, X's, bars and arrows; then notes, refs, tags and words over them. */
export function useqScene(lay) {
  const heads = lay.lifelines.flatMap((item) => useqBox(item, lay.heads.get(item.id), lay.cols.get(item.id), useqTop(lay, item.id)));
  const crosses = lay.messages.filter((m) => m.kind === 'destroy' && m.receiver).flatMap((m) => useqCross(lay.cols.get(m.receiver), m.y));
  const bars = [...lay.bars].sort((a, b) => a.depth - b.depth || a.y0 - b.y0).map((bar) => useqBar(bar, lay.cols.get(bar.id)));
  const said = lay.messages.filter((m) => !m.outside.startsWith('gate')).map((m) => useqMessage(m, lay));
  const boxes = lay.events.flatMap((event, i) => {
    if (event.type === 'message') return [];
    const box = { ...useqPlace(event, lay.cols), y: lay.rows.ys[i], h: event.h };
    return event.type === 'note' ? useqNote(event, box) : useqRef(event, box);
  });
  return {
    under: lay.fragments.flatMap((f) => useqFrameOf(f, lay)),
    lines: [...lay.lifelines.map((item) => useqLifeline(lay, item.id)), ...heads, ...crosses, ...bars, ...said.flatMap((one) => one.lines)],
    over: [...boxes, ...lay.fragments.flatMap((f) => useqTags(f, lay)), ...said.flatMap((one) => one.words)]
  };
}

export const FUNCTIONS = [
  useqDraw, useqName, useqType, useqOperator, useqKind, useqOutside, useqIds, useqBracket, useqRead, useqBoxed, useqEvents, useqTagText, useqCaption, useqOperands, useqFragments,
  useqHeadKind, useqHead, useqCreated, useqLayout, useqTop, useqLifeline, useqSide, useqTip, useqMessage, useqGate, useqFrameOf, useqTags, useqScene,
  ...USEQ_PARTS_FUNCTIONS, ...USEQ_ROWS_FUNCTIONS
];

export const CONSTANTS = { USEQ_TYPES, USEQ_HEADS, USEQ_OPERATORS, USEQ_KINDS, USEQ_OUTSIDE, ...USEQ_PARTS_CONSTANTS };

export const KINDS = [{
  name: 'uml-sequence', title: 'UML sequence diagram', area: 'software',
  about: 'who calls whom, in what order: each item is a lifeline, a combined fragment, an interaction use or a note; each link a message',
  standard: 'UML 2.5.1 (OMG formal/2017-12-05): interactions and sequence diagrams 17.1–17.8; the boundary, control and entity heads follow Jacobson\'s analysis classes (OOSE), which UML 2.5.1 does not define',
  fields: {
    type: 'what the item is: lifeline (the default), fragment (a combined fragment, or with operator ref an interaction use) or note',
    head: 'a lifeline\'s head: object (a rectangle, the default), actor, boundary, control or entity (Jacobson\'s icons, each with its keyword «boundary», «control», «entity» under the name, as UML 2.5.1 has no such heads)',
    actor: 'true: the lifeline\'s head is an actor (as head: actor)',
    operator: 'a fragment\'s interaction operator, in the pentagon in its corner, the fragment\'s title beside it; ref for an interaction use',
    start: 'a fragment: the order of the first message it holds',
    end: 'a fragment: the order of the last message it holds',
    guard: 'a fragment: its first operand\'s guard, shown [so] over the lifeline its first event occurs on',
    operands: 'a fragment: its operands after the first, each { at: the order of its first message, guard }, divided by dashed lines',
    args: 'a fragment: a loop\'s bounds (1,3 shows loop(1,3)), or the messages ignore or consider names',
    covers: 'a fragment or interaction use: the lifelines it spans (ids) beyond those its messages touch; an interaction use spans all by default',
    order: 'a note or interaction use: where it stands among the messages (before a message of the same order)',
    on: 'a note: the lifelines it stands over (ids), the first lifeline by default',
    text: 'a note\'s words (else its title)'
  },
  linkFields: {
    kind: 'sync (a call: solid, filled arrowhead), async (a signal: solid, open), reply (dashed, open), create (dashed, open, to the head of the lifeline it makes) or destroy (ends the lifeline it reaches in an X; from a lifeline to itself, only the X)',
    order: 'where the message comes, top to bottom; links without one follow, in their order',
    outside: 'found (from a dot: its sender unknown), lost (to a dot: its receiver unknown), gate-in (from the frame to `to`) or gate-out (from `from` to the frame)'
  },
  choices: { type: USEQ_TYPES, head: USEQ_HEADS, actor: [true, false], operator: USEQ_OPERATORS, kind: USEQ_KINDS, outside: USEQ_OUTSIDE },
  options: { frame: true, name: '' },
  draw: useqDraw,
  sample: {
    title: 'Logging in',
    items: [
      { id: 'us-user', title: 'User', fields: { head: 'actor' } },
      { id: 'us-browser', title: 'Browser', fields: { head: 'boundary' } },
      { id: 'us-api', title: 'API' },
      { id: 'us-auth', title: 'Auth service', fields: { head: 'control' } },
      { id: 'us-db', title: 'Database' },
      { id: 'us-session', title: 'Session', fields: { head: 'entity' } },
      { id: 'us-lookup', title: 'Look up user', fields: { type: 'fragment', operator: 'ref', order: 4, covers: ['us-auth', 'us-db'] } },
      { id: 'us-check', title: 'Password check', fields: { type: 'fragment', operator: 'alt', start: 6, end: 8, guard: 'hash matches', operands: [{ at: 8, guard: 'else' }] } },
      { id: 'us-remember', title: 'Remember me', fields: { type: 'fragment', operator: 'opt', start: 11, end: 11, guard: 'remember me' } },
      { id: 'us-ttl', title: 'Expires after 30 minutes idle', fields: { type: 'note', on: 'us-session', order: 12.5 } }
    ],
    links: [
      { from: 'us-user', to: 'us-browser', label: 'submit(email, password)', fields: { kind: 'sync', order: 1 } },
      { from: 'us-browser', to: 'us-api', label: 'POST /login', fields: { kind: 'sync', order: 2 } },
      { from: 'us-api', to: 'us-auth', label: 'authenticate(credentials)', fields: { kind: 'sync', order: 3 } },
      { from: 'us-auth', to: 'us-auth', label: 'checkHash(password)', fields: { kind: 'sync', order: 5 } },
      { from: 'us-auth', to: 'us-session', label: 'new(userId)', fields: { kind: 'create', order: 6 } },
      { from: 'us-auth', to: 'us-db', label: 'recordLogin(userId)', fields: { kind: 'async', order: 7 } },
      { from: 'us-auth', to: 'us-auth', label: 'alert(failure)', fields: { kind: 'async', order: 8, outside: 'lost' } },
      { from: 'us-auth', to: 'us-api', label: 'result', fields: { kind: 'reply', order: 9 } },
      { from: 'us-api', to: 'us-browser', label: '200 OK or 401', fields: { kind: 'reply', order: 10 } },
      { from: 'us-browser', to: 'us-browser', label: 'saveCookie()', fields: { kind: 'sync', order: 11 } },
      { from: 'us-browser', to: 'us-user', label: 'dashboard', fields: { kind: 'reply', order: 12 } },
      { from: 'us-session', to: 'us-session', label: 'expire()', fields: { kind: 'async', order: 13, outside: 'found' } },
      { from: 'us-session', to: 'us-session', fields: { kind: 'destroy', order: 14 } }
    ],
    options: {}
  }
}];
