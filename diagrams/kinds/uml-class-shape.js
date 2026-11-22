/**
 * UML class diagram, its elements (UML 2.5.1): what an item is (a class, an interface, an enumeration, a data type, a
 * primitive type, a package or a note), its keywords and members as the specification writes them, and the shapes
 * that draw each: the class box with its compartments, the template box on its corner, the balls and sockets of
 * the interfaces it provides and requires, the note with its folded corner, and the package's folder.
 */
import { TYPE, rowsHeight, textWidth, wrap } from '../scene.js';
import { fieldOf, nodeSize } from '../layout.js';

/** Each kind of element: the keyword UML shows «over» its name (9.2.4, 10.2.4, 10.4.4), and its tone. */
const UCLS_KINDS = {
  class: { keyword: '', tone: 'blue' },
  interface: { keyword: 'interface', tone: 'violet' },
  enumeration: { keyword: 'enumeration', tone: 'green' },
  datatype: { keyword: 'dataType', tone: 'amber' },
  primitive: { keyword: 'primitive', tone: 'amber' },
  package: { keyword: '', tone: 'grey' },
  note: { keyword: '', tone: 'grey' }
};

/** Other names for the kinds, and the stereotypes an earlier sample used for them. */
const UCLS_KIND_ALIASES = { enum: 'enumeration', 'data type': 'datatype', comment: 'note' };

/**
 * Sizes of the parts: a class's least and most width; the template box's height and how far it stands above the
 * class; an interface's stick, ball radius, socket radius, the step between them and how far under the middle the
 * first stands; a note's wrap width; a package frame's padding and tab height.
 */
const UCLS_PART = { least: 150, most: 420, param: 26, paramUp: 15, stick: 16, ball: 8, socket: 10, face: 34, faceTop: 40, note: 240, frame: 18, tab: 28 };

/** The size of the words that adorn the lines and corners (multiplicities, end names, keywords, a template's parameters): a step over the members', to read at 0.46. */
const UCLS_WORDS = 17;

/** Whether a field says yes. */
export function uclsYes(value) {
  return value === true || /^(true|yes|1)$/i.test(String(value ?? ''));
}

/** Lines of members: a list, or lines in one string; each kept as written, blank ones dropped. */
export function uclsLines(value) {
  const list = Array.isArray(value) ? value : String(value ?? '').split('\n');
  return list.map((line) => (line && typeof line === 'object' ? line : String(line ?? '').trim())).filter((line) => (typeof line === 'object' ? String(line.text ?? '').trim() : line));
}

/** Text cut to a width, with an ellipsis where it was cut. */
export function uclsClip(text, width, size = TYPE.text) {
  if (textWidth(text, size) <= width) return text;
  return `${text.slice(0, Math.max(1, Math.floor(width / (size * 0.56)) - 1))}…`;
}

/** Words in guillemets taken out: «interface» or <<interface>> is interface. */
export function uclsBare(text) {
  return String(text ?? '').replace(/^\s*(«|<<)\s*|\s*(»|>>)\s*$/g, '').trim();
}

/** The stereotypes an item names (a list, or words split by commas), each bare. */
export function uclsNamed(value) {
  const list = Array.isArray(value) ? value : String(value ?? '').split(',');
  return list.map(uclsBare).filter(Boolean);
}

/** What an item is: its `kind`, else a metaclass named as its stereotype (as an earlier sample did), else a class. */
export function uclsKind(item) {
  const own = String(fieldOf(item, 'kind', '')).trim().toLowerCase();
  const named = uclsNamed(fieldOf(item, 'stereotype', '')).map((one) => one.toLowerCase());
  const kind = [own, ...named].map((one) => UCLS_KIND_ALIASES[one] ?? one).find((one) => UCLS_KINDS[one]);
  return kind ?? 'class';
}

/** A member as drawn: `{static}` underlines it, `{abstract}` sets it in italics; an object may say so itself. */
export function uclsMember(line) {
  const own = line && typeof line === 'object' ? line : { text: line };
  const text = String(own.text ?? '');
  const flag = (word) => new RegExp(`\\{\\s*${word}\\s*\\}`, 'i').test(text) || uclsYes(own[word]);
  const bare = text.replace(/\{\s*(static|abstract)\s*\}/gi, ' ').replace(/\s+/g, ' ').trim();
  return { text: bare, italic: flag('abstract') || uclsYes(own.italic), underline: flag('static') || uclsYes(own.underline) };
}

/** A member as a compartment line: its words cut to the width, as `{ text, italic, underline }` only when it is either. */
export function uclsRow(member, width) {
  const text = uclsClip(member.text, width);
  if (!member.italic && !member.underline) return text;
  return { text, ...(member.italic ? { italic: true } : {}), ...(member.underline ? { underline: true } : {}) };
}

