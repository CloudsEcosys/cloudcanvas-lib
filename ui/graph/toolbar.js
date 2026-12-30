/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * The selection's actions belong to the current topic, never to the last
 * button pressed. The graph can show a host-supplied list or its own editor
 * commands. Camera changes only move the tray; they never rebuild its buttons.
 */
import { reconcileKeyedList } from '../../plugins/keyed-list.js';
import { button, clamp, el, setOff, svg, uniqueItems } from '../dom.js';
import { createIcon } from '../icons.js';
import { nextIndex, setTabStop } from '../roving.js';

const PART = 'cloudcanvas-ui-graph';
const GAP = 10;

/** One tabbable button per toolbar. Tab always leaves, arrows stay within it. */
function toolbar(g, life, name, label) {
  const bar = el(g.doc, 'div', { className: PART + '-' + name, attrs: { role: 'toolbar', 'aria-label': label } });
  const buttons = () => Array.from(bar.querySelectorAll('button:not([hidden])'));
  life.on(bar, 'focusin', ({ target }) => setTabStop(buttons(), target));
  life.on(bar, 'keydown', event => {
    const list = buttons();
    const next = nextIndex(event.key, list.indexOf(event.target), list.length, { orientation: 'horizontal', wrap: true });
    if (next === null) return;
    event.preventDefault();
    list[next].focus();
  });
  return bar;
}

