// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
/**
 * One controlled picker for a location and a stack of independent filters.
 * The host owns picks, counts and recency. Only disclosure, focus and the
 * search draft live here. Closing discards the draft, never the applied query.
 */
import { button, createLife, documentOf, el, input, SR_ONLY_CLASS, textNode, uniqueId, uniqueItems, writeText } from './dom.js';
import { createDialog } from './dialog.js';
import { createIcon } from './icons.js';
import { createPopover } from './popover.js';
import { createResults } from './results.js';
import { scopeSummary } from './scope-picker-bar.js';
import { createSelect } from './select.js';
import { injectUiStyles } from './styles.js';
import { createTree } from './tree.js';

const CLASS = 'cloudcanvas-ui-scope';
const box = (doc, part) => el(doc, 'div', { className: `${CLASS}-${part}` });

function checked(items, name) {
  const rows = uniqueItems(items ?? [], name);
  for (const row of rows) {
    if (!String(row.label ?? '').trim()) throw new TypeError(`A ${name} needs a label: ${row.id}`);
  }
  return rows;
}

/** A nested tree for the caller, a flat list for createTree and search, including closed branches. */
function flatten(items) {
  const rows = [];
  const ids = new Set();
  function visit(nodes, parentId, path) {
    for (const { id, label, count, selected, children, description } of checked(nodes, 'scope')) {
      if (ids.has(id)) throw new TypeError(`Duplicate scope id: ${id}`);
      ids.add(id);
      rows.push({ id, label, count, parentId, selected, description: [path, description].filter(Boolean).join(' · ') });
      if (children) visit(children, id, path ? `${path} / ${label}` : label);
    }
  }
  visit(items, null, '');
  return { rows, ids };
}

/** Index once per model, not per keystroke. Details and group names are searchable but come after label matches. */
function section(id, label, items) {
  const rows = items.map(({ id, label: name, count, description }) => ({
    id, label: name, count, detail: description, name: String(name).toLowerCase(),
    words: [name, description, label].join(' ').toLowerCase()
  }));
  return { heading: { id, label, heading: true }, rows };
}

function readModel(model) {
  const tree = flatten(model.tree);
  const trail = checked(model.trail, 'path step');
  const chips = checked(model.chips, 'filter');
  const recents = checked(model.recents, 'recent').slice(0, 3);
  const groups = checked(model.groups, 'group').map((group) => section(`group:${group.id}`, group.label, checked(group.items, 'choice')));
  const options = uniqueItems(tree.rows.concat((model.groups ?? []).flatMap((group) => group.items ?? [])), 'choice');
  const known = new Set(options.map((item) => item.id));
  const extra = recents.filter((item) => !known.has(item.id));
  const sections = [section('tree', 'Browse', tree.rows), ...groups, section('recent', 'Recent', extra)];
  const current = trail.at(-1)?.id ?? tree.rows.find((item) => item.selected)?.id ?? null;
  const picked = new Set(chips.map((item) => item.id));
  for (const item of options.concat(recents)) if (item.selected) picked.add(item.id);
  if (current) picked.add(current);
  return { tree, current, trail, chips, recents, groups, sections, picked: [...picked],
    groupBy: model.groupBy, groupOptions: checked(model.groupOptions, 'group option'),
    sortBy: model.sortBy, sortOptions: checked(model.sortOptions, 'sort option'),
    label: String(model.label ?? '').trim() || 'Filters', query: String(model.query ?? '').trim() };
}

function score(row, term, words) {
  if (row.name === term) return 0;
  if (row.name.startsWith(term)) return 1;
  if (row.name.includes(term)) return 2;
  return words.every((word) => row.words.includes(word)) ? 3 : -1;
}

/** Keep a hit's whole path. None of these automatic disclosures changes the user's unfiltered tree. */
function narrow(model, draft) {
  const term = draft.toLowerCase();
  const words = term.split(/\s+/);
  const hits = [[], [], [], []];
  const matches = (row) => {
    const rank = score(row, term, words);
    if (rank >= 0) hits[rank].push(row.id);
    return rank >= 0;
  };
  const [tree, ...groups] = model.sections;
  const keep = new Set(tree.rows.filter(matches).map((item) => item.id));
  for (let index = tree.rows.length - 1; index >= 0; index--) {
    const row = model.tree.rows[index];
    if (keep.has(row.id) && row.parentId) keep.add(row.parentId);
  }
  const choices = groupRows(groups, matches);
  return { rows: model.tree.rows.filter((row) => keep.has(row.id)), choices, hits: hits.flat() };
}

function groupRows(groups, matches) {
  return groups.flatMap(({ heading, rows }) => {
    const options = matches ? rows.filter(matches) : rows;
    return options.length ? [heading, ...options] : [];
  });
}