/**
 * The compartments: attributes, operations, and an enumeration's literals, in that order. One rule for every kind:
 * a compartment with nothing in it is suppressed (9.2.4), so an element with no members shows its name alone.
 */
export function uclsRows(item, kind) {
  const [attributes, methods] = ['attributes', 'methods'].map((name) => uclsLines(fieldOf(item, name, [])).map(uclsMember));
  const literals = kind === 'enumeration' ? uclsLines(fieldOf(item, 'literals', [])).map(uclsMember) : [];
  return [attributes, methods, literals].filter((list) => list.length);
}

/** How far a class's parts stand out of its box: the template box above and right, the balls right, the sockets left. */
export function uclsOut(params, provides, requires) {
  const param = params ? textWidth(params, UCLS_WORDS) + 16 : 0;
  const reach = (list, extra) => (list.length ? Math.max(...list.map((name) => textWidth(name, TYPE.text))) + extra : 0);
  const right = Math.max(param / 2, reach(provides, UCLS_PART.stick + UCLS_PART.ball * 2 + 8));
  return { param, right, left: reach(requires, UCLS_PART.stick + UCLS_PART.socket * 2 + 6), top: params ? UCLS_PART.paramUp : 0 };
}

/** A class as drawn: its kind, name, keywords over the name, italics when abstract, compartments, size and tone. */
export function uclsShape(item) {
  const kind = uclsKind(item);
  if (kind === 'note' || kind === 'package') return uclsPlain(item, kind);
  const named = uclsNamed(fieldOf(item, 'stereotype', '')).filter((one) => !UCLS_KINDS[one.toLowerCase()] && one.toLowerCase() !== 'abstract');
  const keyword = UCLS_KINDS[kind].keyword;
  const over = [keyword, ...named].filter(Boolean).map((word) => `«${word}»`).join(' ');
  const italic = uclsYes(fieldOf(item, 'abstract', false)) || uclsNamed(fieldOf(item, 'stereotype', '')).some((one) => one.toLowerCase() === 'abstract');
  const params = uclsNamed(fieldOf(item, 'params', '')).join(', ');
  const [provides, requires] = ['provides', 'requires'].map((name) => uclsNamed(fieldOf(item, name, '')));
  const out = uclsOut(params, provides, requires);
  const rows = uclsRows(item, kind);
  const head = Math.max(textWidth(item.title, TYPE.title) * 1.1 + 32, over ? textWidth(over, TYPE.small) + 24 : 0) + out.param;
  const wide = Math.max(head, ...rows.flat().map((row) => textWidth(row.text, TYPE.text) + 24));
  const w = Math.ceil(Math.min(UCLS_PART.most, Math.max(UCLS_PART.least, wide)));
  const fit = rows.map((list) => list.map((row) => uclsRow(row, w - 20)));
  const faces = Math.max(provides.length, requires.length);
  const h = Math.ceil(Math.max(rowsHeight(fit, Boolean(over)), faces ? 2 * (UCLS_PART.faceTop + (faces - 1) * UCLS_PART.face + 16) : 0));
  return { kind, name: item.title, over, italic, rows: fit, w, h, tone: UCLS_KINDS[kind].tone, params, provides, requires, out };
}

/** A note (its words wrapped) or a package drawn as a folder with its name: neither has compartments. */
export function uclsPlain(item, kind) {
  const none = { param: 0, right: 0, left: 0, top: 0 };
  if (kind === 'package') return { kind, name: item.title, rows: [], ...nodeSize(item.title, { least: 150, most: 300 }), tone: 'grey', out: none, provides: [], requires: [] };
  const lines = wrap(String(fieldOf(item, 'text', item.title)), UCLS_PART.note, TYPE.text, 8);
  const w = Math.ceil(Math.max(120, ...lines.map((line) => textWidth(line, TYPE.text) + 34)));
  return { kind, name: item.title, lines, rows: [], w, h: Math.ceil(lines.length * TYPE.text * TYPE.line + 24), tone: 'grey', out: none, provides: [], requires: [] };
}

/** An item's shapes, by what it is. */
export function uclsNode(item, shape, box) {
  const ref = item.card ? item.id : undefined;
  if (shape.kind === 'package') return [{ t: 'box', x: box.x, y: box.y, w: box.w, h: box.h, title: shape.name, shape: 'folder', tone: shape.tone, ref }];
  if (shape.kind === 'note') return uclsNote(shape, box, ref);
  const body = { t: 'box', x: box.x, y: box.y, w: box.w, h: box.h, title: shape.name, rows: shape.rows, tone: shape.tone, align: 'start', ref };
  return [{ ...body, ...(shape.over ? { over: shape.over } : {}), ...(shape.italic ? { italic: true } : {}) }, ...uclsTemplate(shape, box), ...uclsFaces(shape, box)];
}

