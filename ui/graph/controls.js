/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Canvas controls are opt-in. Layout, appearance and actions are requests:
 * the host sends the resulting presentation with its next graph update.
 */
import { button, createLife, el, SR_ONLY_CLASS } from '../dom.js';
import { createIcon } from '../icons.js';
import { createMenu } from '../menu.js';
import { createPopover } from '../popover.js';
import { createSelect } from '../select.js';
import { createToolbars } from './toolbar.js';

const PART = 'cloudcanvas-ui-graph';
const LAYOUTS = { organic: 'Organic', radial: 'Radial', tree: 'Tree', network: 'Network' };
const SHAPES = ['auto', 'plain', 'round', 'box', 'ellipse'];
const ICONS = ['★', '✓', '◆', '⚑', '!', '?'];
const PALETTES = {
  lagoon: ['#148c8a', '#4687d9', '#6a69ca', '#cd6c44', '#5e9654', '#bb588e'],
  orchard: ['#7c994b', '#ad7250', '#b24d64', '#a178c8', '#35887a', '#cb9335'],
  ink: ['#7185a3', '#536e9b', '#7592bc', '#507e97', '#668c94', '#687491']
};

function layoutItems({ layout, orientation }) {
  return Object.entries(LAYOUTS).flatMap(([key, label]) => {
    if (key !== 'tree') return [{ id: key, label, icon: key === layout ? 'check' : null }];
    return ['horizontal', 'vertical'].map(direction => ({
      id: 'tree:' + direction, label: label + ' · ' + direction,
      icon: key === layout && direction === orientation ? 'check' : null
    }));
  });
}

/** A single level of submenus, with each command gated by the same editor
 * as pointer and keyboard edits. The rest of the page owns record Undo. */
function mapItems(g) {
  const { editor, state } = g;
  const item = (id, label, separatorBefore = false) => ({
    id, label, separatorBefore, disabled: !editor.can(id), icon: id === state.tool ? 'check' : null
  });
  const group = (id, label, items) => ({ id, label, items, disabled: items.every(entry => entry.disabled) });
  const directions = (name, names) => names.map(label => ({
    id: name + ':' + label.toLowerCase(), label, disabled: !editor.can(name)
  }));
  const edits = [item('rename', 'Rename'), item('child', 'Add child'), item('sibling', 'Add sibling'),
    item('connect', state.organicEditing ? 'Add link' : 'Connect'), item('delete', 'Delete')];
  return [
    item('undo', 'Undo arrangement'), item('redo', 'Redo arrangement'),
    group('selection', 'Select', [item('pan', 'Pan'), item('box', 'Rectangle'), item('lasso', 'Lasso'),
      item('selectAll', 'Select all', true), item('clear', 'Clear selection')]),
    { ...group('edit', 'Edit topic', edits), disabled: state.selectedIds.size !== 1 || edits.every(entry => entry.disabled) },
    group('alignGroup', 'Align', directions('align', ['Left', 'Center', 'Right', 'Top', 'Middle', 'Bottom'])),
    group('distributeGroup', 'Distribute', directions('distribute', ['Horizontal', 'Vertical'])),
    item('arrange', 'Arrange branch', true), item('balance', 'Balance branches'), item('reset', 'Reset arrangement'),
    item('fitSelection', 'Fit selection', true), item('fitBranch', 'Zoom to branch')
  ];
}

function menuControl(g, life, name, label, items, onSelect) {
  const anchor = button(g.doc, { className: PART + '-' + name, ariaLabel: label, title: label,
    attrs: { 'aria-haspopup': 'menu', 'aria-expanded': 'false' } });
  let openedFor;
  const choose = id => { if (openedFor === g.state.selectedId || name === 'layout') onSelect(id); };
  const menu = createMenu(g.root, { onSelect: choose, onClose: () => anchor.setAttribute('aria-expanded', 'false') });
  let wasOpen = false;
  const open = () => anchor.getAttribute('aria-expanded') === 'true';
  life.on(g.doc, 'pointerdown', event => { wasOpen = open() && anchor.contains(event.target); }, { capture: true });
  life.on(anchor, 'click', event => {
    if (event.detail && wasOpen) { wasOpen = false; return; }
    anchor.setAttribute('aria-expanded', 'true');
    openedFor = g.state.selectedId;
    menu.update({ open: true, anchor, label, items: items() });
  });
  life.add(() => { menu.destroy(); anchor.remove(); });
  g.toolbar.append(anchor);
  return anchor;
}

function paletteOf(palette) {
  if (!Array.isArray(palette)) return 'auto';
  return Object.keys(PALETTES).find(name => palette.join() === PALETTES[name].join()) ?? 'custom';
}

function optionsOf(values) {
  return values.map(value => ({ value, label: value.charAt(0).toUpperCase() + value.slice(1) }));
}

