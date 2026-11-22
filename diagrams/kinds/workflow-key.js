/**
 * The flowchart's key: each symbol the steps use, drawn small beside its ISO 5807 name (once a name: both halves of a
 * loop limit side by side), those from common practice outside the standard marked with an asterisk and a footnote,
 * then the line symbols the links use beyond the plain flow line. It stands under the part that ends first when it
 * fits there without making the drawing longer (under the last part it may reach past it), else under the whole.
 */
import { TONES, TYPE, textWidth } from '../scene.js';
import { fieldOf } from '../layout.js';
import { wfBolt, wfTriangle, wfXY } from './workflow-draw.js';
import { WF_STEPS, wfFigure, wfOutline } from './workflow-shapes.js';

/** The key's sizes: a symbol's box (`mark` by `tall`), a row, between columns, its edge, its heading, its footnote, from the drawing. */
export const WF_KEY = { mark: 48, tall: 26, row: 32, column: 20, pad: 12, head: 38, foot: 26, gap: 40 };

/** The line symbols' names in the key. */
export const WF_LINES = { alternative: 'Alternative', control: 'Control transfer', comm: 'Communication link' };

/** Whether the key is drawn: unless the `key` option says not. */
export function wfKeyOn(option) {
  return ![false, 'false', 'off', 'no', 0, '0'].includes(option);
}

/** What the key lists: each symbol the steps use, once a name, in the order of the vocabulary; then the line symbols. */
export function wfKeyEntries(items, links) {
  const stepOf = (item) => String(fieldOf(item, 'step', 'process')).toLowerCase();
  const used = new Set(items.map((item) => (WF_STEPS[stepOf(item)] ? stepOf(item) : 'process')));
  const steps = Object.keys(WF_STEPS).filter((step) => used.has(step));
  const names = [...new Set(steps.map((step) => WF_STEPS[step].name))];
  const entries = names.map((name) => {
    const mine = steps.filter((step) => WF_STEPS[step].name === name).map((step) => WF_STEPS[step]);
    const shapes = mine.filter((look, k) => mine.findIndex((other) => other.shape === look.shape) === k);
    return { name: mine.some((look) => look.common) ? `${name} *` : name, common: mine.some((look) => look.common), looks: shapes };
  });
  const lines = new Set(links.map((link) => String(link.fields?.line ?? 'flow').toLowerCase()));
  return [...entries, ...Object.keys(WF_LINES).filter((line) => lines.has(line)).map((line) => ({ name: WF_LINES[line], line, looks: [] }))];
}

/** A line symbol drawn small across a box, left to right. */
export function wfKeyLine(line, { x, y, w, h }) {
  const [mid, points] = [y + h / 2, [[x, y + h / 2], [x + w, y + h / 2]]];
  const at = { k: 0, at: [x + w / 2, mid], u: [1, 0] };
  if (line === 'control') return [{ t: 'line', points, ends: ['none', 'arrow'] }, ...wfTriangle(at)];
  if (line === 'comm') return [{ t: 'line', points: wfBolt(points, at), ends: ['none', 'arrow'], corner: 0 }];
  return [{ t: 'line', points, ends: ['none', 'arrow'], dash: 'dashed' }];
}

/** One symbol drawn small in a box: a bar, dots, a bracket, or its outline (as copies, for several documents; a document's wave drawn to scale). */
export function wfKeyLook(look, { x, y, w, h }) {
  const mid = y + h / 2;
  if (look.shape === 'parallel') return [-4, 4].map((d) => ({ t: 'poly', points: [[x, mid + d], [x + w, mid + d]], tone: look.tone, width: 2 }));
  if (look.shape === 'ellipsis') return [-8, 0, 8].map((d) => ({ t: 'dot', x: x + w / 2, y: mid + d, r: 3, tone: look.tone }));
  if (look.shape === 'annotation') return [{ t: 'line', points: [[x, mid], [x + w - 10, mid]], ends: ['none', 'none'], dash: 'dashed', tone: look.tone }, { t: 'poly', points: [[x + w, y], [x + w - 10, y], [x + w - 10, y + h], [x + w, y + h]], tone: look.tone, width: 2 }];
  const round = look.shape === 'sequential' || look.shape === 'connector';
  const box = round ? { x: x + (w - h) / 2, y, w: h, h } : { x, y, w, h };
  const node = { shape: look.shape, tone: look.tone, item: { card: false }, title: '', sub: '' };
  const [n, outline] = [look.stack ?? 1, (points) => [{ t: 'poly', points, tone: TONES.panel, fill: 1, width: 0 }, { t: 'poly', points, tone: look.tone, closed: true }]];
  const o = 4 * (n - 1);
  const copies = Array.from({ length: n }, (_, k) => ({ x: box.x + 4 * (n - 1 - k), y: box.y + o - 4 * (n - 1 - k), w: box.w - o, h: box.h - o }));
  return copies.flatMap((copy) => (look.shape === 'doc' ? outline(wfOutline('doc', copy)) : wfFigure(node, copy, false)));
}

