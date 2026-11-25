/**
 * CloudCanvas - NeoTec, LLC, Richard Christopher
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * `diagram`: project-agnostic widget wrapping all 20 standard diagram kinds in
 * `../diagrams/index.js` (`org`, `workflow`, `decision`, `swimlane`, `block`,
 * `circuit`, `pid`, `uml-class`, `uml-sequence`, `erd`, `network`, `mindmap`,
 * `tree`, `gantt`, `pert`, `bar`, `line`, `scatter`, `pie`, `plot3d`).
 *
 * Accepts explicit `items` and `links`, or `of: [id, ...]` to project live
 * blits and their `connect` edges from the same board without moving them.
 */

import { blit } from 'cloudcanvas';
import { svg } from '../diagrams/index.js';
import { contentOf, setSlot, widget } from '../plugins/widget.js';
import { asArray, asObject } from './json.js';
import { injectWorldStyles } from './styles.js';

export const DIAGRAM_TYPE = 'diagram';
export const DIAGRAM_PICK_EVENT = 'diagram:pick';
export const DIAGRAM_KINDS = /* @__PURE__ */ Object.freeze([
  'org', 'workflow', 'decision', 'swimlane', 'block', 'circuit', 'pid',
  'uml-class', 'uml-sequence', 'erd', 'network', 'mindmap', 'tree',
  'gantt', 'pert', 'bar', 'line', 'scatter', 'pie', 'plot3d'
]);

const ROOT_CLS = 'cloudcanvas-diagram-widget';
const HTML = `<figure class="${ROOT_CLS}" data-cc-control><div class="${ROOT_CLS}-svg"></div></figure>`;

function itemTitleOf(b) {
  const c = contentOf(b);
  if (typeof c.title === 'string' && c.title) return c.title;
  if (typeof c.label === 'string' && c.label) return c.label;
  if (Array.isArray(c.slots) && c.slots[0]?.fields?.[0]?.value) return String(c.slots[0].fields[0].value);
  const fill = b.spec?.fill;
  if (fill && typeof fill === 'object') {
    const first = Object.values(fill).find((v) => typeof v === 'string' && v);
    if (first) return first;
  }
  return b.el.id || 'Item';
}

function itemBodyOf(b) {
  const c = contentOf(b);
  return typeof c.body === 'string' ? c.body : typeof c.subtitle === 'string' ? c.subtitle : '';
}

function itemConnectionsOf(b) {
  const conn = b.spec?.connect;
  if (!conn || typeof conn !== 'object') return [];
  const raw = conn.connections ?? conn.targets ?? conn.connectTo ?? [];
  return asArray(raw).map((id) => ({ from: b.el.id, to: String(id), label: String(conn.label ?? '') }));
}

function readBoardRefs(host, ids) {
  const rootEl = host.closest('[data-blit-root]');
  if (!rootEl || !ids.length) return { items: [], links: [] };
  const app = blit(rootEl);
  const items = [];
  const links = [];
  for (const id of ids) {
    const found = app.find(String(id));
    if (!found) continue;
    const fields = { ...found.el.dataset, ...contentOf(found) };
    items.push({ id: found.el.id, title: itemTitleOf(found), body: itemBodyOf(found), fields });
    links.push(...itemConnectionsOf(found));
  }
  return { items, links };
}

function mergeExplicitItem(byId, raw) {
  const prev = byId.get(raw.id);
  const next = prev
    ? { ...prev, ...raw, fields: { ...prev.fields, ...(raw.fields ?? {}) } }
    : { id: String(raw.id), title: String(raw.title ?? raw.id), body: String(raw.body ?? ''), fields: { ...(raw.fields ?? {}) } };
  byId.set(raw.id, next);
}

function mergeInput(host, contents) {
  const refs = readBoardRefs(host, asArray(contents.get('of')));
  const byId = new Map(refs.items.map((item) => [item.id, item]));
  for (const raw of asArray(contents.get('items'))) {
    if (raw && typeof raw === 'object' && raw.id) mergeExplicitItem(byId, raw);
  }
  return {
    title: String(contents.get('title') ?? ''),
    items: Array.from(byId.values()),
    links: [...refs.links, ...asArray(contents.get('links'))],
    options: asObject(contents.get('options'))
  };
}

function bind(host, on) {
  const slot = host.querySelector(`.${ROOT_CLS}-svg`);
  on(slot, 'click', (event) => {
    const refEl = event.target?.closest?.('[data-ref]');
    if (refEl) blit(host).emit(DIAGRAM_PICK_EVENT, { ref: refEl.getAttribute('data-ref') });
  });
  return { host, slot };
}

function render(bindings, contents, cache) {
  const kind = String(contents.get('kind') || 'workflow');
  const setName = String(contents.get('set') ?? '');
  if (setName) bindings.host.dataset.diagramSet = setName;
  else delete bindings.host.dataset.diagramSet;
  const input = mergeInput(bindings.host, contents);
  const signature = JSON.stringify([kind, input]);
  if (cache.sig === signature) return;
  const markup = svg(kind, input, input.title);
  setSlot(bindings.slot, markup, cache, 'svg', signature);
  cache.sig = signature;
}

const SPEC = /* @__PURE__ */ Object.freeze({
  name: DIAGRAM_TYPE,
  html: HTML,
  keys: /* @__PURE__ */ Object.freeze(['kind', 'title', 'items', 'links', 'options', 'of', 'set']),
  bind,
  render
});

/** Register the `diagram` widget once. @returns {object} its potential blit */
export function registerDiagramWidget() {
  injectWorldStyles();
  return widget(SPEC);
}