function changeSetting(g, key, value) {
  const next = { ...g.state.appearance };
  if (value === 'auto') delete next[key];
  else next[key] = key === 'palette' ? [...PALETTES[value]] : value;
  g.callbacks.onAppearance(next);
}

function changeTopic(g, id, key, value) {
  if (id !== g.state.selectedId || !g.byId.has(id)) return;
  const next = { ...overrideOf(g.state.nodeStyles, id) };
  if (value === 'auto') delete next[key];
  else next[key] = key === 'emphasis' ? value === 'bold' : value;
  g.callbacks.onNodeStyle(id, Object.keys(next).length ? next : null);
}

function settingsRows(g, life, panel, topic) {
  const fields = topic ? [
    ['shape', 'Topic shape', SHAPES], ['icon', 'Icon', ['auto', ...ICONS]], ['emphasis', 'Emphasis', ['auto', 'bold', 'regular']]
  ] : [
    ['theme', 'Theme', ['auto', 'light', 'dark']], ['palette', 'Branches', ['auto', ...Object.keys(PALETTES)]],
    ['shape', 'Node shape', SHAPES], ['connector', 'Lines', ['curve', 'line', 'elbow']], ['density', 'Detail', ['compact', 'detail']]
  ];
  let owner;
  const rows = fields.map(([key, label, values]) => {
    const row = createSelect(panel, { onChange: value =>
      topic ? changeTopic(g, owner, key, value) : changeSetting(g, key, value) });
    life.add(() => row.destroy());
    return { key, label, options: optionsOf(values), row };
  });
  return (id, settings) => {
    owner = id;
    for (const { key, label, options, row } of rows) {
      const value = settings[key] ?? options[0].value;
      const custom = !options.some(option => option.value === value);
      row.update({ label, value, options: custom ? [...options, { value, label: 'Custom', disabled: true }] : options });
    }
  };
}

function topicPanel(g, life, content) {
  const panel = el(g.doc, 'div', { className: PART + '-topic-look' });
  const heading = el(g.doc, 'strong');
  panel.append(heading);
  const rows = settingsRows(g, life, panel, true);
  panel.append(button(g.doc, { label: 'Reset topic style', signal: life.signal, onClick: () => {
    if (g.byId.has(g.state.selectedId)) g.callbacks.onNodeStyle(g.state.selectedId, null);
  } }));
  content.append(panel);
  return () => {
    const id = g.state.selectedId;
    panel.hidden = !g.byId.has(id) || g.state.selectedIds.size !== 1;
    if (panel.hidden) return;
    heading.textContent = g.byId.get(id).label;
    const { shape, icon, emphasis } = overrideOf(g.state.nodeStyles, id);
    rows(id, { shape, icon, emphasis: typeof emphasis === 'boolean' ? emphasis ? 'bold' : 'regular' : 'auto' });
  };
}

function styleControl(g, life) {
  const anchor = button(g.doc, { label: 'Style', className: PART + '-style',
    attrs: { 'aria-haspopup': 'dialog', 'aria-expanded': 'false' } });
  if (g.state.organicEditing) anchor.title = 'Style map and selected topic';
  const content = el(g.doc, 'div', { className: PART + '-settings' });
  const global = g.callbacks.onAppearance ? settingsRows(g, life, content, false) : null;
  const topic = g.callbacks.onNodeStyle ? topicPanel(g, life, content) : null;
  const popover = createPopover(anchor, { host: g.root, onClose: () => anchor.setAttribute('aria-expanded', 'false') });
  function update() {
    anchor.hidden = !global && (!g.byId.has(g.state.selectedId) || g.state.selectedIds.size !== 1);
    if (anchor.getAttribute('aria-expanded') !== 'true') return;
    if (anchor.hidden) return popover.update({ open: false });
    const look = g.state.appearance;
    global?.(null, { ...look, palette: paletteOf(look.palette), density: look.density ?? 'detail' });
    topic?.();
    popover.update({ open: true, label: 'Map style', content });
  }
  life.on(anchor, 'click', () => {
    if (anchor.getAttribute('aria-expanded') === 'true') return popover.update({ open: false });
    anchor.setAttribute('aria-expanded', 'true');
    update();
  });
  life.add(() => { popover.destroy(); anchor.remove(); });
  g.toolbar.append(anchor);
  return update;
}

