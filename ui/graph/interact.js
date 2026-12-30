/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * What the graph does with a press, a drag, a wheel and two fingers.
 *
 * Without a layout, a node drag still asks onDropOn and springs back. With
 * an explicit layout, a body drag arranges the selected rectangles. An
 * opt-in drop asks the host to review a relationship instead of placing.
 * Previews are reversible and a completed group gesture makes one request.
 *
 * THE VIEW. A drag on the ground pans, as does a drag on a node that cannot
 * be moved; two fingers pan and pinch; the wheel pans, and Ctrl (a trackpad
 * pinch) or a mouse notch zooms around the pointer. Every move of the view the
 * user makes is reported once it rests (`onViewport`).
 */
import { PINCH_ZOOM_K, WHEEL_ZOOM_K, isDiscreteWheel, normalizeWheelDeltas, wheelZoomFactor } from '../../plugins/pan.js';
import { trackDrag } from '../drag.js';
import { isMore } from '../item-more.js';
import { boxesOf, translate } from './arrange.js';
import { lift, previewIntent, resolve } from './drop.js';
import { marquee } from './selection.js';
import { drawDraft, drawEdges } from './edges.js';
import { onGraphKey } from './keys.js';
import { setDropTarget } from './marks.js';
import { pressMore, syncMore } from './more.js';
import { HANDLE_CLASS, NODE_CLASS, TOGGLE_CLASS, placeNode } from './node.js';

const NODE = `.${NODE_CLASS}`;
const MINIMAP = '.cloudcanvas-ui-graph-minimap';

const NO_DRAG = `${MINIMAP}, input, button, .${TOGGLE_CLASS}, [data-graph-activities]`;
const pointOf = event => ({ x: event.clientX, y: event.clientY });
const idOf = node => node?.getAttribute('data-ui-id');

function dragModeOf(g, event) {
  const { target } = event;
  if (target.closest?.(NO_DRAG) || isMore(target)) return null;
  const node = target.closest?.(NODE);
  const id = idOf(node);
  if (node && !g.byId.has(id)) return null;
  if (target.closest?.(`.${HANDLE_CLASS}`)) {
    const enabled = g.state.layout ? g.editor.can('connect', id) : g.callbacks.onConnect;
    return enabled ? 'link' : null;
  }
  if (!g.state.layout) return node && g.callbacks.onDropOn ? 'move' : null;
  if (g.state.tool === 'box' || g.state.tool === 'lasso') return g.state.tool;
  if (!node) return event.altKey ? 'lasso' : event.shiftKey ? 'box' : null;
  if (event.pointerType === 'touch' && !g.state.selectedIds.has(id)) return null;
  return !g.state.connectId && g.editor.can('move', id) ? 'place' : null;
}

/** The world point under a client point. */
function worldAt(g, point, inside = false) {
  const rect = g.viewport.getBoundingClientRect();
  if (inside && (point.x < rect.left || point.x > rect.right || point.y < rect.top || point.y > rect.bottom)) return null;
  return { x: (point.x - rect.left - g.view.x) / g.view.k, y: (point.y - rect.top - g.view.y) / g.view.k };
}

/** A connection must end at another live, eligible topic. */
function targetAt(g, drag, point) {
  const node = g.doc.elementFromPoint?.(point.x, point.y)?.closest?.(NODE);
  if (!node || !g.nodeLayer.contains(node) || node === drag.element) return null;
  if (g.state.layout && drag.mode !== 'place' && !g.editor.can('connect', idOf(node))) return null;
  return node;
}

function startDrag(g, gesture, point) {
  g.pressId = null;
  const { mode, element, extend } = gesture;
  if (mode === 'box' || mode === 'lasso') {
    g.drag = { mode, extend, marquee: marquee(g, worldAt(g, point), mode === 'lasso') };
  } else {
    const id = idOf(element);
    if (!g.positions.has(id) || !g.nodeLayer.contains(element)) return;
    const group = mode === 'place' && g.state.selectedIds.has(id);
    const ids = group ? g.state.selectedIds : [id];
    const lifted = mode === 'place' && g.state.organicEditing ? lift(g, id, ids) : null;
    const boxes = lifted?.boxes ?? boxesOf(g.positions, ids);
    const faces = Array.from(g.nodeLayer.children).filter(node => boxes.has(idOf(node)));
    g.drag = { mode, id, element, press: point, boxes, faces, target: null, ...lifted };
    if (mode !== 'link') for (const node of faces) node.classList.add('is-dragging');
  }
  syncMore(g);
}

function delta(g, drag, point) {
  return [(point.x - drag.press.x) / g.view.k, (point.y - drag.press.y) / g.view.k];
}

