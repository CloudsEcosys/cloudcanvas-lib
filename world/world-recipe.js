/**
 * CloudCanvas - NeoTec, LLC, Richard Christopher
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * `world-recipe`: declarative dataset + spatial format view widget.
 * Binds `records` of a `set` to one or more `parts` (`board`, `grid`, `wall`,
 * `stack`, `columns`, `groups`, `chain`, `tree`, `spiral`, `free`), renders
 * headings and member cards without coordinate guessing, and translates card
 * drops across columns/rows/groups into record field updates (`recipe:drop`).
 */

import { blit } from 'cloudcanvas';
import { contentOf, leadingText, setContents, setText, setVisible, widget } from '../plugins/widget.js';
import { FORMATS, dropOf } from '../diagrams/formats.js';
import { asArray, asObject } from './json.js';
import { injectWorldStyles } from './styles.js';

export const WORLD_RECIPE_TYPE = 'world-recipe';
export const RECIPE_DROP_EVENT = 'recipe:drop';

const CLS_ROOT = 'cloudcanvas-world-recipe';
const SKIP_META = /* @__PURE__ */ new Set([
  'id', 'title', 'name', 'label', 'body', 'subtitle', 'description', 'tone'
]);
const CARD_W = 248;

const HTML = `<section class="${CLS_ROOT}" data-cc-control>`
  + `<header class="${CLS_ROOT}-head"><h3 class="${CLS_ROOT}-title"></h3>`
  + `<span class="${CLS_ROOT}-legend"></span></header>`
  + `<div class="${CLS_ROOT}-stage"></div></section>`;

function normalizeRecords(raw) {
  return asArray(raw).filter((r) => r && typeof r === 'object').map((r, index) => ({
    ...r, id: String(r.id ?? `item-${index + 1}`)
  }));
}

function normalizeParts(contents, setName) {
  const explicit = asArray(contents.get('parts')).filter((p) => p && typeof p === 'object');
  if (explicit.length > 0) return explicit;
  const format = String(contents.get('format') || 'board');
  return [{ set: setName, format, options: asObject(contents.get('options')), at: { x: 0, y: 0 } }];
}

function estimateCardHeight(record) {
  const body = String(record.body ?? record.subtitle ?? record.description ?? '');
  const chips = Object.keys(record).filter((k) => !SKIP_META.has(k) && record[k] !== '' && record[k] != null).length;
  return 54 + (body ? Math.min(54, Math.ceil(body.length / 34) * 18) : 0) + (chips ? 26 : 0);
}

function buildMarkEl(mark, ox, oy) {
  const el = document.createElement('div');
  el.className = `${CLS_ROOT}-mark`;
  el.dataset.axis = mark.axis ?? '';
  el.dataset.markKey = mark.key ?? '';
  el.style.cssText = `left:${Math.round(ox + mark.x)}px;top:${Math.round(oy + mark.y)}px;`
    + (mark.w ? `width:${Math.round(mark.w)}px;` : '');
  el.textContent = String(mark.text ?? '');
  return el;
}

function appendCardChips(card, record) {
  const chips = Object.entries(record).filter(([k, v]) => !SKIP_META.has(k) && v !== '' && v != null).slice(0, 4);
  if (!chips.length) return;
  const meta = document.createElement('div');
  meta.className = `${CLS_ROOT}-card-meta`;
  for (const [k, v] of chips) {
    const chip = document.createElement('span');
    chip.className = `${CLS_ROOT}-chip`;
    chip.textContent = `${k}: ${String(v)}`;
    meta.appendChild(chip);
  }
  card.appendChild(meta);
}

function buildCardEl(record, setName, x, y, h) {
  const card = document.createElement('article');
  card.className = `${CLS_ROOT}-card`;
  card.dataset.recipeItem = record.id;
  card.dataset.recipeSet = setName;
  if (record.tone) card.dataset.ccTone = String(record.tone);
  card.style.cssText = `left:${Math.round(x)}px;top:${Math.round(y)}px;width:${CARD_W}px;min-height:${h}px;`;
  const title = document.createElement('div');
  title.className = `${CLS_ROOT}-card-title`;
  title.textContent = String(record.title ?? record.name ?? record.label ?? record.id);
  card.appendChild(title);
  const bodyText = String(record.body ?? record.subtitle ?? record.description ?? '');
  if (bodyText) {
    const body = document.createElement('div');
    body.className = `${CLS_ROOT}-card-body`;
    body.textContent = bodyText;
    card.appendChild(body);
  }
  appendCardChips(card, record);
  return card;
}

function layoutPart(records, setName, part) {
  const entry = FORMATS[part.format] ?? FORMATS.board;
  const options = asObject(part.options);
  const items = records.map((r) => ({ id: r.id, w: CARD_W, h: estimateCardHeight(r), fields: r, record: r }));
  const result = entry.place(items, options);
  const ox = Number(part.at?.x) || 0;
  const oy = Number(part.at?.y) || 0;
  return { entry, options, items, result, ox, oy, setName: String(part.set || setName || 'items') };
}

