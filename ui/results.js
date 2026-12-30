/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Results: a listbox of `{id, label, detail?}` options.
 *
 *   const results = createResults(host, { onActivate: (id) => open(id) });
 *   results.update({ label: 'Matches', items, activeId, emptyText: 'Nothing found' });
 *
 * TWO WAYS TO DRIVE IT. Standalone, the options rove (one tab stop, arrows,
 * Home/End, Enter or Space activates). Attached to a search field with
 * `attachInput(input)`, focus stays in the field: the field becomes a
 * combobox that `aria-controls` the list, Up/Down move `aria-activedescendant`,
 * Enter activates and Escape clears the highlight. `onHighlight(id)` reports
 * the highlighted option either way. The highlighted option carries
 * `is-highlighted`.
 *
 * THREE OPTIONS, each off until the model names it, so a list that names none
 * is drawn and driven as before:
 *
 *   results.update({ label: 'Filter', picked: ['doing'], items: [
 *     { id: 'status', label: 'Status', heading: true },
 *     { id: 'doing', label: 'Doing', count: 12 },
 *     { id: 'done', label: 'Done', count: 3 }] });
 *
 * `picked` (an array of ids) makes it a list of many: the listbox is
 * `aria-multiselectable` and each option's `aria-selected` says whether it is
 * picked, shown by a check mark; the highlight is then the focus or the active
 * descendant alone. It is a listbox already, so a pick is `aria-selected`, not
 * a `menuitemcheckbox`, which only a menu holds. A press, Enter (or Space,
 * standalone) still reports `onActivate(id)`: toggling the id in `picked` is
 * the host's. An item with `heading: true` is no option: it names the group
 * of the options after it, up to the next heading (`role="group"` labelled by
 * it), and is never highlighted, activated or stopped on by the arrows.
 * `count` is a quiet number at an option's edge, and part of what it says
 * (zero is a count).
 */
import { createLife, documentOf, el, textNode, uniqueId, uniqueItems, writeText } from './dom.js';
import { createIcon } from './icons.js';
import { nextIndex, setTabStop } from './roving.js';
import { injectUiStyles } from './styles.js';
import { reconcileKeyedList } from '../plugins/keyed-list.js';
import { CONTROL_ATTR } from '../plugins/trait.js';

const CLASS = 'cloudcanvas-ui-results';

/** The options of `list` in order, inside a heading's group or not. */
const optionsIn = (list) => Array.from(list.querySelectorAll('[role="option"]'));

function optionNode(doc) {
  // An option is a `<div>`, so inside a canvas it says it is a control: a press picks it and starts no canvas gesture.
  const node = el(doc, 'div', { className: `${CLASS}-option`, attrs: { id: uniqueId(CLASS), role: 'option', [CONTROL_ATTR]: true } });
  const mark = el(doc, 'span', { className: `${CLASS}-mark`, attrs: { 'aria-hidden': 'true', hidden: true } });
  const label = el(doc, 'span', { className: `${CLASS}-label` });
  const detail = el(doc, 'span', { className: `${CLASS}-detail` });
  const count = el(doc, 'span', { className: `${CLASS}-count`, attrs: { hidden: true } });
  node.append(mark, label, detail, count);
  node._uiText = { label: textNode(doc, label), detail: textNode(doc, detail), count: textNode(doc, count), mark };
  return node;
}

function writeOption(node, item, state) {
  const parts = node._uiText;
  const counted = item.count !== undefined && item.count !== null;
  node.setAttribute('data-ui-id', item.id);
  node.setAttribute('aria-selected', String(state.picked ? state.picked.has(item.id) : item.id === state.highlightId));
  node.classList.toggle('is-active', item.id === state.activeId);
  node.classList.toggle('is-pickable', state.picked !== null);
  node.classList.toggle('is-counted', counted);
  parts.mark.hidden = state.picked === null;
  if (state.picked?.has(item.id) && !parts.mark.firstChild) parts.mark.append(createIcon(node.ownerDocument, 'check'));
  writeText(parts.label, item.label);
  writeText(parts.detail, item.detail ?? '');
  parts.detail.parentNode.hidden = !item.detail;
  writeText(parts.count, counted ? item.count : '');
  parts.count.parentNode.hidden = !counted;
}