function edges({ browse, frame }) {
  const { scrollTop, scrollHeight, clientHeight } = browse;
  frame.classList.toggle('is-above', scrollTop > 1);
  frame.classList.toggle('is-below', scrollHeight - clientHeight - scrollTop > 1);
}

/** The search field points to a real visible hit, never a context-only ancestor or a heading. */
function highlight(picker, node) {
  const { field } = picker;
  picker.highlight?.classList.remove('is-match');
  picker.highlight = node;
  field.setAttribute('aria-expanded', String(Boolean(node)));
  if (!node) {
    field.removeAttribute('aria-activedescendant');
    field.removeAttribute('aria-controls');
    return;
  }
  const list = node.closest('[role="tree"], [role="listbox"]');
  if (!list.id) list.id = uniqueId(CLASS);
  if (!node.id) node.id = uniqueId(CLASS);
  field.setAttribute('aria-haspopup', list.getAttribute('role'));
  field.setAttribute('aria-controls', list.id);
  field.setAttribute('aria-activedescendant', node.id);
  node.classList.add('is-match');
  node.scrollIntoView?.({ block: 'nearest' });
}

function highlightMatches(picker, ids) {
  const hits = new Set(ids);
  const nodes = new Map();
  if (hits.size) {
    for (const row of picker.browse.querySelectorAll('[role="treeitem"], [role="option"]')) {
      const id = row.getAttribute('data-ui-id');
      if (hits.has(id) && !row.closest('[hidden]')) nodes.set(id, row);
    }
  }
  picker.candidates = [...nodes.values()];
  const previous = picker.highlight?.getAttribute('data-ui-id');
  const next = !picker.changed && nodes.has(previous) ? previous : ids.find((id) => nodes.has(id));
  highlight(picker, nodes.get(next));
}

function pick(picker, id) {
  if (picker.draft && picker.model.tree.ids.has(id)) {
    picker.refine = false;
    clearDraft(picker);
  }
  picker.callbacks.onPick?.(id);
}

function createBrowse(picker) {
  const { doc, life, panel } = picker;
  const frame = box(doc, 'frame');
  const browse = box(doc, 'browse');
  const recent = box(doc, 'recent');
  const branches = box(doc, 'branches');
  const choices = box(doc, 'choices');
  const empty = el(doc, 'p', { className: `${CLASS}-empty`, attrs: { role: 'status' } });
  branches.append(el(doc, 'div', { className: `${CLASS}-heading`, text: 'Browse' }));
  browse.append(recent, branches, choices, empty);
  frame.append(browse);
  panel.append(frame);
  const onActivate = (id) => pick(picker, id);
  const recents = createResults(recent, { onActivate });
  const groups = createResults(choices, { onActivate });
  const tree = createTree(branches, {
    onActivate,
    onToggle(id, open) {
      const expanded = picker.draft ? picker.searchOpen : picker.expanded;
      if (open) expanded.add(id);
      else expanded.delete(id);
      syncDraft(picker);
    }
  });
  life.on(browse, 'scroll', () => edges(picker), { passive: true });
  const Observer = doc.defaultView?.ResizeObserver;
  if (Observer) {
    const observer = new Observer(() => edges(picker));
    observer.observe(browse);
    life.add(() => observer.disconnect());
  }
  life.add(() => { recents.destroy(); groups.destroy(); tree.destroy(); });
  return { frame, browse, recent, branches, choices, empty, recents, tree, groups };
}

function drawBrowse(picker) {
  const { model, recent, branches, choices, empty, draft } = picker;
  const result = draft ? narrow(model, draft) : null;
  const facets = picker.refine && !draft && model.groups.length;
  const rows = result?.rows ?? model.tree.rows;
  const items = result?.choices ?? (facets || !model.tree.rows.length ? groupRows(model.groups) : []);
  recent.hidden = Boolean(facets || draft || !model.recents.length);
  branches.hidden = Boolean(facets || !rows.length);
  choices.hidden = !items.length;
  const options = model.recents.map(({ id, label, count, description }) => ({ id, label, count, detail: description }));
  const recentItems = recent.hidden ? [] : [{ id: 'recent', label: 'Recent', heading: true }, ...options];
  picker.recents.update({ label: 'Recent', items: recentItems, picked: model.picked });
  const expanded = draft ? picker.searchOpen : picker.expanded;
  picker.tree.update({ label: 'Browse', items: rows, expanded: [...expanded], selectedId: model.current });
  picker.groups.update({ label: 'Filter choices', items, picked: model.picked });
  empty.hidden = !recent.hidden || !branches.hidden || !choices.hidden;
  empty.textContent = draft ? 'No matching filters' : 'No filters available';
  highlightMatches(picker, result?.hits ?? []);
}