function searchControls(g, life) {
  function step(direction) {
    const hits = g.searchHits?.matches;
    if (!hits?.size) return;
    const ids = g.rows.filter(row => hits.has(row.id)).map(row => row.id);
    const index = ids.indexOf(g.state.selectedId);
    const next = index < 0 && direction > 0 ? 0 : ((index < 0 ? 0 : index) + direction + ids.length) % ids.length;
    g.select(ids[next], { focus: true });
    g.say((next + 1) + ' of ' + ids.length);
  }
  const pair = el(g.doc, 'div', { className: PART + '-matches' });
  for (const [direction, label, name] of [[-1, '↑', 'Previous match'], [1, '↓', 'Next match']]) {
    pair.append(button(g.doc, { label, ariaLabel: name, title: name, signal: life.signal, onClick: () => step(direction) }));
  }
  g.toolbar.append(pair);
  life.add(() => pair.remove());
  life.on(g.root, 'keydown', event => {
    if (event.isComposing || event.defaultPrevented) return;
    if (event.key === 'F3' && g.searchHits?.matches.size) {
      event.preventDefault();
      step(event.shiftKey ? -1 : 1);
    }
    if (event.key === '/' && g.search.hidden && g.nodeLayer.contains(event.target)) {
      event.preventDefault();
      g.callbacks.onSearchFocus?.();
    }
  }, { capture: true });
  return () => { pair.hidden = g.search.hidden || !(g.searchHits?.matches.size > 1); };
}

function createControls(g) {
  const life = createLife();
  if (g.state.organicEditing) g.search.title = g.labels.search + ' (/)';
  const bars = createToolbars(g, life);
  const search = searchControls(g, life);
  const layout = menuControl(g, life, 'layout', 'Layout', () => layoutItems(g.state), id => {
    const [name, direction] = id.split(':');
    g.callbacks.onLayout(name, direction ?? g.state.orientation);
  });
  layout.hidden = !g.callbacks.onLayout;
  const style = g.callbacks.onAppearance || g.callbacks.onNodeStyle ? styleControl(g, life) : null;
  const tool = menuControl(g, life, 'tools', 'Map tools', () => mapItems(g), choice => g.editor.command(...choice.split(':')));
  tool.append(createIcon(g.doc, 'more'));
  const cancel = button(g.doc, { className: PART + '-cancel', signal: life.signal, onClick: () => g.editor.command('pan') });
  g.toolbar.insertBefore(cancel, layout);
  g.nodeLayer.setAttribute('aria-multiselectable', 'true');
  g.nodeLayer.setAttribute('aria-describedby', g.hint.id);
  g.hint.classList.add(SR_ONLY_CLASS);
  life.add(() => {
    cancel.remove();
    g.search.hidden = false;
    g.hint.classList.remove(SR_ONLY_CLASS);
    g.nodeLayer.removeAttribute('aria-multiselectable');
    g.nodeLayer.removeAttribute('aria-describedby');
    for (const attr of ['layout', 'density', 'zoom', 'narrow', 'shape', 'graph-theme']) g.root.removeAttribute('data-' + attr);
  });
  return { ...bars, destroy: () => life.destroy(), paint() {
    const { tool: mode } = g.state;
    layout.textContent = LAYOUTS[g.state.layout];
    layout.title = 'Layout · ' + layout.textContent;
    cancel.hidden = !mode || mode === 'pan';
    if (!cancel.hidden) cancel.textContent = ({ box: 'Rectangle', lasso: 'Lasso', connect: 'Choose target' })[mode] + ' ×';
    style?.();
    search();
    bars.paint();
  } };
}

/** Explicit fields only. Ids can be any string, including object property names. */
function overrideOf(styles, id) {
  const raw = styles && Object.hasOwn(styles, id) && styles[id];
  const result = {};
  if (SHAPES.includes(raw?.shape) && raw.shape !== 'auto') result.shape = raw.shape;
  if (ICONS.includes(raw?.icon)) result.icon = raw.icon;
  if (typeof raw?.emphasis === 'boolean') result.emphasis = raw.emphasis;
  return result;
}

export function adoptPresentation(g, model) {
  const { layout, nodeStyles } = model;
  if (layout != null && !Object.hasOwn(LAYOUTS, layout)) throw new TypeError('Unknown graph layout');
  const orientation = model.orientation === 'vertical' ? 'vertical' : 'horizontal';
  const appearance = model.appearance ?? {};
  Object.assign(g.state, { layout, orientation, appearance, nodeStyles, centerLabel: model.centerLabel });
  if (!layout) {
    g.controls?.destroy();
    g.controls = null;
    return;
  }
  if (nodeStyles) {
    for (const node of g.state.nodes) if (Object.hasOwn(nodeStyles, node.id)) Object.assign(node, overrideOf(nodeStyles, node.id));
  }
  g.root.setAttribute('data-layout', layout);
  g.root.setAttribute('data-shape', appearance.shape ?? 'auto');
  g.root.setAttribute('data-density', appearance.density === 'compact' ? 'compact' : 'detail');
  g.root.setAttribute('data-graph-theme', appearance.theme ?? 'auto');
  g.search.hidden = Boolean(model.externalSearch);
  g.controls ??= createControls(g);
  g.controls.adopt(model);
}