function dropAt(g, drag, target, point) {
  const world = worldAt(g, point, true);
  return world ? resolve(g, drag, target, world, delta(g, drag, point)) : { label: 'Release to cancel' };
}

function preview(g, drag, point) {
  const [dx, dy] = delta(g, drag, point);
  for (const node of drag.faces) {
    const id = idOf(node);
    const box = drag.boxes.get(id);
    const at = { ...box, x: box.x + dx, y: box.y + dy };
    g.positions.set(id, at);
    placeNode(node, at);
  }
  drawEdges(g, g.emphasis);
}

function moveDrag(g, point) {
  const drag = g.drag;
  if (drag.marquee) return drag.marquee.draw(worldAt(g, point));
  if (drag.hint) {
    const target = targetAt(g, drag, point);
    const intent = dropAt(g, drag, target, point);
    setDropTarget(drag, intent.target ? target : null);
    previewIntent(drag, intent);
  }
  if (drag.mode === 'link') drawDraft(g, drag.id, worldAt(g, point));
  else preview(g, drag, point);
  if (drag.mode !== 'place') setDropTarget(drag, targetAt(g, drag, point));
}

function finishMarquee(g, drag, point) {
  if (point) drag.marquee.draw(worldAt(g, point));
  const ids = drag.marquee.finish(Boolean(point));
  if (g.updating) return;
  if (g.state.tool !== 'pan') g.editor.command('pan');
  if (point) g.select(ids[0] ?? null, { ids, extend: drag.extend, focus: false });
  else syncMore(g);
}

function place(g, drag, point, intent) {
  const session = g.sessionKey;
  const changes = intent ? intent.changes : translate(drag.boxes, ...delta(g, drag, point));
  if (changes && g.editor.commit(changes)) {
    if (drag.single && !g.life.dead && g.sessionKey === session && g.byId.has(drag.id) && g.state.selectedId !== drag.id) g.select(drag.id);
    return;
  }
  g.render();
  if (intent?.target) g.callbacks.onTopicDrop(drag.id, intent.target);
}

function endDrag(g, point) {
  const drag = g.drag;
  g.drag = null;
  if (!point) g.cancelledPress = true;
  if (drag.marquee) return finishMarquee(g, drag, point);
  const { id, mode } = drag;
  const target = point && (mode !== 'place' || drag.hint) ? targetAt(g, drag, point) : null;
  const intent = drag.hint && point && dropAt(g, drag, target, point);
  drag.hint?.remove();
  drag.line?.remove();
  setDropTarget(drag, null);
  drawDraft(g, id, null);
  for (const node of drag.faces) {
    node.classList.remove('is-dragging');
    g.positions.set(idOf(node), drag.boxes.get(idOf(node)));
  }
  if (g.updating) return;
  if (point && mode === 'place') return place(g, drag, point, intent);
  g.render();
  if (!target || !g.byId.has(id) || !g.byId.has(idOf(target))) return;
  if (mode === 'move') g.callbacks.onDropOn(id, idOf(target));
  else if (g.state.layout) g.editor.join(id, idOf(target));
  else g.callbacks.onConnect(id, idOf(target));
}

function bindNodeDrag(g) {
  let gesture;
  return trackDrag(g.life, g.viewport, {
    selector: '.cloudcanvas-ui-graph-viewport',
    get touchDelay() { return g.state.layout ? 0 : undefined; },
    canStart: (_, event) => {
      const mode = dragModeOf(g, event);
      if (!mode || g.drag) return false;
      gesture = { mode, element: event.target.closest(NODE), extend: event.ctrlKey || event.metaKey };
      return true;
    },
    onStart: (_, point) => startDrag(g, gesture, point),
    onMove: point => { if (g.drag) moveDrag(g, point); },
    onEnd: point => { if (g.drag) endDrag(g, point); }
  });
}

const middle = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Pan by one pointer from where it went down, or pan and pinch by two from where the second went down. */
function follow(g, gesture, pointers) {
  const points = [...pointers.values()];
  const rect = g.viewport.getBoundingClientRect();
  if (points.length === 1) {
    g.view = { ...gesture.view, x: gesture.view.x + points[0].x - gesture.at.x, y: gesture.view.y + points[0].y - gesture.at.y };
  } else {
    const centre = middle(points[0], points[1]);
    const anchor = { x: (gesture.at.x - rect.left - gesture.view.x) / gesture.view.k, y: (gesture.at.y - rect.top - gesture.view.y) / gesture.view.k };
    const k = g.clampScale(gesture.view.k * apart(points[0], points[1]) / gesture.span);
    g.view = { k, x: centre.x - rect.left - anchor.x * k, y: centre.y - rect.top - anchor.y * k };
  }
  g.fitted = true;
  g.applyView({ report: true });
}