function setting(picker, host, label, callback) {
  const slot = box(picker.doc, 'setting');
  host.append(slot);
  const select = createSelect(slot, { onChange: (value) => callback?.(value || null) });
  picker.life.add(() => select.destroy());
  return (items, value) => {
    slot.hidden = !items.length || !callback;
    const options = items.map(({ id, label }) => ({ value: id, label }));
    select.update({ label, value: value ?? '', options: [{ value: '', label: 'None' }, ...options] });
    return !slot.hidden;
  };
}

function createSettings(picker) {
  const row = box(picker.doc, 'settings');
  picker.panel.append(row);
  const group = setting(picker, row, 'Group by', picker.callbacks.onGroup);
  const sort = setting(picker, row, 'Sort by', picker.callbacks.onSort);
  const refine = button(picker.doc, { className: `${CLASS}-refine`, signal: picker.life.signal, onClick() {
    picker.refine = !picker.refine;
    picker.browse.scrollTop = 0;
    syncDraft(picker);
  } });
  row.prepend(refine);
  return (model) => {
    const grouped = group(model.groupOptions, model.groupBy);
    const sorted = sort(model.sortOptions, model.sortBy);
    refine.hidden = Boolean(picker.draft) || !model.groups.length || !model.tree.rows.length;
    refine.textContent = picker.refine ? 'Browse' : 'Refine';
    row.hidden = !grouped && !sorted && refine.hidden;
  };
}

function syncDraft(picker) {
  const { field, reset, apply, callbacks, model } = picker;
  const draft = field.value.trim();
  picker.changed = picker.draft !== draft;
  if (picker.changed) {
    picker.searchOpen = new Set(model.tree.ids);
    picker.browse.scrollTop = 0;
  }
  picker.draft = draft;
  reset.hidden = !field.value;
  apply.hidden = !draft || !callbacks.onQuery;
  writeText(picker.applyText, draft ? `Search content for “${draft}”` : '');
  picker.settings(model);
  drawBrowse(picker);
  place(picker);
  edges(picker);
}

function clearDraft(picker) {
  picker.field.value = '';
  syncDraft(picker);
  picker.field.focus();
}

function applyDraft(picker) {
  const query = picker.field.value.trim();
  if (!query || !picker.callbacks.onQuery) return;
  clearDraft(picker);
  picker.callbacks.onQuery(query);
}

function onKey(picker, event) {
  if (event.defaultPrevented || event.isComposing) return;
  const { highlight: current, candidates, browse } = picker;
  if (event.key === 'Enter') {
    event.preventDefault();
    if (current) pick(picker, current.getAttribute('data-ui-id'));
    else applyDraft(picker);
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    if (!picker.draft) return [...browse.querySelectorAll('[tabindex="0"]')].find((row) => !row.closest('[hidden]'))?.focus();
    const at = candidates.indexOf(current) + (event.key === 'ArrowDown' ? 1 : -1);
    if (candidates[at]) highlight(picker, candidates[at]);
  }
}

function createSearch(picker) {
  const { doc, life, panel } = picker;
  const row = box(doc, 'search');
  const field = input(doc, { label: 'Search filters', placeholder: picker.callbacks.onQuery ? 'Search filters or content' : 'Search filters', value: '',
    attrs: { autocomplete: 'off', enterkeyhint: 'search', role: 'combobox', 'aria-autocomplete': 'list' }, signal: life.signal, onInput: () => syncDraft(picker) });
  const reset = button(doc, { className: `${CLASS}-reset`, ariaLabel: 'Clear search', signal: life.signal, onClick: () => clearDraft(picker) });
  reset.append(createIcon(doc, 'close'));
  const done = button(doc, { className: `${CLASS}-done`, label: 'Done', signal: life.signal, onClick: () => close(picker) });
  life.on(field, 'keydown', (event) => onKey(picker, event));
  row.append(createIcon(doc, 'search'), field, reset, done);
  const apply = button(doc, { className: `${CLASS}-apply`, signal: life.signal, onClick: () => applyDraft(picker) });
  const applyText = textNode(doc, apply);
  panel.append(row, apply);
  return { field, reset, apply, applyText };
}

/** On phones use the kit's modal layer and Tab wrap. On a desktop the page beside the picker remains usable. */
function open(picker) {
  const { doc, life, trigger, field } = picker;
  if (life.dead) return;
  if (!picker.surface) {
    trigger.focus({ preventScroll: true });
    trigger.setAttribute('aria-expanded', 'true');
    trigger.setAttribute('aria-controls', picker.panel.id);
    const onClose = () => close(picker);
    picker.sheet = doc.defaultView?.innerWidth <= 600;
    picker.surface = picker.sheet ? createDialog(doc.body, { onClose }) : createPopover(trigger, { onClose });
    if (picker.sheet) picker.surface.body.closest('dialog').classList.add(`${CLASS}-sheet`);
    drawPanel(picker);
  }
  field.focus({ preventScroll: true });
}

