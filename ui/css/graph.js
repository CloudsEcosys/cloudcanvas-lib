/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * The graph's rules: the toolbar with its search and the hint under it, the
 * viewport, the three kinds of edge, the node (two lines of title, a meta
 * line, the fold toggle that is its child count, the link handle on its right
 * edge), what a selection and a search dim, what a drag lights, and the
 * minimap. The rules the graph shares with the other views - its tones, its
 * mark while in hand, its node's 44px target under a finger - are in
 * `./views.js`.
 *
 * WHAT A GESTURE DOES IS SAID BEFORE IT IS MADE: the root says which ones the
 * host takes (`data-can-move`, `data-can-link`, `data-can-fold`), so a node
 * that can be moved has the grab cursor, the handle is drawn only when a link
 * can be asked for - on hover, on keyboard focus and on the selection - with
 * the crosshair, and a toggle that folds has its chevron. Under a finger the
 * toggle and the handle are 44px targets on the screen at any zoom
 * (`--graph-k`), as a node is. The handle's reach lies out from the node's
 * right edge, never over the node, and only for a node that is pointed at,
 * focused or selected: the fold pill is the pill's, a node's middle is the node's.
 *
 * THE "MORE" BUTTON of the selected node (`../item-more.js`, `../graph/more.js`)
 * stands at the node's top right corner, and the selected node keeps the room
 * for it at the end of its title: it covers neither the title, the link handle
 * nor the fold toggle. Drawn at the graph's zoom like the node it is on, it
 * has the reach of a whole target on the screen (24px; 44px under a finger),
 * as the toggle and the handle do: what they draw small, they take at full size.
 *
 * Nothing here moves: dimming, emphasis and a spring back are instant, so
 * there is no motion to turn off for a reader who asked for less.
 */

import { GRAPH_EDIT_CSS } from './graph-edit.js';

const LINE = 'var(--cc-ui-grid-line, var(--cc-card-border, rgba(255, 255, 255, 0.1)))';
const ACCENT = 'var(--cc-accent, #38bdf8)';
const TARGET = 'max(100%, calc(var(--cc-control-min-coarse, 44px) / var(--graph-k, 1)))';
/** A whole target (24px) on the screen at any zoom, never past what the node can spare (`room`, in world units) so the reach stays out of its neighbours. */
const reach = (room) => `max(100%, min(calc(24px / var(--graph-k, 1)), ${room}))`;