/** An entry's symbol: a line symbol, or each of its shapes side by side in the symbol's box. */
export function wfKeyMark(entry, box) {
  if (entry.line) return wfKeyLine(entry.line, box);
  const n = entry.looks.length;
  const w = (box.w - 6 * (n - 1)) / n;
  return entry.looks.flatMap((look, k) => wfKeyLook(look, { ...box, x: box.x + k * (w + 6), w }));
}

/** The key laid out in `rows` rows (filled a column at a time): its columns and its size. */
export function wfKeyGrid(entries, rows) {
  const { mark, row, column, pad, head, foot } = WF_KEY;
  const r = Math.max(1, Math.min(entries.length, rows));
  const cols = Math.ceil(entries.length / r);
  const across = mark + 10 + Math.max(...entries.map((entry) => textWidth(entry.name, TYPE.text)));
  const common = entries.some((entry) => entry.common);
  return { rows: Math.ceil(entries.length / cols), cols, across, common, w: pad * 2 + cols * across + (cols - 1) * column, h: head + Math.ceil(entries.length / cols) * row + (common ? foot : 0) + pad };
}

/** The key as shapes, its top-left at (x, y): a framed area headed "Key", each entry's symbol and name, the footnote. */
export function wfKeyShapes(entries, grid, x, y) {
  const { mark, tall, row, column, pad, head } = WF_KEY;
  const out = [{ t: 'area', x, y, w: grid.w, h: grid.h, title: 'Key', tone: 'edge', fill: 0.05 }];
  entries.forEach((entry, k) => {
    const [ex, ey] = [x + pad + Math.floor(k / grid.rows) * (grid.across + column), y + head + (k % grid.rows) * row];
    out.push(...wfKeyMark(entry, { x: ex, y: ey + (row - tall) / 2, w: mark, h: tall }), { t: 'text', ...wfXY([ex + mark + 10, ey + row / 2 + 5]), text: entry.name, size: TYPE.text });
  });
  if (grid.common) out.push({ t: 'text', x: x + pad, y: y + grid.h - pad - 6, text: '* common practice, outside ISO 5807', size: TYPE.text, muted: true });
  return out;
}

/**
 * The key's grid in a space `length` long (down the drawing top down, across it left to right) and `room` wide, or
 * null when it does not fit: as many rows as the space allows, then as few as the columns need.
 */
export function wfKeyFit(entries, length, room, down) {
  const { mark, row, column, pad, head, foot } = WF_KEY;
  const across = mark + 10 + Math.max(...entries.map((entry) => textWidth(entry.name, TYPE.text)));
  const [tall, wide] = down ? [length, room] : [room, length];
  const most = { rows: Math.floor((tall - head - foot - pad) / row), cols: Math.floor((wide - pad * 2 + column) / (across + column)) };
  if (!(most.rows >= 1 && most.cols >= 1)) return null;
  const rows = Number.isFinite(most.rows) ? Math.min(entries.length, most.rows) : Math.ceil(entries.length / most.cols);
  return Math.ceil(entries.length / rows) <= most.cols ? wfKeyGrid(entries, rows) : null;
}

/**
 * Where the key stands, and its grid. Top down, the parts stand in columns: the key goes under the part that ends
 * first when it fits in the length left under it, as wide as that part (wider, under the last one); else under the
 * whole, as wide as the whole. Left to right, the same across rows. `parts`: each part's extent { x0, y0, x1, y1 }.
 */
export function wfKeySpot(entries, parts, down) {
  const gap = WF_KEY.gap;
  const along = (p) => (down ? p.y1 : p.x1);
  const end = Math.max(...parts.map(along));
  const order = [...parts.keys()].sort((p, q) => along(parts[p]) - along(parts[q]));
  for (const k of order) {
    const room = k === parts.length - 1 ? Infinity : down ? parts[k].x1 - parts[k].x0 : parts[k].y1 - parts[k].y0;
    const grid = wfKeyFit(entries, end - along(parts[k]) - gap, room, down);
    if (grid) return { grid, x: down ? parts[k].x0 : parts[k].x1 + gap, y: down ? parts[k].y1 + gap : parts[k].y0 };
  }
  const [x0, y0] = [Math.min(...parts.map((p) => p.x0)), Math.min(...parts.map((p) => p.y0))];
  const whole = down ? Math.max(...parts.map((p) => p.x1)) - x0 : Math.max(...parts.map((p) => p.y1)) - y0;
  const grid = wfKeyFit(entries, Infinity, whole, down) ?? wfKeyGrid(entries, entries.length);
  return { grid, x: down ? x0 : end + gap, y: down ? end + gap : y0 };
}

/** The key's shapes for a flowchart's steps and links, beside or under its parts. */
export function wfKey(items, links, parts, down) {
  const entries = wfKeyEntries(items, links);
  if (!entries.length || !parts.length) return [];
  const { grid, x, y } = wfKeySpot(entries, parts, down);
  return wfKeyShapes(entries, grid, x, y);
}

export const FUNCTIONS = [wfKeyOn, wfKeyEntries, wfKeyLine, wfKeyLook, wfKeyMark, wfKeyGrid, wfKeyShapes, wfKeyFit, wfKeySpot, wfKey];

export const CONSTANTS = { WF_KEY, WF_LINES };