function cameraButton(g, life, label, path, onClick) {
  const control = button(g.doc, { title: label, ariaLabel: label, onClick, signal: life.signal });
  const icon = svg(g.doc, 'svg', { viewBox: '0 0 24 24', width: 17, height: 17, 'aria-hidden': true,
    fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round' });
  icon.append(svg(g.doc, 'path', { d: path }));
  control.append(icon);
  return control;
}

function fullScreen(g, life) {
  function toggle() {
    const expanded = g.root.classList.toggle('is-expanded');
    control.setAttribute('aria-pressed', String(expanded));
    control.title = expanded ? 'Exit full screen' : 'Full screen';
    g.controls?.view();
  }
  const control = cameraButton(g, life, 'Full screen', 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6', toggle);
  control.setAttribute('aria-pressed', 'false');
  life.on(g.root, 'keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented || !g.root.classList.contains('is-expanded')) return;
    if (g.drag || g.edit || g.state.tool !== 'pan' || event.target === g.search) return;
    event.preventDefault();
    toggle();
    control.focus({ preventScroll: true });
  });
  life.add(() => g.root.classList.remove('is-expanded'));
  return control;
}

/** Borrow the original buttons (same keyboard names, handlers and host overrides). */
function camera(g, life) {
  const bar = toolbar(g, life, 'camera', 'Map view');
  const [minus, plus, fit] = ['zoom-out', 'zoom-in', 'fit'].map(suffix => g.toolbar.querySelector('.' + PART + '-' + suffix));
  if (g.state.organicEditing) {
    minus.title = g.labels.zoomOut;
    plus.title = g.labels.zoomIn;
    fit.title = g.labels.fit + ' (0)';
  }
  const scale = button(g.doc, { className: PART + '-scale', title: 'Reset zoom', signal: life.signal, onClick: () => g.zoomAt(1 / g.view.k) });
  const locate = cameraButton(g, life, 'Locate selection', 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16M12 1v6m0 10v6M1 12h6m10 0h6', () => {
    const id = g.state.selectedId;
    if (id !== null) g.fitIds([id]);
  });
  bar.append(minus, scale, plus, fit, locate, fullScreen(g, life));
  setTabStop(bar.children, minus);
  g.root.append(bar);
  life.add(() => {
    for (const control of [minus, plus, fit]) control.removeAttribute('tabindex');
    g.toolbar.append(minus, plus, fit);
    bar.remove();
  });
  return { bar, update() {
    const percent = g.view.k < 0.01 ? '<1%' : Math.round(g.view.k * 100) + '%';
    if (scale.textContent !== percent) scale.textContent = percent;
    setOff(locate, !g.byId.has(g.state.selectedId));
  } };
}

function actionsOf(g) {
  const { selectedId: id, selectedIds, actions, actionOwner } = g.state;
  if (!g.byId.has(id)) return [];
  if (selectedIds.size > 1) return [
    { id: 'fitSelection', label: 'Fit ' + selectedIds.size },
    { id: 'arrange', label: 'Arrange' },
    { id: 'clear', label: 'Clear' }
  ].filter(action => g.editor.can(action.id));
  if (actions) return actionOwner === id && g.callbacks.onAction ? actions : [];
  return [{ id: 'child', label: '+ Branch' }, { id: 'connect', label: 'Connect' }, { id: 'rename', label: 'Rename' }]
    .filter(action => g.editor.can(action.id));
}

function runAction(g, face, name) {
  const { selectedId: id, selectedIds, actions } = g.state;
  if (!g.byId.has(id)) return;
  const { left: x, bottom: y } = face.getBoundingClientRect();
  if (name === null) return g.callbacks.onMenu?.(id, { x, y });
  if (!actionsOf(g).some(action => action.id === name && !action.disabled)) return;
  if (actions && selectedIds.size === 1) g.callbacks.onAction(id, name, { x, y });
  else g.editor.command(name);
}

function topicActions(g, life) {
  const bar = toolbar(g, life, 'actions', 'Selected topic');
  const items = el(g.doc, 'div', { className: PART + '-commands' });
  const more = button(g.doc, { ariaLabel: 'More actions', title: 'More actions', attrs: { 'aria-haspopup': 'menu' },
    signal: life.signal, onClick: () => runAction(g, more, null) });
  more.append(createIcon(g.doc, 'more'));
  bar.append(items, more);
  g.root.append(bar);
  life.add(() => bar.remove());
  life.on(items, 'click', event => {
    const face = event.target.closest('button');
    if (face) runAction(g, face, face.getAttribute('data-command'));
  });
  return { bar, update() {
    const { selectedId, selectedIds } = g.state;
    const actions = actionsOf(g);
    more.hidden = !g.callbacks.onMenu || !selectedId || selectedIds.size > 1;
    reconcileKeyedList(items, actions, {
      key: action => action.id, create: () => button(g.doc),
      update(face, { id, label, disabled, ariaLabel, title }) {
        face.setAttribute('data-command', id);
        if (face.textContent !== label) face.textContent = label;
        if (g.state.organicEditing) {
          face.title = title ?? ariaLabel ?? label;
          if (ariaLabel) face.setAttribute('aria-label', ariaLabel);
          else face.removeAttribute('aria-label');
        }
        setOff(face, Boolean(disabled));
      }
    });
    bar.hidden = !actions.length && more.hidden;
    const active = g.doc.activeElement;
    const current = bar.contains(active) && !active.hidden ? active : items.firstElementChild ?? more;
    setTabStop(bar.querySelectorAll('button'), current);
  } };
}

function collides(a, b) {
  return a.left < b.right + 4 && b.left < a.right + 4 && a.top < b.bottom + 4 && b.top < a.bottom + 4;
}

/** A taller parent needn't send the tray all the way to the dock. Try a
 * small lift or a shift along the branch before going to either side. */
function traySlots(g, view, item, width, height) {
  const align = left => clamp(left, view.left + GAP, view.right - GAP - width);
  const x = align((item.left + item.right - width) / 2);
  const y = (item.top + item.bottom - height) / 2;
  const above = item.top - height - GAP, below = item.bottom + GAP;
  const slots = [[x, above]];
  if (g.state.organicEditing) {
    slots.push([x, above - 16], [x, above - 36], [x, below], [x, below + 16], [x, below + 36]);
    for (const left of [align(item.left - GAP), align(item.right - width + GAP)]) {
      slots.push([left, above], [left, below]);
    }
  } else slots.push([x, below]);
  return slots.concat([[item.right + GAP, y], [item.left - width - GAP, y]]);
}

/** Never sacrifice another topic to fit a toolbar; dock if crowded. */
function openSpace(g, bar, view, dock) {
  if (view.width < 560 || g.state.selectedIds.size !== 1) return null;
  // Never force a DOM measurement pass over a dense forest during pan.
  if (g.state.organicEditing && g.nodeLayer.childElementCount > 160) return null;
  const nodes = Array.from(g.nodeLayer.children);
  const current = nodes.find(node => node.getAttribute('data-ui-id') === g.state.selectedId);
  if (!current) return null;
  const item = current.getBoundingClientRect();
  if (!collides(view, item)) return null;
  const { width, height } = bar.getBoundingClientRect();
  if (width > view.width - 2 * GAP || !height) return null;
  const obstacles = nodes.concat(dock, g.minimap.element);
  if (g.state.organicEditing) {
    const links = g.svg.querySelectorAll('.is-cross,.is-related,.is-depends-on,.' + PART + '-edge-label');
    if (links.length > 160) return null; // Dock rather than measure a dense network during a pan.
    obstacles.push(...links);
  }
  const center = g.world.querySelector('.' + PART + '-center');
  if (center) obstacles.push(center);
  const boxes = obstacles.filter(node => !node.hidden).map(node => node.getBoundingClientRect());
  for (const [left, top] of traySlots(g, view, item, width, height)) {
    const right = left + width, bottom = top + height;
    if (left < view.left + 4 || top < view.top + 4 || right > view.right - 4 || bottom > view.bottom - 4) continue;
    if (!boxes.some(box => collides(box, { left, top, right, bottom }))) return { left, top };
  }
  return null;
}

function position(g, tray, camera) {
  const host = g.root.getBoundingClientRect();
  const room = g.viewport.getBoundingClientRect();
  const left = host.left + g.root.clientLeft, top = host.top + g.root.clientTop;
  camera.style.top = Math.round(room.bottom - top - GAP) + 'px';
  g.root.toggleAttribute('data-narrow', room.width < 425);
  if (tray.hidden) return;
  const spot = openSpace(g, tray, room, camera);
  tray.toggleAttribute('data-floating', Boolean(spot));
  if (!spot) return;
  tray.style.left = Math.round(spot.left - left) + 'px';
  tray.style.top = Math.round(spot.top - top) + 'px';
}

/** The camera can move many times during a single frame. Measure only once. */
export function createToolbars(g, life) {
  const dock = camera(g, life);
  const tray = topicActions(g, life);
  const win = g.doc.defaultView;
  let pending;
  function view() {
    dock.update();
    const detail = g.view.k < .55 ? 'far' : 'near';
    if (g.root.getAttribute('data-zoom') !== detail) g.root.setAttribute('data-zoom', detail);
    if (!win?.requestAnimationFrame || pending !== undefined) return;
    pending = win.requestAnimationFrame(() => {
      pending = undefined;
      position(g, tray.bar, dock.bar);
    });
  }
  life.add(() => { if (pending !== undefined) win.cancelAnimationFrame(pending); });
  function adopt(model) {
    g.state.actionOwner = model.selectedId;
    g.state.actions = model.actions == null ? null : uniqueItems(model.actions, 'graph action');
  }
  return { adopt, view, paint() { tray.update(); view(); } };
}