/** The gesture the pointers down now start: a pan from one, a pinch from two. */
function gestureOf(g, pointers) {
  const points = [...pointers.values()].slice(0, 2);
  const at = points.length === 2 ? middle(points[0], points[1]) : points[0];
  return { at, view: { ...g.view }, span: points.length === 2 ? Math.max(1, apart(points[0], points[1])) : 1 };
}

/** Travel (px) after which a press on the ground, or on a node that cannot be moved, is a pan and not a press. */
const PAN_SLOP_PX = 4;

/** The click that ends a pan is the pan's: it opens nothing. */
function holdClick(g) {
  g.panned = true;
  g.life.later(() => { g.panned = false; }, 0);
}

/** Hold a pointer for the pan. Only once the press has become one: held at the press, a press on a node would lose the click that opens it. */
function capture(g, pointerId) {
  try { g.viewport.setPointerCapture?.(pointerId); } catch { /* the pointer already ended */ }
}

function bindPan(g, drag) {
  const pointers = new Map();
  let gesture = null;
  g.life.on(g.viewport, 'pointerdown', (event) => {
    g.cancelledPress = false;
    if (event.button !== 0 || event.target.closest?.(NO_DRAG) || pointers.size >= 2) return;
    const touch = g.state.layout && event.pointerType === 'touch';
    if (g.drag && (!touch || !pointers.size)) return;
    const reserved = dragModeOf(g, event) !== null;
    if (reserved && !touch) return;
    pointers.set(event.pointerId, pointOf(event));
    if (pointers.size > 1) drag.cancel();
    gesture = { ...gestureOf(g, pointers), moved: pointers.size > 1, reserved: pointers.size === 1 && reserved };
  });
  g.life.on(g.viewport, 'pointermove', (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, pointOf(event));
    if (g.drag || gesture.reserved || g.held) return;
    if (!gesture.moved && apart(gesture.at, { x: event.clientX, y: event.clientY }) > PAN_SLOP_PX) gesture.moved = true;
    if (!gesture.moved) return;
    for (const id of pointers.keys()) capture(g, id);
    g.viewport.classList.add('is-panning');
    follow(g, gesture, pointers);
  });
  const end = (event) => {
    if (!pointers.delete(event.pointerId)) return;
    if (gesture?.moved) holdClick(g);
    gesture = pointers.size > 0 ? { ...gestureOf(g, pointers), moved: true } : null;
    if (!gesture) g.viewport.classList.remove('is-panning');
  };
  g.life.on(g.viewport, 'pointerup', end);
  g.life.on(g.viewport, 'pointercancel', end);
}

function bindWheel(g) {
  g.life.on(g.viewport, 'wheel', (event) => {
    event.preventDefault();
    const rect = g.viewport.getBoundingClientRect();
    if (g.drag) return;
    const { dx, dy } = normalizeWheelDeltas(event, rect.height);
    const pinch = event.ctrlKey || event.metaKey;
    if (pinch || isDiscreteWheel(event)) {
      g.zoomAt(wheelZoomFactor(dy, pinch ? PINCH_ZOOM_K : WHEEL_ZOOM_K), { x: event.clientX, y: event.clientY });
      return;
    }
    g.view = { ...g.view, x: g.view.x - dx, y: g.view.y - dy };
    g.fitted = true;
    g.applyView({ report: true });
  }, { passive: false });
}

function pressTopic(g, id, event, firstId) {
  const { state } = g;
  if (state.layout && state.connectId) {
    event.stopPropagation();
    g.editor.command('connect', id);
    return;
  }
  if (state.layout && (event.ctrlKey || event.metaKey || event.shiftKey)) {
    event.stopPropagation();
    g.select(id, { focus: false, toggle: true });
    return;
  }
  // The browser owns the double-click interval. Only a plain pair of
  // successful presses on this same topic can open it. Never repeat a
  // continuation's first click on a new topic under the pointer.
  const plain = g.callbacks.onOpen && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
  if (plain && event.detail === 2 && firstId === id && state.selectedId === id) {
    event.stopPropagation();
    g.callbacks.onOpen(id);
    return;
  }
  if (plain && event.detail === 1) g.pressId = id;
  g.select(id, { focus: false });
  if (!g.life.dead && g.byId.has(id) && state.selectedId === id) g.callbacks.onActivate?.(id);
}