/** A heading's group: the heading, which names it, then the options under it. */
function groupNode(doc) {
  const heading = el(doc, 'div', { className: `${CLASS}-heading`, attrs: { role: 'presentation', id: uniqueId(`${CLASS}-heading`) } });
  const node = el(doc, 'div', { className: `${CLASS}-group`, attrs: { role: 'group', 'aria-labelledby': heading.id } });
  node.append(heading);
  node._uiText = { heading: textNode(doc, heading) };
  return node;
}

/**
 * The items as the list draws them: `{option}` for each option before the
 * first heading, then `{heading, items}` for each heading and the options under it.
 */
function sectionsOf(items) {
  const sections = [];
  let group = null;
  for (const item of items) {
    if (item.heading === true) sections.push(group = { heading: item, items: [] });
    else if (group) group.items.push(item);
    else sections.push({ option: item });
  }
  return sections;
}

/** Draw the items into `list`, keyed so a redraw keeps every option and group it can: `o:` an option, `g:` a group. */
function drawItems(doc, list, state) {
  const option = { key: (item) => `o:${item.id}`, create: () => optionNode(doc), update: (node, item) => writeOption(node, item, state) };
  reconcileKeyedList(list, sectionsOf(state.items), {
    key: (entry) => (entry.option ? option.key(entry.option) : `g:${entry.heading.id}`),
    create: (entry) => (entry.option ? option.create() : groupNode(doc)),
    update: (node, entry) => {
      if (entry.option) return option.update(node, entry.option);
      writeText(node._uiText.heading, entry.heading.label);
      reconcileKeyedList(node, entry.items, option);
    }
  });
}

function highlight(nodes, state, id, { focus }) {
  const changed = state.highlightId !== id;
  state.highlightId = id;
  const current = nodes.find((node) => node.getAttribute('data-ui-id') === id) ?? null;
  for (const node of nodes) {
    node.classList.toggle('is-highlighted', node === current);
    // In a list of many, `aria-selected` is the pick, which the highlight never moves.
    if (!state.picked) node.setAttribute('aria-selected', String(node === current));
  }
  if (state.input) {
    if (current) state.input.setAttribute('aria-activedescendant', current.id);
    else state.input.removeAttribute('aria-activedescendant');
    current?.scrollIntoView?.({ block: 'nearest' });
  } else {
    setTabStop(nodes, current ?? nodes[0] ?? null);
    if (focus) current?.focus();
  }
  if (changed) state.onHighlight?.(id);
}

