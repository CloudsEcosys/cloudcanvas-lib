// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
/** Drag feedback stays legible at any zoom. On a phone the action strip is
 * a separate row; shrink the spaces before ever clipping a command. */
const EDITOR = '.cloudcanvas-ui-graph[data-layout][data-organic-editing]';
export const GRAPH_EDIT_CSS = `
${EDITOR} { grid-template-columns: minmax(0, 1fr); }
${EDITOR} .cloudcanvas-ui-graph-toolbar {
  gap: var(--graph-unit); padding-block: var(--graph-unit); background: var(--graph-canvas);
}
${EDITOR} .cloudcanvas-ui-graph-search {
  flex: 1 1 9rem; background: var(--graph-surface); border-radius: var(--graph-radius);
}
${EDITOR} .cloudcanvas-ui-graph-actions:not([hidden]) { gap: 2px; border-radius: var(--graph-actions-radius, 14px); }
${EDITOR} .cloudcanvas-ui-graph-actions .cloudcanvas-ui-graph-commands .cloudcanvas-ui-button:not([hidden]) {
  font-weight: var(--cc-weight-medium, 500);
}
${EDITOR} .cloudcanvas-ui-graph-actions .cloudcanvas-ui-graph-commands .cloudcanvas-ui-button:first-child:not([hidden]):not(:hover,:focus-visible) {
  background: transparent;
}
${EDITOR} .cloudcanvas-ui-graph-actions .cloudcanvas-ui-button[aria-haspopup=menu]:not([hidden]) {
  border-inline-start-color: var(--graph-rule); border-start-start-radius: 0; border-end-start-radius: 0;
}
${EDITOR} .cloudcanvas-ui-graph-viewport.is-drag-active ~ .cloudcanvas-ui-graph-actions { visibility: hidden; }
${EDITOR} .cloudcanvas-ui-graph-node.is-dragging { opacity: .52; }
${EDITOR} .cloudcanvas-ui-graph-node.is-dragging * { pointer-events: none; }
${EDITOR} .cloudcanvas-ui-graph-nodes:has(.is-drop-target) .cloudcanvas-ui-graph-node.is-dragging { opacity: .2; }
${EDITOR} .cloudcanvas-ui-graph-node.is-drop-target:not(.is-dragging) {
  opacity: 1; outline: 2px solid var(--cc-accent, #38bdf8); background: var(--graph-wash);
}
${EDITOR} .cloudcanvas-ui-graph-intent {
  position: absolute; top: 10px; left: 50%; translate: -50% 0; z-index: var(--cc-z-ui-sticky, 3);
  pointer-events: none; border: 1px solid var(--graph-rule); border-radius: var(--cc-radius-pill, 1.25em); box-shadow: var(--graph-lift);
  padding: var(--graph-intent-padding, .45em .85em); background: var(--graph-surface); color: var(--graph-ink); white-space: nowrap;
  font-size: var(--cc-type-md, 13px); font-weight: var(--cc-weight-medium, 500);
}
${EDITOR} .cloudcanvas-ui-graph-slot {
  stroke: var(--cc-accent, #38bdf8); stroke-width: 3; vector-effect: non-scaling-stroke; stroke-linecap: round;
}
${EDITOR}[data-narrow] .cloudcanvas-ui-graph-toolbar { padding-inline: var(--graph-unit); gap: 2px; }
${EDITOR}[data-narrow] .cloudcanvas-ui-graph-search { flex-basis: clamp(4rem, 27%, 7rem); min-height: 44px; }
${EDITOR}[data-narrow] :is(.cloudcanvas-ui-graph-actions, .cloudcanvas-ui-graph-camera):not([hidden]) {
  gap: 1px; padding: var(--graph-tray-padding, 3px); justify-content: center;
}
${EDITOR}[data-narrow] .cloudcanvas-ui-graph-actions:not([hidden]) { flex-wrap: wrap; }
${EDITOR}[data-narrow] :is(.cloudcanvas-ui-graph-toolbar, .cloudcanvas-ui-graph-camera, .cloudcanvas-ui-graph-actions)
  .cloudcanvas-ui-button:not([hidden]) {
  min-width: 44px; min-height: 44px; padding: var(--graph-button-padding, 1px 4px); gap: 4px; line-height: 1.15;
}
${EDITOR}[data-narrow] .cloudcanvas-ui-graph-actions .cloudcanvas-ui-button[data-command]:not([hidden]) {
  flex-shrink: 1; white-space: normal; text-align: center; padding-inline: var(--graph-command-space, 2px);
}
`;
