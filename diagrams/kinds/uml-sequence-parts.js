/**
 * UML sequence diagram, its parts as drawn (UML 2.5.1, 17.2–17.8): lifeline heads (a rectangle, an actor's figure, or
 * the boundary, control and entity icons of robustness analysis), activation bars, messages with their arrowheads,
 * the dots of found and lost messages, the X of a destruction, notes, interaction uses, and the pentagon tags of
 * frames and combined fragments.
 */
import { TYPE, textWidth, wrap } from '../scene.js';

/** The arrowhead of each kind of message (17.4.4): filled for a call, open for a signal, a reply or a creation. */
const USEQ_ENDS = { sync: 'arrow', async: 'open', reply: 'open', create: 'open', destroy: 'arrow' };

/**
 * Sizes: a message's row, a self-call's loop (its drop and reach), an activation bar's width and how far a nested one
 * steps right, the least gap between heads, the lifelines' run past the last row, an actor figure's height, an icon's
 * radius, a tag's height, the room a fragment's head, its first guard's row and an operand's separator take, a
 * fragment's padding round what it covers, an interaction use's height, the frame's margin, a found or lost message's
 * dot, and the size of the words on messages, guards and fragments' names (a step over the base's, to read at 0.46).
 */
const USEQ_SIZE = { row: 48, loop: 24, reach: 36, bar: 12, nest: 7, gap: 44, tail: 36, actor: 62, icon: 16, tag: 24, head: 34, guard: 28, split: 40, pad: 22, ref: 46, inset: 16, dot: 5, words: 17 };

/** The keyword each analysis icon carries under its name: the icons are Jacobson's (OOSE), not UML 2.5.1's, so the keyword says what each stands for. */
const USEQ_KEYWORDS = { boundary: '«boundary»', control: '«control»', entity: '«entity»' };

/** How far a head reaches either side of its lifeline: [left, right]. */
export function useqHalf(head) {
  if (head.head === 'object') return [head.w / 2, head.w / 2];
  if (head.head === 'actor') return [15, 15];
  return [USEQ_SIZE.icon + (head.head === 'boundary' ? 12 : 0), USEQ_SIZE.icon];
}

/** A lifeline's head at its top: its rectangle, its actor's figure, or its icon with the name under it and its keyword under that. */
export function useqBox(item, head, x, y) {
  const ref = item.card ? item.id : undefined;
  if (head.head === 'object' || head.head === 'actor') return [{ t: 'box', x: x - head.w / 2, y, w: head.w, h: head.h, title: item.title, shape: head.head === 'actor' ? 'actor' : 'rect', tone: 'blue', ref }];
  const r = USEQ_SIZE.icon;
  const names = wrap(item.title, head.w - 8, TYPE.title, 3).map((line, k) => ({ t: 'text', x, y: y + r * 2 + 20 + k * TYPE.title * TYPE.line, text: line, size: TYPE.title, weight: 600, anchor: 'middle' }));
  const keyword = { t: 'text', x, y: names.at(-1).y + TYPE.text * TYPE.line + 1, text: USEQ_KEYWORDS[head.head], size: TYPE.text, anchor: 'middle' };
  return [{ t: 'box', x: x - r, y, w: r * 2, h: r * 2, title: '', shape: 'circle', tone: 'blue', ref }, ...useqIcon(head.head, x, y + r), ...names, keyword];
}

/** What marks an icon apart (Jacobson's analysis classes): a boundary's bar to its left, a control's arrowhead, an entity's base line. */
export function useqIcon(kind, x, cy) {
  const r = USEQ_SIZE.icon;
  const stroke = (points) => ({ t: 'line', points, tone: 'blue', corner: 0 });
  if (kind === 'boundary') return [stroke([[x - r - 12, cy - r + 2], [x - r - 12, cy + r - 2]]), stroke([[x - r - 12, cy], [x - r, cy]])];
  if (kind === 'control') return [stroke([[x + 3, cy - r - 6], [x - 5, cy - r], [x + 3, cy - r + 6]])];
  return [stroke([[x - r, cy + r], [x + r, cy + r]])];
}

/** An activation bar on a lifeline (an execution specification, 17.2.4). */
export function useqBar(bar, x) {
  return { t: 'box', x: x - USEQ_SIZE.bar / 2 + bar.depth * USEQ_SIZE.nest, y: bar.y0, w: USEQ_SIZE.bar, h: bar.y1 - bar.y0, title: '', tone: 'blue' };
}

/** Where a message meets a lifeline at a height: the side of the innermost bar there facing the way it runs, else the lifeline. */
export function useqEdge(bars, id, x, y, dir) {
  const on = bars.filter((bar) => bar.id === id && bar.y0 <= y && bar.y1 >= y).sort((a, b) => b.depth - a.depth)[0];
  if (!on) return x;
  const left = x - USEQ_SIZE.bar / 2 + on.depth * USEQ_SIZE.nest;
  return dir > 0 ? left + USEQ_SIZE.bar : left;
}

/** A message's arrow from x0 to x1 at y: solid with its kind's head, dashed for a reply or a creation. */
export function useqArrow(kind, x0, x1, y) {
  return { t: 'line', points: [[x0, y], [x1, y]], ends: ['none', USEQ_ENDS[kind]], dash: kind === 'reply' || kind === 'create' ? 'dashed' : 'solid', tone: 'line', corner: 0 };
}