function close(picker) {
  const { surface, trigger, field } = picker;
  if (!surface) return;
  picker.surface = null;
  picker.refine = false;
  picker.browse.scrollTop = 0;
  surface.destroy();
  trigger.setAttribute('aria-expanded', 'false');
  trigger.removeAttribute('aria-controls');
  field.value = '';
}

function place({ surface, panel, model }) {
  surface?.update({ open: true, title: model.label, label: model.label, closeButton: false, content: panel });
}

function drawPanel(picker) {
  const { doc, panel, field, model } = picker;
  const held = panel.contains(doc.activeElement);
  picker.summary(model, field);
  syncDraft(picker);
  if (held && (!panel.contains(doc.activeElement) || doc.activeElement?.closest('[hidden]'))) field.focus();
}

function makePanel(picker) {
  const { doc, life, callbacks } = picker;
  picker.panel = box(doc, 'panel');
  picker.panel.id = uniqueId(CLASS);
  Object.assign(picker, createSearch(picker));
  const summary = box(doc, 'summary');
  picker.panel.append(summary);
  picker.summary = scopeSummary(summary, life, callbacks, 'Filter path');
  Object.assign(picker, createBrowse(picker));
  picker.settings = createSettings(picker);
}

function makeBar(picker) {
  const { doc, life, callbacks } = picker;
  const bar = box(doc, 'bar');
  const trigger = button(doc, { className: `${CLASS}-trigger`, attrs: { 'aria-haspopup': 'dialog', 'aria-expanded': 'false' },
    onClick: () => picker.surface ? close(picker) : open(picker), signal: life.signal });
  trigger.append(createIcon(doc, 'search'));
  const title = textNode(doc, trigger);
  const indicator = el(doc, 'span', { className: `${CLASS}-indicator` });
  const status = el(doc, 'span', { className: SR_ONLY_CLASS, attrs: { 'aria-live': 'polite', 'aria-atomic': 'true' } });
  bar.append(trigger);
  const summary = scopeSummary(bar, life, callbacks, 'Current path');
  bar.append(indicator, status);
  return { bar, trigger, title, indicator, summaryBar: summary, status: textNode(doc, status) };
}

function update(picker, next) {
  if (picker.life.dead) return;
  const model = readModel(next);
  const { expanded, trigger, indicator } = picker;
  for (const id of expanded) if (!model.tree.ids.has(id)) expanded.delete(id);
  if (model.current !== picker.model?.current) for (const step of model.trail) expanded.add(step.id);
  // Open each branch on arrival, not on every redraw: a user's collapse survives refreshed counts and filters.
  for (const id of model.tree.ids) {
    if (picker.model?.tree.ids.has(id)) continue;
    expanded.add(id);
    if (picker.draft) picker.searchOpen.add(id);
  }
  picker.model = model;
  writeText(picker.title, model.label);
  picker.summaryBar(model, trigger);
  const group = model.groupOptions.find((item) => item.id === model.groupBy);
  indicator.textContent = group ? `By ${group.label}` : '';
  indicator.hidden = !group;
  const total = model.chips.length + Number(Boolean(model.query));
  writeText(picker.status, [model.trail.at(-1)?.label, `${total} active ${total === 1 ? 'filter' : 'filters'}`].filter(Boolean).join(', '));
  if (picker.surface) drawPanel(picker);
}

/**
 * @typedef {{id:string,label:string,count?:number,selected?:boolean,description?:string,children?:ScopeItem[]}} ScopeItem
 * @typedef {{label?:string,trail?:ScopeItem[],tree?:ScopeItem[],chips?:ScopeItem[],recents?:ScopeItem[],
 *   groups?:Array<{id:string,label:string,items:ScopeItem[]}>,groupOptions?:ScopeItem[],groupBy?:string|null,
 *   sortOptions?:ScopeItem[],sortBy?:string|null,query?:string}} ScopeModel
 */

/**
 * @param {HTMLElement} host
 * @param {{onPick?:(id:string)=>void,onRemove?:(id:string)=>void,onClear?:()=>void,
 *   onGroup?:(id:string|null)=>void,onSort?:(id:string|null)=>void,onQuery?:(text:string)=>void}} [callbacks]
 * @returns {{update(model:ScopeModel):void,open():void,close():void,destroy():void}}
 */
export function createScopePicker(host, callbacks = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const picker = { doc, life, callbacks, expanded: new Set(), surface: null };
  Object.assign(picker, makeBar(picker));
  makePanel(picker);
  host.append(picker.bar);
  update(picker, {});
  life.add(() => { close(picker); picker.bar.remove(); });
  return { update: (model = {}) => update(picker, model), open: () => open(picker), close: () => close(picker), destroy: () => { life.destroy(); } };
}
