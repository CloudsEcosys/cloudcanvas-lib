// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
// Scoped to the opt-in editor. The organic geometry measures titles and cues with these metrics.
const editor = '.cloudcanvas-ui-graph[data-organic-editing]';
const map = editor + '[data-layout=organic]';
const node = map + ' .cloudcanvas-ui-graph-node';
const cue = '[data-graph-activities]';

export const UI_ORGANIC_CSS = `
${map} {
  --graph-hub-rule: color-mix(in srgb, var(--cc-accent, #38bdf8) 50%, var(--graph-rule));
  --graph-cue-ink: color-mix(in srgb, var(--graph-ink) 78%, var(--graph-canvas));
  --graph-paper-size: 28px 28px;
  --graph-paper-dots: radial-gradient(circle, color-mix(in srgb, var(--graph-ink) 8%, transparent) .8px, transparent 1px);
}
${node} {
  --graph-aura: color-mix(in srgb, var(--graph-branch) 12%, var(--graph-canvas));
  color: var(--graph-ink); font-size: var(--graph-topic-size, .9375rem); line-height: 1.25;
  grid-template-columns: minmax(0, 1fr); grid-template-rows: auto;
  padding: var(--graph-topic-padding, 4px 9px); gap: 3px;
}
${node}[data-depth="1"] { font-size: var(--graph-branch-size, 1.0625rem); }
${map} :is(.cloudcanvas-ui-graph-center, .cloudcanvas-ui-graph-node[data-depth="0"]) {
  font-size: var(--graph-hub-size, 1.25rem); line-height: 1.25; padding: var(--graph-hub-padding, 8px 20px); text-align: center;
  border: 1.5px solid var(--graph-hub-rule);
  background: var(--graph-wash);
}
${node}[data-shape=plain] {
  background: transparent; border: none; border-bottom: 1.5px solid var(--graph-branch); box-shadow: none;
}
${node}:is(.is-selected,:focus-visible) {
  background: var(--graph-aura);
  box-shadow: 0 0 0 var(--cc-focus-ring-width, 2px) var(--graph-branch), 0 0 0 var(--graph-aura-width, 5px) var(--graph-aura);
}
${node}[data-shape=plain]:is(.is-selected,:focus-visible) { border-radius: var(--graph-topic-radius, 8px); }
${node}:not([data-depth="0"]):hover { background: var(--graph-aura); }
${node}:focus-visible { outline: 2px solid var(--cc-accent, #38bdf8); outline-offset: 3px; }
${node}.is-dim { opacity: .91; }
${node}.is-dragging { opacity: .62; }
${node} .cloudcanvas-ui-graph-node-label { text-wrap: balance; }
${node}.is-selected .cloudcanvas-ui-graph-node-label { padding-inline-end: 0; }
${node} .cloudcanvas-ui-graph-more { display: none; }
${node} .cloudcanvas-ui-graph-node-meta {
  gap: 5px; font-size: var(--graph-cue-size, max(.8125rem, min(.875rem, calc(10px / var(--graph-k, 1)))));
  font-variant-numeric: tabular-nums; color: var(--graph-cue-ink);
}
${node}[data-depth="0"] .cloudcanvas-ui-graph-node-meta { justify-content: center; }
${node}[data-cues=none] .cloudcanvas-ui-graph-node-meta { display: none; }
${node}[data-cues=dot] { padding-inline-start: 23px; }
${node}[data-cues=dot] .cloudcanvas-ui-graph-node-meta { position: absolute; inset-inline-start: 9px; top: 50%; translate: 0 -50%; }
${node} .cloudcanvas-ui-graph-status:not([hidden]) {
  background: var(--graph-status, var(--graph-branch)); border: 0; border-radius: var(--cc-radius-pill, 50%);
  width: 8px; height: 8px; max-width: none; padding: 0; font-size: 0;
}
${node} .cloudcanvas-ui-graph-toggle:not([hidden]), ${editor} ${cue} {
  position: relative; display: inline-flex; box-sizing: border-box; flex: none;
  align-items: center; justify-content: center; padding: 0 var(--graph-cue-space, 5px); gap: 4px; cursor: pointer;
  min-width: 32px; min-height: 21px; border-radius: var(--cc-radius-pill, 999px);
  color: inherit; border: 1px solid transparent;
  --graph-cue-fill: color-mix(in srgb, var(--graph-branch) 11%, var(--graph-canvas));
  background: var(--graph-cue-fill);
}
${node} .cloudcanvas-ui-graph-toggle:not([hidden]) { margin: 0; }
${node}[aria-expanded=true] .cloudcanvas-ui-graph-toggle::before { rotate: 135deg; }
${node}[aria-expanded=false] .cloudcanvas-ui-graph-toggle,
${node} :is(.cloudcanvas-ui-graph-toggle, ${cue}):hover, ${node} ${cue}[data-open=true] { border-color: var(--graph-branch); }
${editor} ${cue}::before { content: '◷'; font-size: var(--graph-clock-size, 1.15em); line-height: 1; }
${editor} ${cue}::after {
  content: ''; position: absolute; top: 50%; left: 50%; translate: -50% -50%;
  width: 100%; height: min(34px, calc(24px / var(--graph-k, 1)));
}
${map} .cloudcanvas-ui-graph-edge.is-related { stroke: var(--cc-text-muted, #94a3b8); stroke-dasharray: 6 5; }
${map} .cloudcanvas-ui-graph-edge.is-cross {
  stroke: var(--cc-text-muted, #94a3b8); stroke-dasharray: 2 4; stroke-linecap: round; stroke-width: 2;
}
${map} .cloudcanvas-ui-graph-edge.is-dim { opacity: .72; }
${map} .cloudcanvas-ui-graph-edge.is-tapered { stroke: none; }
${map} .cloudcanvas-ui-graph-edge-label.is-dim { opacity: .91; }
${map} .cloudcanvas-ui-graph-edge-label-text { fill: var(--graph-ink); }
@media (pointer: coarse) {
  ${node} :is(.cloudcanvas-ui-graph-toggle, ${cue}):not([hidden]) { min-width: 55px; }
  ${editor} ${cue}::after { height: min(55px, calc(44px / var(--graph-k, 1))); }
}
@media (forced-colors: active) {
  ${node}.is-selected { border: 3px solid Highlight; }
  ${map} .cloudcanvas-ui-graph-edge.is-tapered { fill: CanvasText; }
}
`;