export const UI_GRAPH_CSS = `/* ------------------ UI KIT: GRAPH ------------------ */

.cloudcanvas-ui-graph { display: grid; gap: var(--cc-space-2, 8px); min-width: 0; }
.cloudcanvas-ui-graph-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cc-space-1, 4px); }
.cloudcanvas-ui-graph-search { flex: 1 1 10rem; min-width: 0; max-width: 20rem; }
.cloudcanvas-ui-graph-hint { margin: 0; font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-graph-viewport {
  position: relative;
  height: var(--cc-ui-graph-height, 24rem);
  overflow: hidden;
  touch-action: none;
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
  border: 1px solid ${LINE};
  border-radius: var(--cc-radius-md, 10px);
  cursor: grab;
}
.cloudcanvas-ui-graph-viewport:is(.is-panning, .is-drag-active) { cursor: grabbing; }
:is(.cloudcanvas-ui-graph-world, .cloudcanvas-ui-graph-edges, .cloudcanvas-ui-graph-nodes) { position: absolute; top: 0; left: 0; transform-origin: 0 0; overflow: visible; }
.cloudcanvas-ui-graph-edges { pointer-events: none; }
.cloudcanvas-ui-graph-overlay { z-index: var(--cc-z-ui-raised, 2); }

.cloudcanvas-ui-graph-edge { fill: none; stroke: var(--cc-connector, rgba(56, 189, 248, 0.6)); stroke-width: 1.5; }
.cloudcanvas-ui-graph-edge.is-related { stroke-dasharray: 6 5; }
.cloudcanvas-ui-graph-edge.is-depends-on { stroke: ${ACCENT}; stroke-width: 2; }
.cloudcanvas-ui-graph-arrow { fill: ${ACCENT}; }
/* A label is a chip on its edge: the surface's colour behind its words, so the line does not run through them. */
.cloudcanvas-ui-graph-edge-label-back { fill: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85))); stroke: ${LINE}; stroke-width: 1px; }
.cloudcanvas-ui-graph-edge-label-text { fill: var(--cc-text-muted, #94a3b8); font-size: var(--cc-type-xs, 11px); }
.cloudcanvas-ui-graph-draft { fill: none; stroke: ${ACCENT}; stroke-width: 2; stroke-dasharray: 4 4; }

.cloudcanvas-ui-graph-node {
  position: absolute;
  top: var(--graph-y);
  left: var(--graph-x);
  box-sizing: border-box;
  display: grid;
  grid-template-rows: auto auto;
  align-content: space-between;
  padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px);
  font: inherit;
  font-size: var(--cc-type-md, 13px);
  line-height: 1.3;
  text-align: left;
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-card-bg, rgba(30, 41, 59, 0.85));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-left: 4px solid ${ACCENT};
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.06));
  cursor: pointer;
  user-select: none;
}
.cloudcanvas-ui-graph[data-can-move] .cloudcanvas-ui-graph-node { cursor: grab; }
/* Two lines of the title, then an ellipsis: the node's tooltip and name hold the rest. */
.cloudcanvas-ui-graph-node-label {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
  overflow-wrap: anywhere;
  font-weight: var(--cc-weight-medium, 500);
}
.cloudcanvas-ui-graph-node-meta { display: flex; align-items: center; gap: var(--cc-space-1, 4px); min-width: 0; font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-graph-status {
  flex: none;
  max-width: 50%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  padding: 0 var(--cc-space-1, 4px);
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-btn-bg, rgba(56, 189, 248, 0.12));
  border-radius: var(--cc-radius-pill, 9999px);
}
.cloudcanvas-ui-graph-time { flex: 0 1 auto; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.cloudcanvas-ui-graph-toggle {
  position: relative;
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-left: auto;
  padding: 0 var(--cc-space-1, 4px);
  font-variant-numeric: tabular-nums;
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-pill, 9999px);
}
/* A toggle that folds wears a chevron after its count: right to open what is folded, left to fold it back. */
.cloudcanvas-ui-graph[data-can-fold] .cloudcanvas-ui-graph-toggle { cursor: pointer; }
.cloudcanvas-ui-graph[data-can-fold] .cloudcanvas-ui-graph-toggle::before {
  content: "";
  order: 1;
  width: 0.35em;
  height: 0.35em;
  border-top: 1px solid currentColor;
  border-right: 1px solid currentColor;
  rotate: -135deg;
}
.cloudcanvas-ui-graph[data-can-fold] .cloudcanvas-ui-graph-node[aria-expanded="false"] .cloudcanvas-ui-graph-toggle::before { rotate: 45deg; }
.cloudcanvas-ui-graph-node[aria-expanded="false"] .cloudcanvas-ui-graph-toggle { color: var(--cc-ui-on-accent, #0f172a); background: ${ACCENT}; border-color: ${ACCENT}; }
.cloudcanvas-ui-graph-handle {
  position: absolute;
  top: 50%;
  right: 0;
  display: none;
  width: 12px;
  height: 12px;
  box-sizing: border-box;
  translate: 50% -50%;
  background: var(--cc-card-bg, rgba(30, 41, 59, 0.85));
  border: 2px solid ${ACCENT};
  border-radius: var(--cc-radius-pill, 9999px);
  opacity: 0;
  cursor: crosshair;
}
.cloudcanvas-ui-graph[data-can-link] .cloudcanvas-ui-graph-handle { display: block; }
.cloudcanvas-ui-graph-node:is(:hover, :focus-visible, .is-selected) .cloudcanvas-ui-graph-handle { opacity: 1; }
/* A mouse gets a whole target of what is drawn small: the fold toggle (24x16) and the link handle (12) reach 24px on the screen, kept within the node's own room - 30 world units tall, so a map at the first view's least scale, 0.8, still has them whole. The reach of the handle starts at its own edge and runs out from the node. */
:where(.cloudcanvas-ui-graph[data-can-fold]) .cloudcanvas-ui-graph-toggle::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: ${reach('40px')};
  height: ${reach('30px')};
  translate: -50% -50%;
}
.cloudcanvas-ui-graph-handle::after {
  content: "";
  position: absolute;
  top: 50%;
  left: -2px;
  width: ${reach('40px')};
  height: ${reach('30px')};
  translate: 0 -50%;
}

/* The "more" button of the selected node: its top right corner, the title keeping its room. Its reach is its own. */
.cloudcanvas-ui-graph-more { top: 3px; right: 3px; }
.cloudcanvas-ui-graph-more::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: ${reach('36px')};
  height: ${reach('36px')};
  translate: -50% -50%;
}
/* Drawn at the graph's zoom it would shrink to a dot on a map zoomed out to the 0.5 a big one opens at: it holds 16px on the screen, up to 36 of the graph's own units. */
.cloudcanvas-ui-graph-node { --item-more-size: min(max(1.5rem, calc(16px / var(--graph-k, 1))), 2.25rem); --item-more-room: calc(var(--item-more-size) + 4px); }
.cloudcanvas-ui-graph[data-can-menu] .cloudcanvas-ui-graph-node.is-selected .cloudcanvas-ui-graph-node-label { padding-right: var(--item-more-room); }

.cloudcanvas-ui-graph-node.is-selected {
  box-shadow: var(--cc-ui-selected-ring, inset 0 0 0 2px ${ACCENT}), var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4));
}
.cloudcanvas-ui-graph-node.is-path { border-color: ${ACCENT}; }
:is(.cloudcanvas-ui-graph-node, .cloudcanvas-ui-graph-edge, .cloudcanvas-ui-graph-edge-label).is-dim, .cloudcanvas-ui-graph-node.is-unmatched { opacity: 0.4; }
.cloudcanvas-ui-graph-node.is-drop-target { outline: 2px dashed var(--cc-ui-drop, ${ACCENT}); outline-offset: 3px; }
.cloudcanvas-ui-graph-node.is-dragging {
  z-index: var(--cc-z-ui-raised, 2);
  pointer-events: none;
  opacity: 0.85;
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55));
}

.cloudcanvas-ui-graph-minimap {
  position: absolute;
  right: var(--cc-space-2, 8px);
  bottom: var(--cc-space-2, 8px);
  z-index: var(--cc-z-ui-raised, 2);
  width: 10rem;
  height: 6.25rem;
  overflow: hidden;
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid ${LINE};
  border-radius: var(--cc-radius-sm, 6px);
  box-shadow: var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4));
  touch-action: none;
  cursor: pointer;
}
.cloudcanvas-ui-graph-minimap-picture { display: block; width: 100%; height: 100%; }
.cloudcanvas-ui-graph-minimap-node { fill: var(--cc-text-muted, #94a3b8); fill-opacity: 0.6; }
.cloudcanvas-ui-graph-minimap-node.is-selected { fill: ${ACCENT}; fill-opacity: 1; }
.cloudcanvas-ui-graph-minimap-view { fill: var(--cc-btn-bg, rgba(56, 189, 248, 0.12)); stroke: ${ACCENT}; stroke-width: 2; vector-effect: non-scaling-stroke; }

@media (max-width: 40rem) {
  .cloudcanvas-ui-graph-minimap { width: 6.5rem; height: 4.25rem; }
}
@media (pointer: coarse) {
  /* The toggle and the handle are drawn small, at the graph's zoom: a finger gets 44px of each on the screen. */
  :is(.cloudcanvas-ui-graph-toggle, .cloudcanvas-ui-graph-handle)::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    width: ${TARGET};
    height: ${TARGET};
    translate: -50% -50%;
  }
  /* The handle's reach starts at the node's right edge and runs out from it, never over the node: the pill is the pill's, a node's middle is the node's. It is there for the node that is pointed at, focused or selected, as the handle is drawn. */
  .cloudcanvas-ui-graph-handle { pointer-events: none; }
  .cloudcanvas-ui-graph-node:is(:hover, :focus-visible, .is-selected) .cloudcanvas-ui-graph-handle { pointer-events: auto; }
  .cloudcanvas-ui-graph-handle::after { left: 7px; translate: 0 -50%; }
  /* The button is drawn at 24px and reaches a finger's 44px, which the room at a node's corner allows. */
  .cloudcanvas-ui-graph-more::after { width: max(100%, min(calc(var(--cc-control-min-coarse, 44px) / var(--graph-k, 1)), 52px)); height: max(100%, min(calc(var(--cc-control-min-coarse, 44px) / var(--graph-k, 1)), 52px)); }
  .cloudcanvas-ui-graph-node { --item-more-room: calc(var(--item-more-size) + 14px); }
}

/* Optional editor: layout and style are scoped to the graph, not the host page. */
.cloudcanvas-ui-graph[data-layout] {
  position: relative;
  min-height: 0;
  gap: 0;
  --graph-canvas: var(--cc-bg, #111824);
  --graph-surface: var(--cc-ui-surface, var(--cc-card-bg, #202c3c));
  --graph-ink: var(--cc-text, #e2e8f0);
  --graph-rule: var(--cc-card-border, rgba(141, 165, 194, .24));
  --graph-lift: var(--cc-shadow-1, 0 2px 8px rgba(0, 0, 0, .12));
  --graph-wash: color-mix(in srgb, var(--cc-accent, #38bdf8) 12%, var(--graph-surface));
  --graph-unit: var(--cc-space-1, 4px);
  --graph-space: var(--cc-space-2, 8px);
  --graph-radius: var(--cc-radius-md, 10px);
}
.cloudcanvas-ui-graph[data-graph-theme=light] {
  color-scheme: light;
  --cc-bg: #f9fafc; --cc-text: #18283c; --cc-text-muted: #4d617a; --cc-accent: #155ec1;
  --cc-card-border: #d1dce9; --cc-card-bg: #fff; --cc-ui-surface: #fff; --cc-ui-on-accent: #fff;
  --cc-btn-text: #174e99; --cc-btn-bg: #edf4fc; --cc-btn-bg-hover: #e5edfa;
  --cc-input-bg: #f8faff; --cc-input-border: #cdd8e7; --cc-shadow-1: 0 2px 9px rgba(19, 44, 82, .09);
}
.cloudcanvas-ui-graph[data-graph-theme=dark] {
  color-scheme: dark;
  --cc-bg: #101721; --cc-text: #edf3fc; --cc-text-muted: #b1bfd1; --cc-accent: #80ccff;
  --cc-card-border: #394860; --cc-card-bg: #1b2636; --cc-ui-surface: #1b2636; --cc-ui-on-accent: #0f172a;
  --cc-btn-text: #98ddff; --cc-btn-bg: #203951; --cc-btn-bg-hover: #28415d;
  --cc-input-bg: #172130; --cc-input-border: #3c4e66; --cc-shadow-1: 0 2px 9px rgba(0, 0, 0, .35);
}
.cloudcanvas-ui-graph[data-layout].is-expanded {
  display: flex; flex-direction: column; position: fixed; inset: 0; z-index: var(--cc-z-ui-context, 1200);
  background: var(--graph-canvas); border-radius: 0;
}
.cloudcanvas-ui-graph[data-layout].is-expanded .cloudcanvas-ui-graph-viewport { flex: 1; min-height: 0; }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-viewport {
  background-color: var(--graph-canvas);
  background-image: var(--graph-paper-dots, radial-gradient(circle, var(--cc-grid-dot, rgba(134, 158, 186, .16)) .85px, transparent 1px));
  background-size: var(--graph-paper-size, 20px 20px);
  border-radius: 0 0 var(--graph-radius) var(--graph-radius);
  border-color: var(--graph-rule);
}
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-toolbar {
  padding: var(--graph-space);
  background: var(--graph-surface);
  border-radius: var(--graph-radius) var(--graph-radius) 0 0;
  border: 1px solid var(--graph-rule); border-bottom: 0;
}
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-search { flex: 1 1 7.5rem; }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-matches:not([hidden]) { display: flex; }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-layout { margin-inline-start: auto; }
.cloudcanvas-ui-graph-layout::after {
  content: ''; width: .4em; height: .4em; border-width: 0 1.6px 1.6px 0;
  border-style: solid; transform: translateY(-15%) rotate(45deg);
}
.cloudcanvas-ui-graph[data-layout] :is(.cloudcanvas-ui-graph-camera, .cloudcanvas-ui-graph-actions):not([hidden]) {
  display: flex; align-items: center; width: max-content; max-width: 100%; box-sizing: border-box;
  gap: var(--graph-unit); padding: var(--graph-unit);
  background: var(--graph-surface); color: var(--graph-ink);
  border: 1px solid var(--graph-rule); border-radius: var(--graph-radius);
  box-shadow: var(--graph-lift);
}
.cloudcanvas-ui-graph-camera, .cloudcanvas-ui-graph-actions[data-floating] {
  position: absolute; z-index: var(--cc-z-ui-raised, 2);
}
.cloudcanvas-ui-graph-camera { right: 8px; transform: translateY(-100%); }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-camera:not([hidden]) {
  max-width: calc(100% - 16px); overflow-x: auto;
}
.cloudcanvas-ui-graph[data-layout] :is(.cloudcanvas-ui-graph-actions, .cloudcanvas-ui-graph-camera) button:focus-visible {
  outline-offset: -2px;
}
.cloudcanvas-ui-graph-scale { min-width: 5ch; font-variant-numeric: tabular-nums; }
.cloudcanvas-ui-graph-commands { display: contents; }
.cloudcanvas-ui-graph-actions:not([data-floating]) {
  align-self: center; justify-self: center; margin: var(--graph-unit) auto; overflow: auto;
}
.cloudcanvas-ui-graph[data-layout] :is(.cloudcanvas-ui-graph-toolbar, .cloudcanvas-ui-graph-camera, .cloudcanvas-ui-graph-actions) .cloudcanvas-ui-button:not([hidden]) {
  display: inline-flex; flex: none; align-items: center; justify-content: center; gap: var(--graph-space);
  color: var(--graph-ink); border-color: transparent; background: transparent;
  white-space: nowrap; min-height: var(--cc-control-min, 32px); min-width: 32px;
  padding: var(--graph-unit) var(--graph-space);
}
.cloudcanvas-ui-graph[data-layout] :is(.cloudcanvas-ui-graph-toolbar, .cloudcanvas-ui-graph-camera, .cloudcanvas-ui-graph-actions) .cloudcanvas-ui-button:is(:hover, :focus-visible, [aria-expanded=true], [aria-pressed=true]):not([aria-disabled=true]) {
  background: var(--graph-wash);
}
.cloudcanvas-ui-graph[data-layout] :is(.cloudcanvas-ui-graph-actions .cloudcanvas-ui-graph-commands .cloudcanvas-ui-button:first-child, .cloudcanvas-ui-graph-toolbar .cloudcanvas-ui-graph-cancel):not([hidden]) {
  background: var(--graph-wash); font-weight: var(--cc-weight-semibold, 600);
}
.cloudcanvas-ui-graph-settings { width: min(17rem, 76vw); display: grid; gap: var(--graph-space); }
.cloudcanvas-ui-graph-topic-look:not([hidden]) { display: grid; gap: var(--graph-space); }
.cloudcanvas-ui-graph-topic-look strong { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.cloudcanvas-ui-graph-settings .cloudcanvas-ui-select-control { min-width: 6rem; }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-minimap { left: 8px; right: auto; background: var(--graph-surface); }
.cloudcanvas-ui-graph[data-narrow] .cloudcanvas-ui-graph-minimap { bottom: 70px; width: 5rem; height: 3.25rem; }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-rename {
  position: absolute; z-index: var(--cc-z-ui-sticky, 3); box-sizing: border-box;
  font-size: var(--cc-type-lg, 16px); background: var(--graph-surface); box-shadow: var(--graph-lift);
}
.cloudcanvas-ui-graph-marquee {
  fill: var(--cc-accent, #38bdf8); fill-opacity: .12; stroke: var(--cc-accent, #38bdf8);
  stroke-width: 1.5; vector-effect: non-scaling-stroke;
}
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-edge.is-parent { stroke: var(--graph-branch, var(--cc-connector, #6585aa)); stroke-width: 2; }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-edge.is-tapered { fill: var(--graph-branch); stroke-width: .5; }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-edge.is-cross { stroke-width: 1.5; stroke-dasharray: 3 4; }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-edge.is-dim { opacity: .42; }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-center {
  position: absolute; left: var(--graph-x); top: var(--graph-y); display: grid; place-items: center;
  box-sizing: border-box; pointer-events: none; text-align: center; overflow: hidden; overflow-wrap: anywhere;
  font-weight: var(--cc-weight-semibold, 600); font-size: var(--cc-type-lg, 16px); padding: var(--graph-space);
  color: var(--graph-ink); background: var(--graph-surface); border: 1.5px dashed var(--cc-text-muted, #9cb0ca);
  border-radius: var(--cc-radius-pill, 9999px); box-shadow: var(--graph-lift);
}
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node {
  --graph-tint: color-mix(in srgb, var(--graph-branch) 9%, var(--graph-surface));
  --graph-stem: color-mix(in srgb, var(--graph-branch) 75%, var(--graph-rule));
  --graph-ring: 0 0 0 2px var(--cc-accent, #38bdf8), 0 0 0 5px var(--graph-wash);
  align-content: center; gap: var(--graph-unit);
  font-size: var(--cc-type-md, 14px); padding: var(--graph-unit) var(--graph-space);
  background: var(--graph-tint); border: 1.5px solid var(--graph-stem);
  border-radius: var(--graph-radius); box-shadow: var(--graph-lift);
}
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node[data-shape=plain] {
  background: transparent; border: 0; border-bottom: 2px solid var(--graph-branch);
  border-radius: 0; box-shadow: none;
}
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node[data-shape=box] { border-radius: 0; }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node[data-shape=ellipse] {
  border-radius: var(--cc-radius-pill, 9999px); padding-inline: var(--cc-space-4, 18px);
}
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node[data-depth="0"] {
  font-size: var(--cc-type-lg, 16px); text-align: center;
  --graph-tint: color-mix(in srgb, var(--graph-branch) 20%, var(--graph-surface));
}
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node:is([data-depth="0"], [data-depth="1"], [data-emphasis]) .cloudcanvas-ui-graph-node-label {
  font-weight: var(--cc-weight-semibold, 600);
}
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node[data-emphasis] {
  border-width: 3px; text-decoration: underline; text-decoration-color: var(--graph-branch);
}
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node.is-path { border-color: var(--graph-branch); }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node.is-dim { opacity: .73; }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node:is(:hover, :focus-visible, .is-match) {
  background: var(--graph-tint); opacity: 1;
}
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node.is-match { outline: 2px dashed var(--graph-branch); }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node.is-selected {
  box-shadow: var(--graph-ring); background: var(--graph-tint); opacity: 1;
}
.cloudcanvas-ui-graph[data-layout][data-tool=pan] .cloudcanvas-ui-graph-node { cursor: grab; }
.cloudcanvas-ui-graph[data-tool]:not([data-tool=pan]) :is(.cloudcanvas-ui-graph-node, .cloudcanvas-ui-graph-viewport) { cursor: crosshair; }
.cloudcanvas-ui-graph-node-label[data-icon]::before { content: attr(data-icon) " "; color: var(--graph-branch); }
.cloudcanvas-ui-graph-status[data-priority]::before { content: attr(data-priority) " "; font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node[data-tone=success] { --graph-status: var(--cc-tone-success, #24a666); }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node[data-tone=warning] { --graph-status: var(--cc-tone-warning, #d29621); }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node[data-tone=danger] { --graph-status: var(--cc-tone-danger, #eb5676); }
.cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-status {
  background: var(--graph-surface); border-left: 3px solid var(--graph-status, var(--graph-rule));
  border-radius: var(--cc-radius-sm, 6px); padding-inline: var(--graph-unit);
}
.cloudcanvas-ui-graph[data-density=compact] :is(.cloudcanvas-ui-graph-time, .cloudcanvas-ui-graph-status),
.cloudcanvas-ui-graph[data-zoom=far] :is(.cloudcanvas-ui-graph-time, .cloudcanvas-ui-graph-status, .cloudcanvas-ui-graph-edge-label) { display: none; }
.cloudcanvas-ui-graph[data-zoom=far] .cloudcanvas-ui-graph-node-label { font-weight: var(--cc-weight-semibold, 600); }
@media (pointer: coarse) {
  .cloudcanvas-ui-graph[data-layout] :is(.cloudcanvas-ui-graph-toolbar, .cloudcanvas-ui-graph-camera, .cloudcanvas-ui-graph-actions) .cloudcanvas-ui-button:not([hidden]) {
    min-height: var(--cc-control-min-coarse, 44px); min-width: var(--cc-control-min-coarse, 44px);
    padding-inline: var(--graph-unit);
  }
  .cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-search { min-height: var(--cc-control-min-coarse, 44px); font-size: var(--cc-type-lg, 16px); }
}
@media (forced-colors: active) {
  .cloudcanvas-ui-graph[data-layout] .cloudcanvas-ui-graph-node.is-selected { border: 3px solid Highlight; }
}
${GRAPH_EDIT_CSS}
`;
