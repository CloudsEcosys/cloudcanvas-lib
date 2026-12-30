// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
/**
 * The current location and the active filters are separate: walking back a
 * breadcrumb must not remove any of the filters the user stacked alongside it.
 */
import { button, el, textNode, writeText } from './dom.js';
import { createChips } from './chips.js';
import { keepFocus, setLabel } from './render.js';
import { reconcileKeyedList } from '../plugins/keyed-list.js';

const CLASS = 'cloudcanvas-ui-scope';

/** Pages of two, counted from the end. Each thin step names a particular ancestor, not a generic overflow. */
function pathPage(path, page) {
  const end = path.length - page * 2;
  const start = Math.max(0, end - 2);
  const steps = [];
  for (let i = Math.max(0, start - 3); i < end; i++) {
    const { id, label } = path[i];
    const thin = i < start;
    steps.push({ key: `at:${id}`, id, label: thin ? '..' : label, title: thin ? `Show ${label} · level ${i + 1}` : label,
      thin, current: i === path.length - 1, page: thin ? Math.floor((path.length - i - 1) / 2) : null });
  }
  if (page) steps.push({ key: 'forward', label: '›', title: `Next levels: ${path.slice(end, end + 2).map((item) => item.label).join(' / ')}`, page: page - 1 });
  return steps;
}

function writeStep(node, step) {
  node.textContent = step.label;
  setLabel(node, step.title);
  node.classList.toggle('is-thin', Boolean(step.thin));
  node.classList.toggle('is-forward', step.key === 'forward');
  if (step.current) node.setAttribute('aria-current', 'location');
  else node.removeAttribute('aria-current');
  if (step.id) node.setAttribute('data-ui-id', step.id);
  node._uiStep = step;
}

/** Keep the pressed ancestor under focus as it changes from a thin step into a label. */
function pathControl(host, life, callbacks, label) {
  const doc = host.ownerDocument;
  const nav = el(doc, 'nav', { className: `${CLASS}-path`, attrs: { 'aria-label': label } });
  host.append(nav);
  let path = [];
  let page = 0;
  function draw() {
    nav.hidden = !path.length;
    return reconcileKeyedList(nav, pathPage(path, page), {
      key: (step) => step.key, create: () => button(doc, { className: `${CLASS}-step` }), update: writeStep
    });
  }
  life.on(nav, 'click', (event) => {
    const step = event.target._uiStep;
    if (!step) return;
    if (step.page === null) return callbacks.onPick?.(step.id);
    page = step.page;
    const nodes = draw();
    const target = step.id ? nodes.find((node) => node._uiStep.id === step.id) : nodes.find((node) => node._uiStep.page === null);
    target?.focus();
  });
  return (items) => {
    if (path.length !== items.length || path.some((item, i) => item.id !== items[i].id)) page = 0;
    path = items;
    draw();
  };
}

/** A query has no host id. Key the two kinds separately, even when a host calls a filter "query". */
function activeItems(model, callbacks) {
  const items = model.chips.map(({ id, label }) => ({ id: `pick:${id}`, label, removable: Boolean(callbacks.onRemove) }));
  if (model.query) items.push({ id: 'query', label: `“${model.query}”`, removable: Boolean(callbacks.onQuery) });
  return items;
}

/** The bar and the open picker each have a trail and their own compact view of the same picks. */
export function scopeSummary(host, life, callbacks, label) {
  const doc = host.ownerDocument;
  const path = pathControl(host, life, callbacks, label);
  const stack = el(doc, 'div', { className: `${CLASS}-stack` });
  const more = button(doc, { className: `${CLASS}-more` });
  const moreText = textNode(doc, more);
  const clear = button(doc, { label: 'Clear', ariaLabel: 'Clear all filters', className: `${CLASS}-clear`,
    signal: life.signal, onClick: () => callbacks.onClear?.() });
  const chips = createChips(stack, {
    onRemove: (id) => id === 'query' ? callbacks.onQuery?.('') : callbacks.onRemove?.(id.slice(5))
  });
  life.add(() => chips.destroy());
  stack.prepend(more);
  host.append(stack, clear);
  let expanded = false;
  let items = [];
  function draw() {
    const hidden = items.length - 2;
    if (hidden <= 0) expanded = false;
    more.hidden = hidden <= 0;
    more.setAttribute('aria-expanded', String(expanded));
    setLabel(more, expanded ? 'Show fewer filters' : `Show ${hidden} more filters`);
    writeText(moreText, expanded ? 'Less' : `+${hidden}`);
    chips.update({ label: 'Active filters', items: expanded ? items : items.slice(-2) });
    stack.hidden = !items.length;
  }
  life.on(more, 'click', () => { expanded = !expanded; draw(); });
  return (model, fallback) => {
    const active = doc.activeElement;
    const held = host.contains(active);
    path(model.trail);
    items = activeItems(model, callbacks);
    clear.hidden = !callbacks.onClear || (!items.length && !model.trail.length);
    draw();
    if (!held) return;
    if (active?.closest('[hidden]')) fallback.focus();
    else if (!host.contains(doc.activeElement) && !keepFocus(host, active)) fallback.focus();
  };
}