/** A message's words over its arrow; on a dark plate when lifelines run behind them. */
export function useqWords(text, x, y, plate) {
  if (!text) return [];
  const words = { t: 'text', x, y: y - 9, text, size: USEQ_SIZE.words, anchor: 'middle' };
  if (!plate) return [words];
  const w = textWidth(text, USEQ_SIZE.words) + 12;
  return [{ t: 'area', x: x - w / 2, y: y - 29, w, h: 25, tone: 'ground', fill: 1, stroke: false, r: 4 }, words];
}

/** A call to oneself: out to the right, down, and back into the bar it opens; its words over the loop. */
export function useqSelf(message, y, x, bars) {
  const x0 = useqEdge(bars, message.from, x, y, 1);
  const [low, out] = [y + USEQ_SIZE.loop, x0 + USEQ_SIZE.reach];
  const line = { t: 'line', points: [[x0, y], [out, y], [out, low], [useqEdge(bars, message.from, x, low, 1), low]], ends: ['none', USEQ_ENDS[message.kind]], dash: 'solid', tone: 'line', corner: 4 };
  return { lines: [line], words: message.label ? [{ t: 'text', x: x0 + 6, y: y - 9, text: message.label, size: USEQ_SIZE.words, anchor: 'start' }] : [] };
}

/** The X that ends a lifeline where it is destroyed (17.4.4.2). */
export function useqCross(x, y) {
  const r = 10;
  return [{ t: 'line', points: [[x - r, y - r], [x + r, y + r]], tone: 'ink', width: 2.5, corner: 0 }, { t: 'line', points: [[x - r, y + r], [x + r, y - r]], tone: 'ink', width: 2.5, corner: 0 }];
}

/** The small black dot that starts a found message or ends a lost one. */
export function useqDot(x, y) {
  return { t: 'dot', x, y, r: USEQ_SIZE.dot, tone: 'ink' };
}

/** A pentagon tag in a frame's upper left corner (17.2.4, 17.6.4): its words, on a dark ground so lifelines pass behind it. */
export function useqTag(text, x, y) {
  const [w, h] = [useqTagWidth(text), USEQ_SIZE.tag];
  const points = [[x, y], [x + w, y], [x + w, y + h - 8], [x + w - 8, y + h], [x, y + h]];
  return [
    { t: 'poly', points, closed: true, fill: 1, tone: 'panel', width: 0 },
    { t: 'poly', points, closed: true, tone: 'line', width: 1.5 },
    { t: 'text', x: x + 8, y: y + 17, text, size: TYPE.text, weight: 700 }
  ];
}

/** How wide a tag is for its words. */
export function useqTagWidth(text) {
  return Math.ceil(textWidth(text, TYPE.text) * 1.05 + 22);
}

/** Words from x on a dark chip, so the lifelines and bars behind them do not cut them: a guard, a fragment's name. */
export function useqChip(text, x, y, style = {}) {
  if (!text) return [];
  const w = textWidth(text, USEQ_SIZE.words) + 10;
  return [{ t: 'area', x: x - 5, y: y - 18, w, h: 24, tone: 'ground', fill: 1, stroke: false, r: 4 }, { t: 'text', x, y, text, size: USEQ_SIZE.words, ...style }];
}

/** A guard in square brackets (17.6.4.2), drawn over the lifeline it covers. */
export function useqGuard(text, x, y) {
  return useqChip(text, x, y, { weight: 600 });
}

/** A note: the folded-corner rectangle with its words, standing over the lifelines it is on. */
export function useqNote(note, box) {
  const ref = note.item.card ? note.item.id : undefined;
  const words = note.lines.map((line, k) => ({ t: 'text', x: box.x + 12, y: box.y + 10 + TYPE.text + k * TYPE.text * TYPE.line, text: line, size: TYPE.text }));
  return [{ t: 'box', x: box.x, y: box.y, w: box.w, h: box.h, title: '', shape: 'note', tone: 'grey', ref }, ...words];
}

/** An interaction use (17.7.4): a frame tagged ref over the lifelines it covers, the interaction's name in its middle. */
export function useqRef(ref, box) {
  const id = ref.item.card ? ref.item.id : undefined;
  return [
    { t: 'area', x: box.x, y: box.y, w: box.w, h: box.h, tone: 'panel', fill: 1, stroke: false, r: 0 },
    { t: 'area', x: box.x, y: box.y, w: box.w, h: box.h, tone: 'line', fill: 0.06, r: 0, ref: id },
    ...useqTag('ref', box.x, box.y),
    { t: 'text', x: box.x + box.w / 2 + useqTagWidth('ref') / 2, y: box.y + box.h / 2 + 9, text: ref.item.title, size: TYPE.text, weight: 600, anchor: 'middle' }
  ];
}

/** Where a shape reaches across: its left and right. */
export function useqAcross(s) {
  if (s.points) return [Math.min(...s.points.map((p) => p[0])), Math.max(...s.points.map((p) => p[0]))];
  if (s.t === 'text') {
    const w = textWidth(s.text, s.size ?? TYPE.text);
    const left = s.anchor === 'end' ? s.x - w : s.anchor === 'middle' ? s.x - w / 2 : s.x;
    return [left, left + w];
  }
  if (s.t === 'dot') return [s.x - (s.r ?? 5), s.x + (s.r ?? 5)];
  return [s.x, s.x + (s.w ?? 0)];
}

export const USEQ_PARTS_FUNCTIONS = [useqHalf, useqBox, useqIcon, useqBar, useqEdge, useqArrow, useqWords, useqSelf, useqCross, useqDot, useqTag, useqTagWidth, useqChip, useqGuard, useqNote, useqRef, useqAcross];

export const USEQ_PARTS_CONSTANTS = { USEQ_ENDS, USEQ_SIZE, USEQ_KEYWORDS };