/** Translate a drop coordinate into a record field update and emit `recipe:drop`. */
export function dropRecipeItem(b, itemId, point, partIndex = 0) {
  const c = contentOf(b);
  const setName = String(c.set || 'items');
  const records = normalizeRecords(c.records);
  const parts = normalizeParts(new Map(Object.entries(c)), setName);
  const part = parts[partIndex];
  if (!part) return null;
  const laid = layoutPart(records, setName, part);
  const patch = dropOf(laid.result.marks, laid.entry.fields(laid.options), {
    x: point.x - laid.ox, y: point.y - laid.oy
  });
  if (!patch) return null;
  const next = records.map((r) => (r.id === itemId ? { ...r, ...patch } : r));
  setContents(b, { records: next });
  const detail = { set: laid.setName, itemId, patch, records: next };
  b.emit(RECIPE_DROP_EVENT, detail);
  return detail;
}

function bindDragDrop(stage, host, on) {
  let drag = null;
  on(stage, 'pointerdown', (event) => {
    const card = event.target?.closest?.(`.${CLS_ROOT}-card`);
    if (!card || event.button !== 0) return;
    event.stopPropagation();
    drag = {
      card, id: card.dataset.recipeItem, partIndex: Number(card.dataset.partIndex || 0),
      sx: event.clientX, sy: event.clientY, ox: parseFloat(card.style.left) || 0, oy: parseFloat(card.style.top) || 0
    };
    card.classList.add('is-dragging');
    try { card.setPointerCapture(event.pointerId); } catch { /* synthetic pointer */ }
  });
  on(stage, 'pointermove', (event) => {
    if (!drag) return;
    drag.card.style.left = `${Math.round(drag.ox + (event.clientX - drag.sx))}px`;
    drag.card.style.top = `${Math.round(drag.oy + (event.clientY - drag.sy))}px`;
  });
  const finish = () => {
    if (!drag) return;
    const { card, id, partIndex } = drag;
    drag = null;
    card.classList.remove('is-dragging');
    const cx = (parseFloat(card.style.left) || 0) + CARD_W / 2;
    const cy = (parseFloat(card.style.top) || 0) + (card.offsetHeight || 72) / 2;
    dropRecipeItem(blit(host), id, { x: cx, y: cy }, partIndex);
  };
  on(stage, 'pointerup', finish);
  on(stage, 'pointercancel', finish);
}

function bind(host, on) {
  const title = host.querySelector(`.${CLS_ROOT}-title`);
  const legend = host.querySelector(`.${CLS_ROOT}-legend`);
  const stage = host.querySelector(`.${CLS_ROOT}-stage`);
  bindDragDrop(stage, host, on);
  return { host, title, titleNode: leadingText(title), legend, legendNode: leadingText(legend), stage };
}

function collectPartDom(laid, partIndex, nodes) {
  for (const mark of laid.result.marks) nodes.push(buildMarkEl(mark, laid.ox, laid.oy));
  const byId = new Map(laid.items.map((i) => [i.id, i]));
  for (const m of laid.result.moves) {
    const item = byId.get(m.id);
    if (!item) continue;
    const card = buildCardEl(item.record, laid.setName, laid.ox + m.x, laid.oy + m.y, item.h);
    card.dataset.partIndex = String(partIndex);
    nodes.push(card);
  }
}

function render(bindings, contents, cache) {
  const setName = String(contents.get('set') || 'items');
  const title = String(contents.get('title') || setName);
  const look = String(contents.get('look') || '');
  bindings.host.dataset.recipeSet = setName;
  if (look) bindings.host.dataset.ccTone = look;
  else delete bindings.host.dataset.ccTone;
  const records = normalizeRecords(contents.get('records'));
  const parts = normalizeParts(contents, setName);
  const rules = asArray(contents.get('rules'));
  const showLegend = rules.length === 0 || rules.includes('legend');
  const sig = JSON.stringify([title, setName, look, records, parts, showLegend]);
  if (cache.sig === sig) return;
  cache.sig = sig;
  setText(bindings.titleNode, title);
  setVisible(bindings.title, title !== '');
  const nodes = [];
  const hints = [];
  let [maxW, maxH] = [320, 80];
  parts.forEach((part, partIndex) => {
    const laid = layoutPart(records, setName, part);
    if (showLegend && laid.entry.about) hints.push(`${laid.setName}: ${laid.entry.about}`);
    collectPartDom(laid, partIndex, nodes);
    maxW = Math.max(maxW, laid.ox + laid.result.size.w + 16);
    maxH = Math.max(maxH, laid.oy + laid.result.size.h + 16);
  });
  setText(bindings.legendNode, hints.join(' · '));
  setVisible(bindings.legend, hints.length > 0);
  bindings.stage.style.width = `${Math.round(maxW)}px`;
  bindings.stage.style.height = `${Math.round(maxH)}px`;
  bindings.stage.replaceChildren(...nodes);
}

const SPEC = /* @__PURE__ */ Object.freeze({
  name: WORLD_RECIPE_TYPE,
  html: HTML,
  keys: /* @__PURE__ */ Object.freeze(['title', 'set', 'records', 'parts', 'format', 'options', 'look', 'rules']),
  bind,
  render
});

/** Register the `world-recipe` widget once. @returns {object} its potential blit */
export function registerWorldRecipe() {
  injectWorldStyles();
  return widget(SPEC);
}