/** A note: the folded-corner rectangle (7.2.4) with its words. */
export function uclsNote(shape, box, ref) {
  const words = shape.lines.map((line, k) => ({ t: 'text', x: box.x + 12, y: box.y + 12 + TYPE.text + k * TYPE.text * TYPE.line, text: line, size: TYPE.text }));
  return [{ t: 'box', x: box.x, y: box.y, w: box.w, h: box.h, title: '', shape: 'note', tone: shape.tone, ref }, ...words];
}

/** A template's parameters: a small dashed box over the class's upper right corner (7.3.4). */
export function uclsTemplate(shape, box) {
  if (!shape.params) return [];
  const [w, h] = [shape.out.param, UCLS_PART.param];
  const [x, y] = [box.x + box.w - w / 2, box.y - UCLS_PART.paramUp];
  const corners = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  return [
    { t: 'area', x, y, w, h, tone: 'panel', fill: 1, stroke: false, r: 0 },
    { t: 'poly', points: corners, closed: true, dash: 'dashed', tone: shape.tone, width: 1.5 },
    { t: 'text', x: x + w / 2, y: y + 19, text: shape.params, size: UCLS_WORDS, anchor: 'middle' }
  ];
}

/** The interfaces a class provides (a ball on a stick, right) and requires (a socket on a stick, left) (10.4.4). */
export function uclsFaces(shape, box) {
  const [mid, right, left] = [box.y + box.h / 2, box.x + box.w, box.x];
  const at = (k) => mid + UCLS_PART.faceTop + k * UCLS_PART.face;
  const balls = shape.provides.flatMap((name, k) => {
    const [y, cx] = [at(k), right + UCLS_PART.stick + UCLS_PART.ball];
    return [
      { t: 'line', points: [[right, y], [right + UCLS_PART.stick, y]], tone: shape.tone, corner: 0 },
      { t: 'box', x: cx - UCLS_PART.ball, y: y - UCLS_PART.ball, w: UCLS_PART.ball * 2, h: UCLS_PART.ball * 2, title: '', shape: 'circle', tone: shape.tone },
      { t: 'text', x: cx + UCLS_PART.ball + 6, y: y + 5, text: name, size: TYPE.text }
    ];
  });
  const sockets = shape.requires.flatMap((name, k) => {
    const [y, r] = [at(k), UCLS_PART.socket];
    const cx = left - UCLS_PART.stick - r;
    const arc = [-90, -60, -30, 0, 30, 60, 90].map((deg) => [cx + r * Math.cos((deg * Math.PI) / 180), y + r * Math.sin((deg * Math.PI) / 180)]);
    return [
      { t: 'line', points: [[left, y], [left - UCLS_PART.stick, y]], tone: shape.tone, corner: 0 },
      { t: 'poly', points: arc, tone: shape.tone },
      { t: 'text', x: cx - 6, y: y + 5, text: name, size: TYPE.text, anchor: 'end' }
    ];
  });
  return [...balls, ...sockets];
}

/** A package holding its classes: a frame round them with its name in the tab on its top left (12.2.4). */
export function uclsFolder(item, frame) {
  const ref = item.card ? item.id : undefined;
  const tab = Math.ceil(textWidth(item.title, TYPE.text) * 1.1 + 28);
  const [x, y] = [frame.x, frame.y];
  return [
    { t: 'area', x, y, w: frame.w, h: frame.h, tone: 'grey', fill: 0.04, r: 0, ref },
    { t: 'poly', points: [[x, y], [x, y - UCLS_PART.tab], [x + tab, y - UCLS_PART.tab], [x + tab, y]], tone: 'grey', fill: 0.12, closed: true, width: 1.5 },
    { t: 'text', x: x + 12, y: y - 9, text: item.title, size: TYPE.text, weight: 700 }
  ];
}

export const UCLS_SHAPE_FUNCTIONS = [uclsYes, uclsLines, uclsClip, uclsBare, uclsNamed, uclsKind, uclsMember, uclsRow, uclsRows, uclsOut, uclsShape, uclsPlain, uclsNode, uclsNote, uclsTemplate, uclsFaces, uclsFolder];

export const UCLS_SHAPE_CONSTANTS = { UCLS_KINDS, UCLS_KIND_ALIASES, UCLS_PART, UCLS_WORDS };