function onPress(g, event) {
  const firstId = g.pressId;
  g.pressId = null;
  if (g.panned || g.cancelledPress || g.held || g.drag) {
    event.stopPropagation();
    return;
  }
  if (pressMore(g, event.target)) return;
  if (g.callbacks.onOpen && (event.defaultPrevented || event.button || event.target.closest('button, input, textarea, [contenteditable]'))) return;
  const element = event.target.closest?.(NODE);
  if (!element || !g.nodeLayer.contains(element) || !g.byId.has(idOf(element))) return;
  const id = idOf(element);
  if (g.state.organicEditing && event.target.closest('[data-graph-activities]')) {
    event.stopPropagation();
    g.editor.command('activities', id);
    return;
  }
  if (event.target.closest(`.${TOGGLE_CLASS}`)) {
    if (g.callbacks.onToggle && g.countOf(id) > 0) g.callbacks.onToggle(id, !g.byId.get(id).collapsed);
    return;
  }
  if (event.target.closest(`.${HANDLE_CLASS}`)) {
    if (g.state.layout) g.editor.command('connect', id);
    return;
  }
  pressTopic(g, id, event, firstId);
}

function onMenu(g, event) {
  const element = event.target.closest?.(NODE);
  if (!g.callbacks.onMenu || !element || !g.nodeLayer.contains(element)) return;
  event.preventDefault();
  if (g.held || g.drag || !g.byId.has(idOf(element))) return;
  g.endHold();
  if (g.state.layout && event.pointerType === 'touch') {
    g.cancelInput();
    g.held = true;
  }
  g.callbacks.onMenu(idOf(element), pointOf(event));
}

/** A quick touch swipe pans. Drag selected topics directly. A still finger
 * asks for the same menu as the context key, not a second synthetic click. */
function bindHold(g, drag) {
  let press;
  g.endHold = () => { press?.cancel(); press = null; };
  g.life.on(g.viewport, 'pointerdown', event => {
    g.held = false;
    g.endHold();
    if (!g.state.layout || event.pointerType !== 'touch' || !g.callbacks.onMenu) return;
    const id = idOf(event.target.closest?.(NODE));
    if (!id || event.target.closest(NO_DRAG) || event.target.closest(`.${HANDLE_CLASS}`)) return;
    event.stopPropagation();
    if (event.isPrimary === false) return;
    const start = pointOf(event);
    const cancel = g.life.later(() => {
      press = null;
      if (g.drag || !g.byId.has(id)) return;
      drag.cancel();
      g.held = true;
      g.callbacks.onMenu(id, start);
    }, 500);
    press = { start, cancel };
  });
  g.life.on(g.viewport, 'pointermove', event => {
    if (press && apart(press.start, pointOf(event)) > 8) g.endHold();
  });
  g.life.on(g.viewport, 'pointerup', g.endHold);
  g.life.on(g.viewport, 'pointercancel', g.endHold);
}

function bindCancellation(g, drag) {
  g.cancelInput = () => {
    g.endHold();
    g.updating = true;
    try { drag.cancel(); } finally { g.updating = false; }
  };
  const cancel = event => {
    if (!g.state.layout || event.key !== 'Escape' || g.edit || event.defaultPrevented) return;
    if (!g.drag && g.state.tool === 'pan') return;
    event.preventDefault();
    event.stopPropagation();
    drag.cancel();
    if (g.state.tool !== 'pan') g.editor.command('pan');
  };
  g.life.on(g.root, 'keydown', cancel, { capture: true });
  g.life.on(g.doc, 'keydown', event => { if (event.target === g.doc.body) cancel(event); });
  g.life.on(g.viewport, 'pointermove', event => {
    if (!g.state.connectId || g.drag || event.buttons) return;
    drawDraft(g, g.state.connectId, worldAt(g, pointOf(event)));
  });
  g.life.on(g.viewport, 'pointerleave', () => {
    if (g.state.connectId && !g.drag) drawDraft(g, g.state.connectId, null);
  });
}

/** Wire the graph's presses, keys, menu, wheel, pan, pinch and node drags. */
export function bindGraph(g) {
  g.life.on(g.viewport, 'click', (event) => onPress(g, event));
  g.life.on(g.viewport, 'contextmenu', (event) => onMenu(g, event));
  g.life.on(g.viewport, 'keydown', (event) => onGraphKey(g, event));
  g.life.on(g.viewport, 'focusin', (event) => {
    const element = event.target.closest?.(NODE);
    if (element && g.nodeLayer.contains(element)) g.state.focusId = element.getAttribute('data-ui-id');
  });
  const drag = bindNodeDrag(g);
  bindHold(g, drag);
  bindPan(g, drag);
  bindCancellation(g, drag);
  bindWheel(g);
}
