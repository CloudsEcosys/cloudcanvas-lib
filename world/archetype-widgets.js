/**
 * CloudCanvas - NeoTec, LLC, Richard Christopher
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Widget forms of the page archetypes (`section` and `table`), registered via
 * `widget()` so their contents round-trip cleanly across wire codecs and
 * sandboxes with zero raw HTML and built-in `totals` support (`sum`, `avg`,
 * `count`, or an explicit footer row).
 */

import { injectArchetypeStyles } from '../archetypes/styles.js';
import { leadingText, setText, setVisible, widget } from '../plugins/widget.js';
import { asArray } from './json.js';

export const SECTION_TYPE = 'section';
export const TABLE_TYPE = 'table';

const SECTION_CLS = 'cloudcanvas-section';
const TABLE_CLS = 'cloudcanvas-table';

const SECTION_HTML = `<section class="${SECTION_CLS}">`
  + `<header class="${SECTION_CLS}-head"><h2 class="${SECTION_CLS}-title"></h2>`
  + `<p class="${SECTION_CLS}-subtitle"></p></header>`
  + `<div class="${SECTION_CLS}-body" data-scope></div></section>`;

const TABLE_HTML = `<table class="${TABLE_CLS}"><caption class="${TABLE_CLS}-caption"></caption>`
  + '<thead></thead><tbody></tbody><tfoot></tfoot></table>';

function bindSection(host) {
  const title = host.querySelector(`.${SECTION_CLS}-title`);
  const subtitle = host.querySelector(`.${SECTION_CLS}-subtitle`);
  return { title, titleNode: leadingText(title), subtitle, subNode: leadingText(subtitle) };
}

function renderSection(bindings, contents) {
  const title = String(contents.get('title') ?? '');
  const subtitle = String(contents.get('subtitle') ?? '');
  setText(bindings.titleNode, title);
  setVisible(bindings.title, title !== '');
  setText(bindings.subNode, subtitle);
  setVisible(bindings.subtitle, subtitle !== '');
}

function normalizeRows(rawRows, columns) {
  return asArray(rawRows).map((row) => {
    if (Array.isArray(row)) return row;
    if (row && typeof row === 'object') return columns.map((col) => row[col] ?? '');
    return [row];
  });
}

function aggregateColumn(rows, colIndex, mode) {
  if (colIndex === 0) return mode === 'avg' ? 'Average' : 'Total';
  const nums = rows
    .map((r) => Number(String(r[colIndex] ?? '').replace(/[$,%\s]/g, '')))
    .filter(Number.isFinite);
  if (!nums.length) return '';
  const sum = nums.reduce((a, b) => a + b, 0);
  const value = mode === 'avg' ? sum / nums.length : sum;
  return String(Math.round(value * 100) / 100);
}

function computeTotals(mode, columns, rows) {
  if (Array.isArray(mode)) return mode;
  if (typeof mode === 'string' && mode.trim().startsWith('[')) return asArray(mode);
  if (mode !== 'sum' && mode !== 'avg' && mode !== 'count') return [];
  if (mode === 'count') return columns.map((_, i) => (i === 0 ? `Count (${rows.length})` : ''));
  return columns.map((_, colIndex) => aggregateColumn(rows, colIndex, mode));
}

function rowElement(tag, values, width) {
  const tr = document.createElement('tr');
  const count = Math.max(width, values.length);
  for (let i = 0; i < count; i += 1) {
    const cell = document.createElement(tag);
    if (tag === 'th') cell.setAttribute('scope', 'col');
    const value = values[i];
    cell.textContent = value === undefined || value === null ? '' : String(value);
    cell.dataset.colIndex = String(i);
    tr.appendChild(cell);
  }
  return tr;
}

function bindTable(host) {
  const table = host.querySelector(`.${TABLE_CLS}`);
  const caption = table.querySelector(`.${TABLE_CLS}-caption`);
  return { host, table, caption, captionNode: leadingText(caption) };
}

function renderTable(bindings, contents, cache) {
  const caption = String(contents.get('caption') ?? '');
  setText(bindings.captionNode, caption);
  setVisible(bindings.caption, caption !== '');
  const setName = String(contents.get('set') ?? '');
  if (setName) bindings.host.dataset.tableSet = setName;
  else delete bindings.host.dataset.tableSet;
  const columns = asArray(contents.get('columns')).map((c) => String(c ?? ''));
  const rows = normalizeRows(contents.get('rows'), columns);
  const totals = computeTotals(contents.get('totals'), columns, rows);
  const sig = JSON.stringify([columns, rows, totals]);
  if (cache.sig === sig) return;
  cache.sig = sig;
  bindings.table.tHead.replaceChildren(...(columns.length ? [rowElement('th', columns, 0)] : []));
  bindings.table.tBodies[0].replaceChildren(...rows.map((row, r) => {
    const tr = rowElement('td', row, columns.length);
    tr.dataset.rowIndex = String(r);
    return tr;
  }));
  bindings.table.tFoot.replaceChildren(...(totals.length ? [rowElement('td', totals, columns.length)] : []));
}

const SECTION_SPEC = /* @__PURE__ */ Object.freeze({
  name: SECTION_TYPE,
  html: SECTION_HTML,
  keys: /* @__PURE__ */ Object.freeze(['title', 'subtitle']),
  defaults: /* @__PURE__ */ Object.freeze({ layout: 'free' }),
  bind: bindSection,
  render: renderSection
});

const TABLE_SPEC = /* @__PURE__ */ Object.freeze({
  name: TABLE_TYPE,
  html: TABLE_HTML,
  keys: /* @__PURE__ */ Object.freeze(['caption', 'columns', 'rows', 'totals', 'set']),
  bind: bindTable,
  render: renderTable
});

/** Register `section` and `table` as widgets once. @returns {string[]} the registered type names */
export function registerArchetypeWidgets() {
  injectArchetypeStyles();
  widget(SECTION_SPEC);
  widget(TABLE_SPEC);
  return [SECTION_TYPE, TABLE_TYPE];
}