function onKey(event, list, state) {
  if (event.isComposing || !['Enter', ' ', 'Escape', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
  const nodes = optionsIn(list);
  const index = nodes.findIndex((node) => node.getAttribute('data-ui-id') === state.highlightId);
  if ((event.key === 'Enter' || (event.key === ' ' && !state.input)) && state.highlightId) {
    event.preventDefault();
    state.onActivate?.(state.highlightId);
    return;
  }
  if (event.key === 'Escape' && state.input && state.highlightId) {
    event.preventDefault();
    highlight(nodes, state, null, { focus: false });
    return;
  }
  const keys = state.input ? ['ArrowUp', 'ArrowDown'] : ['ArrowUp', 'ArrowDown', 'Home', 'End'];
  if (!keys.includes(event.key)) return;
  const to = nextIndex(event.key, index, nodes.length, { orientation: 'vertical' });
  if (to === null) return;
  event.preventDefault();
  highlight(nodes, state, nodes[to].getAttribute('data-ui-id'), { focus: !state.input });
}

function render(doc, root, list, empty, state) {
  if (state.picked) list.setAttribute('aria-multiselectable', 'true');
  else list.removeAttribute('aria-multiselectable');
  drawItems(doc, list, state);
  const present = (id) => state.options.some((item) => item.id === id);
  let next = state.highlightId;
  if (!present(next)) next = state.activeId ?? null;
  if (!present(next)) next = state.input ? null : state.options[0]?.id ?? null;
  highlight(optionsIn(list), state, next, { focus: false });
  empty.hidden = state.options.length > 0 || !state.emptyText;
  empty.textContent = state.emptyText;
  root.classList.toggle('is-empty', state.options.length === 0);
}

/** The model's picks as a set, or null for a list of one; anything but an array of ids is refused. */
function pickedOf(picked) {
  if (picked === undefined || picked === null) return null;
  if (!Array.isArray(picked)) throw new TypeError('Results picked must be an array of ids');
  return new Set(picked);
}

/** Take a model into `state`: its items (and of them the options), picks, active option and empty text. */
function takeModel(state, model) {
  const items = model.items ?? [];
  if (!Array.isArray(items)) throw new TypeError('Result items must be an array');
  uniqueItems(items.filter((item) => item?.heading === true), 'result heading');
  const options = uniqueItems(items.filter((item) => item?.heading !== true), 'result');
  state.picked = pickedOf(model.picked);
  state.items = items;
  state.options = options;
  if (state.activeId !== (model.activeId ?? null)) state.highlightId = model.activeId ?? null;
  state.activeId = model.activeId ?? null;
  state.emptyText = String(model.emptyText ?? '');
}

/**
 * @param {HTMLElement} host
 * @param {{onActivate?: (id: string) => void, onHighlight?: (id: string|null) => void}} [callbacks]
 * @returns {{update(model: {label?: string, items?: Array<{id: string, label?: string, detail?: string, count?: number,
 *   heading?: boolean}>, activeId?: string|null, picked?: string[]|null, emptyText?: string}): void,
 *   attachInput(input: HTMLInputElement): () => void, destroy(): void}}
 */
export function createResults(host, { onActivate, onHighlight } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, 'div', { className: CLASS });
  const list = el(doc, 'div', { className: `${CLASS}-list`, attrs: { role: 'listbox', id: uniqueId(CLASS) } });
  const empty = el(doc, 'p', { className: `${CLASS}-empty`, attrs: { role: 'status', hidden: true } });
  root.append(list, empty);
  host.append(root);
  const state = { items: [], options: [], picked: null, activeId: null, highlightId: null, emptyText: '', input: null, onActivate, onHighlight };
  life.on(list, 'click', (event) => {
    const option = event.target.closest?.('[role="option"]');
    if (!option || !list.contains(option)) return;
    const id = option.getAttribute('data-ui-id');
    if (!state.input) highlight(optionsIn(list), state, id, { focus: true });
    onActivate?.(id);
  });
  life.on(list, 'keydown', (event) => { if (!state.input) onKey(event, list, state); });
  return {
    update(model = {}) {
      if (life.dead) return;
      takeModel(state, model);
      list.setAttribute('aria-label', String(model.label ?? 'Results'));
      render(doc, root, list, empty, state);
      state.input?.setAttribute('aria-expanded', String(state.options.length > 0));
    },
    attachInput(field) {
      if (life.dead) return () => {};
      state.input = field;
      field.setAttribute('role', 'combobox');
      field.setAttribute('aria-controls', list.id);
      field.setAttribute('aria-autocomplete', 'list');
      field.setAttribute('aria-expanded', String(state.options.length > 0));
      const handler = (event) => onKey(event, list, state);
      field.addEventListener('keydown', handler, { signal: life.signal });
      return () => {
        field.removeEventListener('keydown', handler);
        for (const name of ['role', 'aria-controls', 'aria-autocomplete', 'aria-expanded', 'aria-activedescendant']) field.removeAttribute(name);
        if (state.input === field) state.input = null;
      };
    },
    destroy() {
      if (!life.destroy()) return;
      state.input?.removeAttribute('aria-activedescendant');
      state.input = null;
      root.remove();
    }
  };
}
