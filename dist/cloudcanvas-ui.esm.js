/*!
 * CloudCanvas lib v0.9.0 - CloudCanvas plugins: every add-on, the UI kit and the widgets, one entry each
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 * MIT License. https://github.com/CloudsEcosys/cloudcanvas-lib#readme
 */

// plugins/css/announce.js
var LIVE_REGION_CSS = `/* ------------------ UTILITY ------------------ */

/* Announcement target for assistive technology: in the accessibility tree,
   out of the visual one. */
.cloudcanvas-live-region {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

`;

// ui/css/controls.js
var UI_CONTROLS_CSS = `${LIVE_REGION_CSS}/* ------------------ UI KIT: CONTROLS ------------------ */

.cloudcanvas-ui-button {
  min-height: var(--cc-control-min, 28px);
  padding: var(--cc-space-1, 4px) var(--cc-space-3, 12px);
  font: inherit;
  font-size: var(--cc-type-md, 13px);
  color: var(--cc-btn-text, #7dd3fc);
  background: var(--cc-btn-bg, rgba(56, 189, 248, 0.12));
  border: 1px solid var(--cc-btn-border, rgba(56, 189, 248, 0.35));
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-button:hover:not(:disabled):not([aria-disabled="true"]) { background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)); }
.cloudcanvas-ui-button.is-primary { color: var(--cc-ui-on-accent, #0f172a); background: var(--cc-accent, #38bdf8); }
/* A danger button keeps the page's ink and says so by its border: the tone's colour is not one ink that clears 4.5:1 on both the dark and the light page. */
.cloudcanvas-ui-button.is-danger { color: var(--cc-text, #e2e8f0); border-color: var(--cc-tone-danger, #f87171); border-width: 2px; font-weight: var(--cc-weight-semibold, 600); }
/* Off is unavailable for now: drawn as disabled is, and still there to be focused and read. */
.cloudcanvas-ui-button:disabled, .cloudcanvas-ui-button[aria-disabled="true"] { opacity: 0.5; cursor: not-allowed; }
.cloudcanvas-ui-field {
  box-sizing: border-box;
  min-height: var(--cc-control-min, 28px);
  padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px);
  font: inherit;
  font-size: var(--cc-type-md, 13px);
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-input-bg, rgba(255, 255, 255, 0.06));
  border: 1px solid var(--cc-input-border, rgba(255, 255, 255, 0.16));
  border-radius: var(--cc-radius-sm, 6px);
}
:is(.cloudcanvas-ui-button, .cloudcanvas-ui-field, .cloudcanvas-ui-splitter, .cloudcanvas-ui-results-option,
  .cloudcanvas-ui-dialog-panel, .cloudcanvas-ui-kanban-card, .cloudcanvas-ui-kanban-label[data-ui-id], .cloudcanvas-ui-calendar-day, .cloudcanvas-ui-calendar-day-head,
  .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-calendar-more, .cloudcanvas-ui-calendar-scroller, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-timeline-group-label, .cloudcanvas-ui-graph-node,
  .cloudcanvas-ui-breadcrumbs-open, .cloudcanvas-ui-tree-row, .cloudcanvas-ui-chips-toggle, .cloudcanvas-ui-chips-remove,
  .cloudcanvas-ui-navbar-link):focus-visible {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: var(--cc-focus-ring-offset, 2px);
}
/* Its parent clips what is drawn outside it, so the hour grid wears the ring inside. */
.cloudcanvas-ui-calendar-scroller:focus-visible { outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px)); }
.cloudcanvas-ui-dialog, .cloudcanvas-ui-tabs, .cloudcanvas-ui-results, .cloudcanvas-ui-status, .cloudcanvas-ui-toasts,
.cloudcanvas-ui-composer, .cloudcanvas-ui-voice, .cloudcanvas-ui-markdown, .cloudcanvas-ui-breadcrumbs, .cloudcanvas-ui-tree,
.cloudcanvas-ui-progress, .cloudcanvas-ui-chips, .cloudcanvas-ui-navbar, .cloudcanvas-ui-empty, .cloudcanvas-ui-menu-panel {
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  color: var(--cc-text, #e2e8f0);
}
[class^="cloudcanvas-ui-"][hidden], [class*=" cloudcanvas-ui-"][hidden] { display: none; }
.cloudcanvas-ui-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

/* Centred by its own margin: a host that resets every margin takes the browser's away. One that is not modal stands above the toasts. */
.cloudcanvas-ui-dialog {
  z-index: var(--cc-z-ui-dialog, 1350);
  width: min(var(--cc-ui-dialog-width, 36rem), calc(100vw - 2rem));
  max-height: calc(100dvh - 2rem);
  margin: auto;
  padding: 0;
  background: transparent;
  border: 0;
  overflow: visible;
}
.cloudcanvas-ui-dialog::backdrop { background: var(--cc-ui-backdrop, rgba(2, 6, 23, 0.6)); }
.cloudcanvas-ui-dialog.is-modal:not([open]) { display: none; }
.cloudcanvas-ui-dialog-panel {
  display: grid;
  gap: var(--cc-space-3, 12px);
  max-height: calc(100dvh - 2rem);
  overflow: auto;
  padding: var(--cc-space-4, 16px);
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.09));
  backdrop-filter: blur(var(--cc-card-blur, 12px));
}
.cloudcanvas-ui-dialog-header { display: flex; align-items: center; justify-content: space-between; gap: var(--cc-space-2, 8px); }
.cloudcanvas-ui-dialog-title { margin: 0; font-size: var(--cc-type-lg, 15px); font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-dialog-description { margin: 0; color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-dialog-body { min-width: 0; }

/* A drawer's place and size are the host's; the sheet says where it folds to: its control's aim, or its own top edge. */
.cloudcanvas-ui-drawer { transform-origin: var(--drawer-origin-x, 50%) var(--drawer-origin-y, 0%); }

.cloudcanvas-ui-splitter { flex: none; position: relative; min-width: 8px; min-height: 8px; touch-action: none; cursor: col-resize; }
.cloudcanvas-ui-splitter[aria-orientation="horizontal"] { cursor: row-resize; }
.cloudcanvas-ui-splitter::before {
  content: "";
  position: absolute;
  inset: 0;
  margin: auto;
  width: 2px;
  background: var(--cc-card-border, rgba(255, 255, 255, 0.1));
}
.cloudcanvas-ui-splitter[aria-orientation="horizontal"]::before { width: auto; height: 2px; }
.cloudcanvas-ui-splitter:hover::before, .cloudcanvas-ui-splitter.is-dragging::before { background: var(--cc-accent, #38bdf8); }

.cloudcanvas-ui-results-list { display: grid; gap: 2px; }
.cloudcanvas-ui-results-option {
  display: grid;
  padding: var(--cc-space-2, 8px);
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
/* The wash is the highlight's. In a list of one that is also the option aria-selected names; in a list of many, aria-selected is a pick, drawn by its mark. */
.cloudcanvas-ui-results-option:is(.is-highlighted, :hover) { background: var(--cc-ui-selected, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22))); }
.cloudcanvas-ui-results-detail { font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }
/* A mark or a count takes a column of its own either side of the words; an option with neither keeps the one column it had. */
.cloudcanvas-ui-results-option:is(.is-pickable, .is-counted) { grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; }
.cloudcanvas-ui-results-option:is(.is-pickable, .is-counted) > :is(.cloudcanvas-ui-results-label, .cloudcanvas-ui-results-detail) { grid-column: 2; }
.cloudcanvas-ui-results-mark { display: inline-flex; width: 1em; grid-column: 1; grid-row: 1 / span 2; margin-inline-end: var(--cc-space-2, 8px); }
.cloudcanvas-ui-results-mark > .cloudcanvas-ui-icon { width: 1em; height: 1em; }
.cloudcanvas-ui-results-option[aria-selected="false"] > .cloudcanvas-ui-results-mark { visibility: hidden; }
.cloudcanvas-ui-results-count {
  grid-column: 3;
  grid-row: 1 / span 2;
  margin-inline-start: var(--cc-space-2, 8px);
  font-size: var(--cc-type-xs, 11px);
  font-variant-numeric: tabular-nums;
  color: var(--cc-text-muted, #94a3b8);
}
.cloudcanvas-ui-results-group { display: grid; gap: 2px; }
.cloudcanvas-ui-results-heading {
  padding: var(--cc-space-2, 8px) var(--cc-space-2, 8px) var(--cc-space-1, 4px);
  font-size: var(--cc-type-xs, 11px);
  font-weight: var(--cc-weight-semibold, 600);
  color: var(--cc-text-muted, #94a3b8);
}
.cloudcanvas-ui-results-empty { margin: 0; padding: var(--cc-space-2, 8px); color: var(--cc-text-muted, #94a3b8); }

.cloudcanvas-ui-status { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cc-space-2, 8px); }
.cloudcanvas-ui-status-message { color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-status[data-status="error"] .cloudcanvas-ui-status-label { color: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-status[data-status="unavailable"] .cloudcanvas-ui-status-label { color: var(--cc-tone-warning, #eab308); }

/* Held off each edge by a token of its own, and by nothing else: no margin a host gives its sections moves it. */
.cloudcanvas-ui-toasts {
  position: fixed;
  inset: auto var(--cc-ui-toast-inset-right, var(--cc-space-3, 12px)) var(--cc-ui-toast-inset-bottom, var(--cc-ui-toast-offset, 16px)) var(--cc-ui-toast-inset-left, var(--cc-space-3, 12px));
  z-index: var(--cc-z-ui-toast, 1300);
  display: grid;
  justify-items: center;
  margin: 0;
  gap: var(--cc-space-2, 8px);
  pointer-events: none;
}
.cloudcanvas-ui-toast {
  display: flex;
  align-items: center;
  gap: var(--cc-space-2, 8px);
  max-width: min(32rem, 100%);
  padding: var(--cc-space-2, 8px) var(--cc-space-3, 12px);
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-left: 4px solid var(--cc-tone-info, #38bdf8);
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.09));
  pointer-events: auto;
}
.cloudcanvas-ui-toast[data-tone="success"] { border-left-color: var(--cc-tone-success, #22c55e); }
.cloudcanvas-ui-toast[data-tone="warning"] { border-left-color: var(--cc-tone-warning, #eab308); }
.cloudcanvas-ui-toast[data-tone="danger"] { border-left-color: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-toast-message { flex: 1; }

.cloudcanvas-ui-composer { display: grid; gap: var(--cc-space-2, 8px); }
.cloudcanvas-ui-composer-input { width: 100%; min-height: 4.5rem; resize: vertical; }
.cloudcanvas-ui-composer-actions { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: flex-end; gap: var(--cc-space-2, 8px); }
.cloudcanvas-ui-composer-voice { margin-right: auto; }
.cloudcanvas-ui-composer.is-pending .cloudcanvas-ui-composer-input { opacity: 0.7; }

.cloudcanvas-ui-voice { display: grid; gap: var(--cc-space-2, 8px); justify-items: start; }
.cloudcanvas-ui-voice.is-listening .cloudcanvas-ui-voice-mic { color: var(--cc-ui-on-accent, #0f172a); background: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-voice-consent, .cloudcanvas-ui-voice-review { display: flex; flex-wrap: wrap; gap: var(--cc-space-2, 8px); align-items: center; }
.cloudcanvas-ui-voice-consent-text { flex-basis: 100%; margin: 0; font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-voice-status { margin: 0; font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-voice-status:empty { display: none; }
.cloudcanvas-ui-voice-preview { flex-basis: 100%; min-height: 3rem; }

.cloudcanvas-ui-markdown { line-height: 1.5; overflow-wrap: anywhere; }
.cloudcanvas-ui-markdown :is(p, ul, ol, blockquote, pre) { margin: 0 0 var(--cc-space-2, 8px); }
.cloudcanvas-ui-markdown :is(h1, h2, h3, h4, h5, h6) { margin: var(--cc-space-3, 12px) 0 var(--cc-space-1, 4px); font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-markdown :is(ul, ol) { padding-left: var(--cc-space-4, 16px); }
.cloudcanvas-ui-markdown blockquote {
  padding: 0 var(--cc-space-3, 12px);
  color: var(--cc-text-muted, #94a3b8);
  border-left: 3px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
}
.cloudcanvas-ui-markdown :is(code, pre) { font-family: var(--cc-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace); font-size: var(--cc-type-sm, 12px); }
.cloudcanvas-ui-markdown pre { padding: var(--cc-space-2, 8px); overflow-x: auto; background: var(--cc-input-bg, rgba(255, 255, 255, 0.06)); border-radius: var(--cc-radius-sm, 6px); }
.cloudcanvas-ui-markdown a { color: var(--cc-accent, #38bdf8); }
.cloudcanvas-ui-markdown-task-item { list-style: none; }
.cloudcanvas-ui-markdown-mention { color: var(--cc-accent, #38bdf8); font-weight: var(--cc-weight-medium, 500); }
.cloudcanvas-ui-markdown-math { margin: 0 0 var(--cc-space-2, 8px); overflow-x: auto; }
/* Maths is set in a font with a MATH table, the system's own: without one a matrix's brackets do not stretch and a sum is no larger than its terms. The stack names such fonts on Windows, macOS and Linux before the platform's math family. */
math.cloudcanvas-ui-math { font-family: var(--cc-ui-font-math, "Latin Modern Math", "STIX Two Math", "Cambria Math", "Noto Sans Math", "DejaVu Math TeX Gyre", math); }
/* Temml's sheet makes every <math> inline-flex and its block one display: block; Chromium lays maths out only as block math. A browser that does not know the value drops the line and Temml's block stands. */
math.cloudcanvas-ui-math[display="block"] { display: block math; }
/* TeX that could not be read keeps the page's ink and ground (the browser's own is a red box on pale yellow), marked by a line in the danger tone, as a danger button is. */
math.cloudcanvas-ui-math merror { background: transparent; border: 0; text-decoration: underline wavy var(--cc-tone-danger, #f87171); }

.cloudcanvas-ui-breadcrumbs { font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-breadcrumbs-list { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cc-space-1, 4px); margin: 0; padding: 0; list-style: none; }
.cloudcanvas-ui-breadcrumbs-item { position: relative; display: inline-flex; align-items: center; gap: var(--cc-space-1, 4px); min-width: 0; overflow-wrap: anywhere; }
.cloudcanvas-ui-breadcrumbs-item + .cloudcanvas-ui-breadcrumbs-item::before {
  content: "";
  flex: none;
  width: 0.4em;
  height: 0.4em;
  border-top: 1px solid var(--cc-text-muted, #94a3b8);
  border-right: 1px solid var(--cc-text-muted, #94a3b8);
  transform: rotate(45deg);
}
.cloudcanvas-ui-breadcrumbs-open {
  padding: 0 var(--cc-space-1, 4px);
  font: inherit;
  color: var(--cc-accent, #38bdf8);
  background: transparent;
  border: 0;
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-breadcrumbs-open:hover { text-decoration: underline; }
.cloudcanvas-ui-breadcrumbs-item[aria-current="page"] { color: var(--cc-text, #e2e8f0); font-weight: var(--cc-weight-semibold, 600); }

.cloudcanvas-ui-badge {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 var(--cc-space-1, 4px);
  font: inherit;
  font-size: var(--cc-type-xs, 11px);
  font-weight: var(--cc-weight-semibold, 600);
  line-height: 1;
  color: var(--cc-ui-on-accent, #0f172a);
  background: var(--cc-accent, #38bdf8);
  border-radius: var(--cc-radius-pill, 9999px);
  box-sizing: border-box;
}
.cloudcanvas-ui-badge.is-dot {
  min-width: 0.5rem;
  width: 0.5rem;
  height: 0.5rem;
  padding: 0;
}
.cloudcanvas-ui-badge[data-tone="danger"] { background: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-badge[data-tone="warning"] { background: var(--cc-tone-warning, #eab308); }
.cloudcanvas-ui-badge[data-tone="success"] { background: var(--cc-tone-success, #22c55e); }
/* A flag is its SVG: the box keeps only the tone, stands in front of what it is planted on, and rises by what a host gives it. */
.cloudcanvas-ui-badge[data-shape="flag"] {
  z-index: var(--cc-z-ui-raised, 2);
  width: auto;
  min-width: 0;
  height: auto;
  padding: 0;
  color: var(--cc-accent, #38bdf8);
  background: transparent;
  border-radius: 0;
  transform: translateY(calc(-1 * var(--cc-ui-flag-rise, 0px)));
}
.cloudcanvas-ui-badge[data-shape="flag"][data-tone="danger"] { color: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-badge[data-shape="flag"][data-tone="warning"] { color: var(--cc-tone-warning, #eab308); }
.cloudcanvas-ui-badge[data-shape="flag"][data-tone="success"] { color: var(--cc-tone-success, #22c55e); }
.cloudcanvas-ui-badge-flag { display: block; flex: none; overflow: visible; filter: drop-shadow(0 1px 1px var(--cc-ui-flag-shadow, rgba(2, 6, 23, 0.4))); }
.cloudcanvas-ui-badge-flag-pennant { fill: currentColor; }
.cloudcanvas-ui-badge-flag-staff { fill: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-badge-flag-lit { fill: var(--cc-ui-flag-light, #ffffff); stop-color: var(--cc-ui-flag-light, #ffffff); }
.cloudcanvas-ui-badge-flag-shaded { fill: var(--cc-ui-flag-shade, #020617); stop-color: var(--cc-ui-flag-shade, #020617); }
.cloudcanvas-ui-badge-flag-figure { fill: var(--cc-ui-on-accent, #0f172a); font-variant-numeric: tabular-nums; text-anchor: middle; }

/* One column as wide as the tree, whatever its rows hold: a label the tree has no room for ends in an ellipsis (and is said whole in its row's title), it does not widen the tree. */
.cloudcanvas-ui-tree { display: grid; grid-template-columns: minmax(0, 1fr); gap: 2px; }
.cloudcanvas-ui-tree-row {
  display: flex;
  align-items: center;
  gap: var(--cc-space-1, 4px);
  width: 100%;
  min-height: var(--cc-control-min, 28px);
  padding: 0 var(--cc-space-2, 8px);
  font: inherit;
  text-align: left;
  color: inherit;
  background: transparent;
  border: 0;
  border-left: 3px solid transparent;
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-tree-row:hover, .cloudcanvas-ui-tree-row[aria-selected="true"] { background: var(--cc-ui-selected, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22))); }
.cloudcanvas-ui-tree-row[aria-selected="true"] { font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-tree-indent { flex: none; width: calc(var(--tree-level, 0) * var(--cc-space-4, 16px)); }
.cloudcanvas-ui-tree-twisty { flex: none; display: inline-grid; place-items: center; width: 1.25em; height: 1.25em; visibility: hidden; }
.cloudcanvas-ui-tree-twisty::before {
  content: "";
  width: 0.4em;
  height: 0.4em;
  border-top: 1px solid var(--cc-text-muted, #94a3b8);
  border-right: 1px solid var(--cc-text-muted, #94a3b8);
  transform: rotate(45deg);
}
.cloudcanvas-ui-tree-row[aria-expanded] .cloudcanvas-ui-tree-twisty { visibility: visible; }
.cloudcanvas-ui-tree-row[aria-expanded="true"] .cloudcanvas-ui-tree-twisty::before { transform: rotate(135deg); }
.cloudcanvas-ui-tree-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cloudcanvas-ui-tree-count { flex: none; font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-tree-row > .cloudcanvas-ui-badge { flex: none; }
.cloudcanvas-ui-tree[data-movable] .cloudcanvas-ui-tree-row { cursor: grab; }
.cloudcanvas-ui-tree.is-drag-active { cursor: grabbing; }
.cloudcanvas-ui-tree-row.is-dragging { pointer-events: none; opacity: 0.6; }
.cloudcanvas-ui-tree-row.is-drop-target { outline: 2px dashed var(--cc-ui-drop, var(--cc-accent, #38bdf8)); outline-offset: -2px; }
.cloudcanvas-ui-tree-row.is-unmatched { opacity: 0.45; }
/* What a search that found nothing says, beside the rows: a polite live region, in the words the tree holds; empty, it takes no room. */
.cloudcanvas-ui-tree-status:empty { padding: 0; }
.cloudcanvas-ui-tree-status { margin: 0; padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px); font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif); font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); }

.cloudcanvas-ui-progress { display: grid; gap: var(--cc-space-1, 4px); }
.cloudcanvas-ui-progress-label { font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-progress-bar { width: 100%; height: 0.5rem; accent-color: var(--cc-accent, #38bdf8); }
.cloudcanvas-ui-spinner { display: inline-flex; align-items: center; color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-spinner-ring { animation: cloudcanvas-ui-spin 0.85s linear infinite; }
@keyframes cloudcanvas-ui-spin { to { transform: rotate(360deg); } }
/* Slowed rather than stopped, as the widget kit's spinner is: a frozen ring says the opposite of "still working". */
@media (prefers-reduced-motion: reduce) {
  .cloudcanvas-ui-spinner-ring { animation-duration: 6s; }
}
.cloudcanvas-ui-sticky-scroll { position: relative; display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; }
.cloudcanvas-ui-sticky-scroll-viewport { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
.cloudcanvas-ui-sticky-scroll-jump {
  position: absolute;
  right: var(--cc-space-4, 16px);
  bottom: var(--cc-space-3, 12px);
  z-index: var(--cc-z-ui-raised, 2);
  border-radius: var(--cc-radius-pill, 9999px);
  box-shadow: var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4));
}

.cloudcanvas-ui-chips { display: flex; flex-wrap: wrap; gap: var(--cc-space-1, 4px); }
.cloudcanvas-ui-chips-chip {
  display: inline-flex;
  align-items: stretch;
  max-width: 100%;
  font-size: var(--cc-type-sm, 12px);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-sm, 6px);
}
.cloudcanvas-ui-chips-chip[data-tone] { border-left-width: 3px; }
.cloudcanvas-ui-chips-toggle, .cloudcanvas-ui-chips-label, .cloudcanvas-ui-chips-remove {
  display: inline-flex;
  align-items: center;
  min-height: var(--cc-control-min, 28px);
  padding: 0 var(--cc-space-2, 8px);
  font: inherit;
  color: inherit;
  background: transparent;
  border: 0;
}
.cloudcanvas-ui-chips-toggle, .cloudcanvas-ui-chips-remove { cursor: pointer; }
.cloudcanvas-ui-chips-toggle:hover, .cloudcanvas-ui-chips-remove:hover { background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)); }
.cloudcanvas-ui-chips-toggle[aria-pressed="true"] {
  font-weight: var(--cc-weight-semibold, 600);
  background: var(--cc-ui-selected, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)));
}
.cloudcanvas-ui-chips-remove { padding: 0 var(--cc-space-1, 4px); color: var(--cc-text-muted, #94a3b8); }

.cloudcanvas-ui-navbar-list {
  display: flex;
  gap: var(--cc-space-1, 4px);
  margin: 0;
  padding: 0;
  padding-top: var(--cc-ui-flag-rise, 0px);
  overflow-x: auto;
  list-style: none;
}
.cloudcanvas-ui-navbar-item { flex: none; }
.cloudcanvas-ui-navbar-icon { display: inline-flex; flex: none; }
/* A kit icon is as large as the text beside it and drawn in that text's colour, so what recolours the text recolours it. */
.cloudcanvas-ui-icon { flex: none; width: 1.25em; height: 1.25em; }
.cloudcanvas-ui-navbar-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--cc-space-1, 4px);
  width: 100%;
  min-height: var(--cc-control-min, 28px);
  padding: var(--cc-space-1, 4px) var(--cc-space-3, 12px);
  font: inherit;
  color: var(--cc-text-muted, #94a3b8);
  background: transparent;
  border: 0;
  border-bottom: 2px solid transparent;
  cursor: pointer;
}
.cloudcanvas-ui-navbar-link:hover { color: var(--cc-text, #e2e8f0); }
.cloudcanvas-ui-navbar-link[aria-current="page"] {
  font-weight: var(--cc-weight-semibold, 600);
  color: var(--cc-text, #e2e8f0);
  border-bottom-color: var(--cc-accent, #38bdf8);
}
.cloudcanvas-ui-navbar[data-placement="bottom"] .cloudcanvas-ui-navbar-list { gap: 0; overflow-x: visible; }
.cloudcanvas-ui-navbar[data-placement="bottom"] .cloudcanvas-ui-navbar-item { flex: 1; min-width: 0; }
.cloudcanvas-ui-navbar[data-placement="bottom"] .cloudcanvas-ui-navbar-link { border-bottom: 0; border-top: 2px solid transparent; }
.cloudcanvas-ui-navbar[data-placement="bottom"] .cloudcanvas-ui-navbar-link[aria-current="page"] { border-top-color: var(--cc-accent, #38bdf8); }

.cloudcanvas-ui-empty { display: grid; justify-items: center; gap: var(--cc-space-2, 8px); padding: var(--cc-space-4, 16px); text-align: center; }
/* The icon is a graphic, told by its tone: muted for nothing and for loading, the info tone for what needs something first, the danger tone for what failed. */
.cloudcanvas-ui-empty-icon { display: inline-flex; color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-empty-icon > .cloudcanvas-ui-icon { width: 2.5rem; height: 2.5rem; }
.cloudcanvas-ui-empty[data-kind="locked"] .cloudcanvas-ui-empty-icon { color: var(--cc-tone-info, #38bdf8); }
.cloudcanvas-ui-empty[data-kind="error"] .cloudcanvas-ui-empty-icon { color: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-empty-title { margin: 0; font-size: var(--cc-type-lg, 15px); font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-empty-body { margin: 0; color: var(--cc-text-muted, #94a3b8); }

.cloudcanvas-ui-combobox {
  position: absolute;
  z-index: var(--cc-z-ui-raised, 2);
  display: flex;
  flex-direction: column;
  max-width: min(24rem, calc(100vw - 2rem));
  max-height: 16rem;
  overflow: hidden;
  padding: var(--cc-space-1, 4px);
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.09));
  backdrop-filter: blur(var(--cc-card-blur, 12px));
}
/* The list is what scrolls, not the popup around it: the field controls the list (aria-controls), the one scroller a keyboard need not reach, since the field is operated through aria-activedescendant. The popup's max-height, the kit's or a host's, is what the list gives way to. */
.cloudcanvas-ui-combobox > .cloudcanvas-ui-results { display: flex; flex-direction: column; min-height: 0; }
.cloudcanvas-ui-combobox .cloudcanvas-ui-results-list { min-height: 0; overflow: auto; }

@media (pointer: coarse) {
  :is(.cloudcanvas-ui-button, .cloudcanvas-ui-field, .cloudcanvas-ui-breadcrumbs-open,
    .cloudcanvas-ui-tree-row, .cloudcanvas-ui-chips-toggle, .cloudcanvas-ui-chips-remove, .cloudcanvas-ui-navbar-link) { min-height: var(--cc-control-min-coarse, 44px); }
  /* A toast's controls say so themselves, whatever a host does to its buttons. */
  .cloudcanvas-ui-toast :is(.cloudcanvas-ui-toast-action, .cloudcanvas-ui-toast-dismiss) { min-width: var(--cc-control-min-coarse, 44px); min-height: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-splitter { min-width: 20px; min-height: 20px; }
}
@media (max-width: 40rem) {
  .cloudcanvas-ui-dialog { width: 100vw; max-width: 100vw; margin: auto 0 0; }
  .cloudcanvas-ui-dialog-panel { border-radius: var(--cc-radius-md, 10px) var(--cc-radius-md, 10px) 0 0; }
}
`;

// ui/css/scope-picker.js
var UI_SCOPE_PICKER_CSS = `
.cloudcanvas-ui-scope-bar, .cloudcanvas-ui-scope-summary, .cloudcanvas-ui-scope-stack {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--cc-space-1, 4px);
  min-width: 0;
  max-width: 100%;
}
.cloudcanvas-ui-scope-bar, .cloudcanvas-ui-scope-panel {
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  color: var(--cc-text, #e2e8f0);
  font-size: var(--cc-type-md, 13px);
}
.cloudcanvas-ui-scope-trigger, .cloudcanvas-ui-scope-reset {
  display: inline-flex;
  align-items: center;
  gap: var(--cc-space-2, 8px);
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
}
.cloudcanvas-ui-scope-trigger { font-weight: var(--cc-weight-semibold, 600); color: var(--cc-text, #e2e8f0); }
.cloudcanvas-ui-scope-path {
  display: flex;
  flex: 0 1 auto;
  min-width: 0;
  max-width: min(100%, 24rem);
  gap: 2px;
}
.cloudcanvas-ui-scope-step {
  min-width: 0;
  max-width: 13rem;
  padding-inline: var(--cc-space-2, 8px);
  border-color: transparent;
  border-radius: 0;
  color: var(--cc-text, #e2e8f0);
  font-size: var(--cc-type-sm, 12px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cloudcanvas-ui-scope-step:first-child { border-start-start-radius: var(--cc-radius-sm, 6px); border-end-start-radius: var(--cc-radius-sm, 6px); }
.cloudcanvas-ui-scope-step:last-child { border-start-end-radius: var(--cc-radius-sm, 6px); border-end-end-radius: var(--cc-radius-sm, 6px); }
.cloudcanvas-ui-scope-step[aria-current] {
  font-weight: var(--cc-weight-semibold, 600);
  background: var(--cc-ui-selected, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)));
}
.cloudcanvas-ui-scope-step:is(.is-thin, .is-forward) {
  flex: 0 0 1.55rem;
  padding-inline: 0;
  font-size: var(--cc-type-lg, 15px);
  color: var(--cc-text-muted, #94a3b8);
  background: var(--cc-input-bg, rgba(255, 255, 255, 0.06));
}
.cloudcanvas-ui-scope-stack { flex-wrap: nowrap; }
.cloudcanvas-ui-scope-stack .cloudcanvas-ui-chips {
  min-width: 0;
  max-height: 8rem;
  overflow: auto;
  overscroll-behavior: contain;
}
.cloudcanvas-ui-scope-stack .cloudcanvas-ui-chips-chip {
  min-width: 0;
  box-sizing: border-box;
  background: var(--cc-input-bg, rgba(255, 255, 255, 0.06));
}
.cloudcanvas-ui-scope-stack .cloudcanvas-ui-chips-label {
  display: block;
  min-width: 0;
  max-width: 11rem;
  align-content: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cloudcanvas-ui-scope-stack .cloudcanvas-ui-chips-remove {
  justify-content: center;
  flex: none;
  min-width: 1.75rem;
  font-size: var(--cc-type-lg, 15px);
  color: var(--cc-text, #e2e8f0);
}
.cloudcanvas-ui-scope-more, .cloudcanvas-ui-scope-clear, .cloudcanvas-ui-scope-reset {
  flex: none;
  padding-inline: var(--cc-space-2, 8px);
  background: transparent;
  border-color: transparent;
}
.cloudcanvas-ui-scope-indicator {
  font-size: var(--cc-type-sm, 12px);
  color: var(--cc-text, #e2e8f0);
  overflow-wrap: anywhere;
}

/* Only the list scrolls during navigation. The field and settings keep their place. */
.cloudcanvas-ui-popover:has(> .cloudcanvas-ui-scope-panel) {
  display: flex;
  flex-direction: column;
  width: min(29rem, calc(100vw - 1rem));
  background: var(--cc-ui-surface, var(--cc-card-bg, #172235));
  backdrop-filter: blur(var(--cc-card-blur, 12px));
}
.cloudcanvas-ui-scope-panel {
  --scope-row: max(2.125rem, var(--cc-control-min, 28px));
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  gap: var(--cc-space-2, 8px);
}
.cloudcanvas-ui-scope-search {
  display: flex;
  align-items: center;
  gap: var(--cc-space-2, 8px);
  color: var(--cc-text-muted, #94a3b8);
}
.cloudcanvas-ui-scope-search .cloudcanvas-ui-field { min-width: 0; flex: 1; min-height: var(--scope-row); }
.cloudcanvas-ui-scope-search .cloudcanvas-ui-field::placeholder { color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-scope-apply { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: start; }
.cloudcanvas-ui-scope-summary { flex: none; max-height: 24dvh; overflow: auto; overscroll-behavior: contain; }
.cloudcanvas-ui-scope-summary:not(:has(> :not([hidden]))) { display: none; }
.cloudcanvas-ui-scope-frame {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: min(4rem, 20dvh);
  max-height: calc(7 * var(--scope-row) + 4rem);
}
.cloudcanvas-ui-scope-browse {
  overflow: auto;
  overflow-anchor: none;
  overscroll-behavior: contain;
  scroll-behavior: smooth;
  scroll-padding-block: var(--scope-row);
  scrollbar-width: thin;
}
.cloudcanvas-ui-scope-frame::before, .cloudcanvas-ui-scope-frame::after {
  content: "";
  position: absolute;
  inset-inline: 0;
  height: min(45%, calc(3 * var(--scope-row)));
  pointer-events: none;
  opacity: 0;
  transition: opacity 160ms ease-out;
  --scope-edge: var(--cc-ui-scope-fade, var(--cc-ui-surface, var(--cc-card-bg, #172235)));
  --scope-soft: color-mix(in srgb, var(--scope-edge) 18%, transparent);
  background: linear-gradient(to bottom, var(--scope-edge), var(--scope-soft) var(--cc-space-3, 12px), transparent);
}
.cloudcanvas-ui-scope-frame::before { top: 0; }
.cloudcanvas-ui-scope-frame::after { bottom: 0; transform: scaleY(-1); }
.cloudcanvas-ui-scope-frame.is-above::before, .cloudcanvas-ui-scope-frame.is-below::after { opacity: 1; }
.cloudcanvas-ui-scope-browse :is(.is-match, :focus-visible, [aria-selected="true"]) {
  position: relative;
  z-index: var(--cc-z-ui-raised, 2);
}
.cloudcanvas-ui-scope-heading, .cloudcanvas-ui-scope-empty {
  padding: var(--cc-space-2, 8px) var(--cc-space-2, 8px) var(--cc-space-1, 4px);
  font-size: var(--cc-type-xs, 11px);
  font-weight: var(--cc-weight-semibold, 600);
  color: var(--cc-text-muted, #94a3b8);
}
.cloudcanvas-ui-scope-browse .cloudcanvas-ui-results-option,
.cloudcanvas-ui-scope-browse .cloudcanvas-ui-tree-row {
  min-height: var(--scope-row);
  box-sizing: border-box;
  overflow-wrap: anywhere;
  padding-block: var(--cc-space-1, 4px);
}
.cloudcanvas-ui-scope-browse .cloudcanvas-ui-results-option.is-highlighted:not(:hover, :focus, .is-match) { background: transparent; }
.cloudcanvas-ui-scope-recent .cloudcanvas-ui-results-option { display: flex; }
.cloudcanvas-ui-scope-recent .cloudcanvas-ui-results-label { flex: 1; }
.cloudcanvas-ui-scope-recent .cloudcanvas-ui-results-detail { max-width: 40%; margin-inline-start: var(--cc-space-2, 8px); }
.cloudcanvas-ui-scope-recent :is(.cloudcanvas-ui-results-label, .cloudcanvas-ui-results-detail) {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cloudcanvas-ui-scope-browse .cloudcanvas-ui-tree-indent { max-width: 36%; }
.cloudcanvas-ui-scope-browse .cloudcanvas-ui-tree-twisty { width: 1.5rem; height: 1.5rem; }
.cloudcanvas-ui-scope-browse .cloudcanvas-ui-results-list, .cloudcanvas-ui-scope-browse .cloudcanvas-ui-results-group {
  grid-template-columns: minmax(0, 1fr);
}
.cloudcanvas-ui-scope-browse .is-match {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px));
}
:is(.cloudcanvas-ui-scope-bar, .cloudcanvas-ui-scope-panel) :focus-visible { outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px)); }
.cloudcanvas-ui-scope-settings {
  display: flex;
  align-items: end;
  gap: var(--cc-space-2, 8px);
  border-top: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  padding-top: var(--cc-space-2, 8px);
}
.cloudcanvas-ui-scope-setting { flex: 1; min-width: 0; }
.cloudcanvas-ui-scope-setting .cloudcanvas-ui-select { flex-direction: column; align-items: stretch; min-height: 0; }
.cloudcanvas-ui-scope-setting .cloudcanvas-ui-select-label { flex: none; font-size: var(--cc-type-sm, 12px); }
.cloudcanvas-ui-scope-setting .cloudcanvas-ui-select-control {
  flex: none;
  background: var(--cc-ui-surface, var(--cc-card-bg, #172235));
  text-overflow: ellipsis;
}

/* The sheet keeps the dialog's accessible name, with a single Done beside the field. */
.cloudcanvas-ui-scope-sheet .cloudcanvas-ui-dialog-header { display: none; }
.cloudcanvas-ui-scope-sheet .cloudcanvas-ui-dialog-panel {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  padding: var(--cc-space-3, 12px);
  padding-bottom: max(env(safe-area-inset-bottom), var(--cc-space-3, 12px));
  background: var(--cc-ui-surface, var(--cc-card-bg, #172235));
}
.cloudcanvas-ui-scope-sheet .cloudcanvas-ui-dialog-body { min-height: 0; display: flex; flex-direction: column; }
.cloudcanvas-ui-scope-sheet .cloudcanvas-ui-field { font-size: var(--cc-type-lg, 16px); }
@media (max-height: 40rem) {
  .cloudcanvas-ui-scope-sheet .cloudcanvas-ui-scope-panel { gap: var(--cc-space-1, 4px); }
}
@media (pointer: coarse) {
  .cloudcanvas-ui-scope-panel { --scope-row: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-scope-stack .cloudcanvas-ui-chips-remove { min-width: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-scope-browse .cloudcanvas-ui-tree-twisty { width: 2rem; height: 2rem; }
}
@media (prefers-reduced-motion: reduce) {
  .cloudcanvas-ui-scope-browse { scroll-behavior: auto; }
  .cloudcanvas-ui-scope-frame::before, .cloudcanvas-ui-scope-frame::after { transition: none; }
}
`;

// ui/css/forms.js
var UI_FORMS_CSS = `
/* ------------------ UI KIT: SETTINGS ROWS ------------------ */

/* The words take the row; the box keeps its own column at the end. The row is the target, so the box can stay small. */
.cloudcanvas-ui-switch { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: var(--cc-space-3, 12px); min-height: 2.75rem; font: inherit; color: inherit; cursor: pointer; }
.cloudcanvas-ui-switch-text { display: flex; flex-wrap: wrap; align-items: baseline; min-width: 0; }
.cloudcanvas-ui-switch-label { min-width: 0; overflow-wrap: anywhere; }
.cloudcanvas-ui-switch-box { grid-column: 2; margin: 0; width: 1.25rem; height: 1.25rem; accent-color: var(--cc-accent, #38bdf8); cursor: inherit; }
.cloudcanvas-ui-switch-detail { flex-basis: 100%; font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-switch-detail[hidden] { display: none; }
/* The status is there before it has words, so it takes no room and no gap until it has some. Its words are the page's own ink: a tone's colour is a marker, never the only ink a note has. */
.cloudcanvas-ui-switch-status { font-size: var(--cc-type-sm, 12px); color: var(--cc-text, #e2e8f0); }
.cloudcanvas-ui-switch-status:not(:empty) { margin-inline-start: var(--cc-space-2, 8px); }
/* The marker a tone is told by: one dot, before the words of a status and of an invalid select's error. It is a :where(), with no specificity of its own, so the rule for each tone that follows it is the one that colours it. */
:where(.cloudcanvas-ui-switch-status:not(:empty), .cloudcanvas-ui-select-status:not(:empty), .cloudcanvas-ui-select[data-invalid] .cloudcanvas-ui-select-hint)::before {
  content: "";
  display: inline-block;
  width: 0.5em;
  height: 0.5em;
  margin-inline-end: 0.4em;
  border-radius: var(--cc-radius-pill, 9999px);
  background: var(--cc-text-muted, #94a3b8);
}
.cloudcanvas-ui-switch-status[data-tone="success"]::before, .cloudcanvas-ui-select-status[data-tone="success"]::before { background: var(--cc-tone-success, #22c55e); }
.cloudcanvas-ui-switch-status[data-tone="warning"]::before, .cloudcanvas-ui-select-status[data-tone="warning"]::before { background: var(--cc-tone-warning, #eab308); }
.cloudcanvas-ui-switch-status[data-tone="danger"]::before, .cloudcanvas-ui-select-status[data-tone="danger"]::before { background: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-switch-status[data-tone="muted"]::before, .cloudcanvas-ui-select-status[data-tone="muted"]::before { background: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-switch-status[aria-live="assertive"], .cloudcanvas-ui-select-status[aria-live="assertive"] { font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-switch:has(.cloudcanvas-ui-switch-box:disabled) { opacity: 0.6; cursor: default; }
.cloudcanvas-ui-switch-box:focus-visible { outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8)); outline-offset: 2px; }

/* The select reads as the switch does: words first, the control at the end of the line. The row wraps, so on a phone the control stands under its words and never reaches past the row. */
.cloudcanvas-ui-select { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--cc-space-1, 4px) var(--cc-space-3, 12px); min-height: 2.75rem; font: inherit; color: inherit; }
.cloudcanvas-ui-select-label { flex: 1 1 10rem; min-width: 0; overflow-wrap: anywhere; }
.cloudcanvas-ui-select-control { flex: 0 1 14rem; min-width: 0; max-width: 100%; }
.cloudcanvas-ui-select-hint { flex-basis: 100%; margin: 0; font-size: var(--cc-type-sm, 12px); color: var(--cc-text, #e2e8f0); }
.cloudcanvas-ui-select-hint[hidden] { display: none; }
/* The status is a line of its own under the hint. Empty it is out of the row and not hidden: a region that comes with its words is not reliably read. */
.cloudcanvas-ui-select-status { flex-basis: 100%; margin: 0; font-size: var(--cc-type-sm, 12px); color: var(--cc-text, #e2e8f0); }
.cloudcanvas-ui-select-status:empty { position: absolute; flex-basis: auto; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.cloudcanvas-ui-select[data-invalid] .cloudcanvas-ui-select-control { border-color: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-select[data-invalid] .cloudcanvas-ui-select-hint::before { background: var(--cc-tone-danger, #f87171); }
`;

// ui/css/overlays.js
var UI_OVERLAYS_CSS = `
/* ------------------ UI KIT: OVERLAYS ------------------ */

.cloudcanvas-ui-confirm-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--cc-space-2, 8px); }

/* A popover stands in the viewport, sized by its content and held by the screen's width: placed by the control, so no ancestor clips it. */
.cloudcanvas-ui-popover {
  position: fixed;
  z-index: var(--cc-z-ui-popover, 1375);
  box-sizing: border-box;
  width: max-content;
  overflow: auto;
  overscroll-behavior: contain;
  padding: var(--cc-space-3, 12px);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.09));
}
/* The popover clips what is drawn outside it, so it wears its ring inside. */
.cloudcanvas-ui-popover:focus-visible {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px));
}
`;

// ui/css/views.js
var FONT = 'var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif)';
var LINE = "var(--cc-ui-grid-line, var(--cc-card-border, rgba(255, 255, 255, 0.1)))";
var UI_VIEWS_CSS = `/* ------------------ UI KIT: VIEWS ------------------ */

.cloudcanvas-ui-kanban, .cloudcanvas-ui-calendar, .cloudcanvas-ui-timeline, .cloudcanvas-ui-graph {
  font-family: ${FONT};
  color: var(--cc-text, #e2e8f0);
}
:is(.cloudcanvas-ui-calendar, .cloudcanvas-ui-timeline, .cloudcanvas-ui-graph) { --item-more-size: 1.5rem; --item-more-room: calc(var(--item-more-size) + 6px); }
.cloudcanvas-ui-item-more {
  position: absolute;
  z-index: var(--cc-z-ui-raised, 2);
  box-sizing: border-box;
  display: grid;
  place-items: center;
  width: var(--item-more-size);
  height: var(--item-more-size);
  padding: 0;
  font: inherit;
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid ${LINE};
  border-radius: var(--cc-radius-pill, 9999px);
  cursor: pointer;
}
.cloudcanvas-ui-item-more > .cloudcanvas-ui-icon { width: 1rem; height: 1rem; }
.cloudcanvas-ui-item-more:is(:hover, :focus-visible) { background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)); }
.cloudcanvas-ui-item-more:focus-visible { outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8)); outline-offset: var(--cc-focus-ring-offset, 2px); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-graph-node)[data-tone="success"] { border-left-color: var(--cc-tone-success, #22c55e); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-graph-node)[data-tone="warning"] { border-left-color: var(--cc-tone-warning, #eab308); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-graph-node)[data-tone="danger"] { border-left-color: var(--cc-tone-danger, #f87171); }
/* Category tones one to eight: the host's own palette, on the same edge. */
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="1"] { border-left-color: var(--cc-ui-tone-1, #60a5fa); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="2"] { border-left-color: var(--cc-ui-tone-2, #a78bfa); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="3"] { border-left-color: var(--cc-ui-tone-3, #f472b6); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="4"] { border-left-color: var(--cc-ui-tone-4, #fb923c); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="5"] { border-left-color: var(--cc-ui-tone-5, #facc15); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="6"] { border-left-color: var(--cc-ui-tone-6, #4ade80); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="7"] { border-left-color: var(--cc-ui-tone-7, #2dd4bf); }
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-chips-chip, .cloudcanvas-ui-tree-row)[data-tone="8"] { border-left-color: var(--cc-ui-tone-8, #94a3b8); }
:is(.cloudcanvas-ui-kanban-item, .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-graph-node).is-grabbed,
.cloudcanvas-ui-kanban-item.is-grabbed .cloudcanvas-ui-kanban-card {
  outline: 2px dashed var(--cc-ui-drop, var(--cc-accent, #38bdf8));
  outline-offset: 2px;
}
/* Selected: a ring inside the item. */
:is(.cloudcanvas-ui-kanban-card, .cloudcanvas-ui-kanban-label[data-ui-id], .cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar, .cloudcanvas-ui-timeline-group-label).is-selected {
  box-shadow: var(--cc-ui-selected-ring, inset 0 0 0 2px var(--cc-accent, #38bdf8));
}
/* A heading that stands for an item: a button that reads as the heading it is. */
:is(.cloudcanvas-ui-kanban-label[data-ui-id], .cloudcanvas-ui-timeline-group-label) {
  padding: 0 var(--cc-space-1, 4px);
  font: inherit;
  text-align: start;
  color: var(--cc-text, #e2e8f0);
  background: transparent;
  border: 0;
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}

/* Kanban */
.cloudcanvas-ui-kanban-lane {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(15rem, 1fr);
  gap: var(--cc-space-3, 12px);
  overflow-x: auto;
  scroll-snap-type: x proximity;
  isolation: isolate;
}
.cloudcanvas-ui-kanban-column {
  display: flex;
  flex-direction: column;
  min-height: 8rem;
  padding: var(--cc-space-2, 8px);
  background: var(--cc-scope-bg, rgba(0, 0, 0, 0.2));
  border: 1px solid ${LINE};
  border-radius: var(--cc-radius-md, 10px);
  scroll-snap-align: start;
}
.cloudcanvas-ui-kanban-column.is-drop-target { outline: 2px dashed var(--cc-ui-drop, var(--cc-accent, #38bdf8)); }
.cloudcanvas-ui-kanban-column.is-refused { outline: 2px dashed var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-kanban-heading {
  display: flex;
  justify-content: space-between;
  margin: 0 0 var(--cc-space-2, 8px);
  font-size: var(--cc-type-sm, 12px);
  font-weight: var(--cc-weight-semibold, 600);
}
.cloudcanvas-ui-kanban-count { color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-kanban-cards { flex: 1; display: grid; align-content: start; gap: var(--cc-space-2, 8px); margin: 0; padding: 0; list-style: none; }
.cloudcanvas-ui-kanban-item.is-dragging { position: relative; z-index: var(--cc-z-ui-raised, 2); pointer-events: none; opacity: 0.85; }
.cloudcanvas-ui-kanban[data-scrollable] .cloudcanvas-ui-kanban-column {
  box-sizing: border-box;
  max-height: var(--kanban-height, 70dvh);
}
.cloudcanvas-ui-kanban[data-scrollable] .cloudcanvas-ui-kanban-cards {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  /* Leave space for the focus ring on the first and last cards. */
  padding: var(--cc-space-1, 4px);
}
.cloudcanvas-ui-kanban[data-scrollable] .cloudcanvas-ui-kanban-item.is-dragging {
  position: fixed;
  box-sizing: border-box;
  top: var(--kanban-drag-top);
  left: var(--kanban-drag-left);
  width: var(--kanban-drag-width);
}
.cloudcanvas-ui-kanban-card {
  display: grid;
  gap: 2px;
  width: 100%;
  padding: var(--cc-space-2, 8px) var(--cc-space-3, 12px);
  font: inherit;
  text-align: left;
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-card-bg, rgba(30, 41, 59, 0.85));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-left: 4px solid var(--cc-accent, #38bdf8);
  border-radius: var(--cc-radius-sm, 6px);
  cursor: grab;
  touch-action: manipulation;
}
.cloudcanvas-ui-kanban-title { font-weight: var(--cc-weight-medium, 500); }
.cloudcanvas-ui-kanban-detail, .cloudcanvas-ui-kanban-meta { font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }

/* Calendar */
.cloudcanvas-ui-calendar { display: grid; gap: var(--cc-space-2, 8px); }
.cloudcanvas-ui-calendar-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cc-space-2, 8px); }
.cloudcanvas-ui-calendar-nav, .cloudcanvas-ui-calendar-views { display: flex; gap: var(--cc-space-1, 4px); }
.cloudcanvas-ui-calendar-title { flex: 1 1 10rem; margin: 0; font-size: var(--cc-type-lg, 15px); font-weight: var(--cc-weight-semibold, 600); }
:is(.cloudcanvas-ui-calendar-view, .cloudcanvas-ui-timeline-scale)[aria-pressed="true"] { color: var(--cc-ui-on-accent, #0f172a); background: var(--cc-accent, #38bdf8); }
:is(.cloudcanvas-ui-calendar-month, .cloudcanvas-ui-calendar-time) { border: 1px solid ${LINE}; border-radius: var(--cc-radius-md, 10px); overflow: hidden; }
:is(.cloudcanvas-ui-calendar-weekdays, .cloudcanvas-ui-calendar-week) { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }
.cloudcanvas-ui-calendar-weekday { padding: var(--cc-space-1, 4px); font-size: var(--cc-type-xs, 11px); text-align: center; color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-calendar-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  min-height: 5.5rem;
  padding: var(--cc-space-1, 4px);
  border-top: 1px solid ${LINE};
  border-left: 1px solid ${LINE};
  cursor: pointer;
}
.cloudcanvas-ui-calendar-cell:first-child { border-left: 0; }
.cloudcanvas-ui-calendar-cell.is-outside { opacity: 0.55; }
:is(.cloudcanvas-ui-calendar-day, .cloudcanvas-ui-calendar-day-head, .cloudcanvas-ui-calendar-more) {
  font: inherit;
  font-size: var(--cc-type-sm, 12px);
  color: var(--cc-text, #e2e8f0);
  background: transparent;
  border: 0;
  cursor: pointer;
}
.cloudcanvas-ui-calendar-day { align-self: flex-end; min-width: 1.75rem; min-height: 1.75rem; border-radius: var(--cc-radius-pill, 9999px); }
:is(.cloudcanvas-ui-calendar-cell.is-today .cloudcanvas-ui-calendar-day, .cloudcanvas-ui-calendar-day-head.is-today) {
  color: var(--cc-ui-on-accent, #0f172a);
  background: var(--cc-ui-today, var(--cc-accent, #38bdf8));
}
.cloudcanvas-ui-calendar-more { padding: 0 var(--cc-space-1, 4px); text-align: left; color: var(--cc-accent, #38bdf8); }
.cloudcanvas-ui-calendar-events { display: grid; gap: 2px; min-width: 0; }
.cloudcanvas-ui-calendar-event {
  position: relative;
  display: flex;
  gap: var(--cc-space-1, 4px);
  min-width: 0;
  padding: 0 var(--cc-space-1, 4px);
  overflow: hidden;
  font: inherit;
  font-size: var(--cc-type-xs, 11px);
  text-align: left;
  white-space: nowrap;
  color: var(--cc-ui-bar-text, var(--cc-text, #e2e8f0));
  background: var(--cc-ui-bar, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)));
  border: 0;
  border-left: 3px solid var(--cc-accent, #38bdf8);
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-calendar-event[data-movable] { cursor: grab; }
.cloudcanvas-ui-calendar-event-title { overflow: hidden; text-overflow: ellipsis; }
.cloudcanvas-ui-calendar-event-time { opacity: 0.8; }
:is(.cloudcanvas-ui-calendar-time-head, .cloudcanvas-ui-calendar-allday, .cloudcanvas-ui-calendar-time-grid) {
  display: grid;
  grid-template-columns: 3.5rem repeat(var(--calendar-days), minmax(0, 1fr));
}
.cloudcanvas-ui-calendar-day-head { padding: var(--cc-space-1, 4px); border-left: 1px solid ${LINE}; }
.cloudcanvas-ui-calendar-gutter { padding: var(--cc-space-1, 4px); font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-calendar-allday { border-top: 1px solid ${LINE}; }
.cloudcanvas-ui-calendar-allday-cell { display: grid; align-content: start; gap: 2px; min-height: 1.75rem; min-width: 0; padding: var(--cc-space-1, 4px); border-left: 1px solid ${LINE}; }
.cloudcanvas-ui-calendar-scroller { max-height: var(--cc-ui-time-height, 32rem); overflow-y: auto; border-top: 1px solid ${LINE}; }
.cloudcanvas-ui-calendar-time-grid { height: calc(var(--calendar-hours) * var(--cc-ui-hour-height, 48px)); }
.cloudcanvas-ui-calendar-hours { display: grid; grid-template-rows: repeat(var(--calendar-hours), 1fr); }
.cloudcanvas-ui-calendar-hour { padding: 0 var(--cc-space-1, 4px); font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); border-top: 1px solid ${LINE}; }
.cloudcanvas-ui-calendar-column {
  position: relative;
  min-width: 0;
  border-left: 1px solid ${LINE};
  background-image: var(--cc-ui-hour-lines, repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 0 1px, transparent 1px var(--cc-ui-hour-height, 48px)));
  cursor: pointer;
}
.cloudcanvas-ui-calendar-timed {
  position: absolute;
  top: calc(var(--calendar-top) * var(--cc-ui-hour-height, 48px) / 60);
  left: calc(var(--calendar-lane) * 100% / var(--calendar-lanes) + 1px);
  width: calc(100% / var(--calendar-lanes) - 2px);
  height: calc(var(--calendar-length) * var(--cc-ui-hour-height, 48px) / 60 - 2px);
  flex-direction: column;
  white-space: normal;
}

@media (max-width: 40rem) {
  .cloudcanvas-ui-kanban-lane { grid-auto-columns: 85%; }
  :is(.cloudcanvas-ui-calendar-time-head, .cloudcanvas-ui-calendar-allday, .cloudcanvas-ui-calendar-time-grid) {
    grid-template-columns: 2.5rem repeat(var(--calendar-days), minmax(0, 1fr));
  }
  .cloudcanvas-ui-calendar-cell { min-height: 4rem; }
}
@media (pointer: coarse) {
  /*
   * A button a view's toolbar draws is 44px wide as it is tall: the glyphs (zoom, previous, next) and the short words (Fit).
   * A day's number and a day's heading keep what is drawn - the number's circle, the heading's fill - and the rest of the
   * 44px is transparent border round it, which is part of the button and takes the press; a "more" link is as tall as a finger.
   */
  :is(.cloudcanvas-ui-graph-toolbar, .cloudcanvas-ui-calendar-toolbar, .cloudcanvas-ui-timeline-toolbar) .cloudcanvas-ui-button { min-width: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-calendar-day { min-width: var(--cc-control-min-coarse, 44px); min-height: var(--cc-control-min-coarse, 44px); padding: 0; border: calc((var(--cc-control-min-coarse, 44px) - 1.75rem) / 2) solid transparent; }
  .cloudcanvas-ui-calendar-day-head { min-height: var(--cc-control-min-coarse, 44px); border-block: calc((var(--cc-control-min-coarse, 44px) - 2.25rem) / 2) solid transparent; }
  :is(.cloudcanvas-ui-calendar-cell.is-today .cloudcanvas-ui-calendar-day, .cloudcanvas-ui-calendar-day-head.is-today) { background-clip: padding-box; }
  .cloudcanvas-ui-calendar-more { min-height: var(--cc-control-min-coarse, 44px); }
  :is(.cloudcanvas-ui-kanban-label[data-ui-id], .cloudcanvas-ui-timeline-group-label) { min-height: var(--cc-control-min-coarse, 44px); }
  /* Room for one whole target: the all-day strip, and a day of the month under its number. A timeline row sets its own height, in ./timeline.js: its rule comes later in the sheet. */
  .cloudcanvas-ui-calendar-allday-cell { min-height: calc(var(--cc-control-min-coarse, 44px) + 2 * var(--cc-space-1, 4px)); }
  .cloudcanvas-ui-calendar-cell { min-height: 6.25rem; }

  /* The 44px targets of what is drawn smaller: see the head of this file. */
  :is(.cloudcanvas-ui-calendar, .cloudcanvas-ui-timeline, .cloudcanvas-ui-graph) { --target: var(--cc-control-min-coarse, 44px); --target-under: -1; }
  :is(.cloudcanvas-ui-calendar, .cloudcanvas-ui-timeline) { --item-more-size: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-item-more > .cloudcanvas-ui-icon { width: 1.25rem; height: 1.25rem; }
  .cloudcanvas-ui-graph-node { --target: calc(var(--cc-control-min-coarse, 44px) / var(--graph-k, 1)); }
  .cloudcanvas-ui-calendar-month { isolation: isolate; }
  .cloudcanvas-ui-calendar-day { position: relative; z-index: var(--cc-z-ui-raised, 2); }
  :is(.cloudcanvas-ui-calendar-events, .cloudcanvas-ui-calendar-allday-cell, .cloudcanvas-ui-calendar-column, .cloudcanvas-ui-timeline-track, .cloudcanvas-ui-graph-nodes) { isolation: isolate; }
  :is(.cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar.is-point) { overflow: visible; }
  /* A chip cuts nothing itself now: its time does, as its title does, and still gives way last. */
  .cloudcanvas-ui-calendar-event-time { flex: none; max-width: 100%; max-height: 100%; overflow: hidden; }
  .cloudcanvas-ui-timeline-bar.is-point::before { border-radius: inherit; }
  :is(.cloudcanvas-ui-calendar-event, .cloudcanvas-ui-timeline-bar.is-point, .cloudcanvas-ui-graph-node)::after {
    content: "";
    position: absolute;
    top: 50%;
    left: calc(50% - 1.5px);
    z-index: var(--target-under);
    width: max(100%, var(--target));
    height: max(100%, var(--target));
    translate: -50% -50%;
  }
  .cloudcanvas-ui-calendar .cloudcanvas-ui-calendar-event::after { top: 0; translate: -50% 0; }
  .cloudcanvas-ui-calendar .cloudcanvas-ui-calendar-timed::after { left: 0; width: 100%; translate: none; }
  .cloudcanvas-ui-timeline-bar.is-point::after { rotate: -45deg; }
  /* A dimmed node is faded by opacity, a stacking context of its own: its reach could not lie under the node drawn before it, so it has none. */
  .cloudcanvas-ui-graph-node:is(.is-dim, .is-unmatched)::after { pointer-events: none; }
}
`;

// ui/css/timeline.js
var LINE2 = "var(--cc-ui-grid-line, var(--cc-card-border, rgba(255, 255, 255, 0.1)))";
var SURFACE = "var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)))";
var ACCENT = "var(--cc-accent, #38bdf8)";
var RING = "var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8))";
var UI_TIMELINE_CSS = `/* ------------------ UI KIT: TIMELINE ------------------ */

.cloudcanvas-ui-timeline { --timeline-gutter: var(--cc-ui-gutter, 10rem); display: grid; gap: var(--cc-space-2, 8px); min-width: 0; }
.cloudcanvas-ui-timeline-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--cc-space-2, 8px); }
.cloudcanvas-ui-timeline-scales { display: flex; gap: var(--cc-space-1, 4px); }
.cloudcanvas-ui-timeline-range { font-size: var(--cc-type-sm, 12px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-timeline-hint { margin: 0; font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-timeline-sheet { position: relative; isolation: isolate; max-height: var(--cc-ui-timeline-height, 28rem); overflow: auto; touch-action: pan-x pan-y; border: 1px solid ${LINE2}; border-radius: var(--cc-radius-md, 10px); }
.cloudcanvas-ui-timeline-sheet.is-drag-active { user-select: none; }
.cloudcanvas-ui-timeline-grid { position: relative; width: calc(var(--timeline-gutter) + var(--timeline-width)); min-width: 100%; padding-bottom: var(--cc-space-2, 8px); }
.cloudcanvas-ui-timeline-axis { position: sticky; top: 0; z-index: var(--cc-z-ui-sticky, 3); display: flex; height: 1.75rem; background: ${SURFACE}; border-bottom: 1px solid ${LINE2}; }
.cloudcanvas-ui-timeline-corner { position: sticky; left: 0; z-index: var(--cc-z-ui-raised, 2); flex: none; width: var(--timeline-gutter); background: ${SURFACE}; }
.cloudcanvas-ui-timeline-ticks { position: relative; flex: none; width: var(--timeline-width); }
.cloudcanvas-ui-timeline-tick {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--timeline-x);
  padding: var(--cc-space-1, 4px);
  font-size: var(--cc-type-xs, 11px);
  white-space: nowrap;
  color: var(--cc-text-muted, #94a3b8);
  border-left: 1px solid ${LINE2};
}

/* The gutter's separator: a grip on the corner's edge, a cursor that says what a drag does. */
.cloudcanvas-ui-timeline-gutter-handle { position: absolute; top: 0; right: -3px; bottom: 0; width: 6px; cursor: col-resize; touch-action: none; border-radius: var(--cc-radius-sm, 6px); }
.cloudcanvas-ui-timeline-gutter-handle::after { content: ""; position: absolute; top: 6px; bottom: 6px; left: 2px; width: 2px; border-radius: var(--cc-radius-sm, 6px); background: var(--cc-text-muted, #94a3b8); opacity: 0.5; }
.cloudcanvas-ui-timeline-gutter-handle:is(:hover, :focus-visible, .is-grabbed)::after { background: ${ACCENT}; opacity: 1; }
/* The separator is drawn 6px wide and takes a mouse 24px: it stands on the axis alone, so its reach has no neighbour to take a press from. */
.cloudcanvas-ui-timeline-gutter-handle::before { content: ""; position: absolute; top: 0; bottom: 0; left: 50%; width: 24px; translate: -50% 0; }
.cloudcanvas-ui-timeline-gutter-handle:focus-visible { outline: ${RING}; outline-offset: 0; }

/* A group's heading: a row of its own, level 1 of the treegrid. */
/* It is as wide as the sheet's content, so the empty track beside its name takes a dragged span; the name stays in view as the sheet is scrolled. */
.cloudcanvas-ui-timeline-group { position: relative; display: flex; }
.cloudcanvas-ui-timeline-group > .cloudcanvas-ui-timeline-track { position: absolute; top: 0; bottom: 0; left: var(--timeline-gutter); height: auto; }
/* The heading's cell is the title column's, as a row's title is: at least as wide, on its surface, so a summary or a band scrolled under it is hidden as a bar is under a title. */
.cloudcanvas-ui-timeline-group-cell { position: sticky; left: 0; z-index: var(--cc-z-ui-raised, 2); flex: none; box-sizing: border-box; min-width: var(--timeline-gutter); display: flex; align-items: center; gap: var(--cc-space-1, 4px); padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px); font-size: var(--cc-type-sm, 12px); font-weight: var(--cc-weight-semibold, 600); color: var(--cc-text-muted, #94a3b8); background: ${SURFACE}; }
.cloudcanvas-ui-timeline-group-label:focus-visible { outline: ${RING}; outline-offset: var(--cc-focus-ring-offset, 2px); }
/* The chevron: drawn, not written, so the heading's words are its name alone; it points down when the group is open and right when it is folded. */
.cloudcanvas-ui-timeline-group-toggle {
  position: relative;
  order: -1;
  flex: none;
  width: 1.5rem;
  height: 1.5rem;
  padding: 0;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-timeline-group-toggle::before {
  content: "";
  position: absolute;
  top: calc(50% - 4px);
  left: calc(50% - 3px);
  width: 6px;
  height: 6px;
  border-right: 2px solid currentcolor;
  border-bottom: 2px solid currentcolor;
  rotate: 45deg;
}
.cloudcanvas-ui-timeline-group-toggle[aria-expanded="false"]::before { top: calc(50% - 3px); left: calc(50% - 4px); rotate: -45deg; }
.cloudcanvas-ui-timeline-group-toggle:is(:hover, :focus-visible) { color: var(--cc-text, #e2e8f0); background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)); }
.cloudcanvas-ui-timeline-group-toggle:focus-visible { outline: ${RING}; outline-offset: 0; }
.cloudcanvas-ui-timeline-group-count { padding: 0 var(--cc-space-1, 4px); font-weight: var(--cc-weight-medium, 500); color: var(--cc-text-muted, #94a3b8); border: 1px solid ${LINE2}; border-radius: var(--cc-radius-sm, 6px); }

.cloudcanvas-ui-timeline-row { display: flex; align-items: center; min-height: 2.25rem; border-bottom: 1px solid ${LINE2}; }
.cloudcanvas-ui-timeline-label {
  position: sticky;
  left: 0;
  z-index: var(--cc-z-ui-raised, 2);
  flex: none;
  box-sizing: border-box;
  width: var(--timeline-gutter);
  padding: 0 var(--cc-space-2, 8px);
  overflow: hidden;
  font-size: var(--cc-type-sm, 12px);
  white-space: nowrap;
  text-overflow: ellipsis;
  background: ${SURFACE};
  cursor: pointer;
}
.cloudcanvas-ui-timeline-label::after { content: ""; position: absolute; top: 0; right: 0; bottom: 0; border-right: 1px solid ${LINE2}; }
.cloudcanvas-ui-timeline-row.is-current .cloudcanvas-ui-timeline-label { font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-timeline-track { position: relative; flex: none; width: var(--timeline-width); height: 2.25rem; }
.cloudcanvas-ui-timeline[data-can-create] .cloudcanvas-ui-timeline-track { cursor: crosshair; }
/* The span being made: a band of the days it covers - its border within them - and its dates in a tag of their own. A title drawn beside a short bar or a milestone is centred on the row, where a band over those days would write its dates too, so the tag hangs below that line: its top is the row's middle (the band's own) and 0.85em down, past a title's half height at the line height of 1.6 a page may inherit, which on the last row is below the row, so the grid keeps room for it and the sheet does not grow when it is drawn - on the sheet's surface so it is read at 4.5:1 whatever is under it, in the page's text colour (see the calendar's band). */
.cloudcanvas-ui-timeline-draft {
  position: absolute;
  top: 6px;
  bottom: 6px;
  left: var(--timeline-x);
  width: var(--timeline-w);
  box-sizing: border-box;
  overflow: visible;
  background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22));
  border: 2px dashed var(--cc-ui-drop, ${ACCENT});
  border-radius: var(--cc-radius-sm, 6px);
  pointer-events: none;
}
.cloudcanvas-ui-timeline-draft-words {
  position: absolute;
  top: calc(50% + 0.85em);
  left: -2px;
  padding: 0 var(--cc-space-1, 4px);
  font-size: var(--cc-type-xs, 11px);
  line-height: 1;
  white-space: nowrap;
  color: var(--cc-text, #e2e8f0);
  background: ${SURFACE};
  border-radius: var(--cc-radius-sm, 6px);
}

/* A folded group's summary: the days its items cover, its name and count in the page's text; a press opens the group's item, so it points, and it is no row to drag a span across. */
.cloudcanvas-ui-timeline-summary {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: var(--timeline-x);
  width: var(--timeline-w);
  box-sizing: border-box;
  display: flex;
  align-items: center;
  padding: 0 var(--cc-space-2, 8px);
  font-size: var(--cc-type-xs, 11px);
  color: var(--cc-text, #e2e8f0);
  background: ${SURFACE};
  border: 1px dashed var(--cc-text-muted, #94a3b8);
  border-left: 4px solid var(--cc-text-muted, #94a3b8);
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-timeline-summary-title { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }

/* A bar: its title inside (or beside it), its status in its outline and fill, its progress as the fill that is done. */
.cloudcanvas-ui-timeline-bar {
  position: absolute;
  top: 6px;
  bottom: 6px;
  left: var(--timeline-x);
  width: var(--timeline-w);
  min-width: 1.25rem;
  display: flex;
  align-items: center;
  padding: 0 var(--cc-space-2, 8px);
  font: inherit;
  font-size: var(--cc-type-xs, 11px);
  color: var(--cc-ui-bar-text, var(--cc-text, #e2e8f0));
  background: var(--cc-ui-bar, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)));
  border: 1px solid var(--timeline-tone, ${ACCENT});
  border-left-width: 4px;
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-timeline-bar[data-movable] { cursor: grab; }
.cloudcanvas-ui-timeline-bar[data-status-tone="success"] { --timeline-tone: var(--cc-tone-success, #22c55e); }
.cloudcanvas-ui-timeline-bar[data-status-tone="warning"] { --timeline-tone: var(--cc-tone-warning, #eab308); }
.cloudcanvas-ui-timeline-bar[data-status-tone="danger"] { --timeline-tone: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-timeline-bar[data-status-tone="muted"] { --timeline-tone: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-timeline-bar::before {
  content: "";
  position: absolute;
  inset: 0 auto 0 0;
  width: calc(var(--timeline-progress, 0) * 100%);
  background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22));
  border-radius: inherit;
}
.cloudcanvas-ui-timeline-bar[data-status-tone]::before { background: color-mix(in oklab, var(--timeline-tone) var(--timeline-fill, 40%), transparent); }
.cloudcanvas-ui-timeline-bar.is-point { top: 50%; bottom: auto; left: calc(var(--timeline-x) - 7px); width: 14px; height: 14px; padding: 0; translate: 0 -50%; rotate: 45deg; }
.cloudcanvas-ui-timeline-bar.is-short { padding: 0; }
.cloudcanvas-ui-timeline-bar-title { position: relative; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }

/* The title of a milestone, or of a bar too short to hold it: beside it, a part of the same item. */
.cloudcanvas-ui-timeline-outside {
  position: absolute;
  top: 50%;
  left: calc(var(--timeline-x) + var(--timeline-w) + 22px);
  translate: 0 -50%;
  font-size: var(--cc-type-xs, 11px);
  white-space: nowrap;
  color: var(--cc-text, #e2e8f0);
  cursor: pointer;
}
.cloudcanvas-ui-timeline-outside.is-point { left: calc(var(--timeline-x) + 12px); }
.cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-outside { left: calc(var(--timeline-x) + var(--timeline-w) + 30px); }
.cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-outside.is-point { left: calc(var(--timeline-x) + 32px); }

/* The handle a link is dragged from: beside a bar's right edge, drawn when the host can link and the row is hovered, focused or selected. */
.cloudcanvas-ui-timeline-link {
  position: absolute;
  top: 50%;
  left: calc(var(--timeline-x) + var(--timeline-w) + 6px);
  width: 12px;
  height: 12px;
  box-sizing: border-box;
  z-index: var(--cc-z-ui-raised, 2);
  translate: 0 -50%;
  background: var(--cc-card-bg, rgba(30, 41, 59, 0.85));
  border: 2px solid ${ACCENT};
  border-radius: var(--cc-radius-pill, 9999px);
  opacity: 0;
  cursor: crosshair;
}
.cloudcanvas-ui-timeline-link.is-point { left: calc(var(--timeline-x) + 16px); }
/* A mouse gets 24px of the handle: from the bar's edge, a whole target, clear of the title drawn beside it. */
.cloudcanvas-ui-timeline-link::after { content: ""; position: absolute; top: 50%; left: -6px; width: 24px; height: 24px; translate: 0 -50%; }
.cloudcanvas-ui-timeline-row:is(:hover, :focus-within, .is-current) .cloudcanvas-ui-timeline-link { opacity: 1; }
.cloudcanvas-ui-timeline-bar.is-drop-target { outline: 2px dashed var(--cc-ui-drop, ${ACCENT}); outline-offset: 2px; }

/* The dependencies: connectors in a layer of their own over the bars, a picture the pointer passes through everywhere - the bars are the pointer's, and so is the handle a link is dragged from, which stands above the layer where a connector starts. */
.cloudcanvas-ui-timeline-links {
  position: absolute;
  top: 0;
  left: var(--timeline-gutter);
  z-index: var(--cc-z-ui-raised, 2);
  width: var(--timeline-width);
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
.cloudcanvas-ui-timeline-connector-line { fill: none; stroke: var(--cc-connector, rgba(56, 189, 248, 0.6)); stroke-width: 1.5; }
.cloudcanvas-ui-timeline-arrow { fill: ${ACCENT}; }
.cloudcanvas-ui-timeline-draft-link { fill: none; stroke: ${ACCENT}; stroke-width: 2; stroke-dasharray: 6 5; }

/* The handles at a bar's ends: each resizes, and says so under the pointer. */
:is(.cloudcanvas-ui-timeline-handle, .cloudcanvas-ui-timeline-handle-start) { position: absolute; top: 0; bottom: 0; width: min(10px, 30%); cursor: ew-resize; background: ${ACCENT}; opacity: 0.4; }
.cloudcanvas-ui-timeline-handle { right: 0; border-radius: 0 var(--cc-radius-sm, 6px) var(--cc-radius-sm, 6px) 0; }
.cloudcanvas-ui-timeline-handle-start { left: 0; border-radius: var(--cc-radius-sm, 6px) 0 0 var(--cc-radius-sm, 6px); }
.cloudcanvas-ui-timeline-row:is(:hover, :focus-within, .is-current) :is(.cloudcanvas-ui-timeline-handle, .cloudcanvas-ui-timeline-handle-start) { opacity: 0.75; }
/* A mouse gets 24px of each end: inward from the bar's edge, never past a third of what is inside its borders (4px at the start, 1px at the end), so its middle is its own to move - a bar of half an hour is 20px wide, and its body is still its body; the handle is as tall as the bar. */
:is(.cloudcanvas-ui-timeline-handle, .cloudcanvas-ui-timeline-handle-start)::after { content: ""; position: absolute; top: 50%; width: min(24px, calc((var(--timeline-w) - 5px) / 3)); height: max(100%, 24px); translate: 0 -50%; }
.cloudcanvas-ui-timeline-handle::after { right: 0; }
.cloudcanvas-ui-timeline-handle-start::after { left: 0; }

/* The "more" button of the selected bar: where a title beside the bar would begin, which the selected row's title gives way to. */
.cloudcanvas-ui-timeline-more { top: 50%; left: calc(var(--timeline-x) + var(--timeline-w) + 22px); translate: 0 -50%; }
.cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-more { left: calc(var(--timeline-x) + var(--timeline-w) + 30px); }
.cloudcanvas-ui-timeline-more.is-point { left: calc(var(--timeline-x) + 12px); }
.cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-more.is-point { left: calc(var(--timeline-x) + 32px); }
.cloudcanvas-ui-timeline[data-can-menu] .cloudcanvas-ui-timeline-row.is-current:not(.is-crowded) .cloudcanvas-ui-timeline-outside { margin-left: var(--item-more-room); }
.cloudcanvas-ui-timeline-now {
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(var(--timeline-gutter) + var(--timeline-x));
  width: 2px;
  pointer-events: none;
  background: var(--cc-tone-danger, #f87171);
}

@media (max-width: 40rem) {
  .cloudcanvas-ui-timeline { --timeline-gutter: var(--cc-ui-gutter, 6rem); }
}
@media (pointer: coarse) {
  /* A finger gets a whole target at everything that is dragged or pressed: the toggle, the separator, a bar's handles. */
  .cloudcanvas-ui-timeline-group-toggle { width: var(--cc-control-min-coarse, 44px); height: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-timeline-gutter-handle { right: calc(-0.5 * var(--cc-control-min-coarse, 44px)); width: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-timeline-gutter-handle::after { left: calc(50% - 1px); }
  :is(.cloudcanvas-ui-timeline-handle, .cloudcanvas-ui-timeline-handle-start) { width: min(14px, 30%); }
  /* A bar's ends reach inward a third of the bar at most, so its body keeps a third; a bar too short for three targets is one, its ends inert. */
  :is(.cloudcanvas-ui-timeline-handle, .cloudcanvas-ui-timeline-handle-start)::after {
    content: "";
    position: absolute;
    top: 50%;
    width: min(var(--cc-control-min-coarse, 44px), calc(var(--timeline-w) / 3));
    height: var(--cc-control-min-coarse, 44px);
    translate: 0 -50%;
  }
  .cloudcanvas-ui-timeline-bar.is-short :is(.cloudcanvas-ui-timeline-handle, .cloudcanvas-ui-timeline-handle-start) { pointer-events: none; }
  /* The grab area of a bar drawn narrower than a finger is padding round it: it lies under the bar, so the bar keeps its own look. A folded group's summary is a whole target the same way. */
  .cloudcanvas-ui-timeline-bar { overflow: visible; }
  /* A milestone's reach stands over the title drawn beside it - a part of the same item - so a finger 12 to 22px from its middle moves the milestone, not just opens it. */
  .cloudcanvas-ui-timeline-bar.is-point { z-index: var(--cc-z-ui-raised, 2); }
  .cloudcanvas-ui-timeline-bar:not(.is-point)::after, .cloudcanvas-ui-timeline-summary::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    z-index: var(--target-under);
    width: max(100%, var(--target));
    height: max(100%, var(--target));
    translate: -50% -50%;
  }
  .cloudcanvas-ui-timeline-handle::after { right: 0; }
  .cloudcanvas-ui-timeline-handle-start::after { left: 0; }
  /*
   * THE LINK HANDLE'S REACH lies past the bar's right end - the whole 44px of it, starting at the bar's edge (a milestone's
   * right corner) - never over the bar: the middle of every bar is the bar's, to tap, to hold and to drag. Where a bar is
   * narrower than two targets the handle is there only for the item that is selected or focused; its title, drawn beside
   * it, stands clear of the reach.
   */
  .cloudcanvas-ui-timeline-link::after { content: ""; position: absolute; top: 50%; left: -6px; width: var(--cc-control-min-coarse, 44px); height: var(--cc-control-min-coarse, 44px); translate: 0 -50%; }
  .cloudcanvas-ui-timeline-link.is-point::after { left: 0; }
  .cloudcanvas-ui-timeline-link.is-narrow { pointer-events: none; }
  .cloudcanvas-ui-timeline-row:is(.is-current, :focus-within) .cloudcanvas-ui-timeline-link.is-narrow { pointer-events: auto; }
  .cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-outside { left: calc(var(--timeline-x) + var(--timeline-w) + var(--cc-control-min-coarse, 44px) + 8px); }
  .cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-outside.is-point { left: calc(var(--timeline-x) + var(--cc-control-min-coarse, 44px) + 20px); }
  .cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-more { left: calc(var(--timeline-x) + var(--timeline-w) + var(--cc-control-min-coarse, 44px) + 8px); }
  .cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-more.is-point { left: calc(var(--timeline-x) + var(--cc-control-min-coarse, 44px) + 20px); }
  .cloudcanvas-ui-timeline[data-can-link] .cloudcanvas-ui-timeline-row.is-current .cloudcanvas-ui-timeline-link { opacity: 1; }
  /* A row is one whole target tall, and so is its track: a bar's grab area and the link handle's reach lie within it. */
  .cloudcanvas-ui-timeline-row { min-height: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-timeline-track { height: var(--cc-control-min-coarse, 44px); }
  /* The axis is a target tall too, for the separator on its corner: 44px of content and its 1px rule below, whichever box a host sizes by. A row's title in the gutter, and the title beside a short bar, are the bar's: the whole height of the row. */
  .cloudcanvas-ui-timeline-axis { box-sizing: content-box; height: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-timeline-tick { display: flex; align-items: center; }
  .cloudcanvas-ui-timeline-label { align-self: stretch; line-height: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-timeline-outside { min-width: var(--cc-control-min-coarse, 44px); line-height: var(--cc-control-min-coarse, 44px); }
}
`;

// ui/css/calendar.js
var UI_CALENDAR_CSS = `/* ------------------ UI KIT: CALENDAR ------------------ */

/* A drag across the grid selects no text on its way. */
.cloudcanvas-ui-calendar-body.is-drag-active { user-select: none; }

/* The line under the toolbar: what the selection can do. */
.cloudcanvas-ui-calendar-hint { margin: 0; font-size: var(--cc-type-xs, 11px); color: var(--cc-text-muted, #94a3b8); }

/* The handle on a timed event's bottom edge: it resizes, and says so under the pointer. */
.cloudcanvas-ui-calendar-event-handle { position: absolute; right: 0; bottom: 0; left: 0; height: 6px; cursor: ns-resize; }
.cloudcanvas-ui-calendar-event-handle::before {
  content: "";
  position: absolute;
  bottom: 2px;
  left: calc(50% - 7px);
  width: 14px;
  height: 2px;
  background: currentcolor;
  border-radius: var(--cc-radius-sm, 6px);
  opacity: 0;
}
.cloudcanvas-ui-calendar-event:is(:hover, :focus-visible, .is-selected, .is-grabbed) .cloudcanvas-ui-calendar-event-handle::before { opacity: 0.7; }

/* The "more" button of the selected event, and the room its chip keeps for it. */
:is(.cloudcanvas-ui-calendar-events, .cloudcanvas-ui-calendar-allday-cell) { position: relative; }
.cloudcanvas-ui-calendar-event.is-holding-more { padding-right: var(--item-more-room); }
:is(.cloudcanvas-ui-calendar-events, .cloudcanvas-ui-calendar-allday-cell) > .cloudcanvas-ui-calendar-more-actions { grid-column: 1 / 2; top: 50%; right: 3px; translate: 0 -50%; }
.cloudcanvas-ui-calendar-more-actions.is-timed {
  top: calc(var(--calendar-top) * var(--cc-ui-hour-height, 48px) / 60 + 2px);
  right: auto;
  left: calc((var(--calendar-lane) + 1) * 100% / var(--calendar-lanes) - var(--item-more-size) - 3px);
  translate: none;
}

/* The range being made: a band of slots with their times in it down a column; the days of a month or the strip, lit. Its words are the page's text: the band is a wash over the page, and a bar's text colour is for a bar's accent fill. */
.cloudcanvas-ui-calendar-draft {
  position: absolute;
  top: calc(var(--calendar-top) * var(--cc-ui-hour-height, 48px) / 60);
  right: 1px;
  left: 1px;
  height: calc(var(--calendar-length) * var(--cc-ui-hour-height, 48px) / 60);
  padding: 0 var(--cc-space-1, 4px);
  overflow: hidden;
  font-size: var(--cc-type-xs, 11px);
  white-space: nowrap;
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22));
  border: 2px dashed var(--cc-ui-drop, var(--cc-accent, #38bdf8));
  border-radius: var(--cc-radius-sm, 6px);
  pointer-events: none;
}
.cloudcanvas-ui-calendar-cell.is-range, .cloudcanvas-ui-calendar-allday-cell.is-range { background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)); outline: 2px dashed var(--cc-ui-drop, var(--cc-accent, #38bdf8)); outline-offset: -2px; }

@media (pointer: coarse) {
  .cloudcanvas-ui-calendar-event-handle { height: 14px; }
  /* The handle's reach runs on from it, down over the ground below the event and out over its edge: under every event, so a neighbour below keeps its own. */
  .cloudcanvas-ui-calendar-event-handle::after { content: ""; position: absolute; top: 0; right: 0; left: -3px; z-index: var(--target-under); height: var(--cc-control-min-coarse, 44px); }
}
`;

// ui/css/context.js
var UI_CONTEXT_CSS = `
.cloudcanvas-ui-context-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--cc-space-1, 4px);
}
.cloudcanvas-ui-context-actions-pin[aria-pressed="true"] {
  background: var(--cc-ui-selected, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)));
  font-weight: var(--cc-weight-semibold, 600);
}
.cloudcanvas-ui-context-window {
  position: fixed;
  box-sizing: border-box;
  top: calc(var(--context-viewport-top, 0px) + var(--context-viewport-height, 100dvh) - var(--cc-space-2, 8px) - env(safe-area-inset-bottom, 0px));
  right: calc(var(--context-viewport-right, 0px) + var(--cc-space-2, 8px) + env(safe-area-inset-right, 0px));
  transform: translateY(-100%);
  z-index: var(--cc-z-ui-context, 1200);
  width: min(28rem, calc(var(--context-viewport-width, 100vw) - 2 * var(--cc-space-2, 8px) - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px)));
  max-height: calc(var(--context-viewport-height, 100dvh) - 2 * var(--cc-space-2, 8px) - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px));
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-2, 8px);
  overflow: auto;
  padding: var(--cc-space-3, 12px);
  font-family: var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
  color: var(--cc-text, #e2e8f0);
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.09));
  backdrop-filter: blur(var(--cc-card-blur, 12px));
  overflow-wrap: anywhere;
}
.cloudcanvas-ui-context-window:focus-visible {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px));
}
.cloudcanvas-ui-context-window-header, .cloudcanvas-ui-context-window-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--cc-space-2, 8px);
  min-width: 0;
  flex: none;
}
.cloudcanvas-ui-context-window-header { justify-content: space-between; }
.cloudcanvas-ui-context-window-title {
  flex: 1 1 100%;
  min-width: 0;
  margin: 0;
  font-size: var(--cc-type-lg, 15px);
  font-weight: var(--cc-weight-semibold, 600);
}
.cloudcanvas-ui-context-window-tools { justify-content: flex-end; width: 100%; }
.cloudcanvas-ui-context-window-description { flex: none; margin: 0; color: var(--cc-text-muted, #94a3b8); }
.cloudcanvas-ui-context-window-body { min-width: 0; min-height: 0; overflow: auto; }
.cloudcanvas-ui-context-window-body > * { max-width: 100%; box-sizing: border-box; }
`;

// ui/css/menu.js
var UI_MENU_CSS = `
/* ------------------ UI KIT: MENU ------------------ */

/* The menu's own box draws nothing and takes no room where it is mounted: the control places its panels in the viewport. */
.cloudcanvas-ui-menu { display: contents; }
.cloudcanvas-ui-menu-panel {
  position: fixed;
  z-index: var(--cc-z-ui-menu, 1400);
  box-sizing: border-box;
  display: grid;
  min-width: var(--cc-menu-min-width, 168px);
  overflow: auto;
  padding: var(--cc-space-1, 4px);
  font-size: var(--cc-type-md, 13px);
  background: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85)));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-md, 10px);
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.09));
  backdrop-filter: blur(var(--cc-card-blur, 12px));
}
.cloudcanvas-ui-menu-item {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cc-space-3, 12px);
  min-width: 0;
  min-height: var(--cc-control-min, 28px);
  padding: var(--cc-space-1, 4px) var(--cc-space-3, 12px);
  font: inherit;
  text-align: start;
  white-space: nowrap;
  color: inherit;
  background: transparent;
  border: 0;
  border-left: 3px solid transparent;
  border-radius: var(--cc-radius-sm, 6px);
  cursor: pointer;
}
.cloudcanvas-ui-menu-label { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.cloudcanvas-ui-menu-icon { display: inline-flex; flex: none; }
/* One highlight: the pointer moves focus, so the item under it and the item the keys are on are the same item. An open submenu's item keeps it. */
.cloudcanvas-ui-menu-item:is(:hover, :focus, [aria-expanded="true"]):not(:disabled) { background: var(--cc-ui-selected, var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22))); }
.cloudcanvas-ui-menu-item:disabled { opacity: 0.5; cursor: not-allowed; }
/* The panel clips what is drawn outside it, so an item - and a menu with nothing to choose - wears the ring inside. */
:is(.cloudcanvas-ui-menu-item, .cloudcanvas-ui-menu-panel):focus-visible {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px));
}
/* A dangerous item wears its tone as text. Under the highlight that tone loses its contrast: there the label is text again, and the edge carries the tone. */
.cloudcanvas-ui-menu-item[data-tone="danger"] { color: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-menu-item[data-tone="danger"]:is(:hover, :focus):not(:disabled) { color: inherit; border-left-color: var(--cc-tone-danger, #f87171); }
.cloudcanvas-ui-menu-item[aria-haspopup="menu"]::after {
  content: "";
  flex: none;
  width: 0.4em;
  height: 0.4em;
  border-top: 1px solid currentColor;
  border-right: 1px solid currentColor;
  transform: rotate(45deg);
}
.cloudcanvas-ui-menu-separator { height: 1px; margin: var(--cc-space-1, 4px) 0; background: var(--cc-card-border, rgba(255, 255, 255, 0.1)); }

@media (pointer: coarse) {
  .cloudcanvas-ui-menu-item { min-height: var(--cc-control-min-coarse, 44px); }
}
`;

// ui/css/tabs.js
var UI_TABS_CSS = `
/* ------------------ UI KIT: TABS ------------------ */

/* A strip that scrolls clips, so it keeps the room a risen flag stands in. */
.cloudcanvas-ui-tabs {
  --tab-close: var(--cc-control-min, 28px);
  --tab-close-back: calc(-1 * var(--tab-close));
  display: flex;
  gap: var(--cc-space-1, 4px);
  padding-top: var(--cc-ui-flag-rise, 0px);
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scrollbar-width: thin;
}
.cloudcanvas-ui-tabs-item { display: inline-flex; align-items: center; flex: none; overflow-x: clip; scroll-snap-align: start; }
.cloudcanvas-ui-tabs-tab, .cloudcanvas-ui-tabs-close {
  min-height: var(--cc-control-min, 28px);
  font: inherit;
  color: var(--cc-text, #e2e8f0);
  background: transparent;
  border: 0;
  cursor: pointer;
}
/* A tab is one row: its mark, its label, its badge. The label is what gives way. */
.cloudcanvas-ui-tabs-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--cc-space-1, 4px);
  max-width: var(--cc-ui-tab-width, 16rem);
  padding: var(--cc-space-1, 4px) var(--cc-space-3, 12px);
  white-space: nowrap;
  border-bottom: 2px solid transparent;
}
.cloudcanvas-ui-tabs-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
/* The icon is a mark in the tab's own ink; it never shrinks, so the label is what gives way. A kit icon is as large as the label's text, so it makes no tab taller; a host's own element is as large as the host draws it. */
.cloudcanvas-ui-tabs-icon { display: inline-flex; flex: none; }
.cloudcanvas-ui-tabs-icon > .cloudcanvas-ui-icon { width: 1em; height: 1em; }
.cloudcanvas-ui-tabs-tab > .cloudcanvas-ui-badge { flex: none; }
.cloudcanvas-ui-tabs-tab[aria-selected="true"] { border-bottom-color: var(--cc-accent, #38bdf8); font-weight: var(--cc-weight-semibold, 600); }
.cloudcanvas-ui-tabs-tab:disabled { opacity: 0.5; cursor: not-allowed; }
/* A badge needs the height a tab's padding takes: the label is centred in the whole tab instead, where it already sat. */
.cloudcanvas-ui-tabs-tab.is-badged { padding-top: 0; padding-bottom: 0; }
/* A pinned tab stays put and cannot be closed: a small mark before its label says so, in the label's own colour. */
.cloudcanvas-ui-tabs-tab[data-pinned="true"]::before {
  content: "";
  flex: none;
  width: 0.375em;
  height: 0.375em;
  background: currentColor;
  border-radius: var(--cc-radius-pill, 9999px);
}
/* The close control stands back over the far end of its tab, in the room the tab keeps for it. */
.cloudcanvas-ui-tabs .is-closable > .cloudcanvas-ui-tabs-tab { padding-right: var(--tab-close); }
.cloudcanvas-ui-tabs-close { position: relative; flex: none; align-self: stretch; width: var(--tab-close); margin-left: var(--tab-close-back); padding: 0; }
/* The ring is worn inside: a strip cuts what is drawn outside its tabs. */
.cloudcanvas-ui-tabs-tab:focus-visible {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px));
}

/* The folder face: opaque, the tab in front of whatever is behind it in its row. */
.cloudcanvas-ui-tabs[data-face="folder"] {
  --tab-face: linear-gradient(var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85))), var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85))));
  --layer-shade: linear-gradient(var(--cc-ui-tab-layer, var(--cc-scope-bg, rgba(0, 0, 0, 0.2))), var(--cc-ui-tab-layer, var(--cc-scope-bg, rgba(0, 0, 0, 0.2))));
}
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-tab {
  position: relative;
  align-self: stretch;
  background-color: var(--cc-bg, #0f1117);
  background-image: var(--tab-face);
  border-top: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-left: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-right: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-radius: var(--cc-radius-sm, 6px) var(--cc-radius-sm, 6px) 0 0;
  box-shadow: var(--cc-ui-tab-layer-shadow, var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.06)));
}
/* One step back: a step lower, under one wash of shade. A flag that rises keeps its height. */
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-item:not(.is-active) { padding-top: var(--cc-ui-tab-layer-step, 3px); }
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-item:not(.is-active) > .cloudcanvas-ui-tabs-tab { background-image: var(--layer-shade), var(--tab-face); }
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-item:not(.is-active) .cloudcanvas-ui-badge[data-shape="flag"] {
  transform: translateY(calc(-1 * (var(--cc-ui-flag-rise, 0px) + min(var(--cc-ui-flag-rise, 0px), var(--cc-ui-tab-layer-step, 3px)))));
}

/* A tab in hand, and the bar where it would land. */
.cloudcanvas-ui-tabs.is-drag-active, .cloudcanvas-ui-tabs.is-drag-active button { cursor: grabbing; }
.cloudcanvas-ui-tabs-item.is-dragging > .cloudcanvas-ui-tabs-tab {
  outline: var(--cc-focus-ring-width, 2px) dashed var(--cc-ui-drop, var(--cc-accent, #38bdf8));
  outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px));
}
.cloudcanvas-ui-tabs-item[data-drop] { position: relative; }
.cloudcanvas-ui-tabs-item[data-drop]::after {
  content: "";
  position: absolute;
  inset: 0 auto 0 0;
  z-index: var(--cc-z-ui-raised, 2);
  width: var(--cc-focus-ring-width, 2px);
  background: var(--cc-ui-drop, var(--cc-accent, #38bdf8));
  outline: 1px solid var(--cc-bg, #0f1117);
}
.cloudcanvas-ui-tabs-item[data-drop="after"]::after { inset: 0 0 0 auto; }

/* Under a finger a tab is 44px tall and its close control 44px wide. */
@media (pointer: coarse) {
  .cloudcanvas-ui-tabs { --tab-close: var(--cc-control-min-coarse, 44px); }
  .cloudcanvas-ui-tabs-tab, .cloudcanvas-ui-tabs-close { min-height: var(--cc-control-min-coarse, 44px); }
}
`;

// ui/css/tabs-layers.js
var UI_TAB_LAYERS_CSS = `
/* ------------------ UI KIT: TAB LAYERS ------------------ */

.cloudcanvas-ui-tabs-layers { display: inline-flex; align-self: stretch; }
.cloudcanvas-ui-tabs-layer {
  position: relative;
  flex: none;
  box-sizing: border-box;
  min-height: var(--cc-control-min, 28px);
  padding: 0;
  font: inherit;
  font-size: var(--cc-type-sm, 12px);
  color: var(--cc-text, #e2e8f0);
  background: transparent;
  border: 0;
  cursor: pointer;
}
.cloudcanvas-ui-tabs-layer:disabled { opacity: 0.5; cursor: not-allowed; }
/* The face carries the label, and cuts one that is too long for it. */
.cloudcanvas-ui-tabs-layer-face { box-sizing: border-box; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* The ring is the face's, inside it: on a folder strip the face is in front of every neighbour by then, and wider than the place it left. */
.cloudcanvas-ui-tabs-layer:focus-visible { outline: none; }
.cloudcanvas-ui-tabs-layer:focus-visible > .cloudcanvas-ui-tabs-layer-face {
  outline: var(--cc-focus-ring-width, 2px) solid var(--cc-focus-ring, var(--cc-accent, #38bdf8));
  outline-offset: calc(-1 * var(--cc-focus-ring-width, 2px));
}
/* The fold's menu is mounted beside the strip and takes no room there. */
.cloudcanvas-ui-tabs-menu { display: contents; }

/* On a line strip: the label in line, then a mark that points on to the tab. */
.cloudcanvas-ui-tabs[data-face="line"] .cloudcanvas-ui-tabs-layer {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--cc-space-1, 4px);
  max-width: var(--cc-ui-tab-layer-width, 12rem);
}
.cloudcanvas-ui-tabs[data-face="line"] .cloudcanvas-ui-tabs-layer-face { min-width: 0; padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px); border-radius: var(--cc-radius-sm, 6px); }
.cloudcanvas-ui-tabs[data-face="line"] .cloudcanvas-ui-tabs-layer::after {
  content: "";
  flex: none;
  width: 0.4em;
  height: 0.4em;
  border-top: 1px solid currentColor;
  border-right: 1px solid currentColor;
  transform: rotate(45deg);
}
.cloudcanvas-ui-tabs[data-face="line"] .cloudcanvas-ui-tabs-layer:is(:hover, :focus-visible):not(:disabled) > .cloudcanvas-ui-tabs-layer-face { background: var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)); }

/* On a folder strip: a stack. The button is what peeks out; its face is free of the row. */
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer { width: var(--cc-ui-tab-layer-peek, 4.5rem); }
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer.is-fold { width: var(--cc-control-min, 28px); }
/* The label starts at the face's near edge, at its top as on a folder's tab, and ends before the corner the face is tucked under. */
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer-face {
  position: absolute;
  inset: var(--cc-ui-tab-layer-step, 3px) auto 0 0;
  width: max-content;
  min-width: calc(100% + var(--cc-radius-sm, 6px));
  max-width: calc(100% + var(--cc-radius-sm, 6px));
  padding: var(--cc-space-1, 4px) var(--cc-space-3, 12px) 0 var(--cc-space-2, 8px);
  line-height: 1.2;
  text-align: start;
  background-color: var(--cc-bg, #0f1117);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  border-width: 1px 0 0 1px;
  border-radius: var(--cc-radius-sm, 6px) var(--cc-radius-sm, 6px) 0 0;
  box-shadow: var(--cc-ui-tab-layer-shadow, var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.06)));
}
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer.is-fold > .cloudcanvas-ui-tabs-layer-face { padding-right: var(--cc-space-2, 8px); text-align: center; }
/* One step back, one step lower and one wash of shade more over the tab's own face. */
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer[data-depth="1"] > .cloudcanvas-ui-tabs-layer-face { background-image: var(--layer-shade), var(--tab-face); }
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer[data-depth="2"] > .cloudcanvas-ui-tabs-layer-face {
  top: calc(2 * var(--cc-ui-tab-layer-step, 3px));
  background-image: var(--layer-shade), var(--layer-shade), var(--tab-face);
}
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer[data-depth="3"] > .cloudcanvas-ui-tabs-layer-face {
  top: calc(3 * var(--cc-ui-tab-layer-step, 3px));
  background-image: var(--layer-shade), var(--layer-shade), var(--layer-shade), var(--tab-face);
}
/* Behind a tab a step back: one wash more. No heavier than the rules above, so a layer brought forward is still lit. */
.cloudcanvas-ui-tabs[data-face="folder"] :where(.cloudcanvas-ui-tabs-item:not(.is-active)) .cloudcanvas-ui-tabs-layer[data-depth="1"] > .cloudcanvas-ui-tabs-layer-face { background-image: var(--layer-shade), var(--layer-shade), var(--tab-face); }
.cloudcanvas-ui-tabs[data-face="folder"] :where(.cloudcanvas-ui-tabs-item:not(.is-active)) .cloudcanvas-ui-tabs-layer[data-depth="2"] > .cloudcanvas-ui-tabs-layer-face { background-image: var(--layer-shade), var(--layer-shade), var(--layer-shade), var(--tab-face); }
.cloudcanvas-ui-tabs[data-face="folder"] :where(.cloudcanvas-ui-tabs-item:not(.is-active)) .cloudcanvas-ui-tabs-layer[data-depth="3"] > .cloudcanvas-ui-tabs-layer-face {
  background-image: var(--layer-shade), var(--layer-shade), var(--layer-shade), var(--layer-shade), var(--tab-face);
}
/* Under the pointer or the keys a layer comes to the front and opens out to its label, over what stood in front of it:
   whole now, and lit as a control is under the pointer rather than shaded as something behind. */
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer:is(:hover, :focus-visible):not(:disabled) { z-index: var(--cc-z-ui-raised, 2); }
.cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer:is(:hover, :focus-visible):not(:disabled) > .cloudcanvas-ui-tabs-layer-face {
  max-width: var(--cc-ui-tab-layer-width, 12rem);
  background-image: linear-gradient(var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22)), var(--cc-btn-bg-hover, rgba(56, 189, 248, 0.22))), var(--tab-face);
  border-right-width: 1px;
}

/* A folder layer eases open only for a user who has not asked for less motion. */
@media (prefers-reduced-motion: no-preference) {
  .cloudcanvas-ui-tabs[data-face="folder"] .cloudcanvas-ui-tabs-layer-face { transition: max-width 120ms ease-out; }
}
@media (pointer: coarse) {
  .cloudcanvas-ui-tabs-layer { min-width: var(--cc-control-min-coarse, 44px); min-height: var(--cc-control-min-coarse, 44px); }
}
`;

// ui/styles.js
var UI_STYLE_ID = "cloudcanvas-ui-styles";
var ALTERNATE_ID = "cloudcanvas-lib-ui-styles";
var UI_CSS = `${UI_CONTROLS_CSS}${UI_FORMS_CSS}${UI_OVERLAYS_CSS}${UI_VIEWS_CSS}${UI_CALENDAR_CSS}${UI_TIMELINE_CSS}${UI_CONTEXT_CSS}${UI_MENU_CSS}${UI_TABS_CSS}${UI_TAB_LAYERS_CSS}${UI_SCOPE_PICKER_CSS}`;
function injectSheet(doc, id, css, { nonce } = {}) {
  if (!doc?.createElement || !doc.head) return null;
  const existing = doc.getElementById(id);
  if (existing) return existing;
  const style = doc.createElement("style");
  style.id = id;
  if (nonce) style.setAttribute("nonce", String(nonce));
  style.textContent = css;
  doc.head.append(style);
  return style;
}
function injectUiStyles(doc = globalThis.document, options) {
  return installUiSheet(doc, UI_CSS, options);
}
function installUiSheet(doc, css, options) {
  if (!doc?.createElement || !doc.head) return null;
  const current = doc.getElementById(UI_STYLE_ID);
  if (current?.getAttribute("data-cc-ui-sheet")) return current;
  const alternate = doc.getElementById(ALTERNATE_ID);
  if (alternate) return alternate;
  const sheet = injectSheet(doc, current ? ALTERNATE_ID : UI_STYLE_ID, css, options);
  sheet.setAttribute("data-cc-ui-sheet", css === UI_CSS ? "base" : "full");
  return sheet;
}

// ui/css/graph-edit.js
var EDITOR = ".cloudcanvas-ui-graph[data-layout][data-organic-editing]";
var GRAPH_EDIT_CSS = `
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

// ui/css/graph.js
var LINE3 = "var(--cc-ui-grid-line, var(--cc-card-border, rgba(255, 255, 255, 0.1)))";
var ACCENT2 = "var(--cc-accent, #38bdf8)";
var TARGET = "max(100%, calc(var(--cc-control-min-coarse, 44px) / var(--graph-k, 1)))";
var reach = (room) => `max(100%, min(calc(24px / var(--graph-k, 1)), ${room}))`;
var UI_GRAPH_CSS = `/* ------------------ UI KIT: GRAPH ------------------ */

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
  border: 1px solid ${LINE3};
  border-radius: var(--cc-radius-md, 10px);
  cursor: grab;
}
.cloudcanvas-ui-graph-viewport:is(.is-panning, .is-drag-active) { cursor: grabbing; }
:is(.cloudcanvas-ui-graph-world, .cloudcanvas-ui-graph-edges, .cloudcanvas-ui-graph-nodes) { position: absolute; top: 0; left: 0; transform-origin: 0 0; overflow: visible; }
.cloudcanvas-ui-graph-edges { pointer-events: none; }
.cloudcanvas-ui-graph-overlay { z-index: var(--cc-z-ui-raised, 2); }

.cloudcanvas-ui-graph-edge { fill: none; stroke: var(--cc-connector, rgba(56, 189, 248, 0.6)); stroke-width: 1.5; }
.cloudcanvas-ui-graph-edge.is-related { stroke-dasharray: 6 5; }
.cloudcanvas-ui-graph-edge.is-depends-on { stroke: ${ACCENT2}; stroke-width: 2; }
.cloudcanvas-ui-graph-arrow { fill: ${ACCENT2}; }
/* A label is a chip on its edge: the surface's colour behind its words, so the line does not run through them. */
.cloudcanvas-ui-graph-edge-label-back { fill: var(--cc-ui-surface, var(--cc-card-bg, rgba(30, 41, 59, 0.85))); stroke: ${LINE3}; stroke-width: 1px; }
.cloudcanvas-ui-graph-edge-label-text { fill: var(--cc-text-muted, #94a3b8); font-size: var(--cc-type-xs, 11px); }
.cloudcanvas-ui-graph-draft { fill: none; stroke: ${ACCENT2}; stroke-width: 2; stroke-dasharray: 4 4; }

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
  border-left: 4px solid ${ACCENT2};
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
.cloudcanvas-ui-graph-node[aria-expanded="false"] .cloudcanvas-ui-graph-toggle { color: var(--cc-ui-on-accent, #0f172a); background: ${ACCENT2}; border-color: ${ACCENT2}; }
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
  border: 2px solid ${ACCENT2};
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
  width: ${reach("40px")};
  height: ${reach("30px")};
  translate: -50% -50%;
}
.cloudcanvas-ui-graph-handle::after {
  content: "";
  position: absolute;
  top: 50%;
  left: -2px;
  width: ${reach("40px")};
  height: ${reach("30px")};
  translate: 0 -50%;
}

/* The "more" button of the selected node: its top right corner, the title keeping its room. Its reach is its own. */
.cloudcanvas-ui-graph-more { top: 3px; right: 3px; }
.cloudcanvas-ui-graph-more::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: ${reach("36px")};
  height: ${reach("36px")};
  translate: -50% -50%;
}
/* Drawn at the graph's zoom it would shrink to a dot on a map zoomed out to the 0.5 a big one opens at: it holds 16px on the screen, up to 36 of the graph's own units. */
.cloudcanvas-ui-graph-node { --item-more-size: min(max(1.5rem, calc(16px / var(--graph-k, 1))), 2.25rem); --item-more-room: calc(var(--item-more-size) + 4px); }
.cloudcanvas-ui-graph[data-can-menu] .cloudcanvas-ui-graph-node.is-selected .cloudcanvas-ui-graph-node-label { padding-right: var(--item-more-room); }

.cloudcanvas-ui-graph-node.is-selected {
  box-shadow: var(--cc-ui-selected-ring, inset 0 0 0 2px ${ACCENT2}), var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4));
}
.cloudcanvas-ui-graph-node.is-path { border-color: ${ACCENT2}; }
:is(.cloudcanvas-ui-graph-node, .cloudcanvas-ui-graph-edge, .cloudcanvas-ui-graph-edge-label).is-dim, .cloudcanvas-ui-graph-node.is-unmatched { opacity: 0.4; }
.cloudcanvas-ui-graph-node.is-drop-target { outline: 2px dashed var(--cc-ui-drop, ${ACCENT2}); outline-offset: 3px; }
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
  border: 1px solid ${LINE3};
  border-radius: var(--cc-radius-sm, 6px);
  box-shadow: var(--cc-shadow-1, 0 4px 16px rgba(0, 0, 0, 0.4));
  touch-action: none;
  cursor: pointer;
}
.cloudcanvas-ui-graph-minimap-picture { display: block; width: 100%; height: 100%; }
.cloudcanvas-ui-graph-minimap-node { fill: var(--cc-text-muted, #94a3b8); fill-opacity: 0.6; }
.cloudcanvas-ui-graph-minimap-node.is-selected { fill: ${ACCENT2}; fill-opacity: 1; }
.cloudcanvas-ui-graph-minimap-view { fill: var(--cc-btn-bg, rgba(56, 189, 248, 0.12)); stroke: ${ACCENT2}; stroke-width: 2; vector-effect: non-scaling-stroke; }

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

// ui/css/graph-organic.js
var editor = ".cloudcanvas-ui-graph[data-organic-editing]";
var map = editor + "[data-layout=organic]";
var node = map + " .cloudcanvas-ui-graph-node";
var cue = "[data-graph-activities]";
var UI_ORGANIC_CSS = `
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

// ui/graph/styles.js
var GRAPH_STYLE_ID = "cloudcanvas-lib-ui-graph-styles";
var GRAPH_CSS = UI_GRAPH_CSS + UI_ORGANIC_CSS;
function injectGraphStyles(doc = globalThis.document, options = {}) {
  const base = injectUiStyles(doc, options);
  if (!base || base.getAttribute("data-cc-ui-sheet") === "full") return base;
  const nonce = base.nonce || base.getAttribute("nonce") || options.nonce;
  return injectSheet(doc, GRAPH_STYLE_ID, GRAPH_CSS, { nonce });
}

// ui/dom.js
function documentOf(host) {
  const doc = host?.ownerDocument ?? null;
  if (!host || typeof host.append !== "function" || !doc?.createElement) {
    throw new TypeError("A host element attached to a document is required");
  }
  return doc;
}
function applyAttrs(node2, attrs) {
  for (const [name, value] of Object.entries(attrs ?? {})) {
    if (value === null || value === void 0 || value === false) continue;
    node2.setAttribute(name, value === true ? "" : String(value));
  }
}
function el(doc, tag, { className = "", text: text2, attrs } = {}) {
  const node2 = doc.createElement(tag);
  if (className) node2.className = className;
  if (text2 !== void 0 && text2 !== null) node2.append(doc.createTextNode(String(text2)));
  applyAttrs(node2, attrs);
  return node2;
}
var SVG_NS = "http://www.w3.org/2000/svg";
function svg(doc, tag, attrs = {}) {
  const node2 = doc.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attrs)) node2.setAttribute(name, String(value));
  return node2;
}
function textNode(doc, parent, value = "") {
  const node2 = doc.createTextNode(String(value ?? ""));
  parent.append(node2);
  return node2;
}
function writeText(node2, value) {
  const next = String(value ?? "");
  if (node2.data !== next) node2.data = next;
}
var BUTTON_CLASS = "cloudcanvas-ui-button";
function isOff(node2) {
  return node2.getAttribute("aria-disabled") === "true";
}
function setOff(node2, off) {
  if (off) node2.setAttribute("aria-disabled", "true");
  else node2.removeAttribute("aria-disabled");
}
function button(doc, { label, className = "", ariaLabel, title, disabled = false, off = false, onClick: onClick3, signal, attrs } = {}) {
  const node2 = el(doc, "button", { className: className ? `${BUTTON_CLASS} ${className}` : BUTTON_CLASS, text: label, attrs });
  node2.type = "button";
  if (ariaLabel) node2.setAttribute("aria-label", ariaLabel);
  if (title) node2.title = title;
  node2.disabled = Boolean(disabled);
  setOff(node2, off);
  if (typeof onClick3 === "function") {
    node2.addEventListener("click", (event) => {
      if (!isOff(node2)) onClick3(event);
    }, signal ? { signal } : void 0);
  }
  return node2;
}
var FIELD_CLASS = "cloudcanvas-ui-field";
var SR_ONLY_CLASS = "cloudcanvas-ui-sr-only";
function input(doc, options = {}) {
  const { type = "text", label, value, placeholder, name, className = "", required = false } = options;
  const classes = className ? `${FIELD_CLASS} ${className}` : FIELD_CLASS;
  const node2 = el(doc, type === "textarea" ? "textarea" : "input", { className: classes, attrs: options.attrs });
  if (type !== "textarea") node2.type = type;
  if (label && !node2.hasAttribute("aria-labelledby")) node2.setAttribute("aria-label", String(label));
  if (placeholder) node2.placeholder = String(placeholder);
  if (name) node2.name = String(name);
  if (value !== void 0 && value !== null) node2.value = String(value);
  node2.required = Boolean(required);
  if (typeof options.onInput === "function") {
    node2.addEventListener("input", () => options.onInput(node2.value), options.signal ? { signal: options.signal } : void 0);
  }
  return node2;
}
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
function visualBox(view) {
  const viewport = view.visualViewport;
  return {
    left: viewport?.offsetLeft ?? 0,
    top: viewport?.offsetTop ?? 0,
    width: viewport?.width ?? view.innerWidth,
    height: viewport?.height ?? view.innerHeight
  };
}
var ITEM_ID = "data-ui-id";
var ITEM_PART = "data-ui-for";
function itemNodeOf(element, root = null) {
  const from = element?.nodeType === 3 ? element.parentElement : element;
  const node2 = from?.closest?.(`[${ITEM_ID}], [${ITEM_PART}]`) ?? null;
  return node2 && (root === null || root.contains(node2)) ? node2 : null;
}
function itemIdOf(element) {
  const node2 = itemNodeOf(element);
  return node2 ? node2.getAttribute(ITEM_ID) ?? node2.getAttribute(ITEM_PART) : null;
}
function markSelected(node2, selected) {
  node2.classList.toggle("is-selected", selected);
  if (selected) node2.setAttribute("aria-current", "true");
  else node2.removeAttribute("aria-current");
}
function uniqueItems(items, kind) {
  if (!Array.isArray(items)) throw new TypeError(`${kind} items must be an array`);
  const ids = /* @__PURE__ */ new Set();
  for (const item of items) {
    const id = item?.id;
    if (typeof id !== "string" || id.trim() === "" || ids.has(id)) {
      throw new TypeError(`Invalid or duplicate ${kind} id: ${String(id)}`);
    }
    ids.add(id);
  }
  return items;
}
function focusablesIn(root) {
  const selector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
  return Array.from(root.querySelectorAll(selector)).filter((node2) => !node2.disabled && !node2.closest("[hidden]") && node2.getAttribute("tabindex") !== "-1");
}
var sequence = 0;
function uniqueId(prefix) {
  sequence += 1;
  return `${prefix}-${sequence}`;
}
function createLife() {
  const controller = new AbortController();
  const timers = /* @__PURE__ */ new Set();
  const disposers = [];
  return {
    get signal() {
      return controller.signal;
    },
    get dead() {
      return controller.signal.aborted;
    },
    on(target, type, handler, options = {}) {
      if (!controller.signal.aborted) target.addEventListener(type, handler, { ...options, signal: controller.signal });
    },
    later(fn, ms) {
      if (controller.signal.aborted) return () => {
      };
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
      return () => {
        clearTimeout(id);
        timers.delete(id);
      };
    },
    add(dispose) {
      disposers.push(dispose);
    },
    destroy() {
      if (controller.signal.aborted) return false;
      controller.abort();
      for (const id of timers) clearTimeout(id);
      timers.clear();
      for (const dispose of disposers.splice(0).reverse()) dispose();
      return true;
    }
  };
}

// ui/render.js
function setValue(control, value) {
  const next = String(value ?? "");
  if (control.ownerDocument.activeElement === control || control.value === next) return false;
  control.value = next;
  return true;
}
function setLabel(node2, label) {
  const next = String(label ?? "");
  let written = false;
  for (const name of ["aria-label", "title"]) {
    if (node2.getAttribute(name) === next) continue;
    node2.setAttribute(name, next);
    written = true;
  }
  return written;
}
function show(node2, visible) {
  const hidden = !visible;
  if (node2.hidden === hidden) return false;
  node2.hidden = hidden;
  return true;
}
function keepFocus(scope, active) {
  if (!active || typeof active.focus !== "function" || !scope.contains(active)) return false;
  if (active.ownerDocument.activeElement === active) return false;
  active.focus();
  return true;
}
function placeChildren(container, nodes) {
  nodes.forEach((node2, index) => {
    const at = container.childNodes[index] ?? null;
    if (at !== node2) container.insertBefore(node2, at);
  });
  while (container.childNodes.length > nodes.length) container.lastChild.remove();
}
function entryFor(entries, create, item, key) {
  if (entries.has(key)) return entries.get(key);
  const entry = create(item);
  if (!entry?.node) throw new TypeError(`rowCache: create() returned no node for key "${key}"`);
  entries.set(key, entry);
  return entry;
}
function rowCache({ create, update: update3, key = (item) => item.id } = {}) {
  if (typeof create !== "function") throw new TypeError("rowCache: create must be a function");
  const entries = /* @__PURE__ */ new Map();
  return {
    sync(items) {
      const seen = /* @__PURE__ */ new Set();
      const nodes = [];
      for (const item of items) {
        const id = String(key(item));
        if (seen.has(id)) throw new TypeError(`Duplicate row key: ${id}`);
        seen.add(id);
        const entry = entryFor(entries, create, item, id);
        update3?.(entry, item);
        nodes.push(entry.node);
      }
      for (const id of [...entries.keys()]) if (!seen.has(id)) entries.delete(id);
      return nodes;
    },
    get: (id) => entries.get(String(id)) ?? null
  };
}

// ui/roving.js
var STEPS = Object.freeze({
  horizontal: { ArrowLeft: -1, ArrowRight: 1 },
  vertical: { ArrowUp: -1, ArrowDown: 1 },
  both: { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }
});
function nextIndex(key, index, count, { orientation = "vertical", wrap: wrap2 = false } = {}) {
  if (count <= 0) return null;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  const step = STEPS[orientation]?.[key];
  if (step === void 0) return null;
  const from = index < 0 ? step > 0 ? -1 : count : index;
  const to = from + step;
  if (wrap2) return (to + count) % count;
  return Math.min(count - 1, Math.max(0, to));
}
function setTabStop(nodes, current) {
  for (const node2 of nodes) node2.setAttribute("tabindex", node2 === current ? "0" : "-1");
}
function isTypingTarget(event) {
  const target = event.target;
  if (!target || typeof target.closest !== "function") return false;
  return Boolean(target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));
}

// ui/tokens.js
var C = /* @__PURE__ */ Object.freeze({ COLOR: "color", SIZE: "size", SHADOW: "shadow", TYPE: "type", Z_INDEX: "z-index" });
var UI_TOKENS = /* @__PURE__ */ Object.freeze({
  /* ---- colour ---- */
  "--cc-ui-surface": { category: C.COLOR, purpose: "Surface of dialogs, toasts and sticky timeline chrome" },
  "--cc-ui-backdrop": { category: C.COLOR, purpose: "Dimming layer behind a modal dialog" },
  "--cc-ui-selected": { category: C.COLOR, purpose: "Fill of a highlighted result option" },
  "--cc-ui-scope-fade": { category: C.COLOR, purpose: "Tint over the end of a scope list where more rows are reachable" },
  "--cc-ui-on-accent": { category: C.COLOR, purpose: "Text on an accent fill (primary button, pressed view, today)" },
  "--cc-ui-grid-line": { category: C.COLOR, purpose: "Rules between calendar, board and timeline cells" },
  "--cc-ui-hour-lines": { category: C.COLOR, purpose: "Hour-rule background pattern of the week and day grids" },
  "--cc-ui-bar": { category: C.COLOR, purpose: "Fill of a calendar event and a timeline bar" },
  "--cc-ui-bar-text": { category: C.COLOR, purpose: "Text on a calendar event and a timeline bar" },
  "--cc-ui-drop": { category: C.COLOR, purpose: "Outline of a drop target and of an item being moved" },
  "--cc-ui-today": { category: C.COLOR, purpose: "Fill marking today's date" },
  "--cc-ui-flag-light": { category: C.COLOR, purpose: "Light on a flag badge: its sheen, its top edge and the lit side of its staff" },
  "--cc-ui-flag-shade": { category: C.COLOR, purpose: "Shade on a flag badge: under its sheen, at its staff and in its folded tail" },
  "--cc-ui-flag-shadow": { category: C.COLOR, purpose: "Shadow a flag badge casts on what it is planted on" },
  "--cc-ui-tab-layer": { category: C.COLOR, purpose: "Shade a folder layer behind a tab takes, once for each step back it stands" },
  "--cc-ui-tone-1": { category: C.COLOR, purpose: "Category tone 1 of 8: the edge of a card, event, bar, chip or tree item marked tone 1" },
  "--cc-ui-tone-2": { category: C.COLOR, purpose: "Category tone 2 of 8: the edge of a card, event, bar, chip or tree item marked tone 2" },
  "--cc-ui-tone-3": { category: C.COLOR, purpose: "Category tone 3 of 8: the edge of a card, event, bar, chip or tree item marked tone 3" },
  "--cc-ui-tone-4": { category: C.COLOR, purpose: "Category tone 4 of 8: the edge of a card, event, bar, chip or tree item marked tone 4" },
  "--cc-ui-tone-5": { category: C.COLOR, purpose: "Category tone 5 of 8: the edge of a card, event, bar, chip or tree item marked tone 5" },
  "--cc-ui-tone-6": { category: C.COLOR, purpose: "Category tone 6 of 8: the edge of a card, event, bar, chip or tree item marked tone 6" },
  "--cc-ui-tone-7": { category: C.COLOR, purpose: "Category tone 7 of 8: the edge of a card, event, bar, chip or tree item marked tone 7" },
  "--cc-ui-tone-8": { category: C.COLOR, purpose: "Category tone 8 of 8: the edge of a card, event, bar, chip or tree item marked tone 8" },
  /* ---- geometry and stacking ---- */
  "--cc-ui-dialog-width": { category: C.SIZE, purpose: "Maximum width of a dialog panel" },
  "--cc-ui-flag-rise": { category: C.SIZE, purpose: "How far a flag badge stands out of the top of what holds it; tabs and the nav bar keep that room" },
  "--cc-ui-tab-width": { category: C.SIZE, purpose: "Most room a tab takes; a longer label is cut with an ellipsis" },
  "--cc-ui-tab-layer-peek": { category: C.SIZE, purpose: "How much of a folder layer shows past whatever stands in front of it" },
  "--cc-ui-tab-layer-step": { category: C.SIZE, purpose: "How much lower a folder layer stands for each step back from its tab" },
  "--cc-ui-tab-layer-width": { category: C.SIZE, purpose: "Most room a folder layer takes when it comes forward to be read" },
  "--cc-ui-toast-offset": { category: C.SIZE, purpose: "Gap between the toast stack and the bottom of the viewport" },
  "--cc-ui-toast-inset-bottom": { category: C.SIZE, purpose: "Room kept clear under the toast stack, for a bar or a button a host floats there; the toast offset when unset" },
  "--cc-ui-toast-inset-left": { category: C.SIZE, purpose: "Room kept clear to the left of the toast stack" },
  "--cc-ui-toast-inset-right": { category: C.SIZE, purpose: "Room kept clear to the right of the toast stack" },
  "--cc-ui-hour-height": { category: C.SIZE, purpose: "Height of one hour in the week and day grids" },
  "--cc-ui-time-height": { category: C.SIZE, purpose: "Visible height of the scrolling hour grid" },
  "--cc-ui-timeline-height": { category: C.SIZE, purpose: "Visible height of the timeline sheet" },
  "--cc-ui-gutter": { category: C.SIZE, purpose: "Width of the timeline label column" },
  "--cc-ui-graph-height": { category: C.SIZE, purpose: "Height of the relationship-graph viewport" },
  "--cc-ui-tab-layer-shadow": { category: C.SHADOW, purpose: "Shadow a folder tab casts on the layer behind it" },
  "--cc-ui-selected-ring": { category: C.SHADOW, purpose: "Ring inside a card, chip, bar or heading a view marks as the selected item" },
  "--cc-z-ui-context": { category: C.Z_INDEX, purpose: "Nonmodal floating context windows: the lowest of the floating layers, below toasts, dialogs and menus" },
  "--cc-z-ui-toast": { category: C.Z_INDEX, purpose: "Toast stack: above the floating context windows, below a dialog and below a menu, which it must not cover" },
  "--cc-z-ui-dialog": { category: C.Z_INDEX, purpose: "A dialog that is not modal: above toasts, below a menu opened over it (a modal dialog is in the top layer)" },
  "--cc-z-ui-popover": { category: C.Z_INDEX, purpose: "Popovers: above a dialog that is not modal and the toasts, below a menu opened from one" },
  "--cc-z-ui-menu": { category: C.Z_INDEX, purpose: "Menus: the top floating layer, above the context windows, toasts and dialogs one may be opened over" },
  "--cc-z-ui-raised": { category: C.Z_INDEX, purpose: "Parts raised inside a UI view: sticky labels, a card being dragged" },
  "--cc-z-ui-sticky": { category: C.Z_INDEX, purpose: "Sticky headers inside a UI view, above raised parts (the timeline axis)" },
  /* ---- type ---- */
  "--cc-ui-font-math": { category: C.TYPE, purpose: "Font stack for maths: a font with an OpenType MATH table stretches brackets and sets large operators" }
});

// ui/drag.js
var DRAG_START_PX = 4;
var TOUCH_DRAG_DELAY_MS = 350;
var TOUCH_DRAG_START_PX = 10;
function pointOf(event) {
  return { x: event.clientX, y: event.clientY };
}
function travelled(press2, event) {
  return Math.hypot(event.clientX - press2.x, event.clientY - press2.y);
}
function swallowNextClick(life, container) {
  const swallow = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };
  container.addEventListener("click", swallow, { capture: true, once: true, signal: life.signal });
  life.later(() => container.removeEventListener("click", swallow, { capture: true }), 0);
}
function begin(state, container, options) {
  state.dragging = true;
  try {
    container.setPointerCapture?.(state.press.id);
  } catch {
  }
  container.classList.add("is-drag-active");
  options.onStart?.(state.press.item, { x: state.press.x, y: state.press.y }, state.press.target);
}
function finish(state, container, options, point) {
  const wasDragging = state.dragging;
  state.cancelTouch?.();
  state.cancelTouch = null;
  state.press = null;
  state.dragging = false;
  container.classList.remove("is-drag-active");
  if (wasDragging) options.onEnd?.(point);
  return wasDragging;
}
function press(life, state, container, options, event) {
  if (event.button !== 0 || state.press) return;
  const item = event.target.closest?.(options.selector);
  if (!item || !container.contains(item) || options.canStart?.(item, event) === false) return;
  const touch = event.pointerType === "touch";
  state.press = { id: event.pointerId, item, target: event.target, x: event.clientX, y: event.clientY, touch, ready: !touch };
  if (touch) state.cancelTouch = life.later(() => {
    if (state.press) state.press.ready = true;
  }, options.touchDelay ?? TOUCH_DRAG_DELAY_MS);
}
function slopOf(current, options) {
  return current.touch && current.ready ? options.touchThreshold ?? TOUCH_DRAG_START_PX : options.threshold ?? DRAG_START_PX;
}
function move(state, container, options, event) {
  const current = state.press;
  if (!current || event.pointerId !== current.id) return;
  if (state.dragging) {
    options.onMove?.(pointOf(event));
    return;
  }
  if (travelled(current, event) <= slopOf(current, options)) return;
  if (!current.ready) {
    finish(state, container, options, null);
    return;
  }
  begin(state, container, options);
  options.onMove?.(pointOf(event));
}
function trackDrag(life, container, options) {
  const state = { press: null, dragging: false, cancelTouch: null };
  life.on(container, "pointerdown", (event) => press(life, state, container, options, event));
  life.on(container, "pointermove", (event) => move(state, container, options, event));
  life.on(container, "pointerup", (event) => {
    if (state.press?.id !== event.pointerId) return;
    if (finish(state, container, options, pointOf(event))) swallowNextClick(life, container);
  });
  life.on(container, "pointercancel", (event) => {
    if (state.press?.id === event.pointerId) finish(state, container, options, null);
  });
  life.on(container, "touchmove", (event) => {
    if (state.dragging || state.press?.touch && state.press.ready) event.preventDefault();
  }, { passive: false });
  life.on(container, "contextmenu", (event) => {
    if (state.press?.touch) event.preventDefault();
  });
  const doc = container.ownerDocument;
  life.on(doc, "keydown", (event) => {
    if (event.key === "Escape" && state.dragging) {
      event.preventDefault();
      finish(state, container, options, null);
    }
  });
  life.add(() => {
    state.cancelTouch?.();
    state.press = null;
    state.dragging = false;
  });
  return {
    cancel() {
      finish(state, container, options, null);
    },
    get dragging() {
      return state.dragging;
    }
  };
}

// ui/dialog.js
var CLASS = "cloudcanvas-ui-dialog";
function dialogNodes(doc, life, requestClose) {
  const root = el(doc, "dialog", { className: CLASS });
  const panel = el(doc, "div", { className: `${CLASS}-panel`, attrs: { tabindex: "-1" } });
  const header = el(doc, "div", { className: `${CLASS}-header` });
  const title = el(doc, "h2", { className: `${CLASS}-title`, attrs: { id: uniqueId(CLASS) } });
  const titleText = textNode(doc, title);
  const close4 = button(doc, {
    className: `${CLASS}-close`,
    label: "Close",
    signal: life.signal,
    onClick: () => requestClose("button")
  });
  const description = el(doc, "p", { className: `${CLASS}-description`, attrs: { id: uniqueId(CLASS), hidden: true } });
  const body = el(doc, "div", { className: `${CLASS}-body` });
  header.append(title, close4);
  panel.append(header, description, body);
  root.append(panel);
  root.setAttribute("aria-labelledby", title.id);
  return { root, panel, title, titleText, close: close4, description, body };
}
function wrapTab(event, nodes) {
  const items = focusablesIn(nodes.panel);
  if (items.length === 0) {
    event.preventDefault();
    nodes.panel.focus();
    return;
  }
  const active = nodes.root.ownerDocument.activeElement;
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && (active === first || !nodes.panel.contains(active) || active === nodes.panel)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || !nodes.panel.contains(active))) {
    event.preventDefault();
    first.focus();
  }
}
function bindKeys(life, nodes, state, requestClose) {
  life.on(nodes.root, "keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      state.escapeHandled = true;
      queueMicrotask(() => {
        state.escapeHandled = false;
      });
      if (state.dismissible) requestClose("escape");
    } else if (event.key === "Tab" && state.modal) {
      wrapTab(event, nodes);
    }
  });
  life.on(nodes.root, "cancel", (event) => {
    event.preventDefault();
    if (!state.escapeHandled && state.dismissible) requestClose("escape");
  });
  life.on(nodes.root, "click", (event) => {
    if (event.target === nodes.root && state.dismissible) requestClose("backdrop");
  });
}
function writeModel(nodes, state, model) {
  writeText(nodes.titleText, model.title ?? "");
  nodes.close.hidden = model.closeButton === false;
  nodes.close.setAttribute("aria-label", String(model.closeLabel ?? "Close"));
  writeText(nodes.close.firstChild, model.closeLabel ?? "Close");
  const description = model.description ? String(model.description) : "";
  nodes.description.hidden = description === "";
  nodes.description.textContent = description;
  if (description) nodes.root.setAttribute("aria-describedby", nodes.description.id);
  else nodes.root.removeAttribute("aria-describedby");
  state.dismissible = model.dismissible !== false;
  state.modal = model.modal !== false;
  if (model.content && nodes.body.firstChild !== model.content) nodes.body.replaceChildren(model.content);
}
function show2(host, nodes, state) {
  const doc = nodes.root.ownerDocument;
  state.previous = doc.activeElement;
  if (!nodes.root.isConnected) host.append(nodes.root);
  if (state.modal && typeof nodes.root.showModal === "function") nodes.root.showModal();
  else if (typeof nodes.root.show === "function") nodes.root.show();
  else nodes.root.setAttribute("open", "");
  nodes.root.classList.toggle("is-modal", state.modal);
  const first = focusablesIn(nodes.body)[0] ?? nodes.panel;
  first.focus();
}
function hide(nodes, state) {
  if (typeof nodes.root.close === "function" && nodes.root.open) nodes.root.close();
  nodes.root.removeAttribute("open");
  const previous = state.previous;
  state.previous = null;
  if (previous?.isConnected && typeof previous.focus === "function") previous.focus();
}
function createDialog(host, { onClose } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const state = { open: false, modal: true, dismissible: true, previous: null, escapeHandled: false };
  const requestClose = (reason) => {
    if (!life.dead && state.open) onClose?.(reason);
  };
  const nodes = dialogNodes(doc, life, requestClose);
  bindKeys(life, nodes, state, requestClose);
  return {
    body: nodes.body,
    update(model = {}) {
      if (life.dead) return;
      writeModel(nodes, state, model);
      if (model.open && !state.open) show2(host, nodes, state);
      else if (!model.open && state.open) hide(nodes, state);
      state.open = Boolean(model.open);
    },
    destroy() {
      if (!life.destroy()) return;
      if (state.open) hide(nodes, state);
      state.open = false;
      nodes.root.remove();
    }
  };
}

// ui/confirm.js
var CLASS2 = "cloudcanvas-ui-confirm";
function checkedWords({ title, body, confirmLabel, cancelLabel }) {
  const heading = String(title ?? "").trim();
  if (heading === "") throw new TypeError("A confirmation needs a title");
  return { heading, body: String(body ?? ""), confirm: String(confirmLabel ?? "Confirm"), cancel: String(cancelLabel ?? "Cancel") };
}
function choices(doc, life, words2, danger, answer) {
  const row = el(doc, "div", { className: `${CLASS2}-actions` });
  const cancel = button(doc, { label: words2.cancel, className: `${CLASS2}-cancel`, signal: life.signal, onClick: () => answer(false) });
  const confirm = button(doc, { label: words2.confirm, className: `${CLASS2}-confirm ${danger ? "is-danger" : "is-primary"}`, signal: life.signal, onClick: () => answer(true) });
  row.append(cancel, confirm);
  return { row, cancel, confirm };
}
function ask(question, resolve2) {
  const words2 = checkedWords(question);
  const host = question.host ?? globalThis.document?.body;
  const doc = documentOf(host);
  const life = createLife();
  let dialog = null;
  const answer = (value) => {
    if (life.dead) return;
    dialog.update({ open: false, title: words2.heading });
    dialog.destroy();
    life.destroy();
    resolve2(value);
  };
  dialog = createDialog(host, { onClose: () => answer(false) });
  const { row, cancel, confirm } = choices(doc, life, words2, question.danger === true, answer);
  dialog.update({ open: true, title: words2.heading, description: words2.body, closeButton: false, content: row });
  (question.danger === true ? cancel : confirm).focus();
  return answer;
}
function confirmDialog(question = {}) {
  let answerWith = () => {
  };
  const asking = new Promise((resolve2) => {
    answerWith = ask(question, resolve2);
  });
  return Object.assign(asking, { close: (result = false) => answerWith(Boolean(result)) });
}

// ui/context-actions.js
var CLASS3 = "cloudcanvas-ui-context-actions";
function action(doc, life, name, label, callback) {
  const node2 = button(doc, {
    className: `${CLASS3}-${name}`,
    label,
    signal: life.signal,
    onClick: () => {
      if (!life.dead && !node2.disabled) callback?.();
    }
  });
  return node2;
}
function writeButton(node2, label, disabled) {
  writeText(node2.firstChild, label);
  node2.setAttribute("aria-label", String(label));
  node2.disabled = Boolean(disabled);
}
function createContextActions(host, { onPin, onExpand } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "div", { className: CLASS3 });
  const pin = action(doc, life, "pin", "Pin", onPin);
  const expand = action(doc, life, "expand", "Expand", onExpand);
  pin.setAttribute("aria-pressed", "false");
  root.append(pin, expand);
  host.append(root);
  return {
    update(model = {}) {
      if (life.dead) return;
      root.setAttribute("aria-busy", String(Boolean(model.busy)));
      pin.setAttribute("aria-pressed", String(Boolean(model.pinned)));
      writeButton(pin, model.pinLabel ?? "Pin", model.busy || model.pinDisabled);
      writeButton(expand, model.expandLabel ?? "Expand", model.busy || model.expandDisabled);
    },
    destroy() {
      if (!life.destroy()) return;
      root.remove();
    }
  };
}

// ui/context-window/viewport.js
function writeViewport(root, view) {
  const { left, top, width, height } = visualBox(view);
  if (!(width > 0 && height > 0)) return;
  root.style.setProperty("--context-viewport-width", `${width}px`);
  root.style.setProperty("--context-viewport-height", `${height}px`);
  root.style.setProperty("--context-viewport-top", `${Math.max(0, top)}px`);
  root.style.setProperty("--context-viewport-right", `${Math.max(0, view.innerWidth - left - width)}px`);
}
function bindViewport(root, life) {
  const view = root.ownerDocument.defaultView;
  if (!view) return;
  const refresh2 = () => writeViewport(root, view);
  life.on(view, "resize", refresh2);
  if (view.visualViewport) {
    life.on(view.visualViewport, "resize", refresh2);
    life.on(view.visualViewport, "scroll", refresh2);
  }
  refresh2();
}

// ui/context-window.js
var CLASS4 = "cloudcanvas-ui-context-window";
function windowNodes(doc, life, requestClose) {
  const root = el(doc, "section", {
    className: CLASS4,
    attrs: { role: "dialog", "aria-modal": "false", tabindex: "-1", hidden: true, "data-cc-control": true }
  });
  const header = el(doc, "div", { className: `${CLASS4}-header` });
  const title = el(doc, "h2", { className: `${CLASS4}-title`, attrs: { id: uniqueId(CLASS4) } });
  const titleText = textNode(doc, title);
  const tools = el(doc, "div", { className: `${CLASS4}-tools` });
  const actionHost = el(doc, "div", { className: `${CLASS4}-actions` });
  const close4 = button(doc, {
    className: `${CLASS4}-close`,
    label: "Close",
    signal: life.signal,
    onClick: () => requestClose("button")
  });
  const description = el(doc, "p", {
    className: `${CLASS4}-description`,
    attrs: { id: uniqueId(CLASS4), hidden: true }
  });
  const body = el(doc, "div", { className: `${CLASS4}-body` });
  tools.append(actionHost, close4);
  header.append(title, tools);
  root.append(header, description, body);
  root.setAttribute("aria-labelledby", title.id);
  return { root, titleText, close: close4, description, body, actionHost };
}
function writeModel2(nodes, state, actions, model) {
  writeText(nodes.titleText, model.title ?? "");
  writeText(nodes.close.firstChild, model.closeLabel ?? "Close");
  nodes.close.setAttribute("aria-label", String(model.closeLabel ?? "Close"));
  const description = model.description ? String(model.description) : "";
  nodes.description.hidden = description === "";
  if (nodes.description.textContent !== description) nodes.description.textContent = description;
  if (description) nodes.root.setAttribute("aria-describedby", nodes.description.id);
  else nodes.root.removeAttribute("aria-describedby");
  nodes.root.setAttribute("aria-busy", String(Boolean(model.busy)));
  state.dismissible = model.dismissible !== false;
  if (Object.hasOwn(model, "content") && nodes.body.firstChild !== model.content) {
    nodes.body.replaceChildren(...model.content == null ? [] : [model.content]);
  }
  actions.update(model);
}
function hide2(nodes, state) {
  const restore2 = nodes.root.contains(nodes.root.ownerDocument.activeElement);
  nodes.root.hidden = true;
  const previous = state.previous;
  state.previous = null;
  if (restore2 && previous?.isConnected && typeof previous.focus === "function") previous.focus();
}
function show3(nodes, state) {
  state.previous = nodes.root.ownerDocument.activeElement;
  nodes.root.hidden = false;
  (focusablesIn(nodes.body)[0] ?? nodes.root).focus();
}
function bindKeys2(life, nodes, state, requestClose) {
  life.on(nodes.root, "keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented || !state.open) return;
    event.preventDefault();
    event.stopPropagation();
    if (state.dismissible) requestClose("escape");
  });
}
function createContextWindow(host, { onClose, onPin, onExpand } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const state = { open: false, dismissible: true, previous: null };
  const requestClose = (reason) => {
    if (!life.dead && state.open) onClose?.(reason);
  };
  const nodes = windowNodes(doc, life, requestClose);
  const actions = createContextActions(nodes.actionHost, {
    onPin: () => {
      if (state.open) onPin?.();
    },
    onExpand: () => {
      if (state.open) onExpand?.();
    }
  });
  life.add(() => actions.destroy());
  host.append(nodes.root);
  bindKeys2(life, nodes, state, requestClose);
  bindViewport(nodes.root, life);
  return {
    body: nodes.body,
    update(model = {}) {
      if (life.dead) return;
      if (!model.open && state.open) hide2(nodes, state);
      writeModel2(nodes, state, actions, model);
      if (model.open && !state.open) show3(nodes, state);
      state.open = Boolean(model.open);
    },
    destroy() {
      if (life.dead) return;
      if (state.open) hide2(nodes, state);
      state.open = false;
      life.destroy();
      nodes.root.remove();
    }
  };
}

// plugins/motion.js
import { Camera } from "cloudcanvas/kernel";
import { schedule } from "cloudcanvas/kernel";
import { rootOf, stateOf } from "cloudcanvas/kernel";
import { createLogger } from "cloudcanvas/log";
var logger = /* @__PURE__ */ createLogger("motion");
var REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
var reducedMotion = null;
function readReducedMotion() {
  const state = { matches: false, query: null, onChange: null };
  if (typeof globalThis.matchMedia !== "function") return state;
  try {
    state.query = globalThis.matchMedia(REDUCED_MOTION_QUERY);
  } catch (error) {
    logger.debug(`matchMedia rejected "${REDUCED_MOTION_QUERY}"`, error);
    return state;
  }
  const query = state.query;
  if (!query) return state;
  state.matches = Boolean(query.matches);
  state.onChange = (event) => {
    state.matches = Boolean(event && "matches" in event ? event.matches : query.matches);
  };
  if (typeof query.addEventListener === "function") query.addEventListener("change", state.onChange);
  else if (typeof query.addListener === "function") query.addListener(state.onChange);
  return state;
}
function prefersReducedMotion() {
  reducedMotion ??= readReducedMotion();
  return reducedMotion.matches;
}

// ui/drawer.js
var CLASS5 = "cloudcanvas-ui-drawer";
var TRAVEL_MS = 160;
var UPWARD = /* @__PURE__ */ Object.freeze([{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }]);
var TRAVEL = /* @__PURE__ */ Object.freeze([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.2)" }]);
var ORIGIN_X = "--drawer-origin-x";
var ORIGIN_Y = "--drawer-origin-y";
var HOLDERS = /* @__PURE__ */ new WeakMap();
function ownerOf(anchor) {
  return HOLDERS.get(anchor)?.at(-1) ?? null;
}
function writeOwner(anchor) {
  const owner = ownerOf(anchor);
  if (!owner) {
    anchor.removeAttribute("aria-expanded");
    anchor.removeAttribute("aria-controls");
    return;
  }
  anchor.setAttribute("aria-controls", owner.root.id);
  anchor.setAttribute("aria-expanded", String(owner.state.open === true));
}
function aim(root, anchor) {
  const to = anchor?.getBoundingClientRect();
  if (!to || !(to.width > 0) || !(to.height > 0)) {
    root.style.removeProperty(ORIGIN_X);
    root.style.removeProperty(ORIGIN_Y);
    return;
  }
  const box2 = root.getBoundingClientRect();
  root.style.setProperty(ORIGIN_X, `${to.left + to.width / 2 - box2.left}px`);
  root.style.setProperty(ORIGIN_Y, `${to.top + to.height / 2 - box2.top}px`);
}
function conceal(root, anchor) {
  const held = root.contains(root.ownerDocument.activeElement);
  root.hidden = true;
  root.inert = true;
  if (held && anchor?.isConnected && typeof anchor.focus === "function") anchor.focus();
}
function reveal(root) {
  root.hidden = false;
  root.inert = false;
}
function settle(drawer) {
  const { root, state } = drawer;
  if (!state.open) conceal(root, state.anchor);
  state.motion?.cancel();
  state.motion = null;
}
function travel(drawer, moving) {
  const { root, state } = drawer;
  if (state.motion) {
    state.motion.reverse();
    return;
  }
  if (state.open) reveal(root);
  if (!moving || prefersReducedMotion()) {
    settle(drawer);
    return;
  }
  aim(root, state.anchor);
  state.motion = root.animate(state.direction === "up" ? UPWARD : TRAVEL, { duration: TRAVEL_MS, easing: "ease-in", fill: "both", direction: state.open ? "reverse" : "normal" });
  state.motion.onfinish = () => settle(drawer);
}
function halt(state) {
  const motion = state.motion;
  if (!motion) return;
  state.motion = null;
  motion.onfinish = null;
  motion.finish();
  motion.cancel();
}
function release(drawer) {
  const anchor = drawer.state.anchor;
  if (!anchor) return;
  drawer.state.anchor = null;
  if (drawer.press) anchor.removeEventListener("click", drawer.press);
  const others = HOLDERS.get(anchor).filter((holder) => holder !== drawer);
  if (others.length > 0) HOLDERS.set(anchor, others);
  else HOLDERS.delete(anchor);
  writeOwner(anchor);
}
function hold(drawer, anchor) {
  if (drawer.state.anchor === anchor) return;
  release(drawer);
  drawer.state.anchor = anchor;
  if (!anchor) return;
  HOLDERS.set(anchor, [...HOLDERS.get(anchor) ?? [], drawer]);
  if (drawer.press) anchor.addEventListener("click", drawer.press);
}
function createDrawer(host, { onToggle } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "div", { className: CLASS5, attrs: { id: uniqueId(CLASS5), role: "region", hidden: true, inert: true } });
  host.append(root);
  const state = { open: null, anchor: null, motion: null, direction: "anchor" };
  const drawer = { root, state, press: null };
  if (typeof onToggle === "function") drawer.press = () => {
    if (ownerOf(state.anchor) === drawer) onToggle(!state.open);
  };
  life.add(() => release(drawer));
  life.add(() => halt(state));
  return {
    panel: root,
    update(model = {}) {
      if (life.dead) return;
      const was = state.open;
      const direction = model.collapseDirection ?? "anchor";
      if (!["up", "anchor"].includes(direction)) throw new TypeError("Invalid drawer collapse direction");
      if (direction !== state.direction) {
        halt(state);
        settle(drawer);
      }
      state.direction = direction;
      state.open = Boolean(model.open);
      root.setAttribute("aria-label", String(model.label ?? "Side panel"));
      hold(drawer, model.collapseTo ?? null);
      if (state.anchor) writeOwner(state.anchor);
      if (state.open !== was) travel(drawer, was !== null);
    },
    destroy() {
      if (life.destroy()) root.remove();
    }
  };
}

// ui/badge-flag.js
var CLASS6 = "cloudcanvas-ui-badge-flag";
var SIZE = /* @__PURE__ */ Object.freeze({ height: 20, top: 2, bottom: 18, hoist: 3, pad: 3, glyph: 6.5, notch: 4, min: 19 });
var DEPTH = /* @__PURE__ */ Object.freeze({ sheen: 0.26, under: 0.18, edge: 0.3, staff: 0.45, glint: 0.7, hoist: 0.25, fold: 0.18 });
function flagWidth(figure) {
  const { hoist, pad, glyph, notch, min } = SIZE;
  return Math.max(min, Math.ceil(hoist + pad * 2 + figure.length * glyph + notch));
}
function pennantPath(width) {
  const { top, bottom, hoist, notch } = SIZE;
  return `M${hoist} ${top}H${width - 1}Q${width} ${top} ${width - 0.5} ${top + 0.9}L${width - notch} ${(top + bottom) / 2}L${width - 0.5} ${bottom - 0.9}Q${width} ${bottom} ${width - 1} ${bottom}H${hoist}Z`;
}
function foldPath(width) {
  const { top, bottom, notch } = SIZE;
  return `M${width - notch} ${(top + bottom) / 2}L${width - 0.5} ${bottom - 0.9}Q${width} ${bottom} ${width - 1} ${bottom}H${width - notch - 2}Z`;
}
function sheenDefs(doc, id) {
  const gradient = svg(doc, "linearGradient", { id, x1: 0, y1: 0, x2: 0, y2: 1 });
  const stops2 = [[0, "lit", DEPTH.sheen], [0.55, "lit", 0], [0.55, "shaded", 0], [1, "shaded", DEPTH.under]];
  gradient.append(...stops2.map(([offset, light2, opacity]) => svg(doc, "stop", { class: `${CLASS6}-${light2}`, offset, "stop-opacity": opacity })));
  const defs = svg(doc, "defs");
  defs.append(gradient);
  return defs;
}
function staffParts(doc) {
  const { height, top, hoist } = SIZE;
  return {
    rod: [
      svg(doc, "rect", { class: `${CLASS6}-staff`, x: 1, y: 1, width: hoist - 1, height: height - 1, rx: 1 }),
      svg(doc, "rect", { class: `${CLASS6}-lit`, x: 1, y: top + 1, width: 1, height: height - top - 2, opacity: DEPTH.staff })
    ],
    finial: [
      svg(doc, "circle", { class: `${CLASS6}-staff`, cx: 2, cy: 2, r: 2 }),
      svg(doc, "circle", { class: `${CLASS6}-lit`, cx: 1.5, cy: 1.5, r: 0.8, opacity: DEPTH.glint })
    ]
  };
}
function clothParts(doc, id) {
  const { top, bottom, hoist } = SIZE;
  return {
    pennant: svg(doc, "path", { class: `${CLASS6}-pennant` }),
    sheen: svg(doc, "path", { fill: `url(#${id})` }),
    hoist: svg(doc, "rect", { class: `${CLASS6}-shaded`, x: hoist, y: top, width: 1, height: bottom - top, opacity: DEPTH.hoist }),
    fold: svg(doc, "path", { class: `${CLASS6}-shaded`, opacity: DEPTH.fold }),
    edge: svg(doc, "rect", { class: `${CLASS6}-lit`, x: hoist, y: top, height: 1, opacity: DEPTH.edge })
  };
}
function fit(node2, cloth, figure, width) {
  const { height, hoist, notch } = SIZE;
  const outline = pennantPath(width);
  node2.setAttribute("width", String(width));
  node2.setAttribute("viewBox", `0 0 ${width} ${height}`);
  cloth.pennant.setAttribute("d", outline);
  cloth.sheen.setAttribute("d", outline);
  cloth.fold.setAttribute("d", foldPath(width));
  cloth.edge.setAttribute("width", String(width - hoist - 1));
  figure.setAttribute("x", String((hoist + width - notch) / 2));
}
function createFlag(doc) {
  const id = uniqueId(CLASS6);
  const node2 = svg(doc, "svg", { class: CLASS6, height: SIZE.height, "aria-hidden": "true", focusable: "false" });
  const staff = staffParts(doc);
  const cloth = clothParts(doc, id);
  const figure = svg(doc, "text", { class: `${CLASS6}-figure`, y: (SIZE.top + SIZE.bottom) / 2, dy: "0.35em" });
  const text2 = textNode(doc, figure);
  node2.append(sheenDefs(doc, id), ...staff.rod, ...Object.values(cloth), ...staff.finial, figure);
  let drawn = 0;
  return {
    node: node2,
    write(value) {
      const width = flagWidth(value);
      writeText(text2, value);
      if (width === drawn) return;
      drawn = width;
      fit(node2, cloth, figure, width);
    }
  };
}

// ui/badge.js
var CLASS7 = "cloudcanvas-ui-badge";
var DEFAULT_MAX = 99;
var TONES = /* @__PURE__ */ new Set(["success", "warning", "danger"]);
function wholeCount(count) {
  const value = Number(count);
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : null;
}
function formatCount(count, max = DEFAULT_MAX) {
  const whole = wholeCount(count);
  if (whole === null) return "";
  const limit = Number(max);
  const cap = Number.isFinite(limit) && limit >= 1 ? Math.floor(limit) : DEFAULT_MAX;
  return whole > cap ? `${cap}+` : String(whole);
}
function countLabel(label, count) {
  if (typeof label === "function") return String(label(count) ?? "");
  if (typeof label === "string" && label !== "") return label.replaceAll("{count}", String(count));
  return String(count);
}
function badgeModel(badge) {
  if (typeof badge === "number") return { count: badge };
  return badge && typeof badge === "object" ? badge : {};
}
function syncBadge(handle, host, badge) {
  if (badge === void 0 || badge === null) {
    handle?.destroy();
    return null;
  }
  const kept = handle ?? createBadge(host);
  kept.update(badgeModel(badge));
  return kept;
}
function badgeNodes(doc) {
  const root = el(doc, "span", { className: CLASS7, attrs: { hidden: true } });
  const figure = el(doc, "span", { className: `${CLASS7}-figure`, attrs: { "aria-hidden": "true" } });
  const spoken = el(doc, "span", { className: SR_ONLY_CLASS });
  root.append(figure, spoken);
  return { root, figure, figureText: textNode(doc, figure), spoken: textNode(doc, spoken), flag: null };
}
function writeShape(nodes, flagged, figure) {
  writeText(nodes.figureText, flagged ? "" : figure);
  if (!flagged) {
    nodes.root.removeAttribute("data-shape");
    nodes.flag?.node.remove();
    return;
  }
  nodes.root.setAttribute("data-shape", "flag");
  nodes.flag ??= createFlag(nodes.root.ownerDocument);
  nodes.flag.write(figure);
  if (nodes.flag.node.parentNode !== nodes.figure) nodes.figure.append(nodes.flag.node);
}
function writeLive(root, live) {
  if (live) {
    root.setAttribute("role", "status");
    root.setAttribute("aria-live", "polite");
  } else {
    root.removeAttribute("role");
    root.removeAttribute("aria-live");
  }
}
function writeBadge(nodes, model) {
  const count = wholeCount(model.count) ?? 0;
  const shown = count > 0 || model.showZero === true;
  const dot = model.dot === true;
  nodes.root.hidden = !shown;
  nodes.root.classList.toggle("is-dot", dot);
  if (TONES.has(model.tone)) nodes.root.setAttribute("data-tone", model.tone);
  else nodes.root.removeAttribute("data-tone");
  writeShape(nodes, model.shape === "flag", dot ? "" : formatCount(count, model.max));
  writeText(nodes.spoken, shown ? countLabel(model.label, count) : "");
}
function createBadge(host) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const nodes = badgeNodes(doc);
  host.append(nodes.root);
  return {
    update(model = {}) {
      if (life.dead) return;
      writeLive(nodes.root, model.live === true);
      writeBadge(nodes, model);
    },
    destroy() {
      if (life.destroy()) nodes.root.remove();
    }
  };
}

// ui/icons.js
var PATHS = /* @__PURE__ */ Object.freeze({
  back: ["m12 19-7-7 7-7", "M19 12H5"],
  check: ["M20 6 9 17l-5-5"],
  close: ["M18 6 6 18", "m6 6 12 12"],
  empty: ["M22 12h-6l-2 3h-4l-2-3H2", "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"],
  error: ["M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z", "M12 8v4", "M12 16h.01"],
  info: ["M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z", "M12 16v-4", "M12 8h.01"],
  loading: ["M21 12a9 9 0 1 1-6.219-8.56"],
  locked: ["M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z", "M7 11V7a5 5 0 0 1 10 0v4"],
  more: ["M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z", "M19 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z", "M5 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"],
  open: ["M7 7h10v10", "M7 17 17 7"],
  plus: ["M12 5v14", "M5 12h14"],
  search: ["M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z", "m21 21-4.34-4.34"]
});
var ICON_NAMES = /* @__PURE__ */ Object.freeze(Object.keys(PATHS));
var ICON_CLASS = "cloudcanvas-ui-icon";
function createIcon(doc, name) {
  const paths = PATHS[name];
  if (!Object.hasOwn(PATHS, name)) throw new TypeError(`The kit has no icon named ${String(name)}`);
  const icon = svg(doc, "svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 1.7,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
    focusable: "false",
    class: ICON_CLASS,
    "data-icon": name
  });
  for (const d of paths) icon.append(svg(doc, "path", { d }));
  return icon;
}
var SHOWN = /* @__PURE__ */ new WeakMap();
function iconSlot(doc, className) {
  return el(doc, "span", { className, attrs: { "aria-hidden": "true", hidden: true } });
}
function writeIcon(slot, source) {
  const next = source === void 0 || source === "" ? null : source;
  if (next === (SHOWN.get(slot) ?? null)) return;
  if (next !== null && typeof next !== "string" && typeof next !== "object") throw new TypeError("An icon is a kit icon name or an element");
  const node2 = typeof next === "string" ? createIcon(slot.ownerDocument, next) : next;
  if (node2) slot.replaceChildren(node2);
  else slot.replaceChildren();
  SHOWN.set(slot, next);
  slot.hidden = node2 === null;
}

// ui/menu/panel.js
var MENU_CLASS = "cloudcanvas-ui-menu";
var MENU_ITEM = '[role="menuitem"]';
function isParent(item) {
  return Array.isArray(item?.items) && item.items.length > 0;
}
function menuItems(items) {
  const nested = uniqueItems(items, "menu").flatMap((item) => item.items ?? []);
  if (nested.some(isParent)) throw new TypeError("A menu has one level of submenu: an item inside one cannot have items of its own");
  uniqueItems([...items, ...nested], "menu");
  return items;
}
function rowsOf(items) {
  return items.flatMap((item, index) => {
    const row = { key: `item:${item.id}`, item };
    return item.separatorBefore === true && index > 0 ? [{ key: `separator:${item.id}`, item: null }, row] : [row];
  });
}
function buildRow(doc, row) {
  if (!row.item) return { node: el(doc, "div", { className: `${MENU_CLASS}-separator`, attrs: { role: "separator" } }) };
  const node2 = el(doc, "button", {
    className: `${MENU_CLASS}-item`,
    attrs: { type: "button", role: "menuitem", tabindex: "-1", "data-ui-id": row.item.id }
  });
  const slot = iconSlot(doc, `${MENU_CLASS}-icon`);
  const label = el(doc, "span", { className: `${MENU_CLASS}-label` });
  node2.append(slot, label);
  return { node: node2, slot, text: textNode(doc, label) };
}
function writeParent(node2, parent) {
  if (!parent) {
    for (const name of ["aria-haspopup", "aria-expanded", "aria-controls"]) node2.removeAttribute(name);
    return;
  }
  node2.setAttribute("aria-haspopup", "menu");
  if (!node2.hasAttribute("aria-expanded")) node2.setAttribute("aria-expanded", "false");
}
function writeRow(entry, { item }) {
  if (!item) return;
  writeText(entry.text, item.label ?? item.id);
  writeIcon(entry.slot, item.icon);
  if (item.title) entry.node.setAttribute("title", String(item.title));
  else entry.node.removeAttribute("title");
  entry.node.disabled = item.disabled === true;
  if (item.danger === true) entry.node.setAttribute("data-tone", "danger");
  else entry.node.removeAttribute("data-tone");
  writeParent(entry.node, isParent(item));
}
function createPanel(doc, className) {
  const node2 = el(doc, "div", { className, attrs: { id: uniqueId(MENU_CLASS), role: "menu", tabindex: "-1" } });
  const rows = rowCache({ key: (row) => row.key, create: (row) => buildRow(doc, row), update: writeRow });
  return {
    node: node2,
    draw(label, items) {
      node2.setAttribute("aria-label", String(label));
      placeChildren(node2, rows.sync(rowsOf(items)));
    },
    item: (id) => rows.get(`item:${id}`)?.node ?? null,
    reachable: () => [...node2.querySelectorAll(MENU_ITEM)].filter((item) => !item.disabled)
  };
}

// ui/menu/place.js
var EDGE = 8;
function fit2(value, near, far) {
  return Math.max(near, Math.min(value, far));
}
function measure(panel) {
  const view = panel.ownerDocument.defaultView;
  if (!view) return null;
  const room = visualBox(view);
  panel.style.maxWidth = `${room.width - 2 * EDGE}px`;
  panel.style.maxHeight = `${room.height - 2 * EDGE}px`;
  panel.style.left = "0px";
  panel.style.top = "0px";
  return { room, at: panel.getBoundingClientRect() };
}
function put(panel, { room, at }, x, y) {
  const left = fit2(x, room.left + EDGE, room.left + room.width - at.width - EDGE);
  const top = fit2(y, room.top + EDGE, room.top + room.height - at.height - EDGE);
  panel.style.left = `${left - at.left}px`;
  panel.style.top = `${top - at.top}px`;
}
function placeAt(panel, point, anchor) {
  const measured = measure(panel);
  if (!measured) return;
  if (Number.isFinite(point?.x) && Number.isFinite(point?.y)) {
    put(panel, measured, point.x, point.y);
    return;
  }
  const under = anchor?.isConnected ? anchor.getBoundingClientRect() : null;
  put(panel, measured, under?.left ?? 0, under?.bottom ?? 0);
}
function placeBeside(panel, item) {
  const measured = measure(panel);
  if (!measured) return;
  const { room, at } = measured;
  const beside = item.getBoundingClientRect();
  const fitsAfter = beside.right + at.width <= room.left + room.width - EDGE;
  const fitsBefore = beside.left - at.width >= room.left + EDGE;
  put(panel, measured, fitsAfter || !fitsBefore ? beside.right : beside.left - at.width, beside.top);
}

// ui/menu.js
function menuNodes(doc) {
  const panel = createPanel(doc, `${MENU_CLASS}-panel`);
  const root = el(doc, "div", { className: MENU_CLASS, attrs: { hidden: true, role: "region", "aria-labelledby": panel.node.id, "data-cc-control": true } });
  const flyout = createPanel(doc, `${MENU_CLASS}-panel is-submenu`);
  flyout.node.hidden = true;
  root.append(panel.node, flyout.node);
  return { root, panel, flyout };
}
function usable(node2) {
  return Boolean(node2?.isConnected) && node2.disabled !== true && !node2.closest("[hidden]");
}
function giveFocus(node2) {
  node2?.focus({ preventScroll: true });
}
function opensSub(node2) {
  return node2?.getAttribute("aria-haspopup") === "menu";
}
function enter(panel) {
  giveFocus(panel.reachable()[0] ?? panel.node);
}
function origin(state) {
  return [state.anchor, state.previous].find((node2) => node2?.isConnected && typeof node2.focus === "function") ?? null;
}
function shutSub({ nodes, state }) {
  const parent = nodes.panel.item(state.sub);
  state.sub = null;
  nodes.flyout.node.hidden = true;
  parent?.setAttribute("aria-expanded", "false");
  return parent;
}
function closeSub(menu) {
  const held = menu.nodes.flyout.node.contains(menu.doc.activeElement);
  const parent = shutSub(menu);
  if (held) giveFocus(parent);
}
function drawSub({ nodes, state }) {
  const item = state.items.find((entry) => entry.id === state.sub);
  const parent = nodes.panel.item(item.id);
  nodes.flyout.draw(item.label ?? item.id, item.items);
  nodes.flyout.node.hidden = false;
  parent.setAttribute("aria-expanded", "true");
  parent.setAttribute("aria-controls", nodes.flyout.node.id);
  placeBeside(nodes.flyout.node, parent);
}
function openSub(menu, id) {
  if (menu.state.sub !== null) shutSub(menu);
  menu.state.sub = id;
  drawSub(menu);
  enter(menu.nodes.flyout);
}
function hide3(menu) {
  const { doc, nodes, state } = menu;
  const held = nodes.root.contains(doc.activeElement);
  const back = origin(state);
  if (state.sub !== null) shutSub(menu);
  state.opening.destroy();
  Object.assign(state, { open: false, opening: null, anchor: null, previous: null });
  nodes.root.hidden = true;
  if (held) giveFocus(back);
}
function close(menu, reason, chosen) {
  hide3(menu);
  menu.callbacks.onClose?.(reason);
  if (chosen !== void 0) menu.callbacks.onSelect?.(chosen);
}
function show4(menu) {
  const { doc, nodes, state } = menu;
  const previous = doc.activeElement === doc.body ? null : doc.activeElement;
  Object.assign(state, { open: true, previous, opening: createLife() });
  nodes.root.hidden = false;
  state.opening.on(doc, "pointerdown", (event) => {
    if (!nodes.root.contains(event.target)) close(menu, "outside");
  }, { capture: true });
}
function refocus(menu, held) {
  const { doc, nodes, state } = menu;
  if (!held) return;
  if (usable(held) && keepFocus(nodes.root, held)) return;
  if (nodes.root.contains(doc.activeElement) && usable(doc.activeElement)) return;
  enter(state.sub === null ? nodes.panel : nodes.flyout);
}
function draw(menu, model, items) {
  const { doc, nodes, state } = menu;
  const opening = !state.open;
  if (opening) show4(menu);
  const parent = items.find((item) => item.id === state.sub);
  if (state.sub !== null && !(isParent(parent) && parent.disabled !== true)) closeSub(menu);
  const held = nodes.root.contains(doc.activeElement) ? doc.activeElement : null;
  state.items = items;
  state.anchor = model.anchor ?? null;
  nodes.panel.draw(model.label ?? "Menu", items);
  placeAt(nodes.panel.node, model.at, origin(state));
  if (state.sub !== null) drawSub(menu);
  if (opening) enter(nodes.panel);
  else refocus(menu, held);
}
function activate(menu, node2) {
  const id = node2.getAttribute("data-ui-id");
  if (!opensSub(node2)) close(menu, "select", id);
  else if (menu.state.sub === id) closeSub(menu);
  else openSub(menu, id);
}
function move2(panel, from, key) {
  const items = panel.reachable();
  const to = nextIndex(key, items.indexOf(from), items.length, { orientation: "vertical", wrap: true });
  if (to === null) return false;
  giveFocus(items[to]);
  return true;
}
function itemOf(event) {
  const item = event.target.closest?.(MENU_ITEM) ?? null;
  return item && !item.disabled ? item : null;
}
function onKey(menu, event) {
  const { panel, flyout } = menu.nodes;
  const { key } = event;
  const inSub = flyout.node.contains(event.target);
  const item = itemOf(event);
  if (key === "Tab") close(menu, "tab");
  else if (inSub && (key === "Escape" || key === "ArrowLeft")) closeSub(menu);
  else if (key === "Escape") close(menu, "escape");
  else if (key === "ArrowRight" && opensSub(item)) openSub(menu, item.getAttribute("data-ui-id"));
  else if (item && (key === "Enter" || key === " ")) activate(menu, item);
  else return move2(inSub ? flyout : panel, item, key);
  return true;
}
function bindMenu(life, menu) {
  const { nodes, state } = menu;
  life.on(nodes.root, "keydown", (event) => {
    if (!state.open || !onKey(menu, event)) return;
    event.preventDefault();
    event.stopPropagation();
  });
  life.on(nodes.root, "click", (event) => {
    const item = itemOf(event);
    if (state.open && item) activate(menu, item);
  });
  life.on(nodes.root, "pointerover", (event) => {
    const item = itemOf(event);
    if (!state.open || !item || state.sub !== null && nodes.panel.node.contains(item)) return;
    giveFocus(item);
  });
}
function createMenu(host, { onSelect, onClose } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const nodes = menuNodes(doc);
  host.append(nodes.root);
  const state = { open: false, items: [], sub: null, anchor: null, previous: null, opening: null };
  const menu = { doc, nodes, state, callbacks: { onSelect, onClose } };
  bindMenu(life, menu);
  return {
    update(model = {}) {
      if (life.dead) return;
      const items = model.open ? menuItems(model.items ?? []) : [];
      if (items.length > 0) draw(menu, model, items);
      else if (state.open) close(menu, "update");
    },
    destroy() {
      if (life.dead) return;
      if (state.open) hide3(menu);
      life.destroy();
      nodes.root.remove();
    }
  };
}

// ui/tabs-layers.js
var CLASS8 = "cloudcanvas-ui-tabs";
var MAX_LAYERS = 3;
function layersOf(item) {
  return uniqueItems(item.layers ?? [], "tab layer");
}
function split(layers) {
  if (layers.length <= MAX_LAYERS) return { folded: [], shown: layers };
  return { folded: layers.slice(0, 1 - MAX_LAYERS), shown: layers.slice(1 - MAX_LAYERS) };
}
var labelOf = (layer) => String(layer.label ?? layer.id);
function layerButton(doc, className, attrs) {
  const node2 = el(doc, "button", { className, attrs: { type: "button", ...attrs } });
  const face = el(doc, "span", { className: `${CLASS8}-layer-face` });
  node2.append(face);
  return { node: node2, text: textNode(doc, face) };
}
function writeLayer(entry, layer) {
  writeText(entry.text, labelOf(layer));
  entry.node.setAttribute("aria-label", `Up to ${labelOf(layer)}`);
  entry.node.title = labelOf(layer);
}
function layersView(doc, tabId) {
  const group = el(doc, "div", { className: `${CLASS8}-layers`, attrs: { role: "group", "data-ui-layers": tabId } });
  const fold = layerButton(doc, `${CLASS8}-layer is-fold`, { "data-ui-fold": tabId, "aria-haspopup": "menu", "aria-expanded": "false" });
  writeText(fold.text, "…");
  const rows = rowCache({ create: (layer) => layerButton(doc, `${CLASS8}-layer`, { "data-ui-layer": layer.id }), update: writeLayer });
  return { group, fold: fold.node, rows };
}
function writeLayers(doc, view, item, active) {
  const { folded, shown } = split(item.layers ?? []);
  if (shown.length === 0) {
    view.layers?.group.remove();
    view.layers = null;
    return;
  }
  view.layers ??= layersView(doc, item.id);
  const { group, fold, rows } = view.layers;
  group.setAttribute("aria-label", `Parent scopes of ${String(item.label)}`);
  fold.setAttribute("aria-label", `${folded.length} more parent scopes`);
  const nodes = folded.length > 0 ? [fold, ...rows.sync(shown)] : rows.sync(shown);
  placeChildren(group, nodes);
  nodes.forEach((node2, index) => {
    node2.setAttribute("data-depth", String(nodes.length - index));
    node2.setAttribute("tabindex", active ? "0" : "-1");
    node2.disabled = item.disabled === true;
  });
  if (group.parentNode !== view.row) view.row.insertBefore(group, view.tab);
}
function foldButton(fold) {
  return fold.views.get(fold.tabId)?.layers?.fold ?? null;
}
function settle2(fold, open2) {
  fold.open = open2;
  foldButton(fold)?.setAttribute("aria-expanded", String(open2));
}
function forgetPress(fold) {
  fold.shut?.life.destroy();
  fold.shut = null;
}
function rememberPress(fold) {
  forgetPress(fold);
  fold.shut = { tabId: fold.tabId, life: createLife() };
  const doc = fold.host.ownerDocument;
  fold.shut.life.on(doc, "pointerdown", () => forgetPress(fold), { capture: true });
  fold.shut.life.on(doc, "click", () => forgetPress(fold));
}
function mountMenu(fold) {
  fold.mount = el(fold.host.ownerDocument, "div", { className: `${CLASS8}-menu` });
  fold.host.append(fold.mount);
  fold.menu = createMenu(fold.mount, {
    onClose(reason) {
      settle2(fold, false);
      if (reason === "outside") rememberPress(fold);
    },
    // A close leaves `tabId` where it is: the choice the menu reports right after is for that tab.
    onSelect: (layerId) => fold.callbacks.onLayer?.(fold.tabId, layerId)
  });
}
function syncFold(fold, items) {
  if (!fold.open) return;
  const item = items.find((entry) => entry.id === fold.tabId);
  const folded = item && item.disabled !== true ? split(item.layers ?? []).folded : [];
  if (folded.length === 0) {
    fold.menu.update({ open: false });
    return;
  }
  settle2(fold, true);
  fold.menu.update({
    open: true,
    label: `More parent scopes of ${String(item.label)}`,
    anchor: foldButton(fold),
    items: folded.map((layer) => ({ id: layer.id, label: labelOf(layer) }))
  });
}
function pressFold(fold, tabId, items) {
  if (fold.shut?.tabId === tabId) return;
  const shut = fold.open && fold.tabId === tabId;
  if (fold.open) fold.menu.update({ open: false });
  if (shut) return;
  if (!fold.menu) mountMenu(fold);
  Object.assign(fold, { tabId, open: true });
  syncFold(fold, items);
}
function createFold(host, views, callbacks) {
  const fold = { host, views, callbacks, mount: null, menu: null, tabId: null, open: false, shut: null };
  return {
    get open() {
      return fold.open;
    },
    holds: (node2) => Boolean(node2) && fold.mount?.contains(node2) === true,
    button: () => foldButton(fold),
    press: (tabId, items) => pressFold(fold, tabId, items),
    sync: (items) => syncFold(fold, items),
    destroy() {
      forgetPress(fold);
      fold.menu?.destroy();
      fold.mount?.remove();
    }
  };
}

// ui/tabs-reorder.js
var CLASS9 = "cloudcanvas-ui-tabs";
var ROW = `.${CLASS9}-item`;
var SIDES = /* @__PURE__ */ Object.freeze({ ArrowLeft: -1, ArrowRight: 1 });
function landingOf(items, id, wanted) {
  const from = items.findIndex((item) => item.id === id);
  if (from === -1 || items[from].pinned === true) return void 0;
  let at = Math.max(0, Math.min(wanted, items.length));
  while (at < items.length && items[at].pinned === true) at += 1;
  if (at === from || at === from + 1) return void 0;
  return at < items.length ? items[at].id : null;
}
function placeBeside2(items, from, side) {
  if (side > 0) return from + 2;
  for (let at = from - 1; at >= 0; at -= 1) if (items[at].pinned !== true) return at;
  return from;
}
function placeAt2(root, x) {
  const rows = Array.from(root.querySelectorAll(ROW));
  const ahead = rows.findIndex((row) => {
    const box2 = row.getBoundingClientRect();
    return x < box2.left + box2.width / 2;
  });
  return ahead === -1 ? rows.length : ahead;
}
function unmark(root) {
  for (const row of root.querySelectorAll("[data-drop]")) row.removeAttribute("data-drop");
}
function mark(root, state, id, x) {
  unmark(root);
  const before = landingOf(state.items, id, placeAt2(root, x));
  if (before === void 0) return;
  const rows = Array.from(root.querySelectorAll(ROW));
  const row = before === null ? rows.at(-1) : rows[state.items.findIndex((item) => item.id === before)];
  row?.setAttribute("data-drop", before === null ? "after" : "before");
}
function bindDrag(life, root, state, onReorder) {
  let held = null;
  const end3 = (point) => {
    const { id, row } = held;
    held = null;
    row.classList.remove("is-dragging");
    unmark(root);
    const before = point ? landingOf(state.items, id, placeAt2(root, point.x)) : void 0;
    if (before !== void 0) onReorder(id, before);
  };
  trackDrag(life, root, {
    selector: '[role="tab"]',
    canStart: (tab) => !tab.disabled && tab.getAttribute("data-pinned") !== "true",
    onStart(tab) {
      held = { id: tab.getAttribute("data-ui-id"), row: tab.closest(ROW) };
      held.row.classList.add("is-dragging");
    },
    onMove: (point) => mark(root, state, held.id, point.x),
    onEnd: end3
  });
}
function createReorder(life, root, state, callbacks) {
  const onReorder = callbacks.onReorder;
  if (typeof onReorder !== "function") return { key: () => false };
  root.setAttribute("data-reorder", "true");
  bindDrag(life, root, state, onReorder);
  return {
    key(event, id) {
      const side = event.altKey ? SIDES[event.key] : void 0;
      if (side === void 0) return false;
      const from = state.items.findIndex((item) => item.id === id);
      const before = from === -1 ? void 0 : landingOf(state.items, id, placeBeside2(state.items, from, side));
      if (before !== void 0) onReorder(id, before);
      return true;
    }
  };
}

// ui/tabs-reveal.js
function shownAs(state) {
  const item = state.items.find((entry) => entry.id === state.activeId);
  return item ? JSON.stringify([item.id, ...(item.layers ?? []).map((layer) => layer.id)]) : null;
}
function shift(start3, end3, width) {
  if (start3 >= 0 && end3 <= width) return 0;
  return start3 < 0 || end3 - start3 > width ? start3 : end3 - width;
}
function shiftFor(root, view) {
  const edge = root.getBoundingClientRect().left;
  const width = root.clientWidth;
  const end3 = view.row.getBoundingClientRect().right - edge;
  const tab = view.tab.getBoundingClientRect().left - edge;
  const nearest = view.layers?.group.lastElementChild ?? null;
  const layer = nearest ? nearest.getBoundingClientRect().left - edge : tab;
  return shift(end3 - layer <= width ? layer : tab, end3, width);
}
function createReveal(root, views) {
  let shown;
  let eases = false;
  return {
    sync(state) {
      const next = shownAs(state);
      if (next === shown) return;
      const view = views.get(state.activeId);
      if (view && root.clientWidth <= 0) return;
      shown = next;
      if (!view) return;
      const by = shiftFor(root, view);
      if (by !== 0) root.scrollTo({ left: root.scrollLeft + by, behavior: eases && !prefersReducedMotion() ? "smooth" : "instant" });
      eases = true;
    }
  };
}

// ui/tabs.js
var CLASS10 = "cloudcanvas-ui-tabs";
var FACES = /* @__PURE__ */ Object.freeze(["line", "folder"]);
function faceOf(face) {
  const asked = face ?? FACES[0];
  if (!FACES.includes(asked)) throw new TypeError(`A tab strip's face is 'line' or 'folder', not ${String(asked)}`);
  return asked;
}
function tabView(doc) {
  const row = el(doc, "div", { className: `${CLASS10}-item`, attrs: { role: "presentation" } });
  const tab = el(doc, "button", { className: `${CLASS10}-tab`, attrs: { id: uniqueId("ui-tab"), role: "tab", type: "button" } });
  const name = el(doc, "span", { className: `${CLASS10}-label` });
  tab.append(name);
  const close4 = el(doc, "button", { className: `${CLASS10}-close`, text: "×", attrs: { type: "button", tabindex: "-1" } });
  row.append(tab, close4);
  return { row, tab, name, label: textNode(doc, name), close: close4, icon: null, badge: null, layers: null };
}
function writeTabIcon(doc, view, source) {
  if (source === void 0 || source === null || source === "") {
    view.icon?.remove();
    return;
  }
  view.icon ??= iconSlot(doc, `${CLASS10}-icon`);
  writeIcon(view.icon, source);
  if (view.icon.parentNode !== view.tab) view.tab.prepend(view.icon);
}
function closes(item) {
  return item?.closable === true && item.pinned !== true;
}
function writeClose(view, item, closeLabel) {
  view.close.setAttribute("data-ui-close", item.id);
  view.close.setAttribute("data-ui-for", item.id);
  view.close.setAttribute("aria-label", `${closeLabel} ${String(item.label)}`);
  view.close.hidden = !closes(item);
  view.row.classList.toggle("is-closable", closes(item));
  if (item.pinned === true) view.close.remove();
  else if (view.close.parentNode !== view.row) view.row.append(view.close);
}
function writeBadge2(view, badge) {
  view.badge = syncBadge(view.badge, view.tab, badge);
  view.tab.classList.toggle("is-badged", view.badge !== null);
}
function writeTitle(node2, text2) {
  if (text2 === null) node2.removeAttribute("title");
  else node2.title = text2;
}
function writeLabel(view, item) {
  const whole = String(item.label ?? "");
  writeText(view.label, whole);
  writeTitle(view.tab, view.badge === null ? whole : null);
  writeTitle(view.name, view.badge === null ? null : whole);
}
function writeTab(doc, view, item, state) {
  const active = item.id === state.activeId;
  view.tab.setAttribute("data-ui-id", item.id);
  view.tab.setAttribute("aria-selected", String(active));
  view.row.classList.toggle("is-active", active);
  if (item.panelId) view.tab.setAttribute("aria-controls", String(item.panelId));
  else view.tab.removeAttribute("aria-controls");
  if (item.pinned === true) view.tab.setAttribute("data-pinned", "true");
  else view.tab.removeAttribute("data-pinned");
  view.tab.disabled = item.disabled === true;
  writeTabIcon(doc, view, item.icon);
  writeBadge2(view, item.badge);
  writeLabel(view, item);
  writeClose(view, item, state.closeLabel);
  writeLayers(doc, view, item, active);
}
function dropTab(views, id) {
  const view = views.get(id);
  view.badge?.destroy();
  view.row.remove();
  views.delete(id);
}
function selectable(state) {
  return state.items.filter((item) => item.disabled !== true);
}
function restingId(state) {
  const active = state.items.find((item) => item.id === state.activeId);
  return (active ?? selectable(state)[0] ?? state.items[0])?.id ?? null;
}
function render(root, doc, views, state) {
  const keep = new Set(state.items.map((item) => item.id));
  for (const id of [...views.keys()]) if (!keep.has(id)) dropTab(views, id);
  if (state.items.some((item) => (item.layers ?? []).length > 0)) root.setAttribute("data-layered", "true");
  else root.removeAttribute("data-layered");
  placeChildren(root, state.items.map((item) => {
    if (!views.has(item.id)) views.set(item.id, tabView(doc));
    const view = views.get(item.id);
    writeTab(doc, view, item, state);
    return view.row;
  }));
  if (!views.has(state.focusId)) state.focusId = restingId(state);
  setTabStop([...views.values()].map((view) => view.tab), views.get(state.focusId)?.tab ?? null);
}
function heldBefore(root, doc, fold) {
  const active = doc.activeElement;
  const inMenu = fold.holds(active);
  const inStrip = root.contains(active) ? active : null;
  const node2 = inMenu ? fold.button() : inStrip;
  const beside = node2?.closest(`.${CLASS10}-item`)?.querySelector('[role="tab"]') ?? null;
  return { node: node2, inMenu, tabId: beside?.getAttribute("data-ui-id") ?? null };
}
function restoreFocus(root, views, state, fold, held) {
  if (!held.node || held.inMenu && fold.open) return;
  if (root.contains(held.node)) {
    keepFocus(root, held.node);
    return;
  }
  const beside = views.get(held.tabId)?.tab;
  if (beside && !beside.disabled) {
    state.focusId = held.tabId;
    setTabStop([...views.values()].map((view) => view.tab), beside);
  }
  views.get(state.focusId)?.tab.focus();
}
function ownTabs(list2, views, state, label) {
  const ids = state.items.map((item) => views.get(item.id).tab.id);
  list2.setAttribute("aria-label", label);
  list2.setAttribute("aria-orientation", "horizontal");
  list2.hidden = ids.length === 0;
  if (ids.length) list2.setAttribute("aria-owns", ids.join(" "));
  else list2.removeAttribute("aria-owns");
}
function onKey2(event, views, state, reorder2, callbacks) {
  const tab = event.target.closest?.('[role="tab"]');
  if (!tab) return;
  const id = tab.getAttribute("data-ui-id");
  if (reorder2.key(event, id)) {
    event.preventDefault();
    return;
  }
  const items = selectable(state);
  const item = state.items.find((entry) => entry.id === id);
  if (event.key === "Delete" && closes(item)) {
    event.preventDefault();
    callbacks.onClose?.(id);
    return;
  }
  if ((event.key === "Enter" || event.key === " ") && item?.disabled !== true) {
    event.preventDefault();
    if (id !== state.activeId) callbacks.onSelect?.(id);
    return;
  }
  const to = nextIndex(
    event.key,
    items.findIndex((entry) => entry.id === id),
    items.length,
    { orientation: "horizontal", wrap: true }
  );
  if (to === null) return;
  event.preventDefault();
  state.focusId = items[to].id;
  setTabStop([...views.values()].map((view) => view.tab), views.get(state.focusId).tab);
  views.get(state.focusId).tab.focus();
  if (state.activation === "auto" && state.focusId !== state.activeId) callbacks.onSelect?.(state.focusId);
}
function onPress(event, state, fold, callbacks) {
  const hit = (selector) => event.target.closest?.(selector) ?? null;
  const close4 = hit("[data-ui-close]");
  const layer = hit("[data-ui-layer]");
  const folded = hit("[data-ui-fold]");
  const tab = hit('[role="tab"]');
  const id = tab?.getAttribute("data-ui-id");
  if (close4 && !close4.hidden) callbacks.onClose?.(close4.getAttribute("data-ui-close"));
  else if (layer) callbacks.onLayer?.(layer.parentElement.getAttribute("data-ui-layers"), layer.getAttribute("data-ui-layer"));
  else if (folded) fold.press(folded.getAttribute("data-ui-fold"), state.items);
  else if (id && !tab.disabled && id !== state.activeId) callbacks.onSelect?.(id);
}
function bindTabs(life, root, views, state, fold, callbacks) {
  const reorder2 = createReorder(life, root, state, callbacks);
  life.on(root, "click", (event) => onPress(event, state, fold, callbacks));
  life.on(root, "keydown", (event) => onKey2(event, views, state, reorder2, callbacks));
}
function checkedIcon({ icon }) {
  const known = icon === void 0 || icon === null || icon === "" || typeof icon === "object" || ICON_NAMES.includes(icon);
  if (!known) throw new TypeError(typeof icon === "string" ? `The kit has no icon named ${icon}` : "A tab's icon is a kit icon name or an element");
}
function tabItems(items) {
  for (const item of uniqueItems(items, "tab")) {
    layersOf(item);
    checkedIcon(item);
  }
  return items;
}
function createTabs(host, callbacks = {}) {
  const doc = documentOf(host);
  const face = faceOf(callbacks.face);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "div", { className: CLASS10, attrs: { "data-face": face } });
  const list2 = el(doc, "div", { className: SR_ONLY_CLASS, attrs: { role: "tablist", hidden: true } });
  host.append(list2, root);
  const views = /* @__PURE__ */ new Map();
  const state = { items: [], activeId: null, focusId: null, activation: "auto", closeLabel: "Close" };
  const fold = createFold(host, views, callbacks);
  const reveal3 = createReveal(root, views);
  bindTabs(life, root, views, state, fold, callbacks);
  return {
    update(model = {}) {
      if (life.dead) return;
      state.items = tabItems(model.items ?? []);
      if (state.activeId !== (model.activeId ?? null)) state.focusId = model.activeId ?? null;
      state.activeId = model.activeId ?? null;
      state.activation = model.activation === "manual" ? "manual" : "auto";
      state.closeLabel = String(model.closeLabel ?? "Close");
      const held = heldBefore(root, doc, fold);
      render(root, doc, views, state);
      fold.sync(state.items);
      restoreFocus(root, views, state, fold, held);
      ownTabs(list2, views, state, String(model.label ?? "Tabs"));
      reveal3.sync(state);
    },
    destroy() {
      if (!life.destroy()) return;
      fold.destroy();
      for (const view of views.values()) view.badge?.destroy();
      views.clear();
      root.remove();
      list2.remove();
    }
  };
}

// ui/popover/place.js
var EDGE2 = 8;
var GAP = 4;
var MIN_USABLE = 80;
function rectOf(source) {
  const box2 = typeof source?.getBoundingClientRect === "function" ? source.getBoundingClientRect() : source;
  if (!box2 || typeof box2 !== "object") return null;
  const left = Number.isFinite(box2.left) ? box2.left : box2.x;
  const top = Number.isFinite(box2.top) ? box2.top : box2.y;
  const right = Number.isFinite(box2.right) ? box2.right : left + box2.width;
  const bottom = Number.isFinite(box2.bottom) ? box2.bottom : top + box2.height;
  if (![left, top, right, bottom].every(Number.isFinite) || right <= left || bottom <= top) return null;
  return { left, top, right, bottom };
}
function avoidRects(avoid) {
  return [avoid].flat().map(rectOf).filter(Boolean);
}
var overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
var inColumns = (avoid, left, right) => avoid.filter((rect) => rect.left < right && left < rect.right);
function passed(line, { down, height, avoid }) {
  const nearest = [...avoid].sort((a, b) => down ? a.top - b.top : b.bottom - a.bottom);
  return nearest.reduce((edge, rect) => {
    const covered = down ? rect.bottom > edge && rect.top < edge + height : rect.top < edge && rect.bottom > edge - height;
    if (!covered) return edge;
    return down ? rect.bottom + GAP : rect.top - GAP;
  }, line);
}
function candidate(side, { anchor, size, inner, avoid }, past = false) {
  const width = Math.min(size.width, inner.right - inner.left);
  const left = clamp(anchor.left, inner.left, inner.right - width);
  const down = side === "bottom";
  const line = down ? anchor.bottom + GAP : anchor.top - GAP;
  const edge = past ? passed(line, { down, height: size.height, avoid: inColumns(avoid, left, left + width) }) : line;
  const near = down ? Math.max(edge, inner.top) : Math.min(edge, inner.bottom);
  const space = Math.max(0, down ? inner.bottom - near : near - inner.top);
  const height = Math.min(size.height, space);
  const top = down ? Math.min(near, inner.bottom - height) : near - height;
  const box2 = { left, top, right: left + width, bottom: top + height };
  return { side, left, top, width, height, maxWidth: inner.right - inner.left, maxHeight: space, space, fits: size.height <= space, clear: !avoid.some((rect) => overlaps(box2, rect)) };
}
var roomiest = (candidates) => candidates.reduce((best, next) => next.space > (best?.space ?? -1) ? next : best, null);
var wellPlaced = (places) => places.find((place5) => place5.clear && place5.fits) ?? roomiest(places.filter((place5) => place5.clear && place5.space >= MIN_USABLE));
function choosePlace({ anchor, size, room, avoid = [], prefer = "bottom" }) {
  const inner = { left: room.left + EDGE2, top: room.top + EDGE2, right: room.left + room.width - EDGE2, bottom: room.top + room.height - EDGE2 };
  const sides2 = prefer === "top" ? ["top", "bottom"] : ["bottom", "top"];
  const context = { anchor, size, inner, avoid };
  const options = sides2.map((side) => candidate(side, context));
  const beyond = avoid.length > 0 ? sides2.map((side) => candidate(side, context, true)) : [];
  return wellPlaced(options) ?? wellPlaced(beyond) ?? options.find((option) => option.fits) ?? roomiest(options);
}
function placePopover(root, anchor, { avoid, prefer = "bottom" } = {}) {
  const view = root.ownerDocument.defaultView;
  if (!view) return null;
  const room = visualBox(view);
  root.style.maxWidth = `${Math.max(0, room.width - 2 * EDGE2)}px`;
  root.style.maxHeight = `${Math.max(0, room.height - 2 * EDGE2)}px`;
  root.style.left = "0px";
  root.style.top = "0px";
  const origin2 = root.getBoundingClientRect();
  const beside = anchor.getBoundingClientRect();
  const placed2 = choosePlace({
    anchor: { left: beside.left, top: beside.top, right: beside.right, bottom: beside.bottom },
    size: { width: origin2.width, height: origin2.height },
    room,
    avoid: avoidRects(avoid),
    prefer
  });
  root.style.maxWidth = `${placed2.maxWidth}px`;
  root.style.maxHeight = `${placed2.maxHeight}px`;
  root.style.left = `${placed2.left - origin2.left}px`;
  root.style.top = `${placed2.top - origin2.top}px`;
  root.setAttribute("data-side", placed2.side);
  return placed2;
}

// ui/popover.js
var CLASS11 = "cloudcanvas-ui-popover";
function mountPoint(pop) {
  return pop.options.host ?? pop.anchor.closest?.("dialog") ?? pop.doc.body;
}
function place(pop) {
  const { options, state } = pop;
  placePopover(pop.root, pop.anchor, { avoid: state.avoid ?? options.avoid, prefer: state.placement ?? options.placement });
}
function close2(pop, reason, report = true) {
  const { doc, root, state } = pop;
  const held = root.contains(doc.activeElement);
  state.opening?.destroy();
  Object.assign(state, { open: false, opening: null });
  root.remove();
  if (held) pop.anchor.focus({ preventScroll: true });
  if (report) pop.options.onClose?.(reason);
}
function onEscape(pop, event) {
  if (event.key !== "Escape") return;
  event.preventDefault();
  event.stopPropagation();
  close2(pop, "escape");
}
function listenToViewport(opening, viewport, again) {
  if (!viewport) return;
  opening.on(viewport, "resize", again);
  opening.on(viewport, "scroll", again);
}
function listen(pop) {
  const { doc, root, anchor } = pop;
  const opening = createLife();
  const again = () => place(pop);
  opening.on(doc, "pointerdown", (event) => {
    if (!root.contains(event.target) && !anchor.contains(event.target)) close2(pop, "outside");
  }, { capture: true });
  opening.on(root, "keydown", (event) => onEscape(pop, event));
  opening.on(anchor, "keydown", (event) => onEscape(pop, event));
  const view = doc.defaultView;
  if (view) {
    opening.on(view, "resize", again);
    opening.on(doc, "scroll", again, { capture: true, passive: true });
    listenToViewport(opening, view.visualViewport, again);
  }
  return opening;
}
function show5(pop) {
  const { root, state } = pop;
  mountPoint(pop).append(root);
  state.open = true;
  state.opening = listen(pop);
  place(pop);
  (focusablesIn(root)[0] ?? root).focus({ preventScroll: true });
}
function writeModel3(pop, model) {
  const label = String(model.label ?? "").trim();
  if (label === "") throw new TypeError("A popover needs a label");
  if (!model.content || typeof model.content !== "object") throw new TypeError("A popover needs content");
  pop.root.setAttribute("aria-label", label);
  if (pop.root.childNodes.length !== 1 || pop.root.firstChild !== model.content) pop.root.replaceChildren(model.content);
  pop.state.avoid = model.avoid;
  pop.state.placement = model.placement;
}
function createPopover(anchor, options = {}) {
  const doc = documentOf(anchor);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "div", { className: CLASS11, attrs: { role: "dialog", tabindex: "-1" } });
  const pop = { doc, anchor, root, options, state: { open: false, opening: null, avoid: void 0, placement: void 0 } };
  return {
    update(model = {}) {
      if (life.dead) return;
      if (!model.open) {
        if (pop.state.open) close2(pop, "update");
        return;
      }
      writeModel3(pop, model);
      if (pop.state.open) place(pop);
      else show5(pop);
    },
    destroy() {
      if (!life.destroy()) return;
      if (pop.state.open) close2(pop, "update", false);
    }
  };
}

// plugins/trait.js
import { BLIT_ATTR, stateOf as stateOf2 } from "cloudcanvas/kernel";
var CONTROL_ATTR = "data-cc-control";
var CONTROL_SELECTOR = /* @__PURE__ */ [
  "button",
  "a[href]",
  "input",
  "select",
  "textarea",
  "label",
  '[contenteditable=""]',
  '[contenteditable="true"]',
  `[${CONTROL_ATTR}]`
].join(", ");
function isControlTarget(target) {
  if (!target || typeof target.closest !== "function") return false;
  return Boolean(target.closest(CONTROL_SELECTOR));
}

// ui/splitter.js
var CLASS12 = "cloudcanvas-ui-splitter";
function splitterLimits(model) {
  const min = Number.isFinite(model.min) ? clamp(model.min, 0, 100) : 0;
  const max = Number.isFinite(model.max) ? clamp(model.max, min, 100) : 100;
  const value = clamp(Number.isFinite(model.value) ? model.value : 50, min, max);
  return { min, max, value };
}
function splitterKeyValue(key, model) {
  const { min, max, value } = splitterLimits(model);
  const step = Number.isFinite(model.step) && model.step > 0 ? model.step : 1;
  const vertical = model.orientation !== "horizontal";
  const grow = vertical ? "ArrowRight" : "ArrowDown";
  const shrink = vertical ? "ArrowLeft" : "ArrowUp";
  const moves = { Home: min, End: max, PageUp: value - 10, PageDown: value + 10, [grow]: value + step, [shrink]: value - step };
  return Object.hasOwn(moves, key) ? clamp(moves[key], min, max) : null;
}
function startDrag(event, root, host, state) {
  const vertical = state.model.orientation !== "horizontal";
  const rect = host.getBoundingClientRect();
  const length = vertical ? rect.width : rect.height;
  if (!(length > 0)) return;
  event.preventDefault();
  root.setPointerCapture?.(event.pointerId);
  state.drag = {
    id: event.pointerId,
    vertical,
    length,
    start: vertical ? event.clientX : event.clientY,
    value: splitterLimits(state.model).value
  };
  root.classList.add("is-dragging");
}
function bindSplitter(life, root, host, state, onChange) {
  life.on(root, "keydown", (event) => {
    const next = splitterKeyValue(event.key, state.model);
    if (next === null) return;
    event.preventDefault();
    onChange?.(next);
  });
  life.on(root, "pointerdown", (event) => {
    if (event.button === 0) startDrag(event, root, host, state);
  });
  life.on(root, "pointermove", (event) => {
    const drag = state.drag;
    if (!drag || event.pointerId !== drag.id) return;
    const moved = (drag.vertical ? event.clientX : event.clientY) - drag.start;
    const { min, max } = splitterLimits(state.model);
    onChange?.(clamp(Math.round(drag.value + moved / drag.length * 100), min, max));
  });
  const end3 = (event) => {
    if (state.drag?.id !== event.pointerId) return;
    state.drag = null;
    root.classList.remove("is-dragging");
  };
  life.on(root, "pointerup", end3);
  life.on(root, "pointercancel", end3);
  life.on(root, "lostpointercapture", end3);
}
function createSplitter(host, { onChange } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "div", { className: CLASS12, attrs: { role: "separator", tabindex: "0", [CONTROL_ATTR]: true } });
  host.append(root);
  const state = { model: { value: 50 }, drag: null };
  bindSplitter(life, root, host, state, onChange);
  return {
    update(model = {}) {
      if (life.dead) return;
      state.model = model;
      const { min, max, value } = splitterLimits(model);
      root.setAttribute("aria-orientation", model.orientation === "horizontal" ? "horizontal" : "vertical");
      root.setAttribute("aria-label", String(model.label ?? "Resize panes"));
      root.setAttribute("aria-valuemin", String(min));
      root.setAttribute("aria-valuemax", String(max));
      root.setAttribute("aria-valuenow", String(value));
      if (model.controls) root.setAttribute("aria-controls", String(model.controls));
      else root.removeAttribute("aria-controls");
    },
    destroy() {
      if (!life.destroy()) return;
      state.drag = null;
      root.remove();
    }
  };
}

// plugins/keyed-list.js
var KEY_ATTR = "data-cc-key";
function defaultKey(item, index) {
  if (item && typeof item === "object") {
    if (item.id !== void 0 && item.id !== null) return item.id;
    if (item.key !== void 0 && item.key !== null) return item.key;
  }
  return index;
}
function firstKeyed(container) {
  let node2 = container.firstElementChild;
  while (node2 && !node2.hasAttribute(KEY_ATTR)) node2 = node2.nextElementSibling;
  return node2;
}
function nextKeyed(node2) {
  let next = node2 ? node2.nextElementSibling : null;
  while (next && !next.hasAttribute(KEY_ATTR)) next = next.nextElementSibling;
  return next;
}
function indexByKey(container) {
  const existing = /* @__PURE__ */ new Map();
  for (let node2 = firstKeyed(container); node2; node2 = nextKeyed(node2)) {
    const key = node2.getAttribute(KEY_ATTR);
    if (!existing.has(key)) existing.set(key, node2);
  }
  return existing;
}
function reconcileKeyedList(container, items, options = {}) {
  if (!container || typeof container.insertBefore !== "function") return [];
  if (typeof options.create !== "function") {
    throw new TypeError("reconcileKeyedList: options.create must be a function");
  }
  const keyOf = typeof options.key === "function" ? options.key : defaultKey;
  const update3 = typeof options.update === "function" ? options.update : null;
  const existing = indexByKey(container);
  const nodes = [];
  let cursor = firstKeyed(container);
  let index = 0;
  for (const item of items || []) {
    const key = String(keyOf(item, index));
    const node2 = existing.get(key) || createKeyed(options.create, item, index, key);
    existing.delete(key);
    if (update3) update3(node2, item, index);
    if (node2 === cursor) cursor = nextKeyed(cursor);
    else container.insertBefore(node2, cursor);
    nodes.push(node2);
    index += 1;
  }
  for (const leftover of existing.values()) leftover.remove();
  return nodes;
}
function createKeyed(create, item, index, key) {
  const node2 = create(item, index);
  if (!node2 || typeof node2.setAttribute !== "function") {
    throw new TypeError(`reconcileKeyedList: create() returned no element for key "${key}"`);
  }
  node2.setAttribute(KEY_ATTR, key);
  return node2;
}

// ui/results.js
var CLASS13 = "cloudcanvas-ui-results";
var optionsIn = (list2) => Array.from(list2.querySelectorAll('[role="option"]'));
function optionNode(doc) {
  const node2 = el(doc, "div", { className: `${CLASS13}-option`, attrs: { id: uniqueId(CLASS13), role: "option", [CONTROL_ATTR]: true } });
  const mark2 = el(doc, "span", { className: `${CLASS13}-mark`, attrs: { "aria-hidden": "true", hidden: true } });
  const label = el(doc, "span", { className: `${CLASS13}-label` });
  const detail = el(doc, "span", { className: `${CLASS13}-detail` });
  const count = el(doc, "span", { className: `${CLASS13}-count`, attrs: { hidden: true } });
  node2.append(mark2, label, detail, count);
  node2._uiText = { label: textNode(doc, label), detail: textNode(doc, detail), count: textNode(doc, count), mark: mark2 };
  return node2;
}
function writeOption(node2, item, state) {
  const parts = node2._uiText;
  const counted2 = item.count !== void 0 && item.count !== null;
  node2.setAttribute("data-ui-id", item.id);
  node2.setAttribute("aria-selected", String(state.picked ? state.picked.has(item.id) : item.id === state.highlightId));
  node2.classList.toggle("is-active", item.id === state.activeId);
  node2.classList.toggle("is-pickable", state.picked !== null);
  node2.classList.toggle("is-counted", counted2);
  parts.mark.hidden = state.picked === null;
  if (state.picked?.has(item.id) && !parts.mark.firstChild) parts.mark.append(createIcon(node2.ownerDocument, "check"));
  writeText(parts.label, item.label);
  writeText(parts.detail, item.detail ?? "");
  parts.detail.parentNode.hidden = !item.detail;
  writeText(parts.count, counted2 ? item.count : "");
  parts.count.parentNode.hidden = !counted2;
}
function groupNode(doc) {
  const heading = el(doc, "div", { className: `${CLASS13}-heading`, attrs: { role: "presentation", id: uniqueId(`${CLASS13}-heading`) } });
  const node2 = el(doc, "div", { className: `${CLASS13}-group`, attrs: { role: "group", "aria-labelledby": heading.id } });
  node2.append(heading);
  node2._uiText = { heading: textNode(doc, heading) };
  return node2;
}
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
function drawItems(doc, list2, state) {
  const option = { key: (item) => `o:${item.id}`, create: () => optionNode(doc), update: (node2, item) => writeOption(node2, item, state) };
  reconcileKeyedList(list2, sectionsOf(state.items), {
    key: (entry) => entry.option ? option.key(entry.option) : `g:${entry.heading.id}`,
    create: (entry) => entry.option ? option.create() : groupNode(doc),
    update: (node2, entry) => {
      if (entry.option) return option.update(node2, entry.option);
      writeText(node2._uiText.heading, entry.heading.label);
      reconcileKeyedList(node2, entry.items, option);
    }
  });
}
function highlight(nodes, state, id, { focus }) {
  const changed = state.highlightId !== id;
  state.highlightId = id;
  const current = nodes.find((node2) => node2.getAttribute("data-ui-id") === id) ?? null;
  for (const node2 of nodes) {
    node2.classList.toggle("is-highlighted", node2 === current);
    if (!state.picked) node2.setAttribute("aria-selected", String(node2 === current));
  }
  if (state.input) {
    if (current) state.input.setAttribute("aria-activedescendant", current.id);
    else state.input.removeAttribute("aria-activedescendant");
    current?.scrollIntoView?.({ block: "nearest" });
  } else {
    setTabStop(nodes, current ?? nodes[0] ?? null);
    if (focus) current?.focus();
  }
  if (changed) state.onHighlight?.(id);
}
function onKey3(event, list2, state) {
  if (event.isComposing || !["Enter", " ", "Escape", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
  const nodes = optionsIn(list2);
  const index = nodes.findIndex((node2) => node2.getAttribute("data-ui-id") === state.highlightId);
  if ((event.key === "Enter" || event.key === " " && !state.input) && state.highlightId) {
    event.preventDefault();
    state.onActivate?.(state.highlightId);
    return;
  }
  if (event.key === "Escape" && state.input && state.highlightId) {
    event.preventDefault();
    highlight(nodes, state, null, { focus: false });
    return;
  }
  const keys = state.input ? ["ArrowUp", "ArrowDown"] : ["ArrowUp", "ArrowDown", "Home", "End"];
  if (!keys.includes(event.key)) return;
  const to = nextIndex(event.key, index, nodes.length, { orientation: "vertical" });
  if (to === null) return;
  event.preventDefault();
  highlight(nodes, state, nodes[to].getAttribute("data-ui-id"), { focus: !state.input });
}
function render2(doc, root, list2, empty2, state) {
  if (state.picked) list2.setAttribute("aria-multiselectable", "true");
  else list2.removeAttribute("aria-multiselectable");
  drawItems(doc, list2, state);
  const present = (id) => state.options.some((item) => item.id === id);
  let next = state.highlightId;
  if (!present(next)) next = state.activeId ?? null;
  if (!present(next)) next = state.input ? null : state.options[0]?.id ?? null;
  highlight(optionsIn(list2), state, next, { focus: false });
  empty2.hidden = state.options.length > 0 || !state.emptyText;
  empty2.textContent = state.emptyText;
  root.classList.toggle("is-empty", state.options.length === 0);
}
function pickedOf(picked) {
  if (picked === void 0 || picked === null) return null;
  if (!Array.isArray(picked)) throw new TypeError("Results picked must be an array of ids");
  return new Set(picked);
}
function takeModel(state, model) {
  const items = model.items ?? [];
  if (!Array.isArray(items)) throw new TypeError("Result items must be an array");
  uniqueItems(items.filter((item) => item?.heading === true), "result heading");
  const options = uniqueItems(items.filter((item) => item?.heading !== true), "result");
  state.picked = pickedOf(model.picked);
  state.items = items;
  state.options = options;
  if (state.activeId !== (model.activeId ?? null)) state.highlightId = model.activeId ?? null;
  state.activeId = model.activeId ?? null;
  state.emptyText = String(model.emptyText ?? "");
}
function createResults(host, { onActivate, onHighlight } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "div", { className: CLASS13 });
  const list2 = el(doc, "div", { className: `${CLASS13}-list`, attrs: { role: "listbox", id: uniqueId(CLASS13) } });
  const empty2 = el(doc, "p", { className: `${CLASS13}-empty`, attrs: { role: "status", hidden: true } });
  root.append(list2, empty2);
  host.append(root);
  const state = { items: [], options: [], picked: null, activeId: null, highlightId: null, emptyText: "", input: null, onActivate, onHighlight };
  life.on(list2, "click", (event) => {
    const option = event.target.closest?.('[role="option"]');
    if (!option || !list2.contains(option)) return;
    const id = option.getAttribute("data-ui-id");
    if (!state.input) highlight(optionsIn(list2), state, id, { focus: true });
    onActivate?.(id);
  });
  life.on(list2, "keydown", (event) => {
    if (!state.input) onKey3(event, list2, state);
  });
  return {
    update(model = {}) {
      if (life.dead) return;
      takeModel(state, model);
      list2.setAttribute("aria-label", String(model.label ?? "Results"));
      render2(doc, root, list2, empty2, state);
      state.input?.setAttribute("aria-expanded", String(state.options.length > 0));
    },
    attachInput(field) {
      if (life.dead) return () => {
      };
      state.input = field;
      field.setAttribute("role", "combobox");
      field.setAttribute("aria-controls", list2.id);
      field.setAttribute("aria-autocomplete", "list");
      field.setAttribute("aria-expanded", String(state.options.length > 0));
      const handler = (event) => onKey3(event, list2, state);
      field.addEventListener("keydown", handler, { signal: life.signal });
      return () => {
        field.removeEventListener("keydown", handler);
        for (const name of ["role", "aria-controls", "aria-autocomplete", "aria-expanded", "aria-activedescendant"]) field.removeAttribute(name);
        if (state.input === field) state.input = null;
      };
    },
    destroy() {
      if (!life.destroy()) return;
      state.input?.removeAttribute("aria-activedescendant");
      state.input = null;
      root.remove();
    }
  };
}

// ui/chips.js
var CLASS14 = "cloudcanvas-ui-chips";
var CHIP = `.${CLASS14}-chip`;
var TOGGLE = `.${CLASS14}-toggle`;
function chipNode(doc, { toggles, removes }) {
  const node2 = el(doc, "span", { className: `${CLASS14}-chip` });
  const face = toggles ? el(doc, "button", { className: `${CLASS14}-toggle`, attrs: { type: "button" } }) : el(doc, "span", { className: `${CLASS14}-label` });
  const remove = removes ? el(doc, "button", { className: `${CLASS14}-remove`, text: "×", attrs: { type: "button" } }) : null;
  node2.append(face);
  if (remove) node2.append(remove);
  node2._uiChip = { face, text: textNode(doc, face), remove };
  return node2;
}
function writeChip(node2, item, chips) {
  const { face, text: text2, remove } = node2._uiChip;
  const label = String(item.label ?? item.id);
  writeText(text2, label);
  if (item.tone) node2.setAttribute("data-tone", String(item.tone));
  else node2.removeAttribute("data-tone");
  if (chips.toggles) {
    face.setAttribute("data-ui-id", item.id);
    face.setAttribute("aria-pressed", String(chips.single ? item.id === chips.state.value : item.pressed === true));
  }
  if (remove) {
    remove.setAttribute("data-ui-remove", item.id);
    remove.setAttribute("aria-label", `${chips.state.removeLabel} ${label}`);
    remove.hidden = item.removable !== true;
  }
}
function draw2(chips) {
  const { doc, root, state } = chips;
  const active = doc.activeElement;
  const chip = active?.closest?.(CHIP) ?? null;
  const at = chip && root.contains(chip) ? Array.from(root.children).indexOf(chip) : -1;
  const nodes = reconcileKeyedList(root, state.items, {
    key: (item) => item.id,
    create: () => chipNode(doc, chips),
    update: (node2, item) => writeChip(node2, item, chips)
  });
  if (at >= 0 && !root.contains(doc.activeElement)) {
    const heir = nodes.includes(chip) ? chip : nodes[Math.min(at, nodes.length - 1)];
    const targets = heir ? focusablesIn(heir) : [];
    (targets.includes(active) ? active : targets[0])?.focus();
  }
  restTabStop(chips);
}
function facesOf(chips) {
  return [...chips.root.querySelectorAll(TOGGLE)];
}
function restTabStop(chips) {
  if (!chips.single || !chips.toggles) return;
  const faces = facesOf(chips);
  const held = faces.find((face) => face === chips.doc.activeElement);
  const chosen = faces.find((face) => face.getAttribute("aria-pressed") === "true");
  if (faces.length > 0) setTabStop(faces, held ?? chosen ?? faces[0]);
}
function bindRoving(chips) {
  const { root, life } = chips;
  life.on(root, "keydown", (event) => {
    const face = event.target.closest?.(TOGGLE);
    if (!face || !root.contains(face) || event.altKey || event.ctrlKey || event.metaKey) return;
    const faces = facesOf(chips);
    const to = nextIndex(event.key, faces.indexOf(face), faces.length, { orientation: "both", wrap: true });
    if (to === null) return;
    event.preventDefault();
    setTabStop(faces, faces[to]);
    faces[to].focus();
  });
  life.on(root, "focusin", (event) => {
    const face = event.target.closest?.(TOGGLE);
    if (face && root.contains(face)) setTabStop(facesOf(chips), face);
  });
}
function bindChips(chips, { onToggle, onRemove, onChange }) {
  const { root, state } = chips;
  chips.life.on(root, "click", (event) => {
    const remove = event.target.closest?.("[data-ui-remove]");
    if (remove && root.contains(remove)) {
      if (!remove.hidden) onRemove(remove.getAttribute("data-ui-remove"));
      return;
    }
    const face = event.target.closest?.(TOGGLE);
    if (!face || !root.contains(face)) return;
    const id = face.getAttribute("data-ui-id");
    if (!chips.single) onToggle(id, state.items.find((item) => item.id === id)?.pressed !== true);
    else if (id !== state.value) onChange(id);
  });
  if (chips.single) bindRoving(chips);
}
function createChips(host, callbacks = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "div", { className: CLASS14, attrs: { role: "group" } });
  host.append(root);
  const single = callbacks.single === true;
  const chips = {
    doc,
    root,
    life,
    single,
    toggles: typeof (single ? callbacks.onChange : callbacks.onToggle) === "function",
    removes: !single && typeof callbacks.onRemove === "function",
    state: { items: [], removeLabel: "Remove", value: null }
  };
  bindChips(chips, callbacks);
  return {
    update(model = {}) {
      if (life.dead) return;
      chips.state.items = uniqueItems(model.items ?? [], "chip");
      chips.state.removeLabel = String(model.removeLabel ?? "Remove");
      chips.state.value = model.value ?? null;
      root.setAttribute("aria-label", String(model.label ?? "Chips"));
      draw2(chips);
    },
    destroy() {
      if (life.destroy()) root.remove();
    }
  };
}

// ui/scope-picker-bar.js
var CLASS15 = "cloudcanvas-ui-scope";
function pathPage(path, page) {
  const end3 = path.length - page * 2;
  const start3 = Math.max(0, end3 - 2);
  const steps = [];
  for (let i = Math.max(0, start3 - 3); i < end3; i++) {
    const { id, label } = path[i];
    const thin = i < start3;
    steps.push({
      key: `at:${id}`,
      id,
      label: thin ? ".." : label,
      title: thin ? `Show ${label} · level ${i + 1}` : label,
      thin,
      current: i === path.length - 1,
      page: thin ? Math.floor((path.length - i - 1) / 2) : null
    });
  }
  if (page) steps.push({ key: "forward", label: "›", title: `Next levels: ${path.slice(end3, end3 + 2).map((item) => item.label).join(" / ")}`, page: page - 1 });
  return steps;
}
function writeStep(node2, step) {
  node2.textContent = step.label;
  setLabel(node2, step.title);
  node2.classList.toggle("is-thin", Boolean(step.thin));
  node2.classList.toggle("is-forward", step.key === "forward");
  if (step.current) node2.setAttribute("aria-current", "location");
  else node2.removeAttribute("aria-current");
  if (step.id) node2.setAttribute("data-ui-id", step.id);
  node2._uiStep = step;
}
function pathControl(host, life, callbacks, label) {
  const doc = host.ownerDocument;
  const nav = el(doc, "nav", { className: `${CLASS15}-path`, attrs: { "aria-label": label } });
  host.append(nav);
  let path = [];
  let page = 0;
  function draw5() {
    nav.hidden = !path.length;
    return reconcileKeyedList(nav, pathPage(path, page), {
      key: (step) => step.key,
      create: () => button(doc, { className: `${CLASS15}-step` }),
      update: writeStep
    });
  }
  life.on(nav, "click", (event) => {
    const step = event.target._uiStep;
    if (!step) return;
    if (step.page === null) return callbacks.onPick?.(step.id);
    page = step.page;
    const nodes = draw5();
    const target = step.id ? nodes.find((node2) => node2._uiStep.id === step.id) : nodes.find((node2) => node2._uiStep.page === null);
    target?.focus();
  });
  return (items) => {
    if (path.length !== items.length || path.some((item, i) => item.id !== items[i].id)) page = 0;
    path = items;
    draw5();
  };
}
function activeItems(model, callbacks) {
  const items = model.chips.map(({ id, label }) => ({ id: `pick:${id}`, label, removable: Boolean(callbacks.onRemove) }));
  if (model.query) items.push({ id: "query", label: `“${model.query}”`, removable: Boolean(callbacks.onQuery) });
  return items;
}
function scopeSummary(host, life, callbacks, label) {
  const doc = host.ownerDocument;
  const path = pathControl(host, life, callbacks, label);
  const stack = el(doc, "div", { className: `${CLASS15}-stack` });
  const more = button(doc, { className: `${CLASS15}-more` });
  const moreText = textNode(doc, more);
  const clear = button(doc, {
    label: "Clear",
    ariaLabel: "Clear all filters",
    className: `${CLASS15}-clear`,
    signal: life.signal,
    onClick: () => callbacks.onClear?.()
  });
  const chips = createChips(stack, {
    onRemove: (id) => id === "query" ? callbacks.onQuery?.("") : callbacks.onRemove?.(id.slice(5))
  });
  life.add(() => chips.destroy());
  stack.prepend(more);
  host.append(stack, clear);
  let expanded = false;
  let items = [];
  function draw5() {
    const hidden = items.length - 2;
    if (hidden <= 0) expanded = false;
    more.hidden = hidden <= 0;
    more.setAttribute("aria-expanded", String(expanded));
    setLabel(more, expanded ? "Show fewer filters" : `Show ${hidden} more filters`);
    writeText(moreText, expanded ? "Less" : `+${hidden}`);
    chips.update({ label: "Active filters", items: expanded ? items : items.slice(-2) });
    stack.hidden = !items.length;
  }
  life.on(more, "click", () => {
    expanded = !expanded;
    draw5();
  });
  return (model, fallback) => {
    const active = doc.activeElement;
    const held = host.contains(active);
    path(model.trail);
    items = activeItems(model, callbacks);
    clear.hidden = !callbacks.onClear || !items.length && !model.trail.length;
    draw5();
    if (!held) return;
    if (active?.closest("[hidden]")) fallback.focus();
    else if (!host.contains(doc.activeElement) && !keepFocus(host, active)) fallback.focus();
  };
}

// ui/row-status.js
var TONES2 = /* @__PURE__ */ new Set(["success", "warning", "danger", "muted"]);
function statusSlot(doc, className) {
  const node2 = el(doc, "span", { className, attrs: { id: uniqueId(className), role: "status", "aria-live": "polite", "aria-atomic": "true" } });
  return { node: node2, text: textNode(doc, node2) };
}
function writeStatus(slot, status) {
  const words2 = String(status?.text ?? "").trim();
  const tone = TONES2.has(status?.tone) ? status.tone : "muted";
  if (words2 === "") slot.node.removeAttribute("data-tone");
  else slot.node.setAttribute("data-tone", tone);
  slot.node.setAttribute("aria-live", tone === "danger" && words2 !== "" ? "assertive" : "polite");
  writeText(slot.text, words2);
  return words2 !== "";
}

// ui/select.js
var CLASS16 = "cloudcanvas-ui-select";
function selectNodes(doc) {
  const root = el(doc, "div", { className: CLASS16 });
  const control = el(doc, "select", { className: `${FIELD_CLASS} ${CLASS16}-control`, attrs: { id: uniqueId(CLASS16) } });
  const label = el(doc, "label", { className: `${CLASS16}-label`, attrs: { for: control.id } });
  const hint = el(doc, "p", { className: `${CLASS16}-hint`, attrs: { id: uniqueId(`${CLASS16}-hint`), hidden: true } });
  const status = statusSlot(doc, `${CLASS16}-status`);
  root.append(label, control, hint, status.node);
  return { root, control, label, hint, status, texts: { label: textNode(doc, label), hint: textNode(doc, hint) } };
}
function checkedOptions(options) {
  if (!Array.isArray(options)) throw new TypeError("A select needs options");
  const seen = /* @__PURE__ */ new Set();
  for (const option of options) {
    const key = String(option?.value);
    if (option?.value === void 0 || option?.value === null || seen.has(key)) throw new TypeError(`Missing or duplicate select value: ${key}`);
    seen.add(key);
  }
  return options;
}
function optionNodes(doc, options) {
  return options.map((option) => {
    const node2 = el(doc, "option", { text: option.label ?? option.value });
    node2.value = String(option.value);
    node2.disabled = option.disabled === true;
    return node2;
  });
}
function writeOptions(doc, select4, options) {
  const signature = JSON.stringify(options.map((option) => [String(option.value), String(option.label ?? option.value), option.disabled === true]));
  if (signature !== select4.signature) {
    select4.control.replaceChildren(...optionNodes(doc, options));
    select4.signature = signature;
  }
  select4.values = new Map(options.map((option) => [String(option.value), option.value]));
}
function writeDescribed(nodes, hasHint, hasStatus) {
  const described = [hasHint ? nodes.hint.id : null, hasStatus ? nodes.status.node.id : null].filter(Boolean);
  if (described.length > 0) nodes.control.setAttribute("aria-describedby", described.join(" "));
  else nodes.control.removeAttribute("aria-describedby");
}
function writeNotes(nodes, model) {
  const words2 = String(model.hint ?? "").trim();
  writeText(nodes.texts.hint, words2);
  nodes.hint.hidden = words2 === "";
  writeDescribed(nodes, words2 !== "", writeStatus(nodes.status, model.status));
  if (model.invalid === true) {
    nodes.control.setAttribute("aria-invalid", "true");
    nodes.root.setAttribute("data-invalid", "true");
  } else {
    nodes.control.removeAttribute("aria-invalid");
    nodes.root.removeAttribute("data-invalid");
  }
}
function createSelect(host, { onChange } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const nodes = selectNodes(doc);
  const { root, control } = nodes;
  const select4 = { control, signature: null, values: /* @__PURE__ */ new Map(), shown: "" };
  host.append(root);
  life.on(control, "change", () => {
    const asked = control.value;
    control.value = select4.shown;
    if (!life.dead && !control.disabled) onChange?.(select4.values.has(asked) ? select4.values.get(asked) : asked);
  });
  return {
    update(model = {}) {
      if (life.dead) return;
      const label = String(model.label ?? "").trim();
      if (label === "") throw new TypeError("A select needs a label");
      writeOptions(doc, select4, checkedOptions(model.options));
      writeText(nodes.texts.label, label);
      select4.shown = String(model.value ?? "");
      control.value = select4.shown;
      control.disabled = Boolean(model.disabled);
      writeNotes(nodes, model);
    },
    destroy() {
      if (!life.destroy()) return;
      root.remove();
    }
  };
}

// ui/marks.js
function matchesQuery(label, query) {
  const wanted = String(query ?? "").trim().toLowerCase();
  return wanted === "" || String(label).toLowerCase().includes(wanted);
}
function setDropTarget(drag, target) {
  if (target === drag.target) return;
  drag.target?.classList.remove("is-drop-target");
  target?.classList.add("is-drop-target");
  drag.target = target;
}

// ui/tree.js
var CLASS17 = "cloudcanvas-ui-tree";
var ROW2 = '[role="treeitem"]';
var TREE_LABELS = Object.freeze({ noMatches: "Nothing matches “{query}”" });
function childrenByParent(items) {
  const ids = new Set(items.map((item) => item.id));
  const children = /* @__PURE__ */ new Map([[null, []]]);
  for (const item of items) {
    const named = item.parentId === null || item.parentId === void 0 ? null : String(item.parentId);
    const parent = named !== null && named !== item.id && ids.has(named) ? named : null;
    if (!children.has(parent)) children.set(parent, []);
    children.get(parent).push(item);
  }
  return children;
}
function forestOf(items) {
  const children = childrenByParent(items);
  const reached = /* @__PURE__ */ new Set();
  const reach2 = (parentId) => {
    for (const item of children.get(parentId) ?? []) {
      reached.add(item.id);
      reach2(item.id);
    }
  };
  reach2(null);
  for (const item of items) {
    if (reached.has(item.id)) continue;
    const siblings = children.get(String(item.parentId));
    siblings.splice(siblings.indexOf(item), 1);
    children.get(null).push(item);
    reached.add(item.id);
    reach2(item.id);
  }
  return children;
}
function visibleRows(children, expanded) {
  const rows = [];
  const walk = (parentId, level) => {
    const siblings = children.get(parentId) ?? [];
    siblings.forEach((item, index) => {
      const hasChildren = (children.get(item.id) ?? []).length > 0;
      const open2 = hasChildren && expanded.has(item.id);
      rows.push({ id: item.id, item, parentId, level, position: index + 1, size: siblings.length, hasChildren, expanded: open2 });
      if (open2) walk(item.id, level + 1);
    });
  };
  walk(null, 1);
  return rows;
}
function tabStopId(state, children) {
  const parents = /* @__PURE__ */ new Map();
  for (const [parentId, items] of children) for (const item of items) parents.set(item.id, parentId);
  const shown = new Set(state.rows.map((row) => row.id));
  for (let id = state.focusId; id !== null && id !== void 0; id = parents.get(id) ?? null) {
    if (shown.has(id)) return id;
  }
  return shown.has(state.selectedId) ? state.selectedId : state.rows[0]?.id ?? null;
}
var searched = (query) => query.trim() !== "";
function rowNode(doc) {
  const node2 = el(doc, "button", { className: `${CLASS17}-row`, attrs: { type: "button", role: "treeitem", tabindex: "-1" } });
  const label = el(doc, "span", { className: `${CLASS17}-label` });
  const count = el(doc, "span", { className: `${CLASS17}-count` });
  node2.append(
    el(doc, "span", { className: `${CLASS17}-indent`, attrs: { "aria-hidden": "true" } }),
    el(doc, "span", { className: `${CLASS17}-twisty`, attrs: { "aria-hidden": "true" } }),
    label,
    count
  );
  node2._uiText = { label: textNode(doc, label), count: textNode(doc, count) };
  node2._uiLabel = label;
  node2._uiBadge = null;
  return node2;
}
function writeBadge3(node2, badge) {
  const had = node2._uiBadge;
  node2._uiBadge = syncBadge(had, node2, badge);
  if (node2._uiBadge && !had) node2.insertBefore(node2.lastChild, node2._uiText.count.parentNode);
}
function writeRow2(node2, row, state) {
  const { item } = row;
  const counted2 = item.count !== void 0 && item.count !== null;
  node2.setAttribute("data-ui-id", row.id);
  node2.setAttribute("aria-level", String(row.level));
  node2.setAttribute("aria-posinset", String(row.position));
  node2.setAttribute("aria-setsize", String(row.size));
  if (state.selectedId === null) node2.removeAttribute("aria-selected");
  else node2.setAttribute("aria-selected", String(row.id === state.selectedId));
  if (row.hasChildren) node2.setAttribute("aria-expanded", String(row.expanded));
  else node2.removeAttribute("aria-expanded");
  if (item.tone) node2.setAttribute("data-tone", String(item.tone));
  else node2.removeAttribute("data-tone");
  node2.style.setProperty("--tree-level", String(row.level - 1));
  node2.classList.toggle("is-unmatched", !state.nothingMatches && !matchesQuery(item.label ?? row.id, state.query));
  writeText(node2._uiText.label, item.label ?? row.id);
  writeText(node2._uiText.count, counted2 ? item.count : "");
  node2._uiText.count.parentNode.hidden = !counted2;
  writeBadge3(node2, item.badge);
}
function dropBadges(rows, root = null) {
  for (const node2 of rows) {
    if (root !== null && node2.parentNode === root) continue;
    node2._uiBadge?.destroy();
    node2._uiBadge = null;
  }
}
var isCut = (node2) => node2._uiLabel.scrollWidth > node2._uiLabel.clientWidth;
function titleCutLabels(root) {
  const rows = Array.from(root.querySelectorAll(ROW2));
  const cut = rows.map(isCut);
  rows.forEach((node2, at) => {
    if (cut[at]) node2.setAttribute("title", node2._uiLabel.textContent);
    else node2.removeAttribute("title");
  });
}
function watchWidth(tree) {
  const Observer = tree.doc.defaultView?.ResizeObserver;
  if (typeof Observer !== "function") return;
  const observer = new Observer(() => {
    if (!tree.life.dead) titleCutLabels(tree.root);
  });
  observer.observe(tree.root);
  tree.life.add(() => observer.disconnect());
}
function moveStop(tree, id, { focus }) {
  const nodes = Array.from(tree.root.querySelectorAll(ROW2));
  const node2 = nodes.find((entry) => entry.getAttribute("data-ui-id") === id) ?? null;
  tree.state.focusId = id;
  setTabStop(nodes, node2);
  if (focus) node2?.focus();
}
function draw3(tree) {
  const { doc, root, state } = tree;
  const had = root.contains(doc.activeElement);
  const before = Array.from(root.querySelectorAll(ROW2));
  reconcileKeyedList(root, state.rows, {
    key: (row) => row.id,
    create: () => rowNode(doc),
    update: (node2, row) => writeRow2(node2, row, state)
  });
  dropBadges(before, root);
  moveStop(tree, state.focusId, { focus: had && !root.contains(doc.activeElement) });
  titleCutLabels(root);
}
function keyAction(key, index, rows) {
  const row = rows[index];
  if (key === "Enter") return { activate: row.id };
  if (key === "ArrowRight") {
    if (!row.hasChildren) return null;
    return row.expanded ? { focus: rows[index + 1].id } : { toggle: row.id, expanded: true };
  }
  if (key === "ArrowLeft") {
    if (row.expanded) return { toggle: row.id, expanded: false };
    return row.parentId === null ? null : { focus: row.parentId };
  }
  const to = nextIndex(key, index, rows.length, { orientation: "vertical" });
  return to === null ? null : { focus: rows[to].id };
}
function bindTree(tree) {
  const { root, state, callbacks } = tree;
  const rowOf = (event) => {
    const node2 = event.target.closest?.(ROW2);
    const index = node2 && root.contains(node2) ? state.rows.findIndex((row) => row.id === node2.getAttribute("data-ui-id")) : -1;
    return index;
  };
  tree.life.on(root, "keydown", (event) => {
    const index = rowOf(event);
    const action2 = index < 0 ? null : keyAction(event.key, index, state.rows);
    if (!action2) return;
    event.preventDefault();
    if (action2.focus !== void 0) moveStop(tree, action2.focus, { focus: true });
    else if (action2.toggle !== void 0) callbacks.onToggle?.(action2.toggle, action2.expanded);
    else callbacks.onActivate?.(action2.activate);
  });
  tree.life.on(root, "click", (event) => {
    const row = state.rows[rowOf(event)];
    if (!row) return;
    moveStop(tree, row.id, { focus: false });
    if (row.hasChildren && event.target.closest?.(`.${CLASS17}-twisty`)) callbacks.onToggle?.(row.id, !row.expanded);
    else callbacks.onActivate?.(row.id);
  });
}
function bindMove(tree) {
  const { root, doc, callbacks } = tree;
  let drag = null;
  root.setAttribute("data-movable", "");
  trackDrag(tree.life, root, {
    selector: ROW2,
    onStart(row) {
      drag = { id: row.getAttribute("data-ui-id"), row, target: null };
      row.classList.add("is-dragging");
    },
    onMove(point) {
      if (!drag) return;
      const hit = doc.elementFromPoint?.(point.x, point.y)?.closest?.(ROW2) ?? null;
      setDropTarget(drag, hit && root.contains(hit) && hit !== drag.row ? hit : null);
    },
    onEnd(point) {
      if (!drag) return;
      const { id, row, target } = drag;
      setDropTarget(drag, null);
      drag = null;
      row.classList.remove("is-dragging");
      if (point && target) callbacks.onMove(id, target.getAttribute("data-ui-id"));
    }
  });
}
function createTree(host, callbacks = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "div", { className: CLASS17, attrs: { role: "tree", [CONTROL_ATTR]: true } });
  host.append(root);
  const status = el(doc, "p", { className: `${CLASS17}-status`, attrs: { "aria-live": "polite" } });
  host.append(status);
  const labels = { ...TREE_LABELS, ...callbacks.labels };
  const tree = { doc, root, life, callbacks, state: { rows: [], focusId: null, selectedId: null, query: "", nothingMatches: false } };
  const statusText = textNode(doc, status);
  bindTree(tree);
  watchWidth(tree);
  if (typeof callbacks.onMove === "function") bindMove(tree);
  return {
    update(model = {}) {
      if (life.dead) return;
      const children = forestOf(uniqueItems(model.items ?? [], "tree"));
      const selectedId = model.selectedId ?? null;
      if (selectedId !== null && selectedId !== tree.state.selectedId) tree.state.focusId = selectedId;
      tree.state.selectedId = selectedId;
      tree.state.query = String(model.query ?? "");
      tree.state.nothingMatches = searched(tree.state.query) && !(model.items ?? []).some((item) => matchesQuery(item.label ?? item.id, tree.state.query));
      writeText(statusText, tree.state.nothingMatches ? labels.noMatches.replace("{query}", tree.state.query.trim()) : "");
      tree.state.rows = visibleRows(children, new Set((model.expanded ?? []).map(String)));
      tree.state.focusId = tabStopId(tree.state, children);
      root.setAttribute("aria-label", String(model.label ?? "Tree"));
      draw3(tree);
    },
    destroy() {
      if (!life.destroy()) return;
      dropBadges(Array.from(root.querySelectorAll(ROW2)));
      root.remove();
      status.remove();
    }
  };
}

// ui/scope-picker.js
var CLASS18 = "cloudcanvas-ui-scope";
var box = (doc, part) => el(doc, "div", { className: `${CLASS18}-${part}` });
function checked(items, name) {
  const rows = uniqueItems(items ?? [], name);
  for (const row of rows) {
    if (!String(row.label ?? "").trim()) throw new TypeError(`A ${name} needs a label: ${row.id}`);
  }
  return rows;
}
function flatten(items) {
  const rows = [];
  const ids = /* @__PURE__ */ new Set();
  function visit2(nodes, parentId, path) {
    for (const { id, label, count, selected, children, description } of checked(nodes, "scope")) {
      if (ids.has(id)) throw new TypeError(`Duplicate scope id: ${id}`);
      ids.add(id);
      rows.push({ id, label, count, parentId, selected, description: [path, description].filter(Boolean).join(" · ") });
      if (children) visit2(children, id, path ? `${path} / ${label}` : label);
    }
  }
  visit2(items, null, "");
  return { rows, ids };
}
function section(id, label, items) {
  const rows = items.map(({ id: id2, label: name, count, description }) => ({
    id: id2,
    label: name,
    count,
    detail: description,
    name: String(name).toLowerCase(),
    words: [name, description, label].join(" ").toLowerCase()
  }));
  return { heading: { id, label, heading: true }, rows };
}
function readModel(model) {
  const tree = flatten(model.tree);
  const trail = checked(model.trail, "path step");
  const chips = checked(model.chips, "filter");
  const recents = checked(model.recents, "recent").slice(0, 3);
  const groups = checked(model.groups, "group").map((group) => section(`group:${group.id}`, group.label, checked(group.items, "choice")));
  const options = uniqueItems(tree.rows.concat((model.groups ?? []).flatMap((group) => group.items ?? [])), "choice");
  const known = new Set(options.map((item) => item.id));
  const extra = recents.filter((item) => !known.has(item.id));
  const sections = [section("tree", "Browse", tree.rows), ...groups, section("recent", "Recent", extra)];
  const current = trail.at(-1)?.id ?? tree.rows.find((item) => item.selected)?.id ?? null;
  const picked = new Set(chips.map((item) => item.id));
  for (const item of options.concat(recents)) if (item.selected) picked.add(item.id);
  if (current) picked.add(current);
  return {
    tree,
    current,
    trail,
    chips,
    recents,
    groups,
    sections,
    picked: [...picked],
    groupBy: model.groupBy,
    groupOptions: checked(model.groupOptions, "group option"),
    sortBy: model.sortBy,
    sortOptions: checked(model.sortOptions, "sort option"),
    label: String(model.label ?? "").trim() || "Filters",
    query: String(model.query ?? "").trim()
  };
}
function score(row, term, words2) {
  if (row.name === term) return 0;
  if (row.name.startsWith(term)) return 1;
  if (row.name.includes(term)) return 2;
  return words2.every((word) => row.words.includes(word)) ? 3 : -1;
}
function narrow(model, draft) {
  const term = draft.toLowerCase();
  const words2 = term.split(/\s+/);
  const hits = [[], [], [], []];
  const matches = (row) => {
    const rank = score(row, term, words2);
    if (rank >= 0) hits[rank].push(row.id);
    return rank >= 0;
  };
  const [tree, ...groups] = model.sections;
  const keep = new Set(tree.rows.filter(matches).map((item) => item.id));
  for (let index = tree.rows.length - 1; index >= 0; index--) {
    const row = model.tree.rows[index];
    if (keep.has(row.id) && row.parentId) keep.add(row.parentId);
  }
  const choices2 = groupRows(groups, matches);
  return { rows: model.tree.rows.filter((row) => keep.has(row.id)), choices: choices2, hits: hits.flat() };
}
function groupRows(groups, matches) {
  return groups.flatMap(({ heading, rows }) => {
    const options = matches ? rows.filter(matches) : rows;
    return options.length ? [heading, ...options] : [];
  });
}
function edges({ browse, frame }) {
  const { scrollTop, scrollHeight, clientHeight } = browse;
  frame.classList.toggle("is-above", scrollTop > 1);
  frame.classList.toggle("is-below", scrollHeight - clientHeight - scrollTop > 1);
}
function highlight2(picker, node2) {
  const { field } = picker;
  picker.highlight?.classList.remove("is-match");
  picker.highlight = node2;
  field.setAttribute("aria-expanded", String(Boolean(node2)));
  if (!node2) {
    field.removeAttribute("aria-activedescendant");
    field.removeAttribute("aria-controls");
    return;
  }
  const list2 = node2.closest('[role="tree"], [role="listbox"]');
  if (!list2.id) list2.id = uniqueId(CLASS18);
  if (!node2.id) node2.id = uniqueId(CLASS18);
  field.setAttribute("aria-haspopup", list2.getAttribute("role"));
  field.setAttribute("aria-controls", list2.id);
  field.setAttribute("aria-activedescendant", node2.id);
  node2.classList.add("is-match");
  node2.scrollIntoView?.({ block: "nearest" });
}
function highlightMatches(picker, ids) {
  const hits = new Set(ids);
  const nodes = /* @__PURE__ */ new Map();
  if (hits.size) {
    for (const row of picker.browse.querySelectorAll('[role="treeitem"], [role="option"]')) {
      const id = row.getAttribute("data-ui-id");
      if (hits.has(id) && !row.closest("[hidden]")) nodes.set(id, row);
    }
  }
  picker.candidates = [...nodes.values()];
  const previous = picker.highlight?.getAttribute("data-ui-id");
  const next = !picker.changed && nodes.has(previous) ? previous : ids.find((id) => nodes.has(id));
  highlight2(picker, nodes.get(next));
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
  const frame = box(doc, "frame");
  const browse = box(doc, "browse");
  const recent = box(doc, "recent");
  const branches2 = box(doc, "branches");
  const choices2 = box(doc, "choices");
  const empty2 = el(doc, "p", { className: `${CLASS18}-empty`, attrs: { role: "status" } });
  branches2.append(el(doc, "div", { className: `${CLASS18}-heading`, text: "Browse" }));
  browse.append(recent, branches2, choices2, empty2);
  frame.append(browse);
  panel.append(frame);
  const onActivate = (id) => pick(picker, id);
  const recents = createResults(recent, { onActivate });
  const groups = createResults(choices2, { onActivate });
  const tree = createTree(branches2, {
    onActivate,
    onToggle(id, open2) {
      const expanded = picker.draft ? picker.searchOpen : picker.expanded;
      if (open2) expanded.add(id);
      else expanded.delete(id);
      syncDraft(picker);
    }
  });
  life.on(browse, "scroll", () => edges(picker), { passive: true });
  const Observer = doc.defaultView?.ResizeObserver;
  if (Observer) {
    const observer = new Observer(() => edges(picker));
    observer.observe(browse);
    life.add(() => observer.disconnect());
  }
  life.add(() => {
    recents.destroy();
    groups.destroy();
    tree.destroy();
  });
  return { frame, browse, recent, branches: branches2, choices: choices2, empty: empty2, recents, tree, groups };
}
function drawBrowse(picker) {
  const { model, recent, branches: branches2, choices: choices2, empty: empty2, draft } = picker;
  const result = draft ? narrow(model, draft) : null;
  const facets = picker.refine && !draft && model.groups.length;
  const rows = result?.rows ?? model.tree.rows;
  const items = result?.choices ?? (facets || !model.tree.rows.length ? groupRows(model.groups) : []);
  recent.hidden = Boolean(facets || draft || !model.recents.length);
  branches2.hidden = Boolean(facets || !rows.length);
  choices2.hidden = !items.length;
  const options = model.recents.map(({ id, label, count, description }) => ({ id, label, count, detail: description }));
  const recentItems = recent.hidden ? [] : [{ id: "recent", label: "Recent", heading: true }, ...options];
  picker.recents.update({ label: "Recent", items: recentItems, picked: model.picked });
  const expanded = draft ? picker.searchOpen : picker.expanded;
  picker.tree.update({ label: "Browse", items: rows, expanded: [...expanded], selectedId: model.current });
  picker.groups.update({ label: "Filter choices", items, picked: model.picked });
  empty2.hidden = !recent.hidden || !branches2.hidden || !choices2.hidden;
  empty2.textContent = draft ? "No matching filters" : "No filters available";
  highlightMatches(picker, result?.hits ?? []);
}
function setting(picker, host, label, callback) {
  const slot = box(picker.doc, "setting");
  host.append(slot);
  const select4 = createSelect(slot, { onChange: (value) => callback?.(value || null) });
  picker.life.add(() => select4.destroy());
  return (items, value) => {
    slot.hidden = !items.length || !callback;
    const options = items.map(({ id, label: label2 }) => ({ value: id, label: label2 }));
    select4.update({ label, value: value ?? "", options: [{ value: "", label: "None" }, ...options] });
    return !slot.hidden;
  };
}
function createSettings(picker) {
  const row = box(picker.doc, "settings");
  picker.panel.append(row);
  const group = setting(picker, row, "Group by", picker.callbacks.onGroup);
  const sort = setting(picker, row, "Sort by", picker.callbacks.onSort);
  const refine = button(picker.doc, { className: `${CLASS18}-refine`, signal: picker.life.signal, onClick() {
    picker.refine = !picker.refine;
    picker.browse.scrollTop = 0;
    syncDraft(picker);
  } });
  row.prepend(refine);
  return (model) => {
    const grouped = group(model.groupOptions, model.groupBy);
    const sorted = sort(model.sortOptions, model.sortBy);
    refine.hidden = Boolean(picker.draft) || !model.groups.length || !model.tree.rows.length;
    refine.textContent = picker.refine ? "Browse" : "Refine";
    row.hidden = !grouped && !sorted && refine.hidden;
  };
}
function syncDraft(picker) {
  const { field, reset, apply: apply2, callbacks, model } = picker;
  const draft = field.value.trim();
  picker.changed = picker.draft !== draft;
  if (picker.changed) {
    picker.searchOpen = new Set(model.tree.ids);
    picker.browse.scrollTop = 0;
  }
  picker.draft = draft;
  reset.hidden = !field.value;
  apply2.hidden = !draft || !callbacks.onQuery;
  writeText(picker.applyText, draft ? `Search content for “${draft}”` : "");
  picker.settings(model);
  drawBrowse(picker);
  place2(picker);
  edges(picker);
}
function clearDraft(picker) {
  picker.field.value = "";
  syncDraft(picker);
  picker.field.focus();
}
function applyDraft(picker) {
  const query = picker.field.value.trim();
  if (!query || !picker.callbacks.onQuery) return;
  clearDraft(picker);
  picker.callbacks.onQuery(query);
}
function onKey4(picker, event) {
  if (event.defaultPrevented || event.isComposing) return;
  const { highlight: current, candidates, browse } = picker;
  if (event.key === "Enter") {
    event.preventDefault();
    if (current) pick(picker, current.getAttribute("data-ui-id"));
    else applyDraft(picker);
  } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    if (!picker.draft) return [...browse.querySelectorAll('[tabindex="0"]')].find((row) => !row.closest("[hidden]"))?.focus();
    const at = candidates.indexOf(current) + (event.key === "ArrowDown" ? 1 : -1);
    if (candidates[at]) highlight2(picker, candidates[at]);
  }
}
function createSearch(picker) {
  const { doc, life, panel } = picker;
  const row = box(doc, "search");
  const field = input(doc, {
    label: "Search filters",
    placeholder: picker.callbacks.onQuery ? "Search filters or content" : "Search filters",
    value: "",
    attrs: { autocomplete: "off", enterkeyhint: "search", role: "combobox", "aria-autocomplete": "list" },
    signal: life.signal,
    onInput: () => syncDraft(picker)
  });
  const reset = button(doc, { className: `${CLASS18}-reset`, ariaLabel: "Clear search", signal: life.signal, onClick: () => clearDraft(picker) });
  reset.append(createIcon(doc, "close"));
  const done = button(doc, { className: `${CLASS18}-done`, label: "Done", signal: life.signal, onClick: () => close3(picker) });
  life.on(field, "keydown", (event) => onKey4(picker, event));
  row.append(createIcon(doc, "search"), field, reset, done);
  const apply2 = button(doc, { className: `${CLASS18}-apply`, signal: life.signal, onClick: () => applyDraft(picker) });
  const applyText = textNode(doc, apply2);
  panel.append(row, apply2);
  return { field, reset, apply: apply2, applyText };
}
function open(picker) {
  const { doc, life, trigger, field } = picker;
  if (life.dead) return;
  if (!picker.surface) {
    trigger.focus({ preventScroll: true });
    trigger.setAttribute("aria-expanded", "true");
    trigger.setAttribute("aria-controls", picker.panel.id);
    const onClose = () => close3(picker);
    picker.sheet = doc.defaultView?.innerWidth <= 600;
    picker.surface = picker.sheet ? createDialog(doc.body, { onClose }) : createPopover(trigger, { onClose });
    if (picker.sheet) picker.surface.body.closest("dialog").classList.add(`${CLASS18}-sheet`);
    drawPanel(picker);
  }
  field.focus({ preventScroll: true });
}
function close3(picker) {
  const { surface: surface2, trigger, field } = picker;
  if (!surface2) return;
  picker.surface = null;
  picker.refine = false;
  picker.browse.scrollTop = 0;
  surface2.destroy();
  trigger.setAttribute("aria-expanded", "false");
  trigger.removeAttribute("aria-controls");
  field.value = "";
}
function place2({ surface: surface2, panel, model }) {
  surface2?.update({ open: true, title: model.label, label: model.label, closeButton: false, content: panel });
}
function drawPanel(picker) {
  const { doc, panel, field, model } = picker;
  const held = panel.contains(doc.activeElement);
  picker.summary(model, field);
  syncDraft(picker);
  if (held && (!panel.contains(doc.activeElement) || doc.activeElement?.closest("[hidden]"))) field.focus();
}
function makePanel(picker) {
  const { doc, life, callbacks } = picker;
  picker.panel = box(doc, "panel");
  picker.panel.id = uniqueId(CLASS18);
  Object.assign(picker, createSearch(picker));
  const summary = box(doc, "summary");
  picker.panel.append(summary);
  picker.summary = scopeSummary(summary, life, callbacks, "Filter path");
  Object.assign(picker, createBrowse(picker));
  picker.settings = createSettings(picker);
}
function makeBar(picker) {
  const { doc, life, callbacks } = picker;
  const bar = box(doc, "bar");
  const trigger = button(doc, {
    className: `${CLASS18}-trigger`,
    attrs: { "aria-haspopup": "dialog", "aria-expanded": "false" },
    onClick: () => picker.surface ? close3(picker) : open(picker),
    signal: life.signal
  });
  trigger.append(createIcon(doc, "search"));
  const title = textNode(doc, trigger);
  const indicator = el(doc, "span", { className: `${CLASS18}-indicator` });
  const status = el(doc, "span", { className: SR_ONLY_CLASS, attrs: { "aria-live": "polite", "aria-atomic": "true" } });
  bar.append(trigger);
  const summary = scopeSummary(bar, life, callbacks, "Current path");
  bar.append(indicator, status);
  return { bar, trigger, title, indicator, summaryBar: summary, status: textNode(doc, status) };
}
function update(picker, next) {
  if (picker.life.dead) return;
  const model = readModel(next);
  const { expanded, trigger, indicator } = picker;
  for (const id of expanded) if (!model.tree.ids.has(id)) expanded.delete(id);
  if (model.current !== picker.model?.current) for (const step of model.trail) expanded.add(step.id);
  for (const id of model.tree.ids) {
    if (picker.model?.tree.ids.has(id)) continue;
    expanded.add(id);
    if (picker.draft) picker.searchOpen.add(id);
  }
  picker.model = model;
  writeText(picker.title, model.label);
  picker.summaryBar(model, trigger);
  const group = model.groupOptions.find((item) => item.id === model.groupBy);
  indicator.textContent = group ? `By ${group.label}` : "";
  indicator.hidden = !group;
  const total = model.chips.length + Number(Boolean(model.query));
  writeText(picker.status, [model.trail.at(-1)?.label, `${total} active ${total === 1 ? "filter" : "filters"}`].filter(Boolean).join(", "));
  if (picker.surface) drawPanel(picker);
}
function createScopePicker(host, callbacks = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const picker = { doc, life, callbacks, expanded: /* @__PURE__ */ new Set(), surface: null };
  Object.assign(picker, makeBar(picker));
  makePanel(picker);
  host.append(picker.bar);
  update(picker, {});
  life.add(() => {
    close3(picker);
    picker.bar.remove();
  });
  return { update: (model = {}) => update(picker, model), open: () => open(picker), close: () => close3(picker), destroy: () => {
    life.destroy();
  } };
}

// ui/status.js
var CLASS19 = "cloudcanvas-ui-status";
var STATUS_LABELS = /* @__PURE__ */ Object.freeze({
  idle: "",
  loading: "Loading",
  empty: "Nothing here yet",
  error: "Something went wrong",
  unavailable: "Unavailable",
  ready: ""
});
function statusNodes(doc, life, state) {
  const root = el(doc, "div", { className: CLASS19, attrs: { role: "status", "aria-live": "polite" } });
  const label = el(doc, "strong", { className: `${CLASS19}-label` });
  const message = el(doc, "span", { className: `${CLASS19}-message` });
  const retry = button(doc, {
    className: `${CLASS19}-retry`,
    label: "Retry",
    signal: life.signal,
    onClick: () => state.retry?.()
  });
  root.append(label, message, retry);
  return { root, label, labelText: textNode(doc, label), message, messageText: textNode(doc, message), retry };
}
function createStatus(host, options) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const { labels, retryLabel } = options ?? {};
  const life = createLife();
  const state = { retry: null };
  const nodes = statusNodes(doc, life, state);
  host.append(nodes.root);
  const write = (model) => {
    const status = model.status ?? "idle";
    if (!Object.hasOwn(STATUS_LABELS, status)) throw new TypeError(`Unknown status: ${String(status)}`);
    const word = String(model.labels?.[status] ?? labels?.[status] ?? STATUS_LABELS[status]);
    const message = String(model.message ?? "");
    nodes.root.setAttribute("data-status", status);
    nodes.root.setAttribute("aria-live", status === "error" ? "assertive" : "polite");
    nodes.root.classList.toggle("is-quiet", word === "" && message === "");
    writeText(nodes.labelText, word);
    nodes.label.hidden = word === "";
    writeText(nodes.messageText, message);
    nodes.message.hidden = message === "";
    const canRetry = (status === "error" || status === "unavailable") && typeof model.retry === "function";
    state.retry = canRetry ? model.retry : null;
    nodes.retry.hidden = !canRetry;
    writeText(nodes.retry.firstChild, model.retryLabel ?? retryLabel ?? "Retry");
  };
  write({});
  return {
    update(model = {}) {
      if (life.dead) return;
      write(model);
    },
    destroy() {
      if (!life.destroy()) return;
      state.retry = null;
      nodes.root.remove();
    }
  };
}

// ui/breadcrumbs.js
var CLASS20 = "cloudcanvas-ui-breadcrumbs";
function ancestorsOf(model) {
  const items = uniqueItems(model.items ?? [], "breadcrumb");
  for (const item of items) {
    if (String(item.label ?? "").trim() === "") throw new TypeError(`A breadcrumb needs a label: ${item.id}`);
  }
  return items;
}
function entriesOf(state) {
  if (state.message) return [{ kind: "message", key: "message", label: state.message }];
  if (state.items.length === 0) return [];
  const entries = state.items.map((item) => ({ kind: "crumb", key: `crumb:${item.id}`, id: item.id, label: item.label }));
  if (!state.complete) entries.unshift({ kind: "more", key: "more", label: state.moreLabel });
  if (state.current) entries.push({ kind: "current", key: "current", label: state.current });
  return entries;
}
function entryNode(doc, entry, opens) {
  const node2 = el(doc, "li", { className: `${CLASS20}-item` });
  let holder = node2;
  if (entry.kind === "more") {
    node2.append(el(doc, "span", { text: "…", attrs: { "aria-hidden": "true" } }));
    holder = el(doc, "span", { className: SR_ONLY_CLASS });
  } else if (entry.kind === "crumb" && opens) {
    holder = el(doc, "button", { className: `${CLASS20}-open`, attrs: { type: "button", "data-ui-id": entry.id } });
  } else if (entry.kind === "current") {
    node2.setAttribute("aria-current", "page");
  }
  if (holder !== node2) node2.append(holder);
  node2._uiText = textNode(doc, holder);
  return node2;
}
function writeModel4(root, state, model) {
  state.items = ancestorsOf(model);
  state.current = String(model.current ?? "");
  state.complete = model.complete !== false;
  state.message = String(model.message ?? "");
  state.moreLabel = String(model.moreLabel ?? "Earlier levels are not shown");
  root.setAttribute("aria-label", String(model.label ?? "Breadcrumb"));
}
function createBreadcrumbs(host, { onOpen } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const opens = typeof onOpen === "function";
  const root = el(doc, "nav", { className: CLASS20, attrs: { hidden: true } });
  const list2 = el(doc, "ol", { className: `${CLASS20}-list` });
  root.append(list2);
  host.append(root);
  const state = { items: [], current: "", complete: true, message: "", moreLabel: "" };
  if (opens) {
    life.on(list2, "click", (event) => {
      const crumb = event.target.closest?.(`.${CLASS20}-open`);
      if (!crumb || !list2.contains(crumb)) return;
      const id = crumb.getAttribute("data-ui-id");
      onOpen(id, state.items.find((item) => item.id === id));
    });
  }
  return {
    update(model = {}) {
      if (life.dead) return;
      writeModel4(root, state, model);
      const entries = entriesOf(state);
      root.hidden = entries.length === 0;
      reconcileKeyedList(list2, entries, {
        key: (entry) => entry.key,
        create: (entry) => entryNode(doc, entry, opens),
        update: (node2, entry) => writeText(node2._uiText, entry.label)
      });
    },
    destroy() {
      if (life.destroy()) root.remove();
    }
  };
}

// ui/progress.js
var CLASS21 = "cloudcanvas-ui-progress";
function numberOf(value) {
  if (value === null || value === void 0 || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
function progressOf(model) {
  const limit = numberOf(model.max);
  const max = limit !== null && limit > 0 ? limit : 1;
  const value = numberOf(model.value);
  return { max, value: value === null ? null : clamp(value, 0, max) };
}
function createProgress(host) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "div", { className: CLASS21 });
  const label = el(doc, "span", { className: `${CLASS21}-label`, attrs: { id: uniqueId(CLASS21) } });
  const labelText = textNode(doc, label);
  const bar = el(doc, "progress", { className: `${CLASS21}-bar`, attrs: { "aria-labelledby": label.id } });
  root.append(label, bar);
  host.append(root);
  return {
    update(model = {}) {
      if (life.dead) return;
      const words2 = String(model.label ?? "").trim();
      if (words2 === "") throw new TypeError("A progress bar needs a label");
      const { max, value } = progressOf(model);
      writeText(labelText, words2);
      bar.setAttribute("max", String(max));
      if (value === null) bar.removeAttribute("value");
      else bar.setAttribute("value", String(value));
    },
    destroy() {
      if (life.destroy()) root.remove();
    }
  };
}

// ui/switch.js
var CLASS22 = "cloudcanvas-ui-switch";
function switchNodes(doc) {
  const root = el(doc, "label", { className: CLASS22 });
  const text2 = el(doc, "span", { className: `${CLASS22}-text` });
  const words2 = el(doc, "span", { className: `${CLASS22}-label`, attrs: { id: uniqueId(CLASS22) } });
  const status = statusSlot(doc, `${CLASS22}-status`);
  const detail = el(doc, "span", { className: `${CLASS22}-detail`, attrs: { id: uniqueId(`${CLASS22}-detail`) } });
  const box2 = el(doc, "input", { className: `${CLASS22}-box`, attrs: { type: "checkbox", role: "switch" } });
  text2.append(words2, status.node, detail);
  root.append(text2, box2);
  return { root, box: box2, words: words2, status, detail, texts: { words: textNode(doc, words2), detail: textNode(doc, detail) } };
}
function writeDescribed2(nodes, model, hasStatus) {
  const described = [model.detail ? nodes.detail.id : null, hasStatus ? nodes.status.node.id : null].filter(Boolean);
  if (described.length > 0) nodes.box.setAttribute("aria-describedby", described.join(" "));
  else nodes.box.removeAttribute("aria-describedby");
}
function createSwitch(host, { onChange } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const nodes = switchNodes(doc);
  const { root, box: box2 } = nodes;
  host.append(root);
  let shown = false;
  life.on(box2, "change", () => {
    const asked = Boolean(box2.checked);
    box2.checked = shown;
    if (!life.dead && !box2.disabled) onChange?.(asked);
  });
  return {
    update(model = {}) {
      if (life.dead) return;
      const label = String(model.label ?? "").trim();
      if (label === "") throw new TypeError("A switch needs a label");
      shown = Boolean(model.checked);
      writeText(nodes.texts.words, label);
      writeText(nodes.texts.detail, String(model.detail ?? ""));
      nodes.detail.hidden = !model.detail;
      box2.checked = shown;
      box2.disabled = Boolean(model.disabled);
      box2.setAttribute("aria-labelledby", nodes.words.id);
      box2.setAttribute("aria-checked", String(shown));
      writeDescribed2(nodes, model, writeStatus(nodes.status, model.status));
    },
    destroy() {
      if (!life.destroy()) return;
      root.remove();
    }
  };
}

// ui/navbar.js
var CLASS23 = "cloudcanvas-ui-navbar";
function entryFor2(doc, id) {
  const node2 = el(doc, "li", { className: `${CLASS23}-item` });
  const link = el(doc, "button", { className: `${CLASS23}-link`, attrs: { type: "button", "data-ui-id": id } });
  const slot = iconSlot(doc, `${CLASS23}-icon`);
  const label = el(doc, "span", { className: `${CLASS23}-label` });
  link.append(slot, label);
  node2.append(link);
  return { node: node2, link, slot, text: textNode(doc, label), badge: createBadge(link) };
}
function draw4(nav, items, activeId) {
  const { doc, list: list2, entries } = nav;
  const kept = new Set(items.map((item) => item.id));
  for (const [id, entry] of entries) {
    if (kept.has(id)) continue;
    entry.badge.destroy();
    entries.delete(id);
  }
  const active = doc.activeElement;
  placeChildren(list2, items.map((item) => {
    if (!entries.has(item.id)) entries.set(item.id, entryFor2(doc, item.id));
    const entry = entries.get(item.id);
    writeText(entry.text, item.label ?? item.id);
    writeIcon(entry.slot, item.icon);
    if (item.title) entry.link.setAttribute("title", String(item.title));
    else entry.link.removeAttribute("title");
    if (item.id === activeId) entry.link.setAttribute("aria-current", "page");
    else entry.link.removeAttribute("aria-current");
    entry.badge.update(badgeModel(item.badge));
    return entry.node;
  }));
  keepFocus(list2, active);
}
function createNavBar(host, { onSelect } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "nav", { className: CLASS23 });
  const list2 = el(doc, "ul", { className: `${CLASS23}-list`, attrs: { role: "list" } });
  root.append(list2);
  host.append(root);
  const nav = { doc, list: list2, entries: /* @__PURE__ */ new Map() };
  life.on(list2, "click", (event) => {
    const link = event.target.closest?.(`.${CLASS23}-link`);
    if (link && list2.contains(link)) onSelect?.(link.getAttribute("data-ui-id"));
  });
  life.add(() => {
    for (const entry of nav.entries.values()) entry.badge.destroy();
  });
  return {
    update(model = {}) {
      if (life.dead) return;
      const items = uniqueItems(model.items ?? [], "navbar");
      root.setAttribute("aria-label", String(model.label ?? "Navigation"));
      root.setAttribute("data-placement", model.placement === "bottom" ? "bottom" : "top");
      draw4(nav, items, model.activeId ?? null);
    },
    destroy() {
      if (life.destroy()) root.remove();
    }
  };
}

// ui/empty.js
var CLASS24 = "cloudcanvas-ui-empty";
var KINDS = /* @__PURE__ */ new Set(["empty", "error", "locked", "loading"]);
function kindOf(model) {
  if (model.kind === void 0 || model.kind === null) return null;
  if (!KINDS.has(model.kind)) throw new TypeError(`Unknown empty-state kind: ${String(model.kind)}`);
  return model.kind;
}
function writePart(node2, text2, value) {
  const words2 = String(value ?? "").trim();
  writeText(text2, words2);
  node2.hidden = words2 === "";
  return words2 !== "";
}
function createEmptyState(host, { onAction } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const acts = typeof onAction === "function";
  const root = el(doc, "div", { className: CLASS24 });
  const slot = iconSlot(doc, `${CLASS24}-icon`);
  const title = el(doc, "p", { className: `${CLASS24}-title`, attrs: { hidden: true } });
  const body = el(doc, "p", { className: `${CLASS24}-body`, attrs: { hidden: true } });
  const action2 = button(doc, { className: `${CLASS24}-action`, label: "", signal: life.signal, onClick: () => onAction?.(), attrs: { hidden: true } });
  const texts = { title: textNode(doc, title), body: textNode(doc, body) };
  root.append(slot, title, body, action2);
  host.append(root);
  return {
    update(model = {}) {
      if (life.dead) return;
      const kind = kindOf(model);
      writeIcon(slot, kind ?? void 0);
      if (kind) root.setAttribute("data-kind", kind);
      else root.removeAttribute("data-kind");
      if (kind === "loading") root.setAttribute("aria-busy", "true");
      else root.removeAttribute("aria-busy");
      writePart(title, texts.title, model.title);
      writePart(body, texts.body, model.body);
      const named = writePart(action2, action2.firstChild, model.actionLabel);
      action2.hidden = !(acts && named);
    },
    destroy() {
      if (life.destroy()) root.remove();
    }
  };
}

// ui/combobox.js
var CLASS25 = "cloudcanvas-ui-combobox";
function createCombobox(input2, { onPick } = {}) {
  const doc = documentOf(input2);
  injectUiStyles(doc);
  const life = createLife();
  const popup = el(doc, "div", { className: CLASS25, attrs: { hidden: true } });
  input2.after(popup);
  const state = { options: [] };
  const results = createResults(popup, { onActivate: (id) => onPick?.(id, state.options.find((option) => option.id === id)) });
  const detach3 = results.attachInput(input2);
  life.on(popup, "mousedown", (event) => event.preventDefault());
  life.add(() => {
    detach3();
    results.destroy();
    popup.remove();
  });
  return {
    update(model = {}) {
      if (life.dead) return;
      const options = model.open === true ? model.options ?? [] : [];
      results.update({ label: model.label ?? "Suggestions", items: options });
      state.options = options;
      popup.hidden = options.length === 0;
    },
    destroy() {
      life.destroy();
    }
  };
}

// ui/toast.js
var CLASS26 = "cloudcanvas-ui-toast";
var TONES3 = /* @__PURE__ */ new Set(["info", "success", "warning", "danger"]);
var RESUME_FLOOR_MS = 1500;
var MAX_ACTIONS = 2;
var REGIONS = /* @__PURE__ */ new WeakMap();
function holdRegion(doc, host, label) {
  const named = REGIONS.get(doc) ?? /* @__PURE__ */ new Map();
  REGIONS.set(doc, named);
  const region = named.get(label) ?? { node: el(doc, "section", { className: `${CLASS26}s`, attrs: { "aria-label": label } }), holders: 0, count: 0 };
  named.set(label, region);
  region.holders += 1;
  if (!region.node.isConnected) host.append(region.node);
  return region;
}
function releaseRegion(doc, label, region) {
  region.holders -= 1;
  if (region.holders > 0) return;
  region.node.remove();
  REGIONS.get(doc).delete(label);
}
function toastNode(doc, life, entry, labels, on) {
  const node2 = el(doc, "div", { className: CLASS26, attrs: {
    role: entry.tone === "danger" ? "alert" : "status",
    "data-tone": entry.tone,
    "data-ui-id": entry.id
  } });
  node2.append(el(doc, "span", { className: `${CLASS26}-message`, text: entry.message }));
  for (const action2 of entry.actions) {
    node2.append(button(doc, {
      className: `${CLASS26}-action`,
      label: action2.label,
      signal: life.signal,
      attrs: { "data-ui-action": action2.id },
      onClick: () => on.take(entry.id, action2)
    }));
  }
  node2.append(button(doc, {
    className: `${CLASS26}-dismiss`,
    label: "×",
    ariaLabel: labels.dismiss,
    signal: life.signal,
    onClick: () => on.close(entry.id, "dismiss")
  }));
  return node2;
}
function ownAction(action2) {
  if (typeof action2.run !== "function" || !String(action2.label ?? "").trim()) {
    throw new TypeError("A toast action needs a label and a run function");
  }
  return [{ id: null, label: String(action2.label), run: action2.run }];
}
function actionsOf(options, id, onAction) {
  if (options.action && options.actions) throw new TypeError("A toast takes action or actions, not both");
  if (options.action) return ownAction(options.action);
  const listed = uniqueItems(options.actions ?? [], "toast action");
  if (listed.length > MAX_ACTIONS) throw new TypeError("A toast takes at most two actions");
  return listed.map((action2) => {
    if (!String(action2.label ?? "").trim()) throw new TypeError(`The toast action ${action2.id} needs a label`);
    return { id: action2.id, label: String(action2.label), run: () => onAction?.(id, action2.id) };
  });
}
function validEntry(options, id, fallbackTimeout, onAction) {
  const message = String(options?.message ?? "").trim();
  if (message === "") throw new TypeError("A toast needs a message");
  const tone = TONES3.has(options.tone) ? options.tone : "info";
  const timeout = Number.isFinite(options.timeout) && options.timeout >= 0 ? options.timeout : fallbackTimeout;
  return { id, message, tone, actions: actionsOf(options, id, onAction), timeout };
}
function armTimer(life, entry, close4) {
  entry.cancel?.();
  entry.cancel = null;
  if (entry.timeout === 0 || entry.paused) return;
  const wait = Math.max(entry.remaining ?? entry.timeout, entry.remaining === void 0 ? 0 : RESUME_FLOOR_MS);
  entry.deadline = Date.now() + wait;
  entry.cancel = life.later(() => close4(entry.id, "timeout"), wait);
}
function bindPause(life, node2, entry, close4) {
  const pause = () => {
    if (entry.paused) return;
    entry.paused = true;
    if (entry.deadline) entry.remaining = Math.max(0, entry.deadline - Date.now());
    entry.cancel?.();
    entry.cancel = null;
  };
  const resume = () => {
    if (!entry.paused || node2.matches(":hover") || node2.contains(node2.ownerDocument.activeElement)) return;
    entry.paused = false;
    armTimer(life, entry, close4);
  };
  life.on(node2, "pointerenter", pause);
  life.on(node2, "focusin", pause);
  life.on(node2, "pointerleave", resume);
  life.on(node2, "focusout", () => queueMicrotask(resume));
  life.on(node2, "keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close4(entry.id, "escape");
    }
  });
}
function createToaster(host, { max = 3, timeout = 6e3, labels = {}, onAction, onClose } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const words2 = { region: labels.region ?? "Notifications", dismiss: labels.dismiss ?? "Dismiss" };
  const region = holdRegion(doc, host, words2.region);
  const entries = /* @__PURE__ */ new Map();
  const close4 = (id, reason = "api") => {
    const entry = entries.get(id);
    if (!entry) return false;
    entry.cancel?.();
    entries.delete(id);
    entry.node.remove();
    onClose?.(id, reason);
    return true;
  };
  const take = (id, action2) => {
    if (!entries.has(id)) return;
    try {
      action2.run();
    } finally {
      close4(id, "action");
    }
  };
  return {
    show(options) {
      if (life.dead) return null;
      const entry = validEntry(options, `toast-${region.count + 1}`, timeout, onAction);
      region.count += 1;
      entry.node = toastNode(doc, life, entry, words2, { close: close4, take });
      entries.set(entry.id, entry);
      if (!region.node.isConnected) host.append(region.node);
      region.node.append(entry.node);
      bindPause(life, entry.node, entry, close4);
      armTimer(life, entry, close4);
      while (entries.size > Math.max(1, max)) close4(entries.keys().next().value, "max");
      return entry.id;
    },
    dismiss: (id) => close4(id, "api"),
    clear() {
      for (const id of [...entries.keys()]) close4(id, "clear");
    },
    destroy() {
      if (!life.destroy()) return;
      for (const entry of entries.values()) entry.node.remove();
      entries.clear();
      releaseRegion(doc, words2.region, region);
    }
  };
}

// ui/voice-draft.js
var VOICE_MAX_LENGTH = 16e3;
var VOICE_MESSAGES = /* @__PURE__ */ Object.freeze({
  listening: "Listening. Stop when you are done.",
  denied: "Voice input is unavailable or was denied. You can still type.",
  failed: "Voice input could not start. You can still type."
});
function detach(owner) {
  const device = owner.device;
  owner.device = null;
  owner.sequence += 1;
  if (!device) return;
  device.onresult = null;
  device.onerror = null;
  device.onend = null;
  try {
    device.abort();
  } catch {
  }
}
function wire(owner, device, sequence2) {
  const current = () => !owner.dead && sequence2 === owner.sequence && !owner.disabled;
  device.continuous = false;
  device.interimResults = true;
  device.maxAlternatives = 1;
  device.onresult = (event) => {
    if (!current()) return;
    owner.text = Array.from(event.results).map((result) => result[0]?.transcript ?? "").join(" ").slice(0, VOICE_MAX_LENGTH);
    owner.emit();
  };
  device.onend = () => {
    if (!current()) return;
    owner.listening = false;
    owner.emit();
    owner.onEnd?.();
  };
  device.onerror = () => {
    if (!current()) return;
    detach(owner);
    owner.listening = false;
    owner.message = owner.messages.denied;
    owner.emit();
  };
}
function start(owner, consent) {
  if (!consent || owner.dead || owner.disabled || owner.listening || !owner.createRecognition) return;
  detach(owner);
  const sequence2 = owner.sequence;
  owner.text = "";
  owner.message = owner.messages.listening;
  owner.listening = true;
  try {
    const device = owner.createRecognition();
    owner.device = device;
    wire(owner, device, sequence2);
    device.start();
  } catch {
    detach(owner);
    owner.listening = false;
    owner.message = owner.messages.failed;
  }
  owner.emit();
}
function update2(owner, { contextKey, disabled = false } = {}, cancel) {
  if (owner.dead) return;
  const reset = contextKey !== owner.contextKey || disabled && !owner.disabled;
  owner.contextKey = contextKey;
  owner.disabled = disabled;
  if (reset) cancel();
  else owner.emit();
}
function createVoiceDraft({ createRecognition, onApply, onEnd, messages = {} } = {}) {
  const listeners = /* @__PURE__ */ new Set();
  const owner = {
    createRecognition,
    onEnd,
    device: null,
    sequence: 0,
    dead: false,
    disabled: false,
    listening: false,
    text: "",
    message: "",
    messages: { ...VOICE_MESSAGES, ...messages }
  };
  const snapshot = () => ({
    supported: Boolean(createRecognition),
    listening: owner.listening,
    text: owner.text,
    message: owner.message,
    disabled: owner.disabled
  });
  owner.emit = () => {
    if (!owner.dead) for (const listener of listeners) listener(snapshot());
  };
  const cancel = () => {
    detach(owner);
    owner.listening = false;
    owner.text = "";
    owner.message = "";
    owner.emit();
  };
  return {
    get state() {
      return snapshot();
    },
    start: (consent) => start(owner, consent),
    stop() {
      try {
        owner.device?.stop();
      } catch {
        cancel();
      }
    },
    edit(text2) {
      if (owner.dead || owner.disabled || owner.listening) return;
      owner.text = String(text2).slice(0, VOICE_MAX_LENGTH);
      owner.emit();
    },
    apply() {
      if (owner.dead || owner.disabled || owner.listening || !owner.text.trim()) return;
      const text2 = owner.text.trim();
      cancel();
      onApply?.(text2);
    },
    update: (model) => update2(owner, model, cancel),
    cancel,
    subscribe(listener) {
      listeners.add(listener);
      listener(snapshot());
      return () => listeners.delete(listener);
    },
    destroy() {
      if (owner.dead) return;
      owner.dead = true;
      detach(owner);
      owner.text = "";
      listeners.clear();
    }
  };
}

// ui/voice.js
var CLASS27 = "cloudcanvas-ui-voice";
var VOICE_LABELS = /* @__PURE__ */ Object.freeze({
  voice: "Voice",
  stop: "Stop",
  allow: "Allow and start",
  decline: "Not now",
  add: "Add",
  discard: "Discard",
  preview: "Voice draft",
  consent: "Voice uses your browser’s speech service, which may process audio online. Nothing is sent or saved until you choose to."
});
function voiceNodes(doc, words2) {
  const root = el(doc, "div", { className: CLASS27 });
  const mic = button(doc, { className: `${CLASS27}-mic`, label: words2.voice, attrs: { "aria-pressed": "false" } });
  const consent = el(doc, "div", { className: `${CLASS27}-consent`, attrs: { hidden: true } });
  const consentText = el(doc, "p", { className: `${CLASS27}-consent-text`, text: words2.consent });
  const allow = button(doc, { className: `${CLASS27}-allow is-primary`, label: words2.allow });
  const decline = button(doc, { className: `${CLASS27}-decline`, label: words2.decline });
  consent.append(consentText, allow, decline);
  const status = el(doc, "p", { className: `${CLASS27}-status`, attrs: { role: "status" } });
  const statusText = textNode(doc, status);
  const review = el(doc, "div", { className: `${CLASS27}-review`, attrs: { hidden: true } });
  const preview3 = input(doc, { type: "textarea", label: words2.preview, className: `${CLASS27}-preview` });
  preview3.maxLength = VOICE_MAX_LENGTH;
  const add = button(doc, { className: `${CLASS27}-add is-primary`, label: words2.add });
  const discard = button(doc, { className: `${CLASS27}-discard`, label: words2.discard });
  review.append(preview3, add, discard);
  root.append(mic, consent, status, review);
  return { root, mic, consent, allow, decline, statusText, review, preview: preview3, add, discard };
}
function render3(nodes, state, words2, view) {
  nodes.root.hidden = !state.supported;
  nodes.mic.disabled = state.disabled;
  nodes.mic.setAttribute("aria-pressed", String(state.listening));
  writeText(nodes.mic.firstChild, state.listening ? words2.stop : words2.voice);
  nodes.root.classList.toggle("is-listening", state.listening);
  nodes.consent.hidden = !view.asking || state.listening || state.disabled;
  const reviewing = view.review && !state.listening && state.text.trim() !== "";
  nodes.review.hidden = !reviewing;
  if (nodes.preview.value !== state.text) nodes.preview.value = state.text;
  nodes.add.disabled = state.disabled || !reviewing;
  writeText(nodes.statusText, state.message);
}
function bindVoice(life, nodes, controller, view) {
  life.on(nodes.mic, "click", () => {
    if (controller.state.listening) {
      controller.stop();
      return;
    }
    if (view.consented) {
      controller.start(true);
      return;
    }
    view.asking = true;
    view.rerender();
    nodes.allow.focus();
  });
  life.on(nodes.allow, "click", () => {
    view.consented = true;
    view.asking = false;
    controller.start(true);
    nodes.mic.focus();
  });
  life.on(nodes.decline, "click", () => {
    view.asking = false;
    view.rerender();
    nodes.mic.focus();
  });
  life.on(nodes.preview, "input", () => controller.edit(nodes.preview.value));
  life.on(nodes.add, "click", () => controller.apply());
  life.on(nodes.discard, "click", () => controller.cancel());
}
function recognitionFactory(doc, createRecognition) {
  if (createRecognition) return createRecognition;
  const win = doc.defaultView ?? globalThis;
  const Recognition = win.SpeechRecognition ?? win.webkitSpeechRecognition;
  return Recognition ? () => new Recognition() : void 0;
}
function createVoiceInput(host, { onApply, createRecognition, review = false, labels = {}, messages } = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const words2 = { ...VOICE_LABELS, ...labels };
  const nodes = voiceNodes(doc, words2);
  host.append(nodes.root);
  const view = { review, consented: false, asking: false, contextKey: void 0, disabled: false, rerender: null };
  const controller = createVoiceDraft({
    onApply,
    messages,
    createRecognition: recognitionFactory(doc, createRecognition),
    onEnd: () => {
      if (!view.review) controller.apply();
    }
  });
  view.rerender = () => render3(nodes, controller.state, words2, view);
  life.add(controller.subscribe((state) => render3(nodes, state, words2, view)));
  life.add(() => controller.destroy());
  bindVoice(life, nodes, controller, view);
  const win = doc.defaultView;
  if (win?.addEventListener) life.on(win, "offline", () => controller.cancel());
  life.on(doc, "visibilitychange", () => {
    if (doc.hidden) controller.cancel();
  });
  return {
    update(model = {}) {
      if (life.dead) return;
      const disabled = model.disabled === true;
      if (model.contextKey !== view.contextKey || disabled && !view.disabled) {
        view.consented = false;
        view.asking = false;
      }
      view.contextKey = model.contextKey;
      view.disabled = disabled;
      controller.update({ contextKey: model.contextKey, disabled });
    },
    cancel() {
      if (!life.dead) controller.cancel();
    },
    destroy() {
      if (life.destroy()) nodes.root.remove();
    }
  };
}

// ui/composer.js
var CLASS28 = "cloudcanvas-ui-composer";
function composerNodes(doc, maxLength) {
  const root = el(doc, "div", { className: CLASS28 });
  const field = input(doc, { type: "textarea", label: "Compose", className: `${CLASS28}-input` });
  field.maxLength = maxLength;
  const actions = el(doc, "div", { className: `${CLASS28}-actions` });
  const voiceSlot = el(doc, "div", { className: `${CLASS28}-voice` });
  const cancel = button(doc, { className: `${CLASS28}-cancel`, label: "Cancel" });
  const submit3 = button(doc, { className: `${CLASS28}-submit is-primary`, label: "Send" });
  actions.append(voiceSlot, cancel, submit3);
  root.append(field, actions);
  return { root, field, voiceSlot, cancel, submit: submit3 };
}
function paint(nodes, state) {
  const blocked = state.disabled || state.pending || state.inFlight;
  nodes.field.disabled = state.disabled;
  nodes.field.readOnly = state.pending || state.inFlight;
  nodes.submit.disabled = blocked || nodes.field.value.trim() === "";
  nodes.cancel.disabled = blocked;
  nodes.root.classList.toggle("is-pending", state.pending || state.inFlight);
  state.voice?.update({ contextKey: state.contextKey, disabled: blocked });
}
function settle3(nodes, state, api, outcome) {
  state.inFlight = false;
  if (outcome.ok && outcome.value !== false) api.clear();
  else paint(nodes, state);
  if (!outcome.ok) (state.onError ?? globalThis.reportError ?? console.error)(outcome.error);
}
function submit(nodes, state, api) {
  const text2 = nodes.field.value.trim();
  if (text2 === "" || state.disabled || state.pending || state.inFlight || state.composing) return;
  let result;
  try {
    result = state.onSubmit?.(text2);
  } catch (error) {
    settle3(nodes, state, api, { ok: false, error });
    return;
  }
  if (typeof result?.then !== "function") {
    settle3(nodes, state, api, { ok: true, value: result });
    return;
  }
  state.inFlight = true;
  paint(nodes, state);
  result.then(
    (value) => {
      if (!state.life.dead) settle3(nodes, state, api, { ok: true, value });
    },
    (error) => {
      if (!state.life.dead) settle3(nodes, state, api, { ok: false, error });
    }
  );
}
function bindComposer(life, nodes, state, api) {
  life.on(nodes.field, "input", () => {
    paint(nodes, state);
    state.onChange?.(nodes.field.value);
  });
  life.on(nodes.field, "compositionstart", () => {
    state.composing = true;
  });
  life.on(nodes.field, "compositionend", () => {
    state.composing = false;
  });
  life.on(nodes.field, "keydown", (event) => {
    if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey) || event.isComposing) return;
    event.preventDefault();
    submit(nodes, state, api);
  });
  life.on(nodes.submit, "click", () => submit(nodes, state, api));
  life.on(nodes.cancel, "click", () => {
    if (state.disabled || state.pending || state.inFlight) return;
    api.clear();
    state.onCancel?.();
  });
}
function mountVoice(nodes, state, voice) {
  if (!voice) return null;
  const options = voice === true ? {} : voice;
  return createVoiceInput(nodes.voiceSlot, { ...options, onApply: (text2) => {
    if (state.life.dead || state.disabled || state.pending || state.inFlight) return;
    const current = nodes.field.value.trimEnd();
    nodes.field.value = current ? `${current}
${text2}` : text2;
    paint(nodes, state);
    state.onChange?.(nodes.field.value);
  } });
}
function writeModel5(nodes, state, model) {
  if (model.contextKey !== state.contextKey) {
    state.contextKey = model.contextKey;
    nodes.field.value = String(model.text ?? "");
    state.lastText = model.text;
  } else if (Object.hasOwn(model, "text") && model.text !== state.lastText) {
    nodes.field.value = String(model.text ?? "");
    state.lastText = model.text;
  }
  state.pending = model.pending === true;
  state.disabled = model.disabled === true;
  nodes.field.setAttribute("aria-label", String(model.label ?? "Compose"));
  nodes.field.placeholder = String(model.placeholder ?? "");
  writeText(nodes.submit.firstChild, model.submitLabel ?? "Send");
  writeText(nodes.cancel.firstChild, model.cancelLabel ?? "Cancel");
  nodes.cancel.hidden = model.showCancel === false;
}
function createComposer(host, options = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const nodes = composerNodes(doc, options.maxLength ?? 16e3);
  host.append(nodes.root);
  const state = {
    life,
    onChange: options.onChange,
    onSubmit: options.onSubmit,
    onCancel: options.onCancel,
    onError: options.onError,
    pending: false,
    disabled: false,
    inFlight: false,
    composing: false,
    contextKey: void 0,
    lastText: void 0,
    voice: null
  };
  const api = {
    update(model = {}) {
      if (life.dead) return;
      writeModel5(nodes, state, model);
      paint(nodes, state);
    },
    clear() {
      if (life.dead) return;
      nodes.field.value = "";
      state.voice?.cancel();
      paint(nodes, state);
      state.onChange?.("");
    },
    focus() {
      if (!life.dead) nodes.field.focus();
    },
    destroy() {
      if (life.destroy()) nodes.root.remove();
    }
  };
  state.voice = mountVoice(nodes, state, options.voice);
  if (state.voice) life.add(() => state.voice.destroy());
  bindComposer(life, nodes, state, api);
  paint(nodes, state);
  return api;
}

// ui/math.js
var MATHML_NS = "http://www.w3.org/1998/Math/MathML";
var CLASS29 = "cloudcanvas-ui-math";
var MATH_STYLE_ID = "cloudcanvas-ui-math-styles";
var engine = null;
var loading = null;
function loadMath() {
  loading ??= import("./cloudcanvas-temml.esm.js").then((loaded) => {
    engine = loaded;
    return true;
  }, (error) => {
    loading = null;
    (globalThis.reportError ?? console.error)(error);
    return false;
  });
  return loading;
}
function mathNode(doc, tag, text2) {
  const node2 = doc.createElementNS(MATHML_NS, tag);
  node2.append(doc.createTextNode(text2));
  return node2;
}
function fill(math, tex, display) {
  const doc = math.ownerDocument;
  const kit = injectUiStyles(doc);
  injectSheet(doc, MATH_STYLE_ID, engine.TEMML_SHEET, { nonce: kit?.nonce || kit?.getAttribute("nonce") });
  try {
    engine.temml.render(tex, math, { displayMode: display, throwOnError: true });
  } catch (error) {
    if (!(error instanceof engine.temml.ParseError)) (globalThis.reportError ?? console.error)(error);
    const failed2 = doc.createElementNS(MATHML_NS, "merror");
    failed2.append(mathNode(doc, "mtext", tex));
    math.replaceChildren(failed2);
  }
}
function renderMath(tex, { display = false, doc = globalThis.document } = {}) {
  const source = String(tex ?? "");
  const block2 = display === true;
  const math = doc.createElementNS(MATHML_NS, "math");
  math.setAttribute("class", block2 ? `${CLASS29} tml-display` : CLASS29);
  if (block2) math.setAttribute("display", "block");
  math.setAttribute("alttext", source);
  injectUiStyles(doc);
  if (engine) {
    fill(math, source, block2);
    return math;
  }
  math.append(mathNode(doc, "mtext", source));
  loadMath().then((loaded) => {
    if (loaded) fill(math, source, block2);
  });
  return math;
}

// ui/markdown-inline.js
var SAFE_SCHEMES = /* @__PURE__ */ new Set(["http", "https", "mailto", "tel"]);
var SCHEME = /^([a-z][a-z0-9+.-]*):/i;
var CONTROL = /[\u0000- \u007F-\u009F]/g;
var WORD = /[\p{L}\p{N}_]/u;
var URL_TAIL = /[.,;:!?)\]'"]+$/;
var MENTION = /^@([\p{L}\p{N}_][\p{L}\p{N}_.-]{0,63})/u;
var MAX_LINK_TEXT = 1e3;
var MAX_INLINE_DEPTH = 4;
function safeHref(value, { allowRelative = true } = {}) {
  const text2 = String(value ?? "").trim();
  if (text2 === "" || text2.length > 2048) return null;
  const probe = text2.replace(CONTROL, "");
  const scheme = SCHEME.exec(probe);
  if (scheme) {
    const name = scheme[1].toLowerCase();
    if (!SAFE_SCHEMES.has(name) || probe !== text2.replace(/\s/g, "")) return null;
    return { href: text2, external: name === "http" || name === "https" };
  }
  if (!allowRelative || probe.startsWith("//") || probe.startsWith("\\") || probe !== text2) return null;
  return { href: text2, external: false };
}
function finder(text2) {
  const cache = /* @__PURE__ */ new Map();
  return (token, from) => {
    const known = cache.get(token);
    if (known !== void 0 && (known === -1 || known >= from)) return known;
    const at = text2.indexOf(token, from);
    cache.set(token, at);
    return at;
  };
}
function appendLink(ctx, parent, label, target, title) {
  const safe = safeHref(target, ctx);
  if (!safe) {
    parent.append(ctx.doc.createTextNode(label));
    return;
  }
  const link = ctx.doc.createElement("a");
  link.setAttribute("href", safe.href);
  link.setAttribute("rel", "noopener noreferrer nofollow");
  if (safe.external && ctx.externalTarget !== false) link.setAttribute("target", "_blank");
  if (title) link.setAttribute("title", title);
  link.append(ctx.doc.createTextNode(label));
  parent.append(link);
}
function closingParen(text2, from) {
  let depth = 0;
  const limit = Math.min(text2.length, from + 2048);
  for (let j = from; j < limit; j += 1) {
    const char = text2[j];
    if (char === "\n") return -1;
    if (char === "(") depth += 1;
    else if (char === ")" && depth === 0) return j;
    else if (char === ")") depth -= 1;
  }
  return -1;
}
function readLink(text2, i, find) {
  const close4 = find("](", i + 1);
  if (close4 === -1 || close4 - i > MAX_LINK_TEXT || text2.slice(i + 1, close4).includes("\n")) return null;
  const end3 = closingParen(text2, close4 + 2);
  if (end3 === -1) return null;
  const inside2 = text2.slice(close4 + 2, end3).trim();
  const titled = /^(\S+)\s+"([^"]*)"$/.exec(inside2);
  return { label: text2.slice(i + 1, close4), target: titled ? titled[1] : inside2, title: titled?.[2] ?? "", next: end3 + 1 };
}
function readBareUrl(text2, i) {
  if (i > 0 && WORD.test(text2[i - 1])) return null;
  const head2 = text2.slice(i, i + 8).toLowerCase();
  if (!head2.startsWith("http://") && !head2.startsWith("https://")) return null;
  let end3 = i;
  while (end3 < text2.length && !/\s|</.test(text2[end3])) end3 += 1;
  const url = text2.slice(i, end3).replace(URL_TAIL, "");
  return url.length > 8 ? { url, next: i + url.length } : null;
}
function readMention(ctx, text2, i) {
  if (!ctx.mentions || i > 0 && WORD.test(text2[i - 1])) return null;
  const match = MENTION.exec(text2.slice(i, i + 66));
  if (!match) return null;
  const handle = match[1].replace(/[.-]+$/, "");
  const resolved = ctx.mentions(handle);
  return resolved ? { handle, resolved, next: i + 1 + handle.length } : null;
}
function appendMention(ctx, parent, { handle, resolved }) {
  const label = String(resolved.label ?? `@${handle}`);
  if (resolved.href && safeHref(resolved.href, ctx)) {
    appendLink(ctx, parent, label, resolved.href, "");
    return;
  }
  const span = ctx.doc.createElement("span");
  span.className = "cloudcanvas-ui-markdown-mention";
  span.setAttribute("data-mention", handle);
  span.append(ctx.doc.createTextNode(label));
  parent.append(span);
}
var WRAPS = /* @__PURE__ */ Object.freeze([["**", "strong"], ["__", "strong"], ["~~", "del"], ["*", "em"], ["_", "em"]]);
function readWrap(text2, i, find) {
  for (const [token, tag] of WRAPS) {
    if (!text2.startsWith(token, i)) continue;
    if (token[0] === "_" && i > 0 && WORD.test(text2[i - 1])) return null;
    const start3 = i + token.length;
    const end3 = find(token, start3 + 1);
    if (end3 === -1 || /\s/.test(text2[start3] ?? " ") || /\s/.test(text2[end3 - 1])) continue;
    if (token[0] === "_" && WORD.test(text2[end3 + token.length] ?? "")) continue;
    return { tag, inner: text2.slice(start3, end3), next: end3 + token.length };
  }
  return null;
}
function isEscaped(text2, at) {
  let count = 0;
  while (at - count > 0 && text2[at - count - 1] === "\\") count += 1;
  return count % 2 === 1;
}
function readDollar(text2, i, find) {
  if (/\s/.test(text2[i + 1] ?? " ")) return null;
  let end3 = find("$", i + 1);
  while (end3 !== -1 && isEscaped(text2, end3)) end3 = find("$", end3 + 1);
  if (end3 === -1 || text2[end3 + 1] === "$" || /\s/.test(text2[end3 - 1]) || /\d/.test(text2[end3 + 1] ?? "")) return null;
  return { tex: text2.slice(i + 1, end3), display: false, next: end3 + 1 };
}
function readMath(text2, i, find) {
  if (text2[i] === "\\") {
    const close4 = { "(": "\\)", "[": "\\]" }[text2[i + 1]];
    const end4 = close4 ? find(close4, i + 2) : -1;
    return end4 > i + 2 ? { tex: text2.slice(i + 2, end4), display: close4 === "\\]", next: end4 + 2 } : null;
  }
  if (text2[i + 1] !== "$") return readDollar(text2, i, find);
  const end3 = find("$$", i + 2);
  return end3 > i + 2 && !isEscaped(text2, end3) ? { tex: text2.slice(i + 2, end3), display: true, next: end3 + 2 } : null;
}
function mathAt(ctx, text2, i, parent, find) {
  if (!ctx.math || text2[i] !== "$" && text2[i] !== "\\") return -1;
  if (text2[i] === "\\" && text2[i + 1] === "$") {
    parent.append(ctx.doc.createTextNode("$"));
    return i + 2;
  }
  const math = readMath(text2, i, find);
  if (!math) return -1;
  parent.append(renderMath(math.tex, { display: math.display, doc: ctx.doc }));
  return math.next;
}
function construct(ctx, text2, i, parent, depth, find) {
  const math = mathAt(ctx, text2, i, parent, find);
  if (math !== -1) return math;
  const char = text2[i];
  if (char === "\\" && i + 1 < text2.length && /[\\`*_~[\]()@<>#!-]/.test(text2[i + 1])) {
    parent.append(ctx.doc.createTextNode(text2[i + 1]));
    return i + 2;
  }
  if (char === "`") {
    const end3 = find("`", i + 1);
    if (end3 === -1) return -1;
    const code = ctx.doc.createElement("code");
    code.append(ctx.doc.createTextNode(text2.slice(i + 1, end3)));
    parent.append(code);
    return end3 + 1;
  }
  if (char === "[") {
    const link = readLink(text2, i, find);
    if (!link) return -1;
    appendLink(ctx, parent, link.label, link.target, link.title);
    return link.next;
  }
  if (char === "<" && /^<https?:\/\/[^\s>]+>/i.test(text2.slice(i, i + 2050))) {
    const end3 = text2.indexOf(">", i);
    appendLink(ctx, parent, text2.slice(i + 1, end3), text2.slice(i + 1, end3), "");
    return end3 + 1;
  }
  return formatted(ctx, text2, i, parent, depth, find);
}
function formatted(ctx, text2, i, parent, depth, find) {
  const char = text2[i];
  if (char === "h" || char === "H") {
    const bare = readBareUrl(text2, i);
    if (!bare) return -1;
    appendLink(ctx, parent, bare.url, bare.url, "");
    return bare.next;
  }
  if (char === "@") {
    const mention = readMention(ctx, text2, i);
    if (!mention) return -1;
    appendMention(ctx, parent, mention);
    return mention.next;
  }
  if (depth >= MAX_INLINE_DEPTH || !"*_~".includes(char)) return -1;
  const wrap2 = readWrap(text2, i, find);
  if (!wrap2) return -1;
  const node2 = ctx.doc.createElement(wrap2.tag);
  appendInline(ctx, wrap2.inner, node2, depth + 1);
  parent.append(node2);
  return wrap2.next;
}
var TRIGGERS = "\\`[<hH@*_~";
var MATH_TRIGGERS = `${TRIGGERS}$`;
function appendInline(ctx, text2, parent, depth = 0) {
  const find = finder(text2);
  const triggers = ctx.math ? MATH_TRIGGERS : TRIGGERS;
  let plain = "";
  let i = 0;
  while (i < text2.length) {
    const scratch = triggers.includes(text2[i]) ? ctx.doc.createDocumentFragment() : null;
    const next = scratch ? construct(ctx, text2, i, scratch, depth, find) : -1;
    if (next === -1) {
      plain += text2[i];
      i += 1;
      continue;
    }
    if (plain) parent.append(ctx.doc.createTextNode(plain));
    plain = "";
    parent.append(scratch);
    i = next;
  }
  if (plain) parent.append(ctx.doc.createTextNode(plain));
}

// ui/markdown.js
var CLASS30 = "cloudcanvas-ui-markdown";
var MAX_DEPTH = 6;
var FENCE = /^ {0,3}(`{3,}|~{3,})\s*([\w+-]*)\s*$/;
var HEADING = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
var RULE = /^ {0,3}([-*_])(\s*\1){2,}\s*$/;
var QUOTE = /^ {0,3}>\s?/;
var ITEM = /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/;
var TASK = /^\[([ xX])\]\s+(.*)$/;
var MATH_FENCE = /^ {0,3}(\$\$|\\\[)\s*$/;
var MATH_LINE = /^ {0,3}(?:\$\$((?:(?!\$\$).)+)\$\$|\\\[((?:(?!\\\]).)+)\\\])\s*$/;
var MATH_CLOSE = { $$: /^ {0,3}\$\$\s*$/, "\\[": /^ {0,3}\\\]\s*$/ };
function isMathStart(ctx, line) {
  return ctx.math && (MATH_FENCE.test(line) || MATH_LINE.test(line));
}
function isBlockStart(ctx, line) {
  return FENCE.test(line) || HEADING.test(line) || RULE.test(line) || QUOTE.test(line) || ITEM.test(line) || isMathStart(ctx, line);
}
function indentOf(line) {
  return line.length - line.trimStart().length;
}
function fenced(ctx, lines, i, parent) {
  const open2 = FENCE.exec(lines[i]);
  let end3 = i + 1;
  while (end3 < lines.length && !lines[end3].trim().startsWith(open2[1])) end3 += 1;
  const pre = ctx.doc.createElement("pre");
  const code = ctx.doc.createElement("code");
  if (open2[2]) code.setAttribute("data-language", open2[2]);
  code.append(ctx.doc.createTextNode(lines.slice(i + 1, end3).join("\n")));
  pre.append(code);
  parent.append(pre);
  return Math.min(end3 + 1, lines.length);
}
function mathBlock(ctx, lines, i, parent) {
  const line = MATH_LINE.exec(lines[i]);
  let tex = line ? line[1] ?? line[2] : "";
  let next = i + 1;
  if (!line) {
    const close4 = MATH_CLOSE[MATH_FENCE.exec(lines[i])[1]];
    while (next < lines.length && !close4.test(lines[next])) next += 1;
    tex = lines.slice(i + 1, next).join("\n");
    next = Math.min(next + 1, lines.length);
  }
  const node2 = el(ctx.doc, "div", { className: `${CLASS30}-math` });
  node2.append(renderMath(tex.trim(), { display: true, doc: ctx.doc }));
  parent.append(node2);
  return next;
}
function quote(ctx, lines, i, parent, depth, offset) {
  let end3 = i;
  while (end3 < lines.length && QUOTE.test(lines[end3])) end3 += 1;
  const node2 = ctx.doc.createElement("blockquote");
  renderBlocks(ctx, lines.slice(i, end3).map((line) => line.replace(QUOTE, "")), node2, depth + 1, offset + i);
  parent.append(node2);
  return end3;
}
function paragraph(ctx, lines, i, parent) {
  let end3 = i;
  while (end3 < lines.length && lines[end3].trim() !== "" && (end3 === i || !isBlockStart(ctx, lines[end3]))) end3 += 1;
  const node2 = ctx.doc.createElement("p");
  lines.slice(i, end3).forEach((line, index) => {
    if (index > 0) node2.append(ctx.doc.createElement("br"));
    appendInline(ctx, line.trim(), node2);
  });
  parent.append(node2);
  return end3;
}
function listExtent(lines, i) {
  const base = indentOf(lines[i]);
  const ordered = /\d/.test(ITEM.exec(lines[i])[2]);
  let end3 = i + 1;
  while (end3 < lines.length) {
    const line = lines[end3];
    const item = ITEM.exec(line);
    if (item && indentOf(line) === base && /\d/.test(item[2]) === ordered) {
      end3 += 1;
      continue;
    }
    if (line.trim() === "" && end3 + 1 < lines.length && indentOf(lines[end3 + 1]) > base) {
      end3 += 1;
      continue;
    }
    if (line.trim() !== "" && indentOf(line) > base) {
      end3 += 1;
      continue;
    }
    break;
  }
  return { base, ordered, end: end3 };
}
function taskBox(ctx, checked2, line) {
  const box2 = ctx.doc.createElement("input");
  box2.type = "checkbox";
  box2.checked = checked2;
  box2.className = `${CLASS30}-task`;
  box2.setAttribute("data-line", String(line));
  box2.disabled = !ctx.tasks;
  return box2;
}
function listItem(ctx, lines, start3, end3, depth, offset, base) {
  const li = ctx.doc.createElement("li");
  const first = ITEM.exec(lines[start3])[3];
  const task = TASK.exec(first);
  const body = [task ? task[2] : first, ...lines.slice(start3 + 1, end3).map((line) => line.slice(Math.min(indentOf(line), base + 2)))];
  if (task) {
    li.className = `${CLASS30}-task-item`;
    const label = ctx.doc.createElement("label");
    label.append(taskBox(ctx, task[1] !== " ", offset + start3), ctx.doc.createTextNode(" "));
    appendInline(ctx, body[0], label);
    li.append(label);
    body.shift();
  }
  if (body.length === 1 && !isBlockStart(ctx, body[0])) appendInline(ctx, body[0].trim(), li);
  else if (body.length > 0) renderBlocks(ctx, body, li, depth + 1, offset + start3 + (task ? 1 : 0));
  return li;
}
function list(ctx, lines, i, parent, depth, offset) {
  const { base, ordered, end: end3 } = listExtent(lines, i);
  const node2 = ctx.doc.createElement(ordered ? "ol" : "ul");
  const number = Number.parseInt(ITEM.exec(lines[i])[2], 10);
  if (ordered && number !== 1) node2.setAttribute("start", String(number));
  let start3 = i;
  for (let line = i + 1; line <= end3; line += 1) {
    const next = line < end3 ? ITEM.exec(lines[line]) : null;
    if (line === end3 || next && indentOf(lines[line]) === base) {
      node2.append(listItem(ctx, lines, start3, line, depth, offset, base));
      start3 = line;
    }
  }
  parent.append(node2);
  return end3;
}
function block(ctx, lines, i, parent, depth, offset) {
  const line = lines[i];
  if (FENCE.test(line)) return fenced(ctx, lines, i, parent);
  if (isMathStart(ctx, line)) return mathBlock(ctx, lines, i, parent);
  const heading = HEADING.exec(line);
  if (heading) {
    const level = Math.min(6, heading[1].length + ctx.headingOffset);
    const node2 = el(ctx.doc, `h${level}`);
    appendInline(ctx, heading[2], node2);
    parent.append(node2);
    return i + 1;
  }
  if (RULE.test(line)) {
    parent.append(ctx.doc.createElement("hr"));
    return i + 1;
  }
  if (QUOTE.test(line)) return quote(ctx, lines, i, parent, depth, offset);
  if (ITEM.test(line)) return list(ctx, lines, i, parent, depth, offset);
  return paragraph(ctx, lines, i, parent);
}
function renderBlocks(ctx, lines, parent, depth, offset) {
  if (depth > MAX_DEPTH) {
    parent.append(ctx.doc.createTextNode(lines.join("\n")));
    return;
  }
  let i = 0;
  while (i < lines.length) {
    if (lines[i].trim() === "") {
      i += 1;
      continue;
    }
    i = block(ctx, lines, i, parent, depth, offset);
  }
}
function renderMarkdown(source, options = {}) {
  const doc = options.doc ?? globalThis.document;
  const text2 = String(source ?? "").slice(0, options.maxLength ?? 1e5).replace(/\r\n?/g, "\n");
  const ctx = {
    doc,
    mentions: options.mentions,
    allowRelative: options.allowRelativeLinks !== false,
    externalTarget: options.externalTarget,
    headingOffset: Math.max(0, options.headingOffset ?? 0),
    tasks: options.tasks === true,
    math: options.math === true
  };
  const fragment = doc.createDocumentFragment();
  renderBlocks(ctx, text2.split("\n"), fragment, 0, 0);
  return fragment;
}
function toggleTaskLine(source, line, checked2) {
  const lines = String(source ?? "").split("\n");
  const match = /^(\s*(?:[-*+]|\d{1,9}[.)])\s+\[)([ xX])(\].*)$/.exec(lines[line] ?? "");
  if (!match) return String(source ?? "");
  lines[line] = `${match[1]}${checked2 ? "x" : " "}${match[3]}`;
  return lines.join("\n");
}
function createMarkdownView(host, options = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "div", { className: CLASS30 });
  host.append(root);
  let source = null;
  life.on(root, "change", (event) => {
    const box2 = event.target.closest?.(`.${CLASS30}-task`);
    if (box2) options.onTaskToggle?.(Number(box2.getAttribute("data-line")), box2.checked);
  });
  return {
    update(model = {}) {
      if (life.dead || model.source === source) return;
      source = model.source ?? "";
      root.replaceChildren(renderMarkdown(source, { ...options, doc, tasks: typeof options.onTaskToggle === "function" }));
    },
    destroy() {
      if (life.destroy()) root.remove();
    }
  };
}

// ui/sticky-scroll.js
var CLASS31 = "cloudcanvas-ui-sticky-scroll";
var DEFAULT_THRESHOLD = 48;
var STICKY_SCROLL_LABELS = /* @__PURE__ */ Object.freeze({ jump: "Jump to bottom" });
function atBottom(viewport, threshold) {
  return viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight <= threshold;
}
function follow(life, nodes, state, options) {
  const { viewport, jump } = nodes;
  const threshold = options.thresholdPx ?? DEFAULT_THRESHOLD;
  const sync = () => {
    jump.hidden = !state.showJump || state.stuck;
  };
  const setStuck = (stuck) => {
    if (state.stuck !== stuck) {
      state.stuck = stuck;
      options.onStickChange?.(stuck);
    }
    sync();
  };
  const stickToBottom = () => {
    viewport.scrollTop = viewport.scrollHeight;
    state.top = viewport.scrollTop;
    setStuck(true);
  };
  const notifyGrowth = () => {
    if (state.autoStick && state.stuck) stickToBottom();
    else setStuck(atBottom(viewport, threshold));
  };
  life.on(viewport, "scroll", () => {
    const top = viewport.scrollTop;
    if (atBottom(viewport, threshold)) setStuck(true);
    else if (top < state.top) setStuck(false);
    state.top = top;
  }, { passive: true });
  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(() => notifyGrowth());
    observer.observe(nodes.content);
    life.add(() => observer.disconnect());
  }
  return { sync, stickToBottom, notifyGrowth };
}
function createStickyScroll(host, options = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "div", { className: CLASS31 });
  const viewport = el(doc, "div", { className: `${CLASS31}-viewport`, attrs: { tabindex: "0" } });
  const content = el(doc, "div", { className: `${CLASS31}-content` });
  const jump = button(doc, { label: STICKY_SCROLL_LABELS.jump, className: `${CLASS31}-jump` });
  jump.hidden = true;
  viewport.append(content);
  root.append(viewport, jump);
  host.append(root);
  const state = { stuck: true, autoStick: true, showJump: true, top: 0 };
  const actions = follow(life, { viewport, content, jump }, state, options);
  life.on(jump, "click", () => actions.stickToBottom());
  return {
    root,
    content,
    isAtBottom: () => state.stuck,
    stickToBottom() {
      if (!life.dead) actions.stickToBottom();
    },
    notifyGrowth() {
      if (!life.dead) actions.notifyGrowth();
    },
    update(model = {}) {
      if (life.dead) return;
      if (model.autoStick !== void 0) state.autoStick = Boolean(model.autoStick);
      if (model.showJumpButton !== void 0) state.showJump = Boolean(model.showJumpButton);
      if (model.jumpLabel) writeText(jump.firstChild, model.jumpLabel);
      actions.sync();
    },
    destroy() {
      if (life.destroy()) root.remove();
    }
  };
}

// ui/spinner.js
var CLASS32 = "cloudcanvas-ui-spinner";
var DEFAULT_SIZE = 16;
var DEFAULT_LABEL = "Loading";
function ring(doc) {
  const node2 = svg(doc, "svg", {
    class: `${CLASS32}-ring`,
    width: DEFAULT_SIZE,
    height: DEFAULT_SIZE,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": "true"
  });
  node2.append(
    svg(doc, "circle", { cx: 12, cy: 12, r: 9, stroke: "currentColor", "stroke-opacity": 0.22, "stroke-width": 2.5 }),
    svg(doc, "path", { d: "M21 12a9 9 0 0 0-9-9", stroke: "currentColor", "stroke-width": 2.5, "stroke-linecap": "round" })
  );
  return node2;
}
function createSpinner(host) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "span", { className: CLASS32, attrs: { role: "status" } });
  const face = ring(doc);
  const label = el(doc, "span", { className: SR_ONLY_CLASS });
  const labelText = textNode(doc, label, DEFAULT_LABEL);
  root.append(face, label);
  host.append(root);
  return {
    update(model = {}) {
      if (life.dead) return;
      const size = String(Number(model.size) > 0 ? Number(model.size) : DEFAULT_SIZE);
      face.setAttribute("width", size);
      face.setAttribute("height", size);
      writeText(labelText, String(model.label ?? "").trim() || DEFAULT_LABEL);
      root.hidden = model.hidden === true;
    },
    destroy() {
      if (life.destroy()) root.remove();
    }
  };
}

// plugins/announce.js
var LIVE_REGION_CLASS = "cloudcanvas-live-region";
var NBSP = " ";
function createLiveRegion(host) {
  if (typeof document === "undefined" || !host) return null;
  const region = document.createElement("div");
  region.className = LIVE_REGION_CLASS;
  region.setAttribute("role", "status");
  region.setAttribute("aria-live", "polite");
  region.setAttribute("aria-atomic", "true");
  host.appendChild(region);
  return region;
}
function say(region, text2) {
  if (!region) return false;
  const message = text2 === null || text2 === void 0 ? "" : String(text2).trim();
  if (message === "") return false;
  region.textContent = region.textContent === message ? message + NBSP : message;
  return true;
}

// ui/kanban-keys.js
var CARD = ".cloudcanvas-ui-kanban-card";
var AUTO_ORDER = "Card order is automatic. Move to a different column.";
function cardNodes(board) {
  return Array.from(board.lane.querySelectorAll(CARD));
}
function placeOf(board, cardId) {
  for (const column of board.model.columns) {
    const index = column.cards.findIndex((card) => card.id === cardId);
    if (index !== -1) return { columnId: column.id, index };
  }
  return null;
}
function focusCard(board, cardId, { move: move3 }) {
  const cards = cardNodes(board);
  const card = cards.find((node2) => node2.getAttribute("data-ui-id") === cardId) ?? null;
  board.state.focusId = card ? cardId : null;
  setTabStop(cards, card ?? cards[0] ?? null);
  if (move3) card?.focus();
}
function titleOf(board, cardId) {
  for (const column of board.model.columns) {
    const card = column.cards.find((entry) => entry.id === cardId);
    if (card) return String(card.title ?? card.id);
  }
  return cardId;
}
function columnAt(board, columnId) {
  const index = board.model.columns.findIndex((column) => column.id === columnId);
  return { index, column: board.model.columns[index] };
}
function rove(board, key, cardId) {
  const place5 = placeOf(board, cardId);
  if (!place5) return null;
  const { index: col, column } = columnAt(board, place5.columnId);
  if (key === "ArrowUp" || key === "ArrowDown" || key === "Home" || key === "End") {
    const last = column.cards.length - 1;
    const to = { ArrowUp: place5.index - 1, ArrowDown: place5.index + 1, Home: 0, End: last }[key];
    return column.cards[Math.max(0, Math.min(last, to))].id;
  }
  const step = key === "ArrowRight" ? 1 : -1;
  for (let next = col + step; next >= 0 && next < board.model.columns.length; next += step) {
    const cards = board.model.columns[next].cards;
    if (cards.length) return cards[Math.min(place5.index, cards.length - 1)].id;
  }
  return null;
}
function preview(board) {
  const grab = board.state.grab;
  const section2 = Array.from(board.lane.children).find((node2) => node2.getAttribute("data-column-id") === grab.columnId);
  const card = cardNodes(board).find((node2) => node2.getAttribute("data-ui-id") === grab.id);
  if (!section2 || !card) return;
  const list2 = section2.lastChild;
  const others = Array.from(list2.children).filter((item) => item !== card.parentNode);
  list2.insertBefore(card.parentNode, others[grab.index] ?? null);
  card.focus();
  const { column } = columnAt(board, grab.columnId);
  const position2 = board.model.reorder === false ? "" : `, position ${grab.index + 1} of ${others.length + 1}`;
  const where = String(column.label ?? column.id) + position2;
  const refusal = board.verdict(grab.id, grab.from, grab.columnId);
  for (const old of board.lane.querySelectorAll(".is-refused")) old.classList.remove("is-refused");
  section2.classList.toggle("is-refused", refusal !== true);
  board.say(refusal === true ? where : `${where}. ${refusal}`);
}
function moveInHand(board, key) {
  const grab = board.state.grab;
  const { index: col } = columnAt(board, grab.columnId);
  if (key === "ArrowLeft" || key === "ArrowRight") {
    const next = board.model.columns[col + (key === "ArrowRight" ? 1 : -1)];
    if (!next) return;
    grab.columnId = next.id;
    const size = next.cards.filter((card) => card.id !== grab.id).length;
    grab.index = Math.min(board.model.reorder === false ? grab.start : grab.index, size);
  } else {
    if (board.model.reorder === false) {
      board.say(AUTO_ORDER);
      return;
    }
    const size = columnAt(board, grab.columnId).column.cards.filter((card) => card.id !== grab.id).length;
    grab.index = Math.max(0, Math.min(size, grab.index + (key === "ArrowDown" ? 1 : -1)));
  }
  preview(board);
}
function endGrab(board, drop) {
  const grab = board.state.grab;
  board.state.grab = null;
  for (const node2 of board.lane.querySelectorAll(".is-grabbed, .is-refused")) node2.classList.remove("is-grabbed", "is-refused");
  if (grab.home !== grab.item.parentNode) grab.home.append(grab.item);
  if (!drop) {
    board.render();
    board.say("Move cancelled.");
  } else if (board.commit(grab.id, grab.from, grab.columnId, grab.index)) {
    const words2 = board.model.reorder === false ? "Move requested for" : "Dropped";
    board.say(`${words2} ${titleOf(board, grab.id)}.`);
  }
  focusCard(board, grab.id, { move: true });
}
function startGrab(board, cardId, card) {
  const place5 = placeOf(board, cardId);
  if (!place5) return;
  const item = card.parentNode;
  board.state.grab = { id: cardId, from: place5.columnId, ...place5, start: place5.index, item, home: item.parentNode };
  item.classList.add("is-grabbed");
  const keys = board.model.reorder === false ? "Card order is automatic. Left and Right change columns" : "Arrow keys move it";
  board.say(`Picked up ${titleOf(board, cardId)}. ${keys}, Space drops it, Escape cancels.`);
}
function onKeyDown(board, event) {
  const card = event.target.closest?.(CARD);
  if (!card || board.drag) return;
  const cardId = card.getAttribute("data-ui-id");
  const arrows = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
  if (event.repeat && (event.key === " " || event.key === "Enter")) {
    event.preventDefault();
    return;
  }
  if (board.state.grab) {
    if (arrows.includes(event.key)) moveInHand(board, event.key);
    else if (event.key === " " || event.key === "Enter") endGrab(board, true);
    else if (event.key === "Escape" || event.key === "Tab") endGrab(board, false);
    else return;
    if (event.key !== "Tab") event.preventDefault();
    return;
  }
  if (event.key === " ") {
    event.preventDefault();
    startGrab(board, cardId, card);
    return;
  }
  const to = [...arrows, "Home", "End"].includes(event.key) ? rove(board, event.key, cardId) : null;
  if (to === null) return;
  event.preventDefault();
  focusCard(board, to, { move: true });
}
function bindBoardKeys(board) {
  board.life.on(board.lane, "keydown", (event) => onKeyDown(board, event));
  board.life.on(board.lane, "keyup", (event) => {
    if (event.key === " " && event.target.closest?.(CARD)) event.preventDefault();
  });
  board.life.on(board.lane, "focusin", (event) => {
    const card = event.target.closest?.(CARD);
    if (card && !board.state.grab) board.state.focusId = card.getAttribute("data-ui-id");
  });
}

// ui/kanban.js
var CLASS33 = "cloudcanvas-ui-kanban";
function cardNode(doc) {
  const item = el(doc, "li", { className: `${CLASS33}-item` });
  const card = el(doc, "button", { className: `${CLASS33}-card`, attrs: { type: "button", tabindex: "-1" } });
  card.append(
    el(doc, "span", { className: `${CLASS33}-title` }),
    el(doc, "span", { className: `${CLASS33}-detail` }),
    el(doc, "span", { className: `${CLASS33}-meta` })
  );
  item.append(card);
  return item;
}
function writeDetail(detail, card) {
  const when = card.time?.iso && card.time?.text ? card.time : null;
  detail.textContent = when ? "" : String(card.detail ?? "");
  if (when) {
    const node2 = detail.ownerDocument.createElement("time");
    node2.setAttribute("datetime", String(when.iso));
    node2.setAttribute("title", String(when.title ?? when.iso));
    node2.textContent = String(when.text);
    detail.append(node2);
  }
  detail.hidden = !when && !card.detail;
}
function writeCard(item, card, column, selectedId) {
  const button2 = item.firstChild;
  const [title, detail, meta] = button2.children;
  button2.setAttribute("data-ui-id", card.id);
  button2.setAttribute("data-column-id", column.id);
  if (card.tone) button2.setAttribute("data-tone", String(card.tone));
  else button2.removeAttribute("data-tone");
  title.textContent = String(card.title ?? "");
  writeDetail(detail, card);
  meta.textContent = String(card.meta ?? "");
  meta.hidden = !card.meta;
  markSelected(button2, card.id === selectedId);
}
function columnNode(doc, column) {
  const section2 = el(doc, "section", { className: `${CLASS33}-column` });
  const heading = el(doc, "h3", { className: `${CLASS33}-heading`, attrs: { id: uniqueId(CLASS33) } });
  heading.append(el(doc, "span", { className: `${CLASS33}-label` }), el(doc, "span", { className: `${CLASS33}-count` }));
  const list2 = el(doc, "ul", { className: `${CLASS33}-cards`, attrs: { role: "list" } });
  section2.setAttribute("aria-labelledby", heading.id);
  section2.append(heading, list2);
  section2.setAttribute("data-column-id", column.id);
  return section2;
}
function headingLabel(doc, heading, itemId) {
  const tag = itemId === null ? "span" : "button";
  let label = heading.firstChild;
  if (label.localName !== tag) {
    label = el(doc, tag, { className: `${CLASS33}-label`, attrs: { type: itemId === null ? null : "button" } });
    heading.firstChild.replaceWith(label);
  }
  if (itemId !== null) label.setAttribute("data-ui-id", itemId);
  return label;
}
function writeColumn(section2, column, { doc, model }) {
  const heading = section2.firstChild;
  const label = headingLabel(doc, heading, column.itemId);
  label.textContent = String(column.label ?? column.id);
  markSelected(label, column.itemId !== null && column.itemId === model.selectedId);
  heading.lastChild.textContent = String(column.cards.length);
  reconcileKeyedList(section2.lastChild, column.cards, {
    key: (card) => card.id,
    create: () => cardNode(doc),
    update: (item, card) => writeCard(item, card, column, model.selectedId)
  });
}
function itemIdFor(column) {
  const id = column.itemId ?? null;
  if (id !== null && (typeof id !== "string" || id.trim() === "")) throw new TypeError(`Invalid item id for column ${column.id}: ${String(id)}`);
  return id;
}
function normalize(model) {
  const columns = uniqueItems(model.columns ?? [], "column").map((column) => ({ ...column, itemId: itemIdFor(column), cards: Array.isArray(column.cards) ? column.cards : [] }));
  uniqueItems(columns.flatMap((column) => column.cards), "card");
  return { ...model, selectedId: model.selectedId ?? null, columns };
}
function restoreFocus2(board, held) {
  const stays = held !== null && !held.matches(`.${CLASS33}-card`) && board.root.contains(held);
  focusCard(board, board.state.focusId, { move: held !== null && !stays });
  if (stays) keepFocus(board.root, held);
}
function render4(board, model) {
  const columns = model.columns;
  board.model = model;
  board.root.setAttribute("aria-label", String(model.label ?? "Board"));
  if (model.scrollable === true) board.root.setAttribute("data-scrollable", "");
  else board.root.removeAttribute("data-scrollable");
  const held = board.root.contains(board.doc.activeElement) ? board.doc.activeElement : null;
  reconcileKeyedList(board.lane, columns, {
    key: (column) => column.id,
    create: (column) => columnNode(board.doc, column),
    update: (section2, column) => writeColumn(section2, column, board)
  });
  const ids = cardNodes(board).map((card) => card.getAttribute("data-ui-id"));
  if (!ids.includes(board.state.focusId)) board.state.focusId = ids.includes(model.selectedId) ? model.selectedId : ids[0] ?? null;
  restoreFocus2(board, held);
}
function dropAt(board, point, draggedId) {
  const hit = board.doc.elementFromPoint?.(point.x, point.y);
  const section2 = hit?.closest?.(`.${CLASS33}-column`);
  if (!section2 || !board.lane.contains(section2)) return null;
  const cards = Array.from(section2.querySelectorAll(`.${CLASS33}-card`)).filter((card) => card.getAttribute("data-ui-id") !== draggedId);
  const index = cards.findIndex((card) => {
    const box2 = card.getBoundingClientRect();
    return point.y < box2.top + box2.height / 2;
  });
  return { columnId: section2.getAttribute("data-column-id"), index: index === -1 ? cards.length : index, section: section2 };
}
function moveVerdict(canMove, cardId, fromId, toId, reorder2 = true) {
  if (fromId === toId) return reorder2 === false ? AUTO_ORDER : true;
  if (typeof canMove !== "function") return true;
  const verdict = canMove(cardId, fromId, toId);
  if (verdict === true || verdict === void 0) return true;
  return typeof verdict === "string" && verdict.trim() ? verdict : "This move is not allowed.";
}
function clearDropMarks(board) {
  for (const node2 of board.lane.querySelectorAll(".is-drop-target, .is-refused")) node2.classList.remove("is-drop-target", "is-refused");
}
function lift(board, item) {
  if (!board.model.scrollable) return null;
  const { top, left, width, height } = item.getBoundingClientRect();
  const gap = el(board.doc, "li", { attrs: { "aria-hidden": "true" } });
  gap.style.height = `${height}px`;
  item.before(gap);
  item.style.setProperty("--kanban-drag-top", `${top}px`);
  item.style.setProperty("--kanban-drag-left", `${left}px`);
  item.style.setProperty("--kanban-drag-width", `${width}px`);
  return () => {
    gap.remove();
    for (const part of ["top", "left", "width"]) item.style.removeProperty("--kanban-drag-" + part);
  };
}
function bindPointer(board) {
  trackDrag(board.life, board.lane, {
    selector: `.${CLASS33}-card`,
    canStart: () => !board.state.grab,
    onStart(card, point) {
      const item = card.closest("li");
      board.drag = { id: card.getAttribute("data-ui-id"), from: card.getAttribute("data-column-id"), origin: point, item, release: lift(board, item) };
      item.classList.add("is-dragging");
      if (board.model.reorder === false) board.say(AUTO_ORDER);
    },
    onMove(point) {
      const drag = board.drag;
      drag.item.style.setProperty("transform", `translate(${point.x - drag.origin.x}px, ${point.y - drag.origin.y}px)`);
      const lane2 = board.lane.getBoundingClientRect();
      if (point.x > lane2.right - 32) board.lane.scrollLeft += 12;
      else if (point.x < lane2.left + 32) board.lane.scrollLeft -= 12;
      clearDropMarks(board);
      const target = dropAt(board, point, drag.id);
      if (target) target.section.classList.add(board.verdict(drag.id, drag.from, target.columnId) === true ? "is-drop-target" : "is-refused");
    },
    onEnd(point) {
      const drag = board.drag;
      board.drag = null;
      drag.release?.();
      drag.item.classList.remove("is-dragging");
      drag.item.style.removeProperty("transform");
      clearDropMarks(board);
      const target = point ? dropAt(board, point, drag.id) : null;
      if (target) board.commit(drag.id, drag.from, target.columnId, target.index);
      else board.render();
    }
  });
}
function createKanban(host, callbacks = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "div", { className: CLASS33, attrs: { role: "group", [CONTROL_ATTR]: true } });
  const lane2 = el(doc, "div", { className: `${CLASS33}-lane` });
  root.append(lane2);
  host.append(root);
  const board = {
    doc,
    life,
    root,
    lane: lane2,
    callbacks,
    model: { selectedId: null, columns: [] },
    state: { focusId: null, grab: null },
    drag: null,
    region: createLiveRegion(root)
  };
  board.say = (text2) => say(board.region, text2);
  board.render = () => render4(board, board.model);
  board.verdict = (id, from, to) => moveVerdict(callbacks.canMove, id, from, to, board.model.reorder);
  board.commit = (cardId, from, to, index) => {
    const verdict = board.verdict(cardId, from, to);
    if (verdict !== true) {
      board.say(verdict);
      board.render();
      return false;
    }
    const here = placeOf(board, cardId);
    if (here && here.columnId === to && here.index === index) {
      board.render();
      return false;
    }
    callbacks.onMove?.(cardId, to, index);
    board.render();
    return true;
  };
  life.on(lane2, "click", (event) => {
    const face = itemNodeOf(event.target, lane2);
    if (face && !board.state.grab) callbacks.onActivate?.(itemIdOf(face));
  });
  bindBoardKeys(board);
  bindPointer(board);
  return {
    update(model = {}) {
      if (life.dead) return;
      board.model = normalize(model);
      if (!board.state.grab && !board.drag) board.render();
    },
    destroy() {
      if (life.destroy()) root.remove();
    }
  };
}

// ui/item-more.js
var MORE_CLASS = "cloudcanvas-ui-item-more";
var MORE_WORDS = "More actions for {title}";
var MORE_HELD_WORDS = "Touch and hold, Shift+F10 or right-click for more";
var MORE_SHARE = 3;
function roomForMore(itemWidth, buttonWidth) {
  return !(itemWidth > 0 && buttonWidth * MORE_SHARE > itemWidth);
}
function moreButton(doc, className) {
  const node2 = el(doc, "button", { className: `${MORE_CLASS} ${className}`, attrs: { type: "button" } });
  node2.append(createIcon(doc, "more"));
  return node2;
}
function nameMore(node2, words2, title) {
  const name = words2.replace("{title}", title);
  node2.setAttribute("aria-label", name);
  node2.setAttribute("title", name);
}
function isMore(target) {
  return Boolean(target?.closest?.(`.${MORE_CLASS}`));
}
function belowMore(node2) {
  const rect = node2.getBoundingClientRect();
  return { x: rect.left, y: rect.bottom };
}

// ui/calendar/dates.js
var CALENDAR_VIEWS = /* @__PURE__ */ Object.freeze(["month", "week", "day"]);
function toDate(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : new Date(value.getTime());
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return fromDayKey(value);
  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}
function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
function addDays(date, n) {
  const out = new Date(date.getTime());
  out.setDate(out.getDate() + n);
  return out;
}
function addMinutes(date, n) {
  const out = new Date(date.getTime());
  out.setMinutes(out.getMinutes() + n);
  return out;
}
function addMonths(date, n) {
  return new Date(date.getFullYear(), date.getMonth() + n, 1);
}
function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}
function startOfWeek(date, weekStartsOn = 0) {
  const day = startOfDay(date);
  return addDays(day, -((day.getDay() - weekStartsOn + 7) % 7));
}
function dayKey(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
function fromDayKey(key) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key ?? ""));
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return dayKey(date) === key ? date : null;
}
function sameDay(a, b) {
  return dayKey(a) === dayKey(b);
}
function daysBetween(a, b) {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 864e5);
}
function minutesOfDay(date) {
  return date.getHours() * 60 + date.getMinutes();
}
function atMinutes(date, minutes) {
  const out = startOfDay(date);
  out.setMinutes(minutes);
  return out;
}
function monthGrid(anchor, weekStartsOn = 0) {
  const first = startOfWeek(startOfMonth(anchor), weekStartsOn);
  return Array.from({ length: 42 }, (_, index) => addDays(first, index));
}
function viewDays(view, anchor, weekStartsOn = 0) {
  if (view === "month") return monthGrid(anchor, weekStartsOn);
  if (view === "week") {
    const first = startOfWeek(anchor, weekStartsOn);
    return Array.from({ length: 7 }, (_, index) => addDays(first, index));
  }
  return [startOfDay(anchor)];
}
function shiftAnchor(view, anchor, delta2) {
  if (view === "month") return addMonths(anchor, delta2);
  return addDays(startOfDay(anchor), delta2 * (view === "week" ? 7 : 1));
}
function touchesDay(start3, end3, day) {
  const from = startOfDay(day);
  const to = addDays(from, 1);
  const last = end3 && end3 > start3 ? end3 : new Date(start3.getTime() + 1);
  return start3 < to && last > from;
}

// ui/calendar/model.js
var DEFAULT_EVENT_MINUTES = 60;
function normalizeEvent(event) {
  const id = event?.id;
  if (typeof id !== "string" || id.trim() === "") throw new TypeError("Calendar event needs a string id");
  const start3 = toDate(event.start);
  if (!start3) throw new TypeError(`Calendar event ${id} has no valid start`);
  const end3 = event.end === void 0 || event.end === null ? null : toDate(event.end);
  if (end3 === null && event.end !== void 0 && event.end !== null) throw new TypeError(`Calendar event ${id} has an invalid end`);
  return {
    id,
    start: start3,
    end: end3 && end3 > start3 ? end3 : null,
    allDay: event.allDay === true,
    title: String(event.title ?? id),
    tone: event.tone ? String(event.tone) : "",
    movable: event.movable !== false
  };
}
function normalizeEvents(events) {
  if (!Array.isArray(events)) throw new TypeError("Calendar events must be an array");
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const event of events.map(normalizeEvent)) {
    if (seen.has(event.id)) throw new TypeError(`Duplicate calendar event id: ${event.id}`);
    seen.add(event.id);
    out.push(event);
  }
  return out.sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
}
function eventById(cal, id) {
  return cal.state.events.find((event) => event.id === id) ?? null;
}
function endOf(event) {
  if (event.end) return event.end;
  return event.allDay ? addDays(startOfDay(event.start), 1) : addMinutes(event.start, DEFAULT_EVENT_MINUTES);
}
function isAllDayLike(event) {
  return event.allDay || dayKey(event.start) !== dayKey(addMinutes(endOf(event), -1));
}
function eventsByDay(events, days2) {
  const map2 = new Map(days2.map((day) => [dayKey(day), []]));
  for (const event of events) {
    for (const day of days2) if (touchesDay(event.start, endOf(event), day)) map2.get(dayKey(day)).push(event);
  }
  return map2;
}
function layoutLanes(events) {
  const ends = [];
  const placed2 = events.map((event) => {
    const start3 = minutesOfDay(event.start);
    const stop = Math.max(start3 + 15, start3 + (endOf(event) - event.start) / 6e4);
    let lane2 = ends.findIndex((end3) => end3 <= start3);
    if (lane2 === -1) lane2 = ends.length;
    ends[lane2] = stop;
    return { event, lane: lane2, start: start3, stop };
  });
  return { placed: placed2, lanes: Math.max(1, ends.length) };
}
function formattersFor(locale) {
  const make = (options) => new Intl.DateTimeFormat(locale, options);
  return {
    title: { month: make({ month: "long", year: "numeric" }), day: make({ weekday: "long", month: "long", day: "numeric", year: "numeric" }) },
    weekday: make({ weekday: "short" }),
    weekdayLong: make({ weekday: "long" }),
    dayNumber: make({ day: "numeric" }),
    dayHead: make({ weekday: "short", day: "numeric" }),
    full: make({ weekday: "long", month: "long", day: "numeric", year: "numeric" }),
    time: make({ hour: "numeric", minute: "2-digit" }),
    hour: make({ hour: "numeric" })
  };
}
function titleFor(view, days2, format) {
  if (view === "day") return format.title.day.format(days2[0]);
  if (view === "month") return format.title.month.format(days2[15]);
  const first = days2[0];
  const last = days2[days2.length - 1];
  return format.title.month.formatRange?.(first, last) ?? format.title.month.format(first);
}
function describeEvent(event, format) {
  if (isAllDayLike(event)) return `${event.title}, ${format.full.format(event.start)}, all day`;
  return `${event.title}, ${format.full.format(event.start)}, ${format.time.format(event.start)} to ${format.time.format(endOf(event))}`;
}

// ui/calendar/month.js
var CAL = "cloudcanvas-ui-calendar";
var MONTH_CHIPS = 3;
function eventChip(cal, event, { showTime }) {
  const { doc, format } = cal;
  const name = describeEvent(event, format);
  const chip = el(doc, "button", { className: `${CAL}-event`, attrs: {
    type: "button",
    "data-ui-id": event.id,
    "aria-label": name,
    title: name,
    tabindex: "-1",
    "data-tone": event.tone || null,
    "data-movable": event.movable ? "true" : null
  } });
  if (showTime && !isAllDayLike(event)) chip.append(el(doc, "span", { className: `${CAL}-event-time`, text: format.time.format(event.start) }));
  chip.append(el(doc, "span", { className: `${CAL}-event-title`, text: event.title }));
  if (cal.state.pending?.id === event.id) chip.classList.add("is-grabbed");
  markSelected(chip, event.id === cal.state.selectedId);
  return chip;
}
function weekdayRow(cal, days2) {
  const row = el(cal.doc, "div", { className: `${CAL}-weekdays`, attrs: { role: "row" } });
  for (const day of days2.slice(0, 7)) {
    row.append(el(cal.doc, "div", {
      className: `${CAL}-weekday`,
      text: cal.format.weekday.format(day),
      attrs: { role: "columnheader", "aria-label": cal.format.weekdayLong.format(day) }
    }));
  }
  return row;
}
function dayCell(cal, day, events) {
  const { doc, state, format } = cal;
  const key = dayKey(day);
  const cell = el(doc, "div", { className: `${CAL}-cell`, attrs: { role: "gridcell", "data-date": key } });
  cell.classList.toggle("is-outside", day.getMonth() !== state.anchor.getMonth());
  cell.classList.toggle("is-today", sameDay(day, state.now));
  const count = events.length ? `, ${events.length} event${events.length === 1 ? "" : "s"}` : "";
  cell.append(el(doc, "button", { className: `${CAL}-day`, text: format.dayNumber.format(day), attrs: {
    type: "button",
    "data-date": key,
    tabindex: "-1",
    "aria-label": `${format.full.format(day)}${count}`,
    "aria-current": sameDay(day, state.now) ? "date" : null
  } }));
  const list2 = el(doc, "div", { className: `${CAL}-events` });
  for (const event of events.slice(0, MONTH_CHIPS)) list2.append(eventChip(cal, event, { showTime: true }));
  if (events.length > MONTH_CHIPS) {
    list2.append(el(doc, "button", { className: `${CAL}-more`, text: `+${events.length - MONTH_CHIPS}`, attrs: {
      type: "button",
      "data-open-day": key,
      tabindex: "-1",
      "aria-label": `Show all ${events.length} events on ${format.full.format(day)}`
    } }));
  }
  cell.append(list2);
  return cell;
}
function renderMonth(cal, days2, events) {
  const grid = el(cal.doc, "div", { className: `${CAL}-month`, attrs: { role: "grid", "aria-label": cal.title } });
  grid.append(weekdayRow(cal, days2));
  const byDay = eventsByDay(events, days2);
  for (let week = 0; week < 6; week += 1) {
    const row = el(cal.doc, "div", { className: `${CAL}-week`, attrs: { role: "row" } });
    for (const day of days2.slice(week * 7, week * 7 + 7)) row.append(dayCell(cal, day, byDay.get(dayKey(day))));
    grid.append(row);
  }
  cal.body.replaceChildren(grid);
}

// ui/calendar/time.js
function head(cal, days2) {
  const row = el(cal.doc, "div", { className: `${CAL}-time-head` });
  row.append(el(cal.doc, "div", { className: `${CAL}-gutter` }));
  for (const day of days2) {
    const today = sameDay(day, cal.state.now);
    const button2 = el(cal.doc, "button", { className: `${CAL}-day-head`, text: cal.format.dayHead.format(day), attrs: {
      type: "button",
      "data-date": dayKey(day),
      tabindex: "-1",
      "aria-label": cal.format.full.format(day),
      "aria-current": today ? "date" : null
    } });
    button2.classList.toggle("is-today", today);
    row.append(button2);
  }
  return row;
}
function allDayStrip(cal, days2, byDay) {
  const row = el(cal.doc, "div", { className: `${CAL}-allday` });
  row.append(el(cal.doc, "div", { className: `${CAL}-gutter`, text: cal.labels.allDay }));
  for (const day of days2) {
    const cell = el(cal.doc, "div", { className: `${CAL}-allday-cell`, attrs: { "data-date": dayKey(day) } });
    for (const event of byDay.get(dayKey(day)).filter(isAllDayLike)) cell.append(eventChip(cal, event, { showTime: false }));
    row.append(cell);
  }
  return row;
}
function hourLabels(cal) {
  const column = el(cal.doc, "div", { className: `${CAL}-hours`, attrs: { "aria-hidden": "true" } });
  const base = new Date(2e3, 0, 1);
  for (let hour = cal.state.hours.start; hour < cal.state.hours.end; hour += 1) {
    base.setHours(hour, 0, 0, 0);
    column.append(el(cal.doc, "div", { className: `${CAL}-hour`, text: cal.format.hour.format(base) }));
  }
  return column;
}
function placeChip(cal, chip, slot, lanes2) {
  const from = cal.state.hours.start * 60;
  const to = cal.state.hours.end * 60;
  const top = Math.max(0, Math.min(to - from - 15, slot.start - from));
  const length = Math.max(15, Math.min(to, slot.stop) - Math.max(from, slot.start));
  chip.style.setProperty("--calendar-top", String(top));
  chip.style.setProperty("--calendar-length", String(length));
  chip.style.setProperty("--calendar-lane", String(slot.lane));
  chip.style.setProperty("--calendar-lanes", String(lanes2));
}
function dayColumn(cal, day, events) {
  const column = el(cal.doc, "div", { className: `${CAL}-column`, attrs: { "data-date": dayKey(day) } });
  column.classList.toggle("is-today", sameDay(day, cal.state.now));
  const timed = events.filter((event) => !isAllDayLike(event));
  const { placed: placed2, lanes: lanes2 } = layoutLanes(timed);
  for (const slot of placed2) {
    const chip = eventChip(cal, slot.event, { showTime: true });
    chip.classList.add(`${CAL}-timed`);
    if (slot.event.movable && typeof cal.callbacks.onMove === "function") chip.append(el(cal.doc, "span", { className: `${CAL}-event-handle`, attrs: { "aria-hidden": "true" } }));
    placeChip(cal, chip, slot, lanes2);
    column.append(chip);
  }
  return column;
}
function initialScroll(cal, scroller, grid, events, previous) {
  const key = `${cal.state.view}:${dayKey(cal.state.anchor)}`;
  if (cal.scrolledFor === key) {
    if (previous !== null) scroller.scrollTop = previous;
    return;
  }
  cal.scrolledFor = key;
  const hours = cal.state.hours.end - cal.state.hours.start;
  const hourHeight = grid.getBoundingClientRect().height / hours;
  if (!(hourHeight > 0)) return;
  const first = events.find((event) => !isAllDayLike(event));
  const target = Math.max(cal.state.hours.start, first ? first.start.getHours() : 8);
  scroller.scrollTop = (target - cal.state.hours.start) * hourHeight;
}
function renderTimeGrid(cal, days2, events) {
  const wrap2 = el(cal.doc, "div", { className: `${CAL}-time`, attrs: { role: "group", "aria-label": cal.title } });
  wrap2.style.setProperty("--calendar-days", String(days2.length));
  const byDay = eventsByDay(events, days2);
  const scroller = el(cal.doc, "div", { className: `${CAL}-scroller`, attrs: { tabindex: "0", role: "group", "aria-label": cal.labels.hours } });
  const grid = el(cal.doc, "div", { className: `${CAL}-time-grid` });
  grid.style.setProperty("--calendar-hours", String(cal.state.hours.end - cal.state.hours.start));
  grid.append(hourLabels(cal), ...days2.map((day) => dayColumn(cal, day, byDay.get(dayKey(day)))));
  scroller.append(grid);
  wrap2.append(head(cal, days2), allDayStrip(cal, days2, byDay), scroller);
  const previous = cal.body.querySelector(`.${CAL}-scroller`)?.scrollTop ?? null;
  cal.body.replaceChildren(wrap2);
  initialScroll(cal, scroller, grid, events, previous);
}
function minutesAt(cal, column, clientY, { slot = false, edge = false } = {}) {
  const rect = column.getBoundingClientRect();
  const hours = cal.state.hours.end - cal.state.hours.start;
  if (!(rect.height > 0)) return null;
  const raw = cal.state.hours.start * 60 + (clientY - rect.top) / rect.height * hours * 60;
  const snap = cal.state.snap;
  const snapped = (slot ? Math.floor(raw / snap) : Math.round(raw / snap)) * snap;
  const last = cal.state.hours.end * 60 - (edge ? 0 : snap);
  return Math.max(cal.state.hours.start * 60, Math.min(last, snapped));
}

// ui/draw-keys.js
function isDrawKey(event) {
  return (event.key === "n" || event.key === "N") && !event.ctrlKey && !event.metaKey && !event.altKey;
}
function asSentence(line) {
  return `${line.split(" · ").join(", ")}.`;
}
function cancelOnLeave(life, container, { active, cancel }) {
  life.on(container, "pointerdown", () => {
    if (active()) cancel();
  }, { capture: true });
  life.on(container, "focusout", () => {
    if (!active()) return;
    life.later(() => {
      if (active() && !container.contains(container.ownerDocument.activeElement)) cancel();
    }, 0);
  });
}

// ui/calendar/more.js
var PLACE = Object.freeze(["--calendar-top", "--calendar-lane", "--calendar-lanes", "--calendar-length"]);
function chipOf(cal, id) {
  return Array.from(cal.body.querySelectorAll(`.${CAL}-event`)).find((chip) => chip.getAttribute("data-ui-id") === id) ?? null;
}
function placeInList(button2, chip) {
  const row = Array.from(chip.parentElement.children).filter((node2) => node2 !== button2).indexOf(chip) + 1;
  button2.style.setProperty("grid-row", `${row} / ${row + 1}`);
  for (const name of PLACE) button2.style.removeProperty(name);
}
function placeInColumn(button2, chip) {
  button2.style.removeProperty("grid-row");
  for (const name of PLACE) button2.style.setProperty(name, chip.style.getPropertyValue(name));
}
var PRESS_MS = 400;
function dropMore(cal, chip) {
  const held = cal.more !== void 0 && cal.doc.activeElement === cal.more;
  cal.more?.remove();
  chip?.classList.remove("is-holding-more");
  if (held) chip?.focus({ preventScroll: true });
}
function syncMore(cal) {
  const { state } = cal;
  const taken = typeof cal.callbacks.onMenu === "function" && !state.pending && !state.creating;
  const chip = taken && state.selectedId !== null ? chipOf(cal, state.selectedId) : null;
  if (cal.pressing && chip) return;
  for (const node2 of cal.body.querySelectorAll(".is-holding-more")) if (node2 !== chip) node2.classList.remove("is-holding-more");
  cal.crowded = false;
  if (!chip) {
    dropMore(cal, null);
    return;
  }
  cal.more ??= moreButton(cal.doc, `${CAL}-more-actions`);
  nameMore(cal.more, cal.labels.more, state.events.find((event) => event.id === state.selectedId)?.title ?? "");
  cal.more.setAttribute("data-more-for", state.selectedId);
  const timed = chip.classList.contains(`${CAL}-timed`);
  cal.more.classList.toggle("is-timed", timed);
  if (cal.more.previousElementSibling !== chip) chip.after(cal.more);
  (timed ? placeInColumn : placeInList)(cal.more, chip);
  cal.crowded = !roomForMore(chip.getBoundingClientRect().width, cal.more.getBoundingClientRect().width);
  if (cal.crowded) dropMore(cal, chip);
  else chip.classList.add("is-holding-more");
}
function pressMore(cal, target) {
  if (!isMore(target)) return false;
  const button2 = target.closest(`.${MORE_CLASS}`);
  cal.callbacks.onMenu?.(button2.getAttribute("data-more-for"), belowMore(button2));
  return true;
}
function bindMore(cal) {
  const end3 = () => {
    if (!cal.pressing) return;
    cal.pressing = false;
    syncMore(cal);
  };
  cal.life.on(cal.body, "pointerdown", () => {
    cal.pressing = true;
  }, { capture: true });
  cal.life.on(cal.body, "click", end3);
  cal.life.on(cal.body, "pointerup", () => cal.life.later(end3, PRESS_MS));
  cal.life.on(cal.body, "pointercancel", end3);
}

// ui/calendar/resize.js
var EDGE3 = `.${CAL}-event-handle`;
var CHIP2 = `.${CAL}-event`;
function resizable(cal, event) {
  return Boolean(event) && event.movable && cal.state.view !== "month" && !isAllDayLike(event) && typeof cal.callbacks.onMove === "function";
}
function endAt(cal, event, minutes) {
  const least = minutesOfDay(event.start) + cal.state.snap;
  const end3 = atMinutes(event.start, Math.min(cal.state.hours.end * 60, Math.max(minutes, least)));
  return end3.getTime() === endOf(event).getTime() ? event.end : end3;
}
function startResize(cal, handle) {
  const event = eventById(cal, handle.closest(CHIP2).getAttribute("data-ui-id"));
  if (!resizable(cal, event)) return false;
  const times = { start: event.start, end: event.end, allDay: event.allDay };
  cal.state.pending = { id: event.id, keyboard: false, mode: "resize", original: times, times, offset: 0 };
  return true;
}
function moveEdge(cal, point) {
  const { pending } = cal.state;
  const event = eventById(cal, pending.id);
  const column = cal.body.querySelector(`.${CAL}-column[data-date="${dayKey(event.start)}"]`);
  const minutes = column ? minutesAt(cal, column, point.y, { edge: true }) : null;
  if (minutes === null) return;
  const end3 = endAt(cal, event, minutes);
  if ((end3?.getTime() ?? null) === (pending.times.end?.getTime() ?? null)) return;
  pending.times = { ...pending.times, end: end3 };
  cal.render();
}
function finishResize(cal, drop) {
  const { pending } = cal.state;
  cal.state.pending = null;
  const changed = (pending.times.end?.getTime() ?? null) !== (pending.original.end?.getTime() ?? null);
  if (drop && changed) {
    cal.callbacks.onMove(pending.id, { ...pending.times });
    cal.say(`${cal.labels.resized} ${describeEvent({ ...eventById(cal, pending.id), ...pending.times }, cal.format)}.`);
  }
  cal.render();
}
function resizeKey(cal, chip, event) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  const item = eventById(cal, chip.getAttribute("data-ui-id"));
  if (!event.altKey || !event.shiftKey || step === void 0 || !resizable(cal, item)) return false;
  event.preventDefault();
  const current = Math.round((endOf(item) - startOfDay(item.start)) / 6e4);
  const end3 = endAt(cal, item, current + step * cal.state.snap);
  if (!end3 || end3.getTime() === endOf(item).getTime()) return true;
  const times = { start: item.start, end: end3, allDay: item.allDay };
  cal.callbacks.onMove(item.id, times);
  cal.say(`${cal.labels.resized} ${describeEvent({ ...item, ...times }, cal.format)}.`);
  return true;
}
function bindResize(cal) {
  trackDrag(cal.life, cal.body, {
    selector: EDGE3,
    canStart: () => !cal.state.pending,
    onStart(handle) {
      startResize(cal, handle);
    },
    onMove(point) {
      if (cal.state.pending?.mode === "resize") moveEdge(cal, point);
    },
    onEnd(point) {
      if (cal.state.pending?.mode === "resize") finishResize(cal, point !== null);
    }
  });
}

// ui/calendar/hint.js
function eventVerbs(cal, event) {
  const { labels, callbacks: cb } = cal;
  const moves = event.movable && typeof cb.onMove === "function";
  return [
    cb.onActivate && labels.hintOpen,
    moves && labels.hintMove,
    resizable(cal, event) && labels.hintResize,
    resizable(cal, event) && labels.hintKeys,
    cb.onMenu && (cal.crowded ? labels.hintMoreHeld : labels.hintMore)
  ];
}
function startVerbs(cal) {
  const add = cal.state.view === "month" ? cal.labels.hintCreateDays : cal.labels.hintCreate;
  return [cal.labels.hintNone, cal.callbacks.onPick && add, cal.callbacks.onMenu && cal.labels.hintMore, cal.callbacks.onPick && cal.labels.hintDraw];
}
function drawingHint(cal, { kind, anchor }) {
  const { labels } = cal;
  if (kind === "days") return anchor === null ? labels.hintDrawDays : labels.hintDrawDaysEnd;
  return anchor === null ? labels.hintDrawTime : labels.hintDrawTimeEnd;
}
function hintOf(cal) {
  if (cal.state.drawing) return drawingHint(cal, cal.state.drawing);
  const event = eventById(cal, cal.state.selectedId);
  const verbs = event ? eventVerbs(cal, event) : startVerbs(cal);
  return verbs.filter(Boolean).join(" · ");
}
function paint2(cal) {
  for (const chip of cal.body.querySelectorAll(`.${CAL}-event`)) markSelected(chip, chip.getAttribute("data-ui-id") === cal.state.selectedId);
  syncMore(cal);
  const hint = hintOf(cal);
  writeText(cal.hintText, hint);
  cal.hint.hidden = hint === "";
}
function select(cal, id) {
  if (cal.state.selectedId === id) return;
  cal.state.selectedId = id;
  paint2(cal);
}

// ui/calendar/draw.js
var START_HOUR = 8;
var kindOf2 = (cal) => cal.state.view === "month" ? "days" : "time";
function slots(cal) {
  const { at, anchor } = cal.state.drawing;
  const from = Math.min(at, anchor ?? at);
  return { from, to: Math.min(cal.state.hours.end * 60, Math.max(at, anchor ?? at) + cal.state.snap) };
}
function days(cal) {
  const here = dayKey(cal.state.focusDate);
  return [cal.state.drawing.anchor ?? here, here].sort();
}
function words(cal, { day = false } = {}) {
  const { format } = cal;
  if (cal.state.drawing.kind === "days") {
    const [first, last] = days(cal).map(fromDayKey);
    return first.getTime() === last.getTime() ? format.full.format(first) : `${format.full.format(first)} to ${format.full.format(last)}`;
  }
  const { from, to } = slots(cal);
  const { at, anchor } = cal.state.drawing;
  const time = (minutes) => format.time.format(atMinutes(cal.state.focusDate, minutes));
  const when = anchor === null ? time(at) : `${time(from)} to ${time(to)}`;
  return day ? `${format.full.format(cal.state.focusDate)}, ${when}` : when;
}
function firstShownSlot(cal) {
  const { hours, snap } = cal.state;
  const scroller = cal.body.querySelector(`.${CAL}-scroller`);
  const height = scroller?.querySelector(`.${CAL}-time-grid`)?.getBoundingClientRect().height ?? 0;
  const minutes = height > 0 ? hours.start * 60 + scroller.scrollTop / height * (hours.end - hours.start) * 60 : START_HOUR * 60;
  return clamp(Math.ceil(minutes / snap) * snap, hours.start * 60, hours.end * 60 - snap);
}
function keepInView(cal) {
  const scroller = cal.body.querySelector(`.${CAL}-scroller`);
  const height = scroller?.querySelector(`.${CAL}-time-grid`)?.getBoundingClientRect().height ?? 0;
  const shown = scroller?.clientHeight || 0;
  if (!(height > 0) || !(shown > 0)) return;
  const perMinute = height / ((cal.state.hours.end - cal.state.hours.start) * 60);
  const top = (cal.state.drawing.at - cal.state.hours.start * 60) * perMinute;
  const bottom = top + cal.state.snap * perMinute;
  if (top < scroller.scrollTop) scroller.scrollTop = top;
  else if (bottom > scroller.scrollTop + shown) scroller.scrollTop = bottom - shown;
}
function placeBand(cal) {
  cal.drawBand?.remove();
  const key = dayKey(cal.state.focusDate);
  const column = Array.from(cal.body.querySelectorAll(`.${CAL}-column`)).find((node2) => node2.getAttribute("data-date") === key);
  if (!column) return;
  const { from, to } = slots(cal);
  const band2 = el(cal.doc, "div", { className: `${CAL}-draft is-keyboard`, attrs: { "aria-hidden": "true" } });
  band2.style.setProperty("--calendar-top", String(from - cal.state.hours.start * 60));
  band2.style.setProperty("--calendar-length", String(to - from));
  const time = (minutes) => cal.format.time.format(atMinutes(cal.state.focusDate, minutes));
  band2.textContent = `${time(from)} – ${time(to)}`;
  column.append(band2);
  cal.drawBand = band2;
}
function lightDays(cal, range) {
  const [first, last] = range ?? ["", ""];
  for (const cell of cal.body.querySelectorAll(`.${CAL}-cell`)) {
    const day = cell.getAttribute("data-date");
    cell.classList.toggle("is-range", range !== null && day >= first && day <= last);
  }
}
function paintDraw(cal) {
  const drawing = cal.state.drawing;
  if (!drawing) return;
  if (drawing.kind !== kindOf2(cal)) {
    cancelDraw(cal);
    return;
  }
  if (drawing.kind === "days") lightDays(cal, days(cal));
  else placeBand(cal);
}
function end(cal) {
  cal.drawBand?.remove();
  cal.drawBand = null;
  lightDays(cal, null);
  cal.state.drawing = null;
  paint2(cal);
}
function cancelDraw(cal) {
  if (!cal.state.drawing) return;
  end(cal);
  cal.say(cal.labels.drawCancelled);
}
function startDraw(cal, day) {
  if (typeof cal.callbacks.onPick !== "function" || cal.state.pending || cal.state.creating) return false;
  cal.state.focusDate = fromDayKey(day.getAttribute("data-date")) ?? cal.state.focusDate;
  const kind = kindOf2(cal);
  cal.state.drawing = { kind, at: kind === "time" ? firstShownSlot(cal) : null, anchor: null };
  paintDraw(cal);
  if (kind === "time") keepInView(cal);
  paint2(cal);
  const when = kind === "time" ? words(cal, { day: true }) : words(cal);
  cal.say(`${cal.labels.drawStart.replace("{when}", when)} ${asSentence(hintOf(cal))}`);
  return true;
}
function sayDraw(cal) {
  if (cal.state.drawing) cal.say(words(cal, { day: cal.state.drawing.kind === "time" }));
}
function anchorOrAdd(cal) {
  const drawing = cal.state.drawing;
  if (drawing.anchor === null) {
    drawing.anchor = drawing.kind === "time" ? drawing.at : dayKey(cal.state.focusDate);
    paint2(cal);
    const start3 = drawing.kind === "time" ? cal.format.time.format(atMinutes(cal.state.focusDate, drawing.at)) : words(cal);
    cal.say(`${cal.labels.drawAnchor.replace("{when}", start3)} ${asSentence(hintOf(cal))}`);
    return;
  }
  const said = cal.labels.drawn.replace("{range}", words(cal, { day: true }));
  const range = drawing.kind === "days" ? daysRange(days(cal)) : timeRange(cal);
  end(cal);
  cal.callbacks.onPick(range);
  cal.say(said);
}
var daysRange = ([first, last]) => ({ date: first, start: fromDayKey(first), end: addDays(fromDayKey(last), 1), allDay: true });
function timeRange(cal) {
  const { from, to } = slots(cal);
  return { date: dayKey(cal.state.focusDate), start: atMinutes(cal.state.focusDate, from), end: atMinutes(cal.state.focusDate, to) };
}
function stepSlot(cal, step) {
  const { hours, snap } = cal.state;
  cal.state.drawing.at = clamp(cal.state.drawing.at + step * snap, hours.start * 60, hours.end * 60 - snap);
  placeBand(cal);
  keepInView(cal);
  cal.say(words(cal));
}
var DAY_KEYS = /* @__PURE__ */ new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"]);
function drawKey(cal, event) {
  const drawing = cal.state.drawing;
  const slot = drawing.kind === "time" ? { ArrowUp: -1, ArrowDown: 1 }[event.key] : void 0;
  if ((event.key === " " || event.key === "Enter") && event.repeat) {
    event.preventDefault();
    return true;
  }
  if (slot !== void 0) stepSlot(cal, slot);
  else if (DAY_KEYS.has(event.key)) {
    if (drawing.kind === "days" || drawing.anchor === null) return false;
  } else if (event.key === " " || event.key === "Enter") {
    cal.spaceTaken = event.key === " ";
    anchorOrAdd(cal);
  } else if (event.key === "Escape" || event.key === "Tab") cancelDraw(cal);
  else return true;
  if (event.key !== "Tab") event.preventDefault();
  return true;
}
function bindDraw(cal) {
  cancelOnLeave(cal.life, cal.body, { active: () => cal.state.drawing !== null, cancel: () => cancelDraw(cal) });
}

// ui/calendar/range.js
var COLUMN = `.${CAL}-column`;
var CELL = `.${CAL}-cell, .${CAL}-allday-cell`;
function empty(item, target) {
  return target === item || item.matches(CELL) && target.classList.contains(`${CAL}-events`);
}
function startSpan(cal, column, point) {
  const from = minutesAt(cal, column, point.y, { slot: true });
  if (from === null) return null;
  const band2 = el(cal.doc, "div", { className: `${CAL}-draft`, attrs: { "aria-hidden": "true" } });
  column.append(band2);
  return { kind: "time", column, band: band2, from, date: column.getAttribute("data-date"), range: null };
}
function drawSpan(cal, creating, point) {
  const here = minutesAt(cal, creating.column, point.y, { slot: true });
  if (here === null) return;
  const start3 = Math.min(creating.from, here);
  const end3 = Math.min(cal.state.hours.end * 60, Math.max(creating.from, here) + cal.state.snap);
  const { band: band2 } = creating;
  band2.style.setProperty("--calendar-top", String(start3 - cal.state.hours.start * 60));
  band2.style.setProperty("--calendar-length", String(end3 - start3));
  const day = fromDayKey(creating.date);
  band2.textContent = `${cal.format.time.format(atMinutes(day, start3))} – ${cal.format.time.format(atMinutes(day, end3))}`;
  creating.range = { date: creating.date, start: atMinutes(day, start3), end: atMinutes(day, end3) };
}
function startDays(cal, cell) {
  const key = cell.getAttribute("data-date");
  return { kind: "days", from: key, range: null, lit: [] };
}
function drawDays(cal, creating, point) {
  const key = cal.doc.elementFromPoint?.(point.x, point.y)?.closest?.("[data-date]")?.getAttribute("data-date") ?? creating.from;
  const [first, last] = [creating.from, key].sort();
  for (const node2 of cal.body.querySelectorAll(`${CELL}`)) {
    const day = node2.getAttribute("data-date");
    node2.classList.toggle("is-range", day >= first && day <= last);
  }
  creating.range = { date: first, start: fromDayKey(first), end: addDays(fromDayKey(last), 1), allDay: true };
}
function endRange(cal, point) {
  const creating = cal.state.creating;
  cal.state.creating = null;
  creating.band?.remove();
  for (const node2 of cal.body.querySelectorAll(".is-range")) node2.classList.remove("is-range");
  if (point !== null && creating.range) cal.callbacks.onPick({ ...creating.range });
  cal.render();
}
function bindRange(cal) {
  trackDrag(cal.life, cal.body, {
    selector: `${COLUMN}, ${CELL}`,
    canStart: (item, event) => typeof cal.callbacks.onPick === "function" && !cal.state.pending && empty(item, event.target),
    onStart(item, point) {
      cal.state.creating = item.matches(COLUMN) ? startSpan(cal, item, point) : startDays(cal, item);
    },
    onMove(point) {
      const creating = cal.state.creating;
      if (!creating) return;
      if (creating.kind === "time") drawSpan(cal, creating, point);
      else drawDays(cal, creating, point);
    },
    onEnd(point) {
      if (cal.state.creating) endRange(cal, point);
    }
  });
}

// ui/calendar/interact.js
var CHIP3 = `.${CAL}-event`;
var DAY = `.${CAL}-day, .${CAL}-day-head`;
function pick2(cal, key, start3) {
  const date = fromDayKey(key);
  if (!date) return;
  cal.state.focusDate = date;
  cal.callbacks.onPick?.(start3 ? { date: key, start: start3 } : { date: key });
}
function onClick(cal, event) {
  if (cal.state.pending) return;
  const target = event.target;
  if (pressMore(cal, target)) return;
  const chip = target.closest?.(CHIP3);
  if (chip) {
    select(cal, chip.getAttribute("data-ui-id"));
    cal.callbacks.onActivate?.(chip.getAttribute("data-ui-id"));
    return;
  }
  const more = target.closest?.(`.${CAL}-more`);
  if (more && cal.state.views.includes("day")) {
    cal.navigate("day", fromDayKey(more.getAttribute("data-open-day")), { focus: true });
    return;
  }
  const day = target.closest?.(DAY);
  if (day) {
    pick2(cal, day.getAttribute("data-date"));
    return;
  }
  const column = target.closest?.(`.${CAL}-column`);
  if (column && target === column) {
    const minutes = minutesAt(cal, column, event.clientY);
    const key = column.getAttribute("data-date");
    pick2(cal, key, minutes === null ? void 0 : atMinutes(fromDayKey(key), minutes));
    return;
  }
  const cell = target.closest?.(`.${CAL}-cell, .${CAL}-allday-cell`);
  if (cell && (target === cell || target.classList.contains(`${CAL}-events`))) pick2(cal, cell.getAttribute("data-date"));
}
function dayTarget(cal, key) {
  const { view, focusDate, weekStartsOn } = cal.state;
  const steps = view === "month" ? { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } : { ArrowLeft: -1, ArrowRight: 1 };
  if (Object.hasOwn(steps, key)) return addDays(focusDate, steps[key]);
  if (key === "Home") return startOfWeek(focusDate, weekStartsOn);
  if (key === "End") return addDays(startOfWeek(focusDate, weekStartsOn), 6);
  if (key !== "PageUp" && key !== "PageDown") return null;
  const shifted = shiftAnchor(view, focusDate, key === "PageUp" ? -1 : 1);
  if (view !== "month") return shifted;
  const lastDay = new Date(shifted.getFullYear(), shifted.getMonth() + 1, 0).getDate();
  return new Date(shifted.getFullYear(), shifted.getMonth(), Math.min(focusDate.getDate(), lastDay));
}
function focusDay(cal, date) {
  const visible = viewDays(cal.state.view, cal.state.anchor, cal.state.weekStartsOn).some((day) => sameDay(day, date));
  if (!visible) {
    cal.navigate(cal.state.view, date, { focus: true });
    return;
  }
  cal.state.focusDate = date;
  cal.focusAfter = { day: true };
  cal.render();
}
function follow2(cal, date) {
  const visible = viewDays(cal.state.view, cal.state.anchor, cal.state.weekStartsOn).some((day) => sameDay(day, date));
  cal.focusAfter = { eventId: cal.state.pending.id };
  if (visible) {
    cal.render();
    return;
  }
  cal.navigate(cal.state.view, date, { focus: false });
  cal.focusAfter = null;
}
function shiftTimes(times, { days: days2 = 0, minutes = 0 }) {
  const move3 = (date) => date ? addMinutes(addDays(date, days2), minutes) : null;
  return { ...times, start: move3(times.start), end: move3(times.end) };
}
function startGrab2(cal, chip, keyboard) {
  const event = eventById(cal, chip.getAttribute("data-ui-id"));
  if (!event?.movable) return false;
  const times = { start: event.start, end: event.end, allDay: event.allDay };
  cal.state.pending = { id: event.id, keyboard, original: times, times, offset: 0 };
  if (keyboard) cal.say(`Picked up ${event.title}. Arrow keys move it, Space drops it, Escape cancels.`);
  return true;
}
function finishGrab(cal, drop) {
  const pending = cal.state.pending;
  cal.state.pending = null;
  cal.focusAfter = pending.keyboard ? { eventId: pending.id } : null;
  const moved = pending.times.start.getTime() !== pending.original.start.getTime();
  if (drop && moved) {
    cal.callbacks.onMove?.(pending.id, { ...pending.times });
    cal.say(`Moved to ${describeEvent({ ...eventById(cal, pending.id), ...pending.times }, cal.format)}.`);
  } else if (pending.keyboard) {
    cal.say(drop ? "Not moved." : "Move cancelled.");
  }
  cal.render();
}
function grabKey(cal, event) {
  const pending = cal.state.pending;
  const timed = cal.state.view !== "month" && !isAllDayLike({ ...eventById(cal, pending.id), ...pending.times });
  const vertical = cal.state.view === "month" ? { days: 7 } : timed ? { minutes: cal.state.snap } : null;
  const moves = { ArrowLeft: { days: -1 }, ArrowRight: { days: 1 } };
  if (vertical) {
    moves.ArrowDown = vertical;
    moves.ArrowUp = { days: -(vertical.days ?? 0), minutes: -(vertical.minutes ?? 0) };
  }
  if (event.key === " " || event.key === "Enter") finishGrab(cal, true);
  else if (event.key === "Escape" || event.key === "Tab") finishGrab(cal, false);
  else if (Object.hasOwn(moves, event.key)) {
    pending.times = shiftTimes(pending.times, moves[event.key]);
    follow2(cal, pending.times.start);
    cal.say(describeEvent({ ...eventById(cal, pending.id), ...pending.times }, cal.format));
  } else return;
  if (event.key !== "Tab") event.preventDefault();
}
function onKeyDown2(cal, event) {
  if (event.repeat && (event.key === " " || event.key === "Enter") && event.target.closest?.(CHIP3)) {
    event.preventDefault();
    return;
  }
  if (cal.state.pending?.keyboard) {
    grabKey(cal, event);
    return;
  }
  if (cal.state.drawing && drawKey(cal, event)) return;
  const chip = event.target.closest?.(CHIP3);
  if (chip && (resizeKey(cal, chip, event) || menuKey(cal, chip, event))) return;
  if (chip && event.key === " ") {
    event.preventDefault();
    if (startGrab2(cal, chip, true)) {
      cal.focusAfter = { eventId: cal.state.pending.id };
      cal.render();
    } else cal.say("This event cannot be moved.");
    return;
  }
  const day = event.target.closest?.(DAY);
  if (!day) return;
  if (!cal.state.drawing && isDrawKey(event) && startDraw(cal, day)) {
    event.preventDefault();
    return;
  }
  cal.state.focusDate = fromDayKey(day.getAttribute("data-date")) ?? cal.state.focusDate;
  const target = dayTarget(cal, event.key);
  if (!target) return;
  event.preventDefault();
  focusDay(cal, target);
  sayDraw(cal);
}
function dropTimes(cal, point) {
  const hit = cal.doc.elementFromPoint?.(point.x, point.y);
  const pending = cal.state.pending;
  const dated = hit?.closest?.("[data-date]");
  if (!dated || !cal.body.contains(dated)) return null;
  const date = fromDayKey(dated.getAttribute("data-date"));
  const original = pending.original;
  let start3 = addDays(original.start, daysBetween(original.start, date));
  const column = hit.closest(`.${CAL}-column`);
  if (column && !isAllDayLike({ ...eventById(cal, pending.id), ...original })) {
    const minutes = minutesAt(cal, column, point.y);
    if (minutes !== null) start3 = atMinutes(date, Math.max(0, minutes - pending.offset));
  }
  const end3 = original.end ? new Date(start3.getTime() + (original.end - original.start)) : null;
  return { ...original, start: start3, end: end3 };
}
function bindDrag2(cal) {
  trackDrag(cal.life, cal.body, {
    selector: `${CHIP3}[data-movable]`,
    canStart: (chip, event) => !cal.state.pending && !event.target.closest?.(`.${CAL}-event-handle`),
    onStart(chip, point) {
      if (!startGrab2(cal, chip, false)) return;
      const column = chip.closest(`.${CAL}-column`);
      const grabbed = column ? minutesAt(cal, column, point.y) : null;
      cal.state.pending.offset = grabbed === null ? 0 : grabbed - minutesOfDay(cal.state.pending.original.start);
      chip.classList.add("is-grabbed");
    },
    onMove(point) {
      const next = cal.state.pending && dropTimes(cal, point);
      if (!next || next.start.getTime() === cal.state.pending.times.start.getTime()) return;
      cal.state.pending.times = next;
      cal.render();
    },
    onEnd(point) {
      if (cal.state.pending) finishGrab(cal, point !== null);
    }
  });
}
function menuKey(cal, chip, event) {
  if (typeof cal.callbacks.onMenu !== "function" || !(event.key === "ContextMenu" || event.key === "F10" && event.shiftKey)) return false;
  event.preventDefault();
  const rect = chip.getBoundingClientRect();
  cal.callbacks.onMenu(chip.getAttribute("data-ui-id"), { x: rect.left, y: rect.bottom });
  return true;
}
function onContextMenu(cal, event) {
  const chip = event.target.closest?.(CHIP3);
  if (!chip || typeof cal.callbacks.onMenu !== "function") return;
  event.preventDefault();
  cal.callbacks.onMenu(chip.getAttribute("data-ui-id"), { x: event.clientX, y: event.clientY });
}
function onFocusIn(cal, event) {
  const chip = event.target.closest?.(CHIP3);
  if (chip && !cal.drawing && !cal.state.pending) select(cal, chip.getAttribute("data-ui-id"));
}
function bindCalendar(cal) {
  cal.life.on(cal.body, "click", (event) => onClick(cal, event));
  cal.life.on(cal.body, "keydown", (event) => onKeyDown2(cal, event));
  cal.life.on(cal.body, "contextmenu", (event) => onContextMenu(cal, event));
  cal.life.on(cal.body, "focusin", (event) => onFocusIn(cal, event));
  cal.life.on(cal.body, "keyup", (event) => {
    if (event.key === " " && (event.target.closest?.(CHIP3) || cal.spaceTaken)) event.preventDefault();
    if (event.key === " ") cal.spaceTaken = false;
  });
  bindDraw(cal);
  bindDrag2(cal);
  bindResize(cal);
  bindRange(cal);
  bindMore(cal);
}

// ui/calendar/calendar.js
var CALENDAR_LABELS = /* @__PURE__ */ Object.freeze({
  previous: "Previous",
  next: "Next",
  today: "Today",
  allDay: "All day",
  views: "View",
  month: "Month",
  week: "Week",
  day: "Day",
  hours: "Hours",
  resized: "Now",
  hintNone: "Select an event to see what it can do",
  hintCreate: "drag across empty slots to add one",
  hintCreateDays: "drag across days to add one",
  hintOpen: "Enter opens",
  hintMove: "drag to move",
  hintResize: "drag the bottom edge to resize",
  hintKeys: "Alt+Shift+Up or Down resizes",
  hintDraw: "N on a day draws one",
  hintMore: "Shift+F10 or right-click for more",
  hintMoreHeld: MORE_HELD_WORDS,
  more: MORE_WORDS,
  hintDrawTime: "Up and Down move the time · Left and Right the day · Enter or Space starts the range · Escape cancels",
  hintDrawTimeEnd: "Up and Down set the end · Enter or Space adds the range · Escape cancels",
  hintDrawDays: "The arrows move the day · Enter or Space starts the range · Escape cancels",
  hintDrawDaysEnd: "The arrows set the end · Enter or Space adds the range · Escape cancels",
  drawStart: "Drawing a range: {when}.",
  drawAnchor: "Starts {when}.",
  drawn: "Range drawn: {range}.",
  drawCancelled: "No range drawn."
});
function toolbar(cal) {
  const { doc, labels, life } = cal;
  const bar = el(doc, "div", { className: `${CAL}-toolbar` });
  const nav = el(doc, "div", { className: `${CAL}-nav` });
  nav.append(
    button(doc, { className: `${CAL}-prev`, label: "‹", ariaLabel: labels.previous, signal: life.signal, onClick: () => cal.shift(-1) }),
    button(doc, { className: `${CAL}-today`, label: labels.today, signal: life.signal, onClick: () => cal.navigate(cal.state.view, startOfDay(/* @__PURE__ */ new Date()), { focus: false }) }),
    button(doc, { className: `${CAL}-next`, label: "›", ariaLabel: labels.next, signal: life.signal, onClick: () => cal.shift(1) })
  );
  const title = el(doc, "h2", { className: `${CAL}-title`, attrs: { "aria-live": "polite" } });
  cal.titleText = textNode(doc, title);
  cal.viewGroup = el(doc, "div", { className: `${CAL}-views`, attrs: { role: "group", "aria-label": labels.views } });
  bar.append(nav, title, cal.viewGroup);
  return bar;
}
function writeViews(cal) {
  const { views } = cal.state;
  const group = cal.viewGroup;
  const stands = Array.from(group.children, (node2) => node2.getAttribute("data-view")).join() === views.join();
  const held = !stands && group.contains(cal.doc.activeElement) ? cal.doc.activeElement.getAttribute("data-view") : null;
  if (!stands) {
    group.replaceChildren(...views.map((view) => button(cal.doc, {
      className: `${CAL}-view`,
      label: "",
      signal: cal.life.signal,
      attrs: { "data-view": view },
      onClick: () => cal.navigate(view, cal.state.focusDate, { focus: false })
    })));
  }
  for (const node2 of group.children) {
    const view = node2.getAttribute("data-view");
    writeText(node2.firstChild, cal.labels[view] ?? view);
    node2.setAttribute("aria-pressed", String(view === cal.state.view));
    if (view === held) node2.focus({ preventScroll: true });
  }
}
function writeTabStops(cal) {
  const key = dayKey(cal.state.focusDate);
  const days2 = Array.from(cal.body.querySelectorAll(`.${CAL}-day, .${CAL}-day-head`));
  const target = days2.find((node2) => node2.getAttribute("data-date") === key) ?? days2.find((node2) => !node2.closest(".is-outside")) ?? days2[0];
  for (const node2 of days2) node2.setAttribute("tabindex", node2 === target ? "0" : "-1");
  const focusKey = target?.getAttribute("data-date");
  for (const node2 of cal.body.querySelectorAll(`.${CAL}-event, .${CAL}-more`)) {
    node2.setAttribute("tabindex", node2.closest("[data-date]")?.getAttribute("data-date") === focusKey ? "0" : "-1");
  }
}
function heldFocus(cal) {
  const held = cal.doc.activeElement;
  if (!held || !cal.body.contains(held)) return null;
  if (held.matches(`.${CAL}-event`)) return { eventId: held.getAttribute("data-ui-id"), keep: true };
  if (held.matches(`.${CAL}-day, .${CAL}-day-head`)) return { day: true, keep: true };
  return held.matches(`.${CAL}-scroller`) ? { scroller: true, keep: true } : null;
}
function restoreFocus3(cal) {
  const want = cal.focusAfter;
  cal.focusAfter = null;
  if (!want) return;
  const options = want.keep ? { preventScroll: true } : void 0;
  if (want.scroller) {
    cal.body.querySelector(`.${CAL}-scroller`)?.focus(options);
    return;
  }
  const selector = want.eventId ? `.${CAL}-event` : `.${CAL}-day, .${CAL}-day-head`;
  const match = Array.from(cal.body.querySelectorAll(selector)).find((node2) => want.eventId ? node2.getAttribute("data-ui-id") === want.eventId : node2.getAttribute("data-date") === dayKey(cal.state.focusDate));
  if (match) {
    match.setAttribute("tabindex", "0");
    match.focus(options);
  }
}
function render5(cal) {
  const { state } = cal;
  if (cal.focusAfter === null) cal.focusAfter = heldFocus(cal);
  const heldMore = cal.more !== void 0 && cal.doc.activeElement === cal.more;
  const days2 = viewDays(state.view, state.anchor, state.weekStartsOn);
  if (!days2.some((day) => sameDay(day, state.focusDate))) state.focusDate = startOfDay(state.view === "month" ? state.anchor : days2[0]);
  cal.title = titleFor(state.view, days2, cal.format);
  writeText(cal.titleText, cal.title);
  writeViews(cal);
  const pending = state.pending;
  const events = pending ? state.events.map((event) => event.id === pending.id ? { ...event, ...pending.times } : event) : state.events;
  cal.root.setAttribute("data-view", state.view);
  if (state.view === "month") renderMonth(cal, days2, events);
  else renderTimeGrid(cal, days2, events);
  paintDraw(cal);
  writeTabStops(cal);
  cal.drawing = true;
  restoreFocus3(cal);
  cal.drawing = false;
  paint2(cal);
  if (heldMore) cal.more.focus({ preventScroll: true });
  return days2;
}
function applyModel(cal, model) {
  const { state } = cal;
  state.views = (Array.isArray(model.views) ? model.views : CALENDAR_VIEWS).filter((view) => CALENDAR_VIEWS.includes(view));
  if (state.views.length === 0) throw new TypeError("Calendar needs at least one of month, week, day");
  if (model.view !== cal.last.view && state.views.includes(model.view)) state.view = model.view;
  if (!state.views.includes(state.view)) state.view = state.views[0];
  const date = model.date === void 0 ? null : toDate(model.date);
  if (model.date !== void 0 && !date) throw new TypeError(`Calendar date is not a date: ${String(model.date)}`);
  if (date && dayKey(date) !== cal.last.date) {
    state.anchor = startOfDay(date);
    state.focusDate = state.anchor;
  }
  cal.last = { view: model.view, date: date ? dayKey(date) : cal.last.date, selectedId: cal.last.selectedId };
  state.events = normalizeEvents(model.events ?? []);
  const selectedId = model.selectedId ?? null;
  if (selectedId !== cal.last.selectedId) {
    cal.last.selectedId = selectedId;
    state.selectedId = selectedId;
  }
  state.weekStartsOn = Number.isInteger(model.weekStartsOn) ? (model.weekStartsOn % 7 + 7) % 7 : 0;
  state.now = toDate(model.now) ?? /* @__PURE__ */ new Date();
  state.snap = Number.isInteger(model.snapMinutes) && model.snapMinutes > 0 && model.snapMinutes <= 240 ? model.snapMinutes : 15;
  const start3 = Number.isInteger(model.hours?.start) ? clamp(model.hours.start, 0, 23) : 0;
  const end3 = Number.isInteger(model.hours?.end) ? clamp(model.hours.end, 1, 24) : 24;
  state.hours = end3 > start3 ? { start: start3, end: end3 } : { start: 0, end: 24 };
  if (model.locale !== state.locale || !cal.format) {
    state.locale = model.locale;
    cal.format = formattersFor(model.locale);
  }
  cal.root.setAttribute("aria-label", String(model.label ?? "Calendar"));
}
function createRecord(host, callbacks, labels) {
  const doc = documentOf(host);
  const life = createLife();
  const root = el(doc, "div", { className: CAL, attrs: { role: "region", [CONTROL_ATTR]: true } });
  const today = startOfDay(/* @__PURE__ */ new Date());
  const cal = {
    doc,
    life,
    root,
    callbacks,
    labels: { ...CALENDAR_LABELS, ...labels },
    format: null,
    last: {},
    focusAfter: null,
    state: { view: "month", anchor: today, focusDate: today, events: [], views: [...CALENDAR_VIEWS], pending: null, creating: null, drawing: null, selectedId: null }
  };
  root.append(toolbar(cal));
  cal.hint = el(doc, "p", { className: `${CAL}-hint` });
  cal.hintText = textNode(doc, cal.hint);
  root.append(cal.hint);
  cal.body = el(doc, "div", { className: `${CAL}-body` });
  root.append(cal.body);
  cal.region = createLiveRegion(root);
  cal.say = (text2) => say(cal.region, text2);
  cal.render = () => render5(cal);
  return cal;
}
function watchWidth2(cal) {
  const Observer = cal.doc.defaultView?.ResizeObserver;
  if (typeof Observer !== "function") return;
  const observer = new Observer(() => {
    if (!cal.life.dead && !cal.pressing && !cal.state.pending && !cal.state.creating) paint2(cal);
  });
  observer.observe(cal.body);
  cal.life.add(() => observer.disconnect());
}
function createCalendar(host, callbacks = {}) {
  const cal = createRecord(host, callbacks, callbacks.labels);
  injectUiStyles(cal.doc);
  cal.navigate = (view, date, { focus }) => {
    cal.state.view = view;
    cal.state.anchor = startOfDay(date);
    cal.state.focusDate = startOfDay(date);
    if (focus) cal.focusAfter = { day: true };
    const days2 = cal.render();
    callbacks.onNavigate?.({ view, date: dayKey(cal.state.anchor), start: days2[0], end: addDays(days2[days2.length - 1], 1) });
  };
  cal.shift = (delta2) => cal.navigate(cal.state.view, shiftAnchor(cal.state.view, cal.state.anchor, delta2), { focus: false });
  bindCalendar(cal);
  watchWidth2(cal);
  host.append(cal.root);
  return {
    update(model = {}) {
      if (cal.life.dead) return;
      applyModel(cal, model);
      if (!cal.state.pending && !cal.state.creating) cal.render();
    },
    /**
     * Make `date` the day the calendar keeps - its one tab stop, and the day a redraw gives the focus back to - and focus it; a
     * day not on show is navigated to first (`onNavigate`). False for what is not a date, and while an event is in hand.
     */
    focusDay(date) {
      const day = toDate(date);
      if (cal.life.dead || !day || cal.state.pending || cal.state.creating) return false;
      focusDay(cal, startOfDay(day));
      return true;
    },
    destroy() {
      if (cal.life.destroy()) cal.root.remove();
    }
  };
}

// ui/timeline/model.js
var TL = "cloudcanvas-ui-timeline";
var TIMELINE_SCALES = /* @__PURE__ */ Object.freeze({
  day: { perDay: 64, pad: 2 },
  week: { perDay: 20, pad: 7 },
  month: { perDay: 5, pad: 31 }
});
var DAY_MS = 864e5;
var STATUS_TONES = /* @__PURE__ */ Object.freeze(["success", "warning", "danger", "muted"]);
var SCALE_ORDER = /* @__PURE__ */ Object.freeze(["day", "week", "month"]);
function groupOf(item) {
  const { group } = item;
  if (group === null || typeof group !== "object") {
    const id2 = typeof item.groupId === "string" && item.groupId.trim() !== "" ? item.groupId : null;
    return { group: group ? String(group) : "", groupId: id2, collapsed: false };
  }
  const id = group.id ?? null;
  if (id !== null && (typeof id !== "string" || id.trim() === "")) throw new TypeError(`Timeline item ${item.id} has a group with an invalid id: ${String(id)}`);
  return { group: String(group.label ?? id ?? ""), groupId: id, collapsed: group.collapsed === true };
}
function statusOf(status) {
  const object = status !== null && typeof status === "object";
  const label = String((object ? status.label : status) ?? "");
  return { status: label, statusTone: object && STATUS_TONES.includes(status.tone) ? status.tone : "" };
}
function dependsOf(item) {
  const ids = Array.isArray(item.depends) ? item.depends.filter((id) => typeof id === "string" && id !== item.id) : [];
  return [...new Set(ids)];
}
function normalizeItem(item, id) {
  const start3 = toDate(item.start);
  if (!start3) throw new TypeError(`Timeline item ${id} has no valid start`);
  const end3 = item.end === void 0 || item.end === null ? null : toDate(item.end);
  if (item.end !== void 0 && item.end !== null && !end3) throw new TypeError(`Timeline item ${id} has an invalid end`);
  const progress = Number.isFinite(item.progress) ? Math.min(1, Math.max(0, item.progress)) : null;
  return {
    id,
    title: String(item.title ?? id),
    start: start3,
    end: end3 && end3 > start3 && item.milestone !== true ? end3 : null,
    ...groupOf(item),
    ...statusOf(item.status),
    depends: dependsOf(item),
    tone: item.tone ? String(item.tone) : "",
    progress,
    movable: item.movable !== false
  };
}
function normalizeItems(items) {
  if (!Array.isArray(items)) throw new TypeError("Timeline items must be an array");
  const seen = /* @__PURE__ */ new Set();
  return items.map((item) => {
    const id = item?.id;
    if (typeof id !== "string" || id.trim() === "" || seen.has(id)) throw new TypeError(`Invalid or duplicate timeline id: ${String(id)}`);
    seen.add(id);
    return normalizeItem(item, id);
  });
}
function domainFor(items, scale, now) {
  const { pad } = TIMELINE_SCALES[scale];
  let first = startOfDay(now);
  let last = startOfDay(now);
  for (const item of items) {
    if (item.start < first) first = startOfDay(item.start);
    const end3 = item.end ?? item.start;
    if (end3 > last) last = startOfDay(end3);
  }
  return { start: addDays(first, -pad), end: addDays(last, pad + 1) };
}
function daysIn(domain) {
  return Math.round((domain.end.getTime() - domain.start.getTime()) / DAY_MS);
}
function xOf(date, domain, scale) {
  return (date.getTime() - domain.start.getTime()) / DAY_MS * TIMELINE_SCALES[scale].perDay;
}
function widthOf(domain, scale) {
  return xOf(domain.end, domain, scale);
}
var MIN_BAR_PX = 20;
function barOf(item, domain, scale) {
  const left = xOf(item.start, domain, scale);
  if (!item.end) return { left, width: 0, point: true };
  const width = xOf(item.end, domain, scale) - left;
  return width < MIN_BAR_PX ? { left, width: MIN_BAR_PX, point: false, clamped: true } : { left, width, point: false };
}
function tickDates(domain, scale, weekStartsOn = 1) {
  const ticks = [];
  let date = scale === "month" ? startOfMonth(domain.start) : scale === "week" ? startOfWeek(domain.start, weekStartsOn) : domain.start;
  while (date < domain.end) {
    if (date >= domain.start) ticks.push(date);
    date = scale === "month" ? addMonths(date, 1) : addDays(date, scale === "week" ? 7 : 1);
  }
  return ticks;
}
function shiftItem(times, days2, mode = "move") {
  const how = mode === true ? "end" : mode === false ? "move" : mode;
  if (how === "end") {
    const end3 = addDays(times.end ?? times.start, days2);
    return { start: times.start, end: end3 > times.start ? end3 : times.end ?? null };
  }
  if (how === "start") {
    const start3 = addDays(times.start, days2);
    return times.end && start3 < times.end ? { start: start3, end: times.end } : { start: times.start, end: times.end ?? null };
  }
  return { start: addDays(times.start, days2), end: times.end ? addDays(times.end, days2) : null };
}
function dayAt(x, scale) {
  return Math.floor(x / TIMELINE_SCALES[scale].perDay);
}
function stepScale(scale, step) {
  const at = SCALE_ORDER.indexOf(scale) + step;
  return SCALE_ORDER[Math.max(0, Math.min(SCALE_ORDER.length - 1, at))];
}
function dateAt(x, domain, scale) {
  return new Date(domain.start.getTime() + x / TIMELINE_SCALES[scale].perDay * DAY_MS);
}

// ui/timeline/gutter.js
var GUTTER_MIN = 64;
var GUTTER_MAX = 480;
var GUTTER_STEP = 16;
var GUTTER_STEP_BIG = 64;
var GUTTER_DEFAULT = 160;
var TRACK_MIN = 96;
var HANDLE = `.${TL}-gutter-handle`;
function limitOf(tl) {
  const room = tl.sheet.clientWidth > 0 ? tl.sheet.clientWidth - TRACK_MIN : GUTTER_MAX;
  return Math.max(GUTTER_MIN, Math.min(GUTTER_MAX, room));
}
function widthNow(tl) {
  if (tl.state.gutter !== null) return tl.state.gutter;
  const measured = tl.gutterNode?.parentElement?.getBoundingClientRect().width ?? 0;
  return measured > 0 ? measured : GUTTER_DEFAULT;
}
function writeHandle(tl) {
  const node2 = tl.gutterNode;
  if (!node2) return;
  node2.setAttribute("aria-valuenow", String(Math.round(widthNow(tl))));
  node2.setAttribute("aria-valuemax", String(Math.round(limitOf(tl))));
}
function applyGutter(tl, px) {
  const width = Math.round(clamp(px, GUTTER_MIN, limitOf(tl)));
  tl.state.gutter = width;
  tl.root.style.setProperty("--timeline-gutter", `${width}px`);
  writeHandle(tl);
  tl.windowMoved?.();
  return width;
}
function gutterHandle(tl) {
  const handle = el(tl.doc, "div", { className: `${TL}-gutter-handle`, attrs: {
    role: "separator",
    "aria-orientation": "vertical",
    tabindex: "0",
    "aria-label": tl.labels.gutter,
    "aria-valuemin": GUTTER_MIN,
    title: tl.labels.gutter
  } });
  tl.gutterNode = handle;
  tl.root.setAttribute("data-can-gutter", "");
  writeHandle(tl);
  return handle;
}
function onKey5(tl, event) {
  const handle = event.target.closest?.(HANDLE);
  if (!handle) return;
  const step = event.shiftKey ? GUTTER_STEP_BIG : GUTTER_STEP;
  const to = { ArrowLeft: widthNow(tl) - step, ArrowRight: widthNow(tl) + step, Home: GUTTER_MIN, End: limitOf(tl) }[event.key];
  if (to === void 0) return;
  event.preventDefault();
  const before = widthNow(tl);
  const width = applyGutter(tl, to);
  if (width !== Math.round(before)) tl.callbacks.onGutter?.(width);
}
function bindGutter(tl) {
  let origin2 = null;
  trackDrag(tl.life, tl.sheet, {
    selector: HANDLE,
    onStart(handle, point) {
      origin2 = { x: point.x, width: widthNow(tl) };
      handle.classList.add("is-grabbed");
    },
    onMove(point) {
      if (origin2) applyGutter(tl, origin2.width + point.x - origin2.x);
    },
    onEnd(point) {
      tl.gutterNode?.classList.remove("is-grabbed");
      if (point === null && origin2) applyGutter(tl, origin2.width);
      else if (origin2) tl.callbacks.onGutter?.(widthNow(tl));
      origin2 = null;
    }
  });
  tl.life.on(tl.sheet, "keydown", (event) => onKey5(tl, event));
}

// ui/timeline/create.js
var TRACK = `.${TL}-track`;
function spanOf(tl, from, to) {
  const first = Math.min(from, to);
  const days2 = Math.abs(to - from) + 1;
  const start3 = addDays(tl.domain.start, first);
  return { start: start3, end: addDays(start3, days2), first, days: days2 };
}
function bandNode(tl, className = `${TL}-draft`) {
  const band2 = el(tl.doc, "div", { className, attrs: { "aria-hidden": "true" } });
  band2.append(el(tl.doc, "span", { className: `${TL}-draft-words` }));
  return band2;
}
function writeBand(tl, band2, span) {
  const perDay = TIMELINE_SCALES[tl.state.scale].perDay;
  band2.style.setProperty("--timeline-x", `${span.first * perDay}px`);
  band2.style.setProperty("--timeline-w", `${span.days * perDay}px`);
  const last = addDays(span.end, -1);
  band2.firstChild.textContent = span.days === 1 ? tl.format.format(span.start) : `${tl.format.format(span.start)} – ${tl.format.format(last)}`;
}
function dayUnder(tl, creating, point) {
  const day = dayAt(point.x - creating.track.getBoundingClientRect().left, tl.state.scale);
  return Math.min(daysIn(tl.domain) - 1, Math.max(0, day));
}
function drawBand(tl, creating, point) {
  const span = spanOf(tl, creating.from, dayUnder(tl, creating, point));
  writeBand(tl, creating.band, span);
  creating.span = span;
}
function endCreate(tl, point) {
  const creating = tl.state.creating;
  tl.state.creating = null;
  creating.band.remove();
  if (point !== null && creating.span) {
    tl.callbacks.onCreate({ groupId: creating.groupId, start: creating.span.start, end: creating.span.end });
  }
  tl.render();
}
function bindCreate(tl) {
  const follow4 = (point) => {
    if (tl.state.creating) drawBand(tl, tl.state.creating, point);
  };
  trackDrag(tl.life, tl.sheet, {
    selector: TRACK,
    canStart: (track, event) => typeof tl.callbacks.onCreate === "function" && !tl.state.pending && event.target === track,
    onStart(track, point) {
      const band2 = bandNode(tl);
      track.append(band2);
      tl.state.creating = { track, band: band2, groupId: track.getAttribute("data-group-id"), span: null, from: 0 };
      tl.state.creating.from = dayUnder(tl, tl.state.creating, point);
      tl.paint();
    },
    onMove(point) {
      follow4(point);
      tl.edge.follow(point, follow4);
    },
    onEnd(point) {
      tl.edge.stop();
      if (tl.state.creating) endCreate(tl, point);
    }
  });
}

// ui/timeline/rows.js
var INSIDE_MIN_PX = 56;
function daysWords({ start: start3, end: end3 }, date) {
  const midnight = startOfDay(end3);
  const last = end3.getTime() === midnight.getTime() ? addDays(end3, -1) : midnight;
  return last > startOfDay(start3) ? `${date(start3)} to ${date(last)}` : date(start3);
}
function describeItem(tl, item) {
  const date = (value) => tl.format.format(value);
  const when = item.end ? daysWords(item, date) : `${date(item.start)}, ${tl.labels.milestone}`;
  const clamped = item.end && barOf(item, tl.domain, tl.state.scale).clamped ? `, ${tl.labels.clamped}` : "";
  const status = item.status ? `, ${item.status}` : "";
  const done = item.progress === null ? "" : `, ${Math.round(item.progress * 100)}% ${tl.labels.done}`;
  const needs = item.depends.filter((id) => tl.byId.has(id)).map((id) => tl.byId.get(id).title);
  return `${item.title}, ${when}${clamped}${status}${done}${needs.length ? `, ${tl.labels.dependsOn} ${needs.join(", ")}` : ""}`;
}
function writeGeometry(node2, geometry) {
  node2.style.setProperty("--timeline-x", `${geometry.left}px`);
  node2.style.setProperty("--timeline-w", `${geometry.width}px`);
}
function barNode(tl, item, geometry, inside2) {
  const { doc } = tl;
  const name = describeItem(tl, item);
  const node2 = el(doc, "button", { className: `${TL}-bar`, attrs: {
    type: "button",
    tabindex: "-1",
    "data-ui-id": item.id,
    title: name,
    "aria-label": name,
    "data-tone": item.tone || null,
    "data-status-tone": item.statusTone || null,
    "data-movable": item.movable ? "true" : null
  } });
  node2.classList.toggle("is-point", geometry.point);
  node2.classList.toggle("is-short", !geometry.point && !inside2);
  node2.classList.toggle("is-grabbed", tl.state.pending?.id === item.id);
  writeGeometry(node2, geometry);
  if (item.progress !== null) node2.style.setProperty("--timeline-progress", String(item.progress));
  if (inside2) node2.append(el(doc, "span", { className: `${TL}-bar-title`, text: item.title }));
  if (item.movable && !geometry.point) {
    for (const name2 of ["handle-start", "handle"]) node2.append(el(doc, "span", { className: `${TL}-${name2}`, attrs: { "aria-hidden": "true" } }));
  }
  return node2;
}
function outsideTitle(tl, item, geometry) {
  const node2 = el(tl.doc, "span", { className: `${TL}-outside`, text: item.title, attrs: { "aria-hidden": "true", "data-ui-for": item.id } });
  node2.classList.toggle("is-point", geometry.point);
  writeGeometry(node2, geometry);
  return node2;
}
var NARROW_PX = 88;
function linkHandle(tl, item, geometry) {
  const node2 = el(tl.doc, "span", { className: `${TL}-link`, attrs: { "aria-hidden": "true", "data-link-from": item.id, title: tl.labels.link } });
  node2.classList.toggle("is-point", geometry.point);
  node2.classList.toggle("is-narrow", geometry.width < NARROW_PX);
  writeGeometry(node2, geometry);
  return node2;
}
function trackNode(tl, item) {
  const track = el(tl.doc, "div", { className: `${TL}-track`, attrs: { role: "gridcell", "data-group-id": item.groupId } });
  const geometry = barOf(item, tl.domain, tl.state.scale);
  const inside2 = !geometry.point && geometry.width >= INSIDE_MIN_PX;
  track.append(barNode(tl, item, geometry, inside2));
  if (typeof tl.callbacks.onLink === "function") track.append(linkHandle(tl, item, geometry));
  if (!inside2) track.append(outsideTitle(tl, item, geometry));
  return track;
}
function rowNode2(tl, item) {
  const level = item.group ? 2 : 1;
  const row = el(tl.doc, "div", { className: `${TL}-row`, attrs: { role: "row", "aria-level": level, "data-row-id": item.id } });
  row.append(
    el(tl.doc, "div", { className: `${TL}-label`, text: item.title, attrs: { "aria-hidden": "true", "data-ui-for": item.id, title: item.title } }),
    trackNode(tl, item)
  );
  return row;
}
function foldToggle(tl, item) {
  const word = item.collapsed ? tl.labels.expand : tl.labels.collapse;
  return el(tl.doc, "button", { className: `${TL}-group-toggle`, attrs: {
    type: "button",
    tabindex: "-1",
    "data-group-id": item.groupId,
    "aria-expanded": String(!item.collapsed),
    "aria-label": word.replace("{group}", item.group),
    title: word.replace("{group}", item.group)
  } });
}
function foldCount(tl, item) {
  const count = tl.state.items.filter((other) => other.groupId === item.groupId).length;
  return el(tl.doc, "span", { className: `${TL}-group-count`, text: count, attrs: { title: tl.labels.hidden.replace("{count}", String(count)) } });
}
function membersOf(tl, item) {
  return tl.state.items.filter((other) => other.groupId === item.groupId && (item.groupId !== null || other.group === item.group));
}
function groupSpan(tl, item) {
  const members = membersOf(tl, item);
  const start3 = new Date(Math.max(tl.domain.start, Math.min(...members.map((one) => one.start))));
  const end3 = new Date(Math.min(tl.domain.end, Math.max(...members.map((one) => one.end ?? one.start))));
  const left = xOf(start3, tl.domain, tl.state.scale);
  return { left, width: Math.max(MIN_BAR_PX, xOf(end3, tl.domain, tl.state.scale) - left), count: members.length };
}
function summaryNode(tl, item) {
  const span = groupSpan(tl, item);
  const words2 = (span.count === 1 ? tl.labels.summaryOne : tl.labels.summary).replace("{group}", item.group).replace("{count}", String(span.count));
  const node2 = el(tl.doc, "span", { className: `${TL}-summary`, attrs: { "aria-hidden": "true", title: words2, "data-ui-for": item.groupId } });
  node2.append(el(tl.doc, "span", { className: `${TL}-summary-title`, text: words2 }));
  writeGeometry(node2, span);
  return node2;
}
function headingTrack(tl, item) {
  const track = el(tl.doc, "div", { className: `${TL}-track`, attrs: { role: "gridcell", "aria-hidden": "true", "data-group-id": item.groupId } });
  if (item.collapsed) track.append(summaryNode(tl, item));
  return track;
}
function groupNode2(tl, item) {
  const row = el(tl.doc, "div", { className: `${TL}-group`, attrs: { role: "row", "aria-level": 1 } });
  const cell = el(tl.doc, "div", { className: `${TL}-group-cell`, attrs: { role: "gridcell" } });
  row.append(cell);
  if (typeof tl.callbacks.onCreate === "function" || item.collapsed) row.append(headingTrack(tl, item));
  if (item.groupId === null) {
    cell.textContent = item.group;
    return row;
  }
  cell.append(el(tl.doc, "button", { className: `${TL}-group-label`, text: item.group, attrs: { type: "button", "data-ui-id": item.groupId } }));
  if (typeof tl.callbacks.onToggleGroup !== "function") return row;
  row.setAttribute("aria-expanded", String(!item.collapsed));
  cell.append(foldToggle(tl, item));
  if (item.collapsed) cell.append(foldCount(tl, item));
  return row;
}
var startsGroup = (item, last) => !last || item.group !== last.group || item.groupId !== last.groupId;
function rowsNode(tl, items) {
  const rows = el(tl.doc, "div", { className: `${TL}-rows`, attrs: { role: "treegrid", "aria-label": tl.root.getAttribute("aria-label") } });
  let last = null;
  for (const item of items) {
    if (startsGroup(item, last) && item.group) rows.append(groupNode2(tl, item));
    last = item;
    if (!item.collapsed) rows.append(rowNode2(tl, item));
  }
  return rows;
}
function axisNode(tl) {
  const axis = el(tl.doc, "div", { className: `${TL}-axis` });
  const corner = el(tl.doc, "div", { className: `${TL}-corner` });
  corner.append(gutterHandle(tl));
  const ticks = el(tl.doc, "div", { className: `${TL}-ticks`, attrs: { "aria-hidden": "true" } });
  const format = tl.tickFormats[tl.state.scale];
  for (const date of tickDates(tl.domain, tl.state.scale)) {
    const tick = el(tl.doc, "div", { className: `${TL}-tick`, text: format.format(date) });
    tick.style.setProperty("--timeline-x", `${xOf(date, tl.domain, tl.state.scale)}px`);
    ticks.append(tick);
  }
  axis.append(corner, ticks);
  return axis;
}

// ui/timeline/reveal.js
var POINT = 7;
var CLEAR_MIN = 44;
function maxScrollLeft(tl) {
  return Math.max(0, widthNow(tl) + widthOf(tl.domain, tl.state.scale) - (tl.sheet.clientWidth || 0));
}
function aim2(from, room, [start3, end3], centre) {
  if (centre && end3 - start3 <= room) return (start3 + end3) / 2 - room / 2;
  return start3 < from || centre && end3 - start3 > room ? start3 : end3 - room;
}
var clearOf = (width, room, centre) => centre ? Math.min(Math.max(width, CLEAR_MIN), room / 4) : 0;
function revealDays(tl, left, right, { centre = false } = {}) {
  const { sheet } = tl;
  const room = (sheet.clientWidth || 0) - widthNow(tl);
  const from = sheet.scrollLeft;
  const clear = clearOf(right - left, room, centre);
  if (!(room > 0) || !tl.domain || left - clear >= from && right + clear <= from + room) return false;
  sheet.scrollLeft = clamp(aim2(from, room, [left, right], centre), 0, maxScrollLeft(tl));
  tl.windowMoved();
  return sheet.scrollLeft !== from;
}
function revealRow(tl, row, { centre = false } = {}) {
  const { sheet } = tl;
  const height = sheet.clientHeight || 0;
  const box2 = row?.getBoundingClientRect();
  if (!(height > 0) || !box2 || !(box2.height > 0)) return;
  const axis = sheet.querySelector(`.${TL}-axis`)?.getBoundingClientRect().height || 0;
  const from = sheet.scrollTop;
  const top = box2.top - sheet.getBoundingClientRect().top + from;
  const room = height - axis;
  if (top >= from + axis && top + box2.height <= from + height) return;
  sheet.scrollTop = Math.max(0, aim2(from, room, [top - axis, top + box2.height - axis], centre));
}
function faceOf2(tl, kind, id) {
  return Array.from(tl.sheet.querySelectorAll(`.${TL}-${kind}`)).find((node2) => node2.getAttribute("data-ui-id") === id) ?? null;
}
function revealItem(tl, id) {
  const item = tl.byId.get(id) ?? null;
  const bar = item && faceOf2(tl, "bar", id);
  if (bar) {
    const { left: left2, width: width2, point } = barOf(item, tl.domain, tl.state.scale);
    revealDays(tl, point ? left2 - POINT : left2, point ? left2 + POINT : left2 + width2, { centre: true });
    revealRow(tl, bar.closest(`.${TL}-row`), { centre: true });
    return true;
  }
  const groupId = item ? item.groupId : id;
  const member = tl.state.items.find((one) => one.groupId === groupId);
  const heading = groupId !== null && member ? faceOf2(tl, "group-label", groupId)?.closest(`.${TL}-group`) : null;
  if (!heading) return false;
  const { left, width } = groupSpan(tl, member);
  revealDays(tl, left, left + width, { centre: true });
  revealRow(tl, heading, { centre: true });
  return true;
}

// ui/timeline/draw.js
var TRACK2 = `.${TL}-track`;
var DAY_MS2 = 864e5;
function groupNameOf(tl, track) {
  const row = track.parentElement;
  const id = row?.getAttribute("data-row-id");
  if (id) return tl.byId.get(id)?.group || tl.labels.noGroup;
  const cell = row?.querySelector(`.${TL}-group-cell`);
  return (cell?.querySelector(`.${TL}-group-label`) ?? cell)?.textContent || tl.labels.noGroup;
}
function tracksOf(tl) {
  const seen = /* @__PURE__ */ new Map();
  return Array.from(tl.sheet.querySelectorAll(TRACK2), (track) => {
    const id = track.parentElement?.getAttribute("data-row-id");
    if (id) return { track, key: `item ${id}` };
    const heading = `heading ${track.getAttribute("data-group-id") ?? ""} ${groupNameOf(tl, track)}`;
    seen.set(heading, (seen.get(heading) ?? 0) + 1);
    return { track, key: `${heading} ${seen.get(heading)}` };
  });
}
function dayAfter(item) {
  const end3 = item.end ?? addDays(startOfDay(item.start), 1);
  return startOfDay(end3).getTime() === end3.getTime() ? end3 : addDays(startOfDay(end3), 1);
}
function dayOf(tl, date) {
  return clamp(Math.round((startOfDay(date).getTime() - tl.domain.start.getTime()) / DAY_MS2), 0, daysIn(tl.domain) - 1);
}
function spanWords(tl, span) {
  const count = span.days === 1 ? tl.labels.oneDay : tl.labels.days.replace("{count}", String(span.days));
  return `${daysWords(span, (date) => tl.format.format(date))}, ${count}`;
}
function placeCursor(tl) {
  const cursor = tl.state.cursor;
  const found = cursor && tracksOf(tl).find((one) => one.key === cursor.key);
  if (!found) {
    if (cursor) cancelDraw2(tl);
    return null;
  }
  const at = dayOf(tl, cursor.at);
  cursor.at = addDays(tl.domain.start, at);
  const span = spanOf(tl, cursor.anchor ? dayOf(tl, cursor.anchor) : at, at);
  if (cursor.band?.parentElement !== found.track) {
    cursor.band?.remove();
    cursor.band = bandNode(tl, `${TL}-draft is-keyboard`);
    found.track.append(cursor.band);
  }
  writeBand(tl, cursor.band, span);
  return { span, track: found.track };
}
function keepInView2(tl, track) {
  const perDay = TIMELINE_SCALES[tl.state.scale].perDay;
  const x = dayOf(tl, tl.state.cursor.at) * perDay;
  revealDays(tl, x, x + perDay);
  revealRow(tl, track.parentElement);
}
function end2(tl) {
  tl.state.cursor.band?.remove();
  tl.state.cursor = null;
  tl.paint();
}
function cancelDraw2(tl) {
  if (!tl.state.cursor) return;
  end2(tl);
  tl.say(tl.labels.drawCancelled);
}
function startDraw2(tl, face) {
  if (typeof tl.callbacks.onCreate !== "function" || tl.busy()) return false;
  const track = face.closest(TRACK2) ?? face.closest(`.${TL}-group`)?.querySelector(TRACK2);
  const found = track && tracksOf(tl).find((one) => one.track === track);
  if (!found) return false;
  const item = face.closest(TRACK2) ? tl.byId.get(face.getAttribute("data-ui-id")) : null;
  const at = item ? dayAfter(item) : startOfDay(tl.state.now);
  tl.state.cursor = { key: found.key, at, anchor: null, band: null };
  placeCursor(tl);
  keepInView2(tl, track);
  tl.paint();
  const where = tl.labels.drawStart.replace("{group}", groupNameOf(tl, track)).replace("{date}", tl.format.format(tl.state.cursor.at));
  tl.say(`${where} ${asSentence(tl.labels.hintDrawing)}`);
  return true;
}
function stepped(tl, { row = false } = {}) {
  const placed2 = placeCursor(tl);
  if (!placed2) return;
  const cursor = tl.state.cursor;
  keepInView2(tl, placed2.track);
  const what = cursor.anchor ? spanWords(tl, placed2.span) : tl.format.format(cursor.at);
  tl.say(row ? `${groupNameOf(tl, placed2.track)}: ${what}` : what);
}
function moveRow(tl, step) {
  const cursor = tl.state.cursor;
  const tracks = tracksOf(tl);
  const at = tracks.findIndex((one) => one.key === cursor.key);
  cursor.key = tracks[clamp(at + step, 0, tracks.length - 1)].key;
  stepped(tl, { row: true });
}
function anchorOrAdd2(tl) {
  const cursor = tl.state.cursor;
  if (!cursor.anchor) {
    cursor.anchor = cursor.at;
    placeCursor(tl);
    tl.paint();
    tl.say(`${tl.labels.drawAnchor.replace("{date}", tl.format.format(cursor.at))} ${asSentence(tl.labels.hintSpanning)}`);
    return;
  }
  const placed2 = placeCursor(tl);
  if (!placed2) return;
  const { span, track } = placed2;
  const group = groupNameOf(tl, track);
  end2(tl);
  tl.callbacks.onCreate({ groupId: track.getAttribute("data-group-id"), start: span.start, end: span.end });
  tl.say(tl.labels.drawn.replace("{range}", daysWords(span, (date) => tl.format.format(date))).replace("{group}", group));
}
function drawKey2(tl, event) {
  const day = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  const row = { ArrowUp: -1, ArrowDown: 1 }[event.key];
  if ((event.key === " " || event.key === "Enter") && event.repeat) {
    event.preventDefault();
    return;
  }
  if (day !== void 0) {
    tl.state.cursor.at = addDays(tl.state.cursor.at, day);
    stepped(tl);
  } else if (row !== void 0) moveRow(tl, row);
  else if (event.key === " " || event.key === "Enter") {
    tl.spaceTaken = event.key === " ";
    anchorOrAdd2(tl);
  } else if (event.key === "Escape" || event.key === "Tab") cancelDraw2(tl);
  else return;
  if (event.key !== "Tab") event.preventDefault();
}
function drawHint(tl) {
  const cursor = tl.state.cursor;
  if (!cursor) return null;
  return cursor.anchor ? tl.labels.hintSpanning : tl.labels.hintDrawing;
}
function bindDraw2(tl) {
  cancelOnLeave(tl.life, tl.sheet, { active: () => tl.state.cursor !== null, cancel: () => cancelDraw2(tl) });
}

// ui/timeline/edge.js
var EDGE_PX = 48;
var FRAME_MS = 16;
var FRAME_MAX_PX = 24;
var STEP_MS = 250;
var STEP_PX = 64;
function depthAt(tl, x) {
  const { sheet } = tl;
  const left = sheet.getBoundingClientRect().left + widthNow(tl);
  const right = sheet.getBoundingClientRect().left + (sheet.clientWidth || 0);
  if (!(right - left > 2 * EDGE_PX)) return 0;
  if (x < left + EDGE_PX) return -Math.min(1, (left + EDGE_PX - x) / EDGE_PX);
  return x > right - EDGE_PX ? Math.min(1, (x - right + EDGE_PX) / EDGE_PX) : 0;
}
function stepAt(tl, depth, reduced) {
  if (!reduced) return Math.sign(depth) * Math.max(1, Math.round(FRAME_MAX_PX * Math.abs(depth)));
  const { perDay } = TIMELINE_SCALES[tl.state.scale];
  return Math.sign(depth) * perDay * Math.max(1, Math.round(STEP_PX / perDay));
}
function bindEdge(tl) {
  const run2 = { point: null, onScroll: null, cancel: null };
  const pace = () => prefersReducedMotion() ? STEP_MS : FRAME_MS;
  const tick = () => {
    run2.cancel = null;
    const depth = run2.point ? depthAt(tl, run2.point.x) : 0;
    if (depth === 0) return;
    const before = tl.sheet.scrollLeft;
    tl.sheet.scrollLeft = clamp(before + stepAt(tl, depth, prefersReducedMotion()), 0, maxScrollLeft(tl));
    if (tl.sheet.scrollLeft === before) return;
    run2.onScroll(run2.point);
    tl.windowMoved();
    run2.cancel = tl.life.later(tick, pace());
  };
  tl.edge = {
    follow(point, onScroll) {
      Object.assign(run2, { point, onScroll });
      if (run2.cancel === null && depthAt(tl, point.x) !== 0) run2.cancel = tl.life.later(tick, pace());
    },
    stop() {
      run2.cancel?.();
      Object.assign(run2, { point: null, onScroll: null, cancel: null });
    }
  };
}

// ui/timeline/move.js
var BAR = `.${TL}-bar`;
var HANDLE_END = `.${TL}-handle`;
var HANDLE_START = `.${TL}-handle-start`;
function bars(tl) {
  return Array.from(tl.sheet.querySelectorAll(BAR));
}
function itemById(tl, id) {
  return tl.state.items.find((item) => item.id === id) ?? null;
}
function modeOf(target) {
  if (target?.closest?.(HANDLE_START)) return "start";
  return target?.closest?.(HANDLE_END) ? "end" : "move";
}
function startMove(tl, id, { keyboard, mode }) {
  const item = itemById(tl, id);
  if (!item?.movable) return false;
  const original = { start: item.start, end: item.end };
  tl.state.pending = { id, keyboard, mode, original, times: original, days: 0, domain: tl.domain };
  if (keyboard) tl.say(tl.labels.pickedUp.replace("{title}", item.title));
  return true;
}
var sameTime = (a, b) => (a?.getTime() ?? null) === (b?.getTime() ?? null);
function finishMove(tl, drop) {
  const pending = tl.state.pending;
  tl.state.pending = null;
  tl.focusAfter = pending.keyboard;
  const moved = !sameTime(pending.times.start, pending.original.start) || !sameTime(pending.times.end, pending.original.end);
  if (drop && moved) {
    tl.callbacks.onChange?.(pending.id, { ...pending.times });
    tl.say(`${tl.labels.moved}: ${tl.describe({ ...itemById(tl, pending.id), ...pending.times })}.`);
  } else if (pending.keyboard) {
    tl.say(drop ? tl.labels.notMoved : tl.labels.cancelled);
  }
  tl.render();
}
function stepMove(tl, days2, mode) {
  const pending = tl.state.pending;
  pending.times = shiftItem(pending.times, days2, mode);
  tl.focusAfter = true;
  tl.render();
  tl.say(tl.describe({ ...itemById(tl, pending.id), ...pending.times }));
}
function pickupKey(tl, event) {
  if (event.repeat && (event.key === " " || event.key === "Enter")) return true;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") stepMove(tl, event.key === "ArrowRight" ? 1 : -1, event.shiftKey ? "end" : "move");
  else if (event.key === " " || event.key === "Enter") finishMove(tl, true);
  else if (event.key === "Escape" || event.key === "Tab") finishMove(tl, false);
  else return false;
  if (event.key !== "Tab") event.preventDefault();
  return true;
}
function pickUp(tl, bar) {
  if (!startMove(tl, bar.getAttribute("data-ui-id"), { keyboard: true, mode: "move" })) return false;
  tl.focusAfter = true;
  tl.render();
  return true;
}
function reportChange(tl, id, times) {
  tl.callbacks.onChange?.(id, times);
  tl.say(`${tl.labels.moved}: ${tl.describe({ ...itemById(tl, id), ...times })}.`);
}
function dragTo(tl, point) {
  const pending = tl.state.pending;
  if (!pending) return;
  const travel2 = point.x - pending.originX + tl.sheet.scrollLeft - pending.originScroll;
  const days2 = Math.round(travel2 / TIMELINE_SCALES[tl.state.scale].perDay);
  if (days2 === pending.days) return;
  pending.days = days2;
  pending.times = shiftItem(pending.original, days2, pending.mode);
  tl.render();
}
function bindMove2(tl) {
  const follow4 = (point) => dragTo(tl, point);
  trackDrag(tl.life, tl.sheet, {
    selector: `${BAR}[data-movable]`,
    canStart: () => !tl.state.pending,
    onStart(bar, point, pressTarget) {
      if (!startMove(tl, bar.getAttribute("data-ui-id"), { keyboard: false, mode: modeOf(pressTarget) })) return;
      Object.assign(tl.state.pending, { originX: point.x, originScroll: tl.sheet.scrollLeft });
    },
    onMove(point) {
      follow4(point);
      if (tl.state.pending) tl.edge.follow(point, follow4);
    },
    onEnd(point) {
      tl.edge.stop();
      if (tl.state.pending) finishMove(tl, point !== null);
    }
  });
}

// ui/timeline/hint.js
function barVerbs(tl, item) {
  const { labels, callbacks: cb } = tl;
  const editable = Boolean(cb.onChange) && item.movable;
  return [
    cb.onActivate && labels.hintOpen,
    editable && labels.hintMove,
    editable && item.end && labels.hintResize,
    editable && labels.hintKeys,
    cb.onLink && labels.hintLink,
    cb.onDelete && labels.hintDelete,
    cb.onMenu && (tl.crowded === item.id ? labels.hintMoreHeld : labels.hintMore),
    cb.onCreate && labels.hintDraw
  ];
}
function groupVerbs(tl, groupId) {
  const { labels, callbacks: cb } = tl;
  const folds = Boolean(cb.onToggleGroup) && tl.groups.has(groupId);
  return [cb.onActivate && labels.hintOpen, cb.onAdd && labels.hintAdd, folds && labels.hintFold, cb.onMenu && labels.hintMore, cb.onCreate && labels.hintDraw];
}
function startVerbs2(tl) {
  const { labels, callbacks: cb } = tl;
  return [labels.hintNone, cb.onCreate && labels.hintCreate, cb.onMenu && labels.hintMore, cb.onCreate && labels.hintDraw];
}
function hintOf2(tl) {
  const { selectedId } = tl.state;
  const drawing = drawHint(tl);
  if (drawing !== null) return drawing;
  let verbs = startVerbs2(tl);
  if (tl.byId.has(selectedId)) verbs = barVerbs(tl, tl.byId.get(selectedId));
  else if (tl.groups.has(selectedId)) verbs = groupVerbs(tl, selectedId);
  return verbs.filter(Boolean).join(" · ");
}

// ui/timeline/more.js
var PLACE2 = Object.freeze(["--timeline-x", "--timeline-w"]);
var ROW3 = `${TL}-row`;
function dropMore2(tl, bar) {
  const held = tl.more !== void 0 && tl.doc.activeElement === tl.more;
  tl.more?.remove();
  if (held) bar?.focus({ preventScroll: true });
}
function crowdedBy(tl, bar) {
  return !bar.classList.contains("is-point") && !roomForMore(bar.getBoundingClientRect().width, tl.more.getBoundingClientRect().width);
}
function syncMore2(tl) {
  const id = tl.state.selectedId;
  const bar = id !== null && typeof tl.callbacks.onMenu === "function" && !tl.busy() ? bars(tl).find((node2) => node2.getAttribute("data-ui-id") === id) : null;
  tl.crowded = null;
  for (const row of tl.sheet.querySelectorAll(`.${ROW3}.is-crowded`)) row.classList.remove("is-crowded");
  if (!bar) {
    dropMore2(tl, null);
    return;
  }
  tl.more ??= moreButton(tl.doc, `${TL}-more`);
  nameMore(tl.more, tl.labels.more, tl.byId.get(id).title);
  tl.more.setAttribute("data-more-for", id);
  tl.more.classList.toggle("is-point", bar.classList.contains("is-point"));
  for (const name of PLACE2) tl.more.style.setProperty(name, bar.style.getPropertyValue(name));
  const track = bar.parentElement;
  if (tl.more.parentElement !== track) track.append(tl.more);
  if (!crowdedBy(tl, bar)) return;
  tl.crowded = id;
  bar.closest(`.${ROW3}`)?.classList.add("is-crowded");
  dropMore2(tl, bar);
}
function pressMore2(tl, target) {
  if (!isMore(target)) return false;
  const button2 = target.closest(`.${MORE_CLASS}`);
  tl.callbacks.onMenu?.(button2.getAttribute("data-more-for"), belowMore(button2));
  return true;
}

// ui/timeline/select.js
function paint3(tl) {
  const { selectedId } = tl.state;
  for (const node2 of tl.sheet.querySelectorAll(`.${TL}-bar, .${TL}-group-label`)) {
    markSelected(node2, node2.getAttribute("data-ui-id") === selectedId);
  }
  for (const row of tl.sheet.querySelectorAll(`.${TL}-row`)) row.classList.toggle("is-current", row.getAttribute("data-row-id") === selectedId);
  syncMore2(tl);
  const hint = hintOf2(tl);
  writeText(tl.hintText, hint);
  tl.hint.hidden = hint === "";
}
function select2(tl, id) {
  const { state } = tl;
  if (state.selectedId === id) return;
  state.selectedId = id;
  paint3(tl);
}

// ui/timeline/keys.js
var LABEL = `.${TL}-group-label`;
function stops(tl) {
  return Array.from(tl.sheet.querySelectorAll(`${BAR}, ${LABEL}`));
}
function goTo(tl, next) {
  const id = next.getAttribute("data-ui-id");
  if (next.matches(BAR)) {
    tl.state.focusId = id;
    setTabStop(bars(tl), next);
  }
  next.focus();
  select2(tl, id);
}
function walkRows(tl, from, event) {
  const nodes = stops(tl);
  const index = nodes.indexOf(from);
  const to = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: nodes.length - 1 }[event.key];
  if (to === void 0) return false;
  event.preventDefault();
  goTo(tl, nodes[Math.max(0, Math.min(nodes.length - 1, to))]);
  return true;
}
function walkTime(tl, bar, event) {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (step === void 0) return false;
  event.preventDefault();
  const nodes = bars(tl);
  const start3 = (node2) => tl.byId.get(node2.getAttribute("data-ui-id")).start.getTime();
  const ordered = [...nodes].sort((a, b) => start3(a) - start3(b) || nodes.indexOf(a) - nodes.indexOf(b));
  const next = ordered[Math.max(0, Math.min(ordered.length - 1, ordered.indexOf(bar) + step))];
  goTo(tl, next);
  return true;
}
function dayKey2(tl, bar, event) {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!event.altKey || step === void 0 || typeof tl.callbacks.onChange !== "function") return false;
  event.preventDefault();
  const item = tl.byId.get(bar.getAttribute("data-ui-id"));
  if (!item.movable) return true;
  const resize = event.shiftKey;
  if (resize && !item.end) return true;
  reportChange(tl, item.id, shiftItem({ start: item.start, end: item.end }, step, resize ? "end" : "move"));
  return true;
}
function menuPoint(face) {
  const rect = face.getBoundingClientRect();
  return { x: rect.left, y: rect.bottom };
}
function verbOf(tl, face, event) {
  const cb = tl.callbacks;
  const id = face.getAttribute("data-ui-id");
  const bar = face.matches(BAR);
  const groupId = bar ? tl.byId.get(id).groupId : id;
  if (event.key === "ContextMenu" || event.key === "F10" && event.shiftKey) return cb.onMenu ? () => cb.onMenu(id, menuPoint(face)) : null;
  if (event.key === "Enter") return bar && cb.onActivate ? () => cb.onActivate(id) : null;
  if (event.key === "+" || event.key === "Insert") return cb.onAdd && groupId !== null ? () => cb.onAdd(groupId) : null;
  if (event.key === "Delete" || event.key === "Backspace") return bar && cb.onDelete ? () => cb.onDelete(id) : null;
  return null;
}
function foldKey(tl, face, event) {
  const id = face.getAttribute("data-ui-id");
  const folded = tl.groups.get(id) === true;
  const ask2 = { " ": !folded, ArrowLeft: folded ? null : true, ArrowRight: folded ? false : null }[event.key];
  if (ask2 === void 0 || typeof tl.callbacks.onToggleGroup !== "function") return false;
  event.preventDefault();
  if (ask2 !== null) tl.fold(id, ask2);
  return true;
}
function onFaceKey(tl, face, event) {
  const bar = face.matches(BAR);
  if (!bar && foldKey(tl, face, event)) return;
  if (walkRows(tl, face, event) || bar && dayKey2(tl, face, event)) return;
  if (bar && !event.altKey && walkTime(tl, face, event)) return;
  const verb = verbOf(tl, face, event);
  if (!verb) return;
  event.preventDefault();
  verb();
}
function onKeyDown3(tl, event) {
  if (tl.state.cursor) {
    drawKey2(tl, event);
    return;
  }
  const face = event.target.closest?.(`${BAR}, ${LABEL}`);
  if (!face) return;
  if (tl.state.pending?.keyboard) {
    pickupKey(tl, event);
    return;
  }
  if (isDrawKey(event) && startDraw2(tl, face)) {
    event.preventDefault();
    return;
  }
  if (event.key === " " && face.matches(BAR)) {
    event.preventDefault();
    if (!event.repeat) pickUp(tl, face);
    return;
  }
  onFaceKey(tl, face, event);
}
function bindKeys3(tl) {
  tl.life.on(tl.sheet, "keydown", (event) => onKeyDown3(tl, event));
  tl.life.on(tl.sheet, "keyup", (event) => {
    const held = event.target.closest?.(`${BAR}, ${LABEL}`);
    if (event.key === " " && held && (held.matches(BAR) || tl.callbacks.onToggleGroup || tl.spaceTaken)) event.preventDefault();
    if (event.key === " ") tl.spaceTaken = false;
  });
}

// ui/timeline/links.js
var LINKS = `${TL}-links`;
var GAP2 = 12;
function elbowPath(a, b) {
  if (b.x - a.x >= 2 * GAP2) return `M${a.x} ${a.y} H${Math.round((a.x + b.x) / 2)} V${b.y} H${b.x}`;
  const between = Math.round((a.y + b.y) / 2);
  return `M${a.x} ${a.y} H${a.x + GAP2} V${between} H${b.x - GAP2} V${b.y} H${b.x}`;
}
function placeOf2(layerBox, bar) {
  const box2 = bar.getBoundingClientRect();
  const y = Math.round(box2.top - layerBox.top + box2.height / 2);
  return { end: { x: Math.round(box2.right - layerBox.left), y }, start: { x: Math.round(box2.left - layerBox.left), y } };
}
function pairsOf(tl, places) {
  return tl.state.items.flatMap((item) => item.depends.filter((id) => places.has(id) && places.has(item.id)).map((id) => [id, item.id]));
}
function connectorNode(tl, [from, to], places) {
  const group = svg(tl.doc, "g", { class: `${TL}-connector`, "data-from": from, "data-to": to });
  group.append(svg(tl.doc, "path", { class: `${TL}-connector-line`, d: elbowPath(places.get(from).end, places.get(to).start), "marker-end": `url(#${tl.id}-arrow)` }));
  return group;
}
function arrowDefs(tl) {
  const marker = svg(tl.doc, "marker", { id: `${tl.id}-arrow`, viewBox: "0 0 10 10", refX: 10, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" });
  marker.append(svg(tl.doc, "path", { d: "M0,0 L10,5 L0,10 z", class: `${TL}-arrow` }));
  const defs = svg(tl.doc, "defs", {});
  defs.append(marker);
  return defs;
}
function linksLayer(tl) {
  tl.links = svg(tl.doc, "svg", { class: LINKS, width: 1, height: 1, "aria-hidden": "true" });
  return tl.links;
}
function drawLinks(tl) {
  const layerBox = tl.links.getBoundingClientRect();
  const places = new Map(bars(tl).map((bar) => [bar.getAttribute("data-ui-id"), placeOf2(layerBox, bar)]));
  tl.links.replaceChildren(arrowDefs(tl), ...pairsOf(tl, places).map((pair) => connectorNode(tl, pair, places)));
}
function targetUnder(tl, point, fromId) {
  const id = itemIdOf(tl.doc.elementFromPoint?.(point.x, point.y));
  return id !== null && id !== fromId && bars(tl).some((bar) => bar.getAttribute("data-ui-id") === id) ? id : null;
}
function light(tl, id) {
  for (const bar of bars(tl)) bar.classList.toggle("is-drop-target", bar.getAttribute("data-ui-id") === id);
}
function drawDraft(tl, linking, point) {
  const box2 = tl.links.getBoundingClientRect();
  linking.draft.setAttribute("d", `M${linking.from.x} ${linking.from.y} L${Math.round(point.x - box2.left)} ${Math.round(point.y - box2.top)}`);
}
function startLink(tl, handle) {
  const fromId = handle.getAttribute("data-link-from");
  const bar = bars(tl).find((node2) => node2.getAttribute("data-ui-id") === fromId);
  const from = placeOf2(tl.links.getBoundingClientRect(), bar).end;
  const draft = svg(tl.doc, "path", { class: `${TL}-draft-link`, d: `M${from.x} ${from.y}` });
  tl.links.append(draft);
  tl.state.linking = { fromId, from, draft, target: null };
  tl.paint();
}
function endLink(tl, point) {
  const { fromId, draft, target } = tl.state.linking;
  tl.state.linking = null;
  draft.remove();
  light(tl, null);
  tl.state.focusId = fromId;
  tl.focusAfter = "keep";
  if (point !== null && target) tl.callbacks.onLink(fromId, target);
  tl.render();
}
function bindLinks(tl) {
  trackDrag(tl.life, tl.sheet, {
    selector: `.${TL}-link`,
    canStart: () => typeof tl.callbacks.onLink === "function" && !tl.state.pending && !tl.state.creating,
    onStart(handle) {
      startLink(tl, handle);
    },
    onMove(point) {
      const linking = tl.state.linking;
      if (!linking) return;
      drawDraft(tl, linking, point);
      linking.target = targetUnder(tl, point, linking.fromId);
      light(tl, linking.target);
    },
    onEnd(point) {
      if (tl.state.linking) endLink(tl, point);
    }
  });
}

// ui/timeline/reach.js
var MAX_REACH_DAYS = 3660;
var MIN_GROWTH_DAYS = 14;
var roomOf = (tl) => Math.max(0, tl.sheet.clientWidth - GUTTER_MIN);
function stepOf(tl) {
  tl.reach.room = Math.max(tl.reach.room, roomOf(tl));
  const { room } = tl.reach;
  return room === 0 ? 0 : Math.max(MIN_GROWTH_DAYS, Math.ceil(room / TIMELINE_SCALES[tl.state.scale].perDay));
}
function domainOf(tl) {
  const { reach: reach2, state } = tl;
  const base = domainFor(state.items, state.scale, state.now);
  const step = stepOf(tl);
  return { start: addDays(base.start, -Math.max(reach2.before, step)), end: addDays(base.end, Math.max(reach2.after, step)), home: base.start };
}
function reachTo(tl, date) {
  const { reach: reach2, state } = tl;
  const base = domainFor(state.items, state.scale, state.now);
  const step = stepOf(tl);
  reach2.before = Math.min(MAX_REACH_DAYS, Math.max(reach2.before, daysBetween(date, base.start) + step));
  reach2.after = Math.min(MAX_REACH_DAYS, Math.max(reach2.after, daysBetween(base.end, date) + 2 * step));
}
function viewBefore(tl) {
  if (!tl.domain) return null;
  return { date: dateAt(tl.sheet.scrollLeft, tl.domain, tl.domainScale), scale: tl.domainScale, start: tl.domain.start };
}
function viewAfter(tl, before) {
  const { domain, state } = tl;
  tl.domainScale = state.scale;
  if (before === null) tl.sheet.scrollLeft = xOf(domain.home ?? domain.start, domain, state.scale);
  else if (before.scale === state.scale && before.start.getTime() !== domain.start.getTime()) tl.sheet.scrollLeft = xOf(before.date, domain, state.scale);
}
function nearEnds(tl) {
  const { reach: reach2, state } = tl;
  const view = Math.max(0, tl.sheet.clientWidth - widthNow(tl));
  const left = tl.sheet.scrollLeft;
  const right = widthOf(tl.domain, state.scale) - left - view;
  return { before: left < view / 2 && reach2.before < MAX_REACH_DAYS, after: right < view / 2 && reach2.after < MAX_REACH_DAYS };
}
function extend(tl) {
  if (!tl.domain || tl.busy() || tl.drawing) return;
  const { before, after } = nearEnds(tl);
  if (!before && !after) return;
  const step = stepOf(tl);
  if (before) tl.reach.before = Math.min(MAX_REACH_DAYS, Math.max(tl.reach.before, step) + step);
  if (after) tl.reach.after = Math.min(MAX_REACH_DAYS, Math.max(tl.reach.after, step) + step);
  tl.render();
}
function refit(tl) {
  if (!tl.domain || tl.busy() || tl.drawing) return;
  const next = domainOf(tl);
  if (next.start.getTime() !== tl.domain.start.getTime() || next.end.getTime() !== tl.domain.end.getTime()) tl.render();
}
function bindReach(tl) {
  tl.life.on(tl.sheet, "scroll", () => extend(tl));
}

// ui/timeline/place.js
var hasBox = (tl) => typeof tl.sheet.getClientRects !== "function" || tl.sheet.getClientRects().length > 0;
function placeNow(tl) {
  if (!tl.domain) return null;
  return { date: dateAt(tl.sheet.scrollLeft, tl.domain, tl.domainScale), top: tl.sheet.scrollTop };
}
function notePlace(tl) {
  if (tl.domain && hasBox(tl)) tl.held = placeNow(tl);
}
function visibleStart(tl) {
  const place5 = tl.asked ?? (hasBox(tl) ? placeNow(tl) : tl.held);
  return place5 && { date: new Date(place5.date.getTime()), top: place5.top ?? tl.sheet.scrollTop };
}
function scrollToDate(tl, date, top) {
  const at = toDate(date);
  if (!at) return false;
  tl.asked = { date: at, top: Number.isFinite(top) ? top : null };
  if (tl.domain && !tl.busy()) tl.render();
  return true;
}
function placeToKeep(tl) {
  const { asked } = tl;
  const held = tl.away ? tl.held : null;
  Object.assign(tl, { asked: null, away: false });
  if (!asked) return held;
  reachTo(tl, asked.date);
  return asked;
}
function putPlace(tl, place5) {
  tl.sheet.scrollLeft = Math.max(0, xOf(place5.date, tl.domain, tl.state.scale));
  if (place5.top !== null) tl.sheet.scrollTop = place5.top;
}
function drawIfBack(tl) {
  if (!tl.life.dead && tl.away && hasBox(tl) && !tl.busy()) tl.render();
}
function waitForBox(tl) {
  tl.away = true;
  const frame = tl.doc.defaultView?.requestAnimationFrame;
  if (tl.looking || typeof frame !== "function") return;
  tl.looking = true;
  frame(() => {
    tl.looking = false;
    drawIfBack(tl);
  });
}
function resized(tl) {
  drawIfBack(tl);
  refit(tl);
  tl.windowMoved();
}
function bindPlace(tl) {
  tl.life.on(tl.sheet, "scroll", () => notePlace(tl));
  const Observer = tl.doc.defaultView?.ResizeObserver;
  if (typeof Observer !== "function") return;
  const observer = new Observer(() => resized(tl));
  observer.observe(tl.sheet);
  tl.life.add(() => observer.disconnect());
}

// ui/timeline/window.js
var WINDOW_SETTLE_MS = 150;
function shownDays(tl) {
  const { sheet, domain, state } = tl;
  const room = (sheet.clientWidth || 0) - widthNow(tl);
  if (!domain || room <= 0) return null;
  const left = Math.max(0, sheet.scrollLeft);
  return { from: dateAt(left, domain, state.scale), to: dateAt(left + room - 1, domain, state.scale) };
}
function windowOf(tl) {
  const shown = shownDays(tl);
  return shown && { from: dayKey(shown.from), to: dayKey(shown.to) };
}
function writeRange(tl) {
  const shown = shownDays(tl);
  writeText(tl.rangeText, shown ? `${tl.format.format(shown.from)} – ${tl.format.format(shown.to)}` : "");
}
function say2(tl, said) {
  const next = windowOf(tl);
  if (next === null || said.last && said.last.from === next.from && said.last.to === next.to) return;
  said.last = next;
  tl.callbacks.onWindow(next);
}
function bindWindow(tl) {
  const said = { last: null, cancel: () => {
  } };
  const reports = typeof tl.callbacks.onWindow === "function";
  tl.windowMoved = () => {
    writeRange(tl);
    if (!reports) return;
    said.cancel();
    said.cancel = tl.life.later(() => say2(tl, said), said.last === null ? 0 : WINDOW_SETTLE_MS);
  };
  tl.life.on(tl.sheet, "scroll", () => tl.windowMoved());
}

// plugins/pan.js
import { createLogger as createLogger2 } from "cloudcanvas/log";
import { schedule as schedule2 } from "cloudcanvas/kernel";
import { BLIT_ATTR as BLIT_ATTR2 } from "cloudcanvas/kernel";
var LINE_HEIGHT_PX = 16;
var PAGE_HEIGHT_FALLBACK_PX = 800;
var MAX_WHEEL_DELTA_PX = 160;
var PINCH_ZOOM_K = 0.01;
var WHEEL_ZOOM_K = 15e-4;
var DISCRETE_WHEEL_MIN_PX = 40;
function wheelPixelsPerUnit(deltaMode, hostHeight) {
  if (deltaMode === 1) return LINE_HEIGHT_PX;
  if (deltaMode === 2) return Number(hostHeight) || PAGE_HEIGHT_FALLBACK_PX;
  return 1;
}
function clampWheelDelta(pixels) {
  return Math.min(MAX_WHEEL_DELTA_PX, Math.max(-MAX_WHEEL_DELTA_PX, pixels));
}
function normalizeWheelDeltas(event, hostHeight) {
  const unit = wheelPixelsPerUnit(Number(event.deltaMode) || 0, hostHeight);
  return {
    dx: clampWheelDelta((Number(event.deltaX) || 0) * unit),
    dy: clampWheelDelta((Number(event.deltaY) || 0) * unit)
  };
}
function isDiscreteWheel(event) {
  if ((Number(event.deltaMode) || 0) !== 0) return true;
  const dy = Number(event.deltaY) || 0;
  return (Number(event.deltaX) || 0) === 0 && Math.abs(dy) >= DISCRETE_WHEEL_MIN_PX && Number.isInteger(dy);
}
function wheelZoomFactor(deltaPx, gain) {
  return Math.exp(-deltaPx * gain);
}

// ui/timeline/zoom.js
var NOTCH_PX = 50;
var PAUSE_MS = 300;
var PINCH_RATIO = 1.5;
function anchorOf(tl, offset) {
  const { sheet } = tl;
  const gutter = widthNow(tl);
  const at = Math.max(gutter, offset);
  return { date: dateAt(at + sheet.scrollLeft - gutter, tl.domain, tl.state.scale), gutter, offset: at };
}
var anchorAt = (tl, clientX) => anchorOf(tl, clientX - tl.sheet.getBoundingClientRect().left);
var anchorMiddle = (tl) => anchorOf(tl, widthNow(tl) + Math.max(0, (tl.sheet.clientWidth || 0) - widthNow(tl)) / 2);
function restore(tl, anchor) {
  const x = xOf(anchor.date, tl.domain, tl.state.scale);
  tl.sheet.scrollLeft = Math.max(0, anchor.gutter + x - anchor.offset);
}
function rescale(tl, next, anchor) {
  tl.state.scale = next;
  tl.render();
  restore(tl, anchor);
  tl.windowMoved();
  tl.callbacks.onScale?.(next);
}
function zoomBy(tl, step, clientX) {
  const next = stepScale(tl.state.scale, step);
  if (next === tl.state.scale || tl.busy()) return;
  rescale(tl, next, anchorAt(tl, clientX));
}
function bindWheel(tl) {
  let pixels = 0;
  let forget = () => {
  };
  tl.life.on(tl.sheet, "wheel", (event) => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    pixels += normalizeWheelDeltas(event, tl.sheet.getBoundingClientRect().height).dy;
    forget();
    if (Math.abs(pixels) >= NOTCH_PX) {
      const step = pixels < 0 ? -1 : 1;
      pixels = 0;
      zoomBy(tl, step, event.clientX);
      return;
    }
    forget = tl.life.later(() => {
      pixels = 0;
    }, PAUSE_MS);
  }, { passive: false });
}
var apart = (points) => Math.abs(points[0].x - points[1].x);
var middle = (points) => (points[0].x + points[1].x) / 2;
function bindPinch(tl) {
  const touches = /* @__PURE__ */ new Map();
  let start3 = 0;
  tl.life.on(tl.sheet, "pointerdown", (event) => {
    if (event.pointerType !== "touch") return;
    touches.set(event.pointerId, { x: event.clientX });
    if (touches.size === 2) start3 = Math.max(1, apart([...touches.values()]));
  });
  tl.life.on(tl.sheet, "pointermove", (event) => {
    if (!touches.has(event.pointerId)) return;
    touches.set(event.pointerId, { x: event.clientX });
    if (touches.size !== 2) return;
    const points = [...touches.values()];
    const ratio = Math.max(1, apart(points)) / start3;
    if (ratio < PINCH_RATIO && ratio > 1 / PINCH_RATIO) return;
    start3 = Math.max(1, apart(points));
    zoomBy(tl, ratio >= PINCH_RATIO ? -1 : 1, middle(points));
  });
  const end3 = (event) => touches.delete(event.pointerId);
  tl.life.on(tl.sheet, "pointerup", end3);
  tl.life.on(tl.sheet, "pointercancel", end3);
}
function bindZoom(tl) {
  tl.setScale = (scale) => rescale(tl, scale, anchorMiddle(tl));
  bindWheel(tl);
  bindPinch(tl);
}

// ui/timeline/interact.js
function writeTabStops2(tl) {
  const nodes = bars(tl);
  const barOf2 = (id) => nodes.find((node2) => node2.getAttribute("data-ui-id") === id);
  const current = barOf2(tl.state.focusId) ?? barOf2(tl.state.selectedId) ?? nodes[0] ?? null;
  tl.state.focusId = current?.getAttribute("data-ui-id") ?? null;
  setTabStop(nodes, current);
  if (tl.focusAfter && current) current.focus(tl.focusAfter === "keep" ? { preventScroll: true } : void 0);
  tl.focusAfter = false;
}
var SUMMARY = Object.freeze({ summary: true });
var isSummary = (part) => part.classList.contains(`${TL}-summary`);
function onClick2(tl, event) {
  if (pressMore2(tl, event.target)) return;
  const toggle2 = event.target.closest?.(`.${TL}-group-toggle`);
  if (toggle2) {
    tl.fold(toggle2.getAttribute("data-group-id"), toggle2.getAttribute("aria-expanded") === "true");
    return;
  }
  const part = itemNodeOf(event.target, tl.sheet);
  if (!part || tl.state.pending) return;
  const id = itemIdOf(part);
  select2(tl, id);
  if (isSummary(part)) tl.callbacks.onActivate?.(id, SUMMARY);
  else tl.callbacks.onActivate?.(id);
}
function onFocusIn2(tl, event) {
  const face = event.target.closest?.(`${BAR}, .${TL}-group-label`);
  if (!face || tl.state.pending || tl.drawing) return;
  const id = face.getAttribute("data-ui-id");
  if (face.matches(BAR)) tl.state.focusId = id;
  select2(tl, id);
}
function onContextMenu2(tl, event) {
  const part = itemNodeOf(event.target, tl.sheet);
  if (!part || typeof tl.callbacks.onMenu !== "function") return;
  event.preventDefault();
  const point = { x: event.clientX, y: event.clientY };
  if (isSummary(part)) tl.callbacks.onMenu(itemIdOf(part), point, SUMMARY);
  else tl.callbacks.onMenu(itemIdOf(part), point);
}
function bindTimeline(tl) {
  tl.writeTabStops = () => writeTabStops2(tl);
  tl.fold = (groupId, collapsed) => tl.callbacks.onToggleGroup?.(groupId, collapsed);
  tl.life.on(tl.sheet, "click", (event) => onClick2(tl, event));
  tl.life.on(tl.sheet, "contextmenu", (event) => onContextMenu2(tl, event));
  tl.life.on(tl.sheet, "focusin", (event) => onFocusIn2(tl, event));
  bindDraw2(tl);
  bindEdge(tl);
  bindKeys3(tl);
  bindMove2(tl);
  bindCreate(tl);
  bindLinks(tl);
  bindGutter(tl);
  bindZoom(tl);
  bindReach(tl);
  bindPlace(tl);
  bindWindow(tl);
}

// ui/timeline/timeline.js
var TIMELINE_LABELS = /* @__PURE__ */ Object.freeze({
  scale: "Zoom",
  day: "Days",
  week: "Weeks",
  month: "Months",
  today: "Today",
  done: "done",
  milestone: "milestone",
  gutter: "Resize the title column",
  moved: "Moved",
  notMoved: "Not moved.",
  cancelled: "Move cancelled.",
  pickedUp: "Picked up {title}. Left and Right move it a day, Shift resizes, Space drops it, Escape cancels.",
  hintNone: "Select a bar to see what it can do",
  hintCreate: "drag on a row to add one",
  hintOpen: "Enter opens",
  hintMove: "drag to move",
  hintResize: "drag an edge to resize",
  hintKeys: "Alt+arrows move a day, Alt+Shift+arrows resize",
  hintLink: "drag the dot to link",
  hintDelete: "Delete removes",
  hintAdd: "+ or Insert to add one here",
  hintFold: "Space folds",
  hintMore: "Shift+F10 or right-click for more",
  hintMoreHeld: MORE_HELD_WORDS,
  more: MORE_WORDS,
  clamped: "shown wider than it lasts",
  link: "Drag to another bar to link them",
  dependsOn: "depends on",
  collapse: "Collapse {group}",
  expand: "Expand {group}",
  hidden: "{count} hidden",
  summary: "{group}, {count} items",
  summaryOne: "{group}, 1 item",
  hintDraw: "N draws a span",
  hintDrawing: "Left and Right move the day · Up and Down the row · Enter or Space starts the span · Escape cancels",
  hintSpanning: "Left and Right set the end · Enter or Space adds the span · Escape cancels",
  drawStart: "Drawing a span in {group}: {date}.",
  drawAnchor: "Starts {date}.",
  drawn: "Span drawn: {range}, {group}.",
  drawCancelled: "No span drawn.",
  days: "{count} days",
  oneDay: "1 day",
  noGroup: "no group"
});
function toolbar2(tl) {
  const bar = el(tl.doc, "div", { className: `${TL}-toolbar` });
  tl.scaleGroup = el(tl.doc, "div", { className: `${TL}-scales`, attrs: { role: "group", "aria-label": tl.labels.scale } });
  const today = button(tl.doc, { className: `${TL}-today`, label: tl.labels.today, signal: tl.life.signal, onClick: () => tl.scrollToNow() });
  const range = el(tl.doc, "span", { className: `${TL}-range` });
  tl.rangeText = textNode(tl.doc, range);
  bar.append(tl.scaleGroup, today, range);
  return bar;
}
function writeScales(tl) {
  if (!tl.scaleGroup.firstChild) {
    tl.scaleGroup.append(...Object.keys(TIMELINE_SCALES).map((scale) => button(tl.doc, {
      className: `${TL}-scale`,
      label: "",
      signal: tl.life.signal,
      attrs: { "data-scale": scale },
      onClick: () => tl.setScale(scale)
    })));
  }
  for (const node2 of tl.scaleGroup.children) {
    const scale = node2.getAttribute("data-scale");
    writeText(node2.firstChild, tl.labels[scale]);
    node2.setAttribute("aria-pressed", String(scale === tl.state.scale));
  }
}
function heldFocus2(tl) {
  const held = tl.sheet.contains(tl.doc.activeElement) ? tl.doc.activeElement : null;
  return {
    bar: Boolean(held?.closest(`.${TL}-bar`)),
    gutter: Boolean(held?.closest(`.${TL}-gutter-handle`)),
    more: Boolean(held?.closest(`.${MORE_CLASS}`)),
    groupId: held?.closest(`.${TL}-group-label`)?.getAttribute("data-ui-id") ?? null
  };
}
function headingOf(tl, groupId) {
  if (groupId === null) return null;
  return Array.from(tl.sheet.querySelectorAll(`.${TL}-group-label`)).find((node2) => node2.getAttribute("data-ui-id") === groupId) ?? null;
}
function drawnItems(state) {
  const { pending } = state;
  return pending ? state.items.map((item) => item.id === pending.id ? { ...item, ...pending.times } : item) : state.items;
}
function gridNode(tl, items) {
  const { state } = tl;
  const grid = el(tl.doc, "div", { className: `${TL}-grid` });
  grid.style.setProperty("--timeline-width", `${widthOf(tl.domain, state.scale)}px`);
  const now = el(tl.doc, "div", { className: `${TL}-now`, attrs: { "aria-hidden": "true" } });
  now.style.setProperty("--timeline-x", `${xOf(state.now, tl.domain, state.scale)}px`);
  grid.append(axisNode(tl), linksLayer(tl), rowsNode(tl, items), now);
  return grid;
}
function render6(tl) {
  if (!hasBox(tl)) {
    waitForBox(tl);
    return;
  }
  const { state } = tl;
  const view = viewBefore(tl);
  const keep = placeToKeep(tl);
  tl.domain = state.pending?.domain ?? domainOf(tl);
  const held = heldFocus2(tl);
  tl.drawing = true;
  tl.sheet.replaceChildren(gridNode(tl, drawnItems(state)));
  viewAfter(tl, view);
  if (keep) putPlace(tl, keep);
  drawLinks(tl);
  placeCursor(tl);
  const heading = headingOf(tl, held.groupId);
  if (!tl.focusAfter && !heading && (held.bar || held.groupId !== null)) tl.focusAfter = "keep";
  writeScales(tl);
  tl.writeTabStops();
  paint3(tl);
  heading?.focus({ preventScroll: true });
  if (held.more) tl.more?.focus({ preventScroll: true });
  if (held.gutter) tl.gutterNode?.focus({ preventScroll: true });
  tl.drawing = false;
  if (tl.reveal !== null && !tl.busy() && revealItem(tl, tl.reveal)) tl.reveal = null;
  tl.windowMoved();
  notePlace(tl);
}
function writeFormats(tl, locale) {
  tl.locale = locale;
  tl.format = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });
  tl.tickFormats = {
    day: new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric" }),
    week: tl.format,
    month: new Intl.DateTimeFormat(locale, { month: "short", year: "numeric" })
  };
}
function adopt(tl, model) {
  const { seen, state } = tl;
  const selectedId = model.selectedId ?? null;
  if (selectedId !== seen.selectedId) {
    seen.selectedId = selectedId;
    state.selectedId = selectedId;
  }
  const gutter = Number.isFinite(model.gutter) ? model.gutter : null;
  if (gutter !== seen.gutter) {
    seen.gutter = gutter;
    if (gutter !== null) applyGutter(tl, gutter);
  }
  const focusId = model.focusId ?? null;
  if (focusId !== seen.focusId) {
    seen.focusId = focusId;
    if (focusId !== null) {
      tl.reveal = focusId;
      state.focusId = focusId;
    }
  }
}
function applyModel2(tl, model) {
  const { state } = tl;
  if (model.scale !== tl.lastScale && Object.hasOwn(TIMELINE_SCALES, model.scale)) state.scale = model.scale;
  tl.lastScale = model.scale;
  state.items = normalizeItems(model.items ?? []);
  tl.byId = new Map(state.items.map((item) => [item.id, item]));
  tl.groups = new Map(state.items.filter((item) => item.groupId !== null).map((item) => [item.groupId, item.collapsed]));
  state.now = toDate(model.now) ?? /* @__PURE__ */ new Date();
  if (model.locale !== tl.locale || !tl.format) writeFormats(tl, model.locale);
  tl.root.setAttribute("aria-label", String(model.label ?? "Timeline"));
  adopt(tl, model);
}
function markAbilities(root, callbacks) {
  for (const [name, callback] of [
    ["data-can-move", "onChange"],
    ["data-can-create", "onCreate"],
    ["data-can-link", "onLink"],
    ["data-can-fold", "onToggleGroup"],
    ["data-can-menu", "onMenu"]
  ]) {
    if (typeof callbacks[callback] === "function") root.setAttribute(name, "");
  }
}
function timelineState(doc, life, root, callbacks) {
  return {
    doc,
    life,
    root,
    callbacks,
    id: uniqueId(TL),
    labels: { ...TIMELINE_LABELS, ...callbacks.labels },
    format: null,
    lastScale: void 0,
    byId: /* @__PURE__ */ new Map(),
    groups: /* @__PURE__ */ new Map(),
    seen: { selectedId: void 0, gutter: void 0, focusId: void 0 },
    reach: { before: 0, after: 0, room: 0 },
    reveal: null,
    asked: null,
    held: null,
    away: false,
    looking: false,
    state: { scale: "week", items: [], now: /* @__PURE__ */ new Date(), pending: null, creating: null, linking: null, cursor: null, focusId: null, selectedId: null, gutter: null }
  };
}
function createTimeline(host, callbacks = {}) {
  const doc = documentOf(host);
  injectUiStyles(doc);
  const life = createLife();
  const root = el(doc, "div", { className: TL, attrs: { role: "region", [CONTROL_ATTR]: true } });
  markAbilities(root, callbacks);
  const tl = timelineState(doc, life, root, callbacks);
  root.append(toolbar2(tl));
  tl.hint = el(doc, "p", { className: `${TL}-hint` });
  tl.hintText = textNode(doc, tl.hint);
  tl.sheet = el(doc, "div", { className: `${TL}-sheet` });
  root.append(tl.hint, tl.sheet);
  tl.region = createLiveRegion(root);
  tl.say = (text2) => say(tl.region, text2);
  tl.render = () => render6(tl);
  tl.paint = () => paint3(tl);
  tl.busy = () => Boolean(tl.state.pending || tl.state.creating || tl.state.linking);
  tl.describe = (item) => describeItem(tl, item);
  tl.scrollToNow = () => {
    const x = xOf(tl.state.now, tl.domain, tl.state.scale);
    tl.sheet.scrollLeft = Math.max(0, x - tl.sheet.clientWidth / 2);
  };
  bindTimeline(tl);
  host.append(root);
  return {
    update(model = {}) {
      if (life.dead) return;
      applyModel2(tl, model);
      if (!tl.busy()) tl.render();
    },
    /** The moment at the track's left edge and the rows' offset (`./place.js`); null before anything is drawn or asked. */
    visibleStart: () => visibleStart(tl),
    /** Show `date` at the track's left edge and, given, the rows at `top`: once, at once or at the first draw. False for no date. */
    scrollToDate: (date, { top } = {}) => !life.dead && scrollToDate(tl, date, top),
    destroy() {
      if (life.destroy()) root.remove();
    }
  };
}

// ui/graph/geometry.js
var MIND_SPACE = { root: 76, level: 48, branch: 26, gap: 10, widths: [3.5, 2.5, 2] };
function mindHeight(ids, bands, gap) {
  return ids.reduce((sum, id) => sum + bands.get(id), 0) + gap * Math.max(0, ids.length - 1);
}
function visit(ids, tree, see) {
  const pending = ids.map((id) => [id, 1]).reverse();
  while (pending.length) {
    const [id, depth] = pending.pop();
    see(id, depth);
    const children = tree.get(id) ?? [];
    for (let i = children.length - 1; i >= 0; i--) pending.push([children[i], depth + 1]);
  }
}
function mindBands(tree, looks, centre, space = MIND_SPACE) {
  const order = [];
  visit(tree.get(centre) ?? [], tree, (id) => order.push(id));
  const bands = /* @__PURE__ */ new Map();
  for (const id of order.reverse()) {
    bands.set(id, Math.max(looks.get(id).h, mindHeight(tree.get(id) ?? [], bands, space.gap)));
  }
  return bands;
}
function mindSplit(mains, bands) {
  const total = mains.reduce((sum, id) => sum + bands.get(id), 0);
  let [best, right, run2] = [Infinity, 0, 0];
  for (let k = 0; k <= mains.length; k += 1) {
    const off = Math.abs(2 * run2 - total);
    if (off <= best) [best, right] = [off, k];
    run2 += k < mains.length ? bands.get(mains[k]) : 0;
  }
  return right;
}
function mindPlan(ids, tree, looks, bands, space = MIND_SPACE) {
  const widths = [0];
  visit(ids, tree, (id, depth) => {
    widths[depth] = Math.max(widths[depth] ?? 0, looks.get(id).w);
  });
  const offsets = [0, space.root];
  for (let d = 1; d < widths.length - 1; d++) offsets.push(offsets[d] + widths[d] + space.level);
  const reach2 = ids.length ? offsets[widths.length - 1] + widths.at(-1) : 0;
  return { ids, offsets, reach: reach2, height: mindHeight(ids, bands, space.branch) };
}
function mindStack(ids, top, depth, side) {
  const { looks, bands, tree, offsets, at, edge, sign, space = MIND_SPACE } = side;
  const nextY = [];
  nextY[depth] = top;
  visit(ids, tree, (id, level) => {
    const d = level + depth - 1;
    const { w, h } = looks.get(id);
    const middle3 = nextY[d] + bands.get(id) / 2;
    const inner = edge + sign * offsets[d];
    at.set(id, { x: sign > 0 ? inner : inner - w, y: middle3 - h / 2, w, h, depth: d, sign });
    nextY[d + 1] = middle3 - mindHeight(tree.get(id) ?? [], bands, space.gap) / 2;
    nextY[d] += bands.get(id) + (d === 1 ? space.branch : space.gap);
  });
}
function mindLayout(centre, mains, tree, looks, bothSides = true, space = MIND_SPACE) {
  const bands = mindBands(tree, looks, centre, space);
  const k = bothSides ? mindSplit(mains, bands) : mains.length;
  const right = mindPlan(mains.slice(0, k), tree, looks, bands, space);
  const left = mindPlan(mains.slice(k).reverse(), tree, looks, bands, space);
  const root = looks.get(centre);
  const tall = Math.max(root.h, right.height, left.height);
  const at = /* @__PURE__ */ new Map([[centre, { x: left.reach, y: (tall - root.h) / 2, w: root.w, h: root.h, depth: 0, sign: 0 }]]);
  for (const [plan, sign, edge] of [[right, 1, left.reach + root.w], [left, -1, left.reach]]) {
    mindStack(plan.ids, (tall - plan.height) / 2, 1, { tree, looks, bands, at, sign, edge, space, offsets: plan.offsets });
  }
  return at;
}
function mindTones(mains, tree) {
  const tones = /* @__PURE__ */ new Map();
  mains.forEach((id, k) => visit([id], tree, (kid) => tones.set(kid, k)));
  return tones;
}
function mindCurve([x0, y0], [x1, y1]) {
  const mid = (x0 + x1) / 2;
  const at = (t) => {
    const [a, b, c, d] = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3];
    return [Math.round((a * x0 + (b + c) * mid + d * x1) * 10) / 10, Math.round(((a + b) * y0 + (c + d) * y1) * 10) / 10];
  };
  return Array.from({ length: 17 }, (_, k) => at(k / 16));
}
function mindRim(root, [, ty], sign) {
  const [cx, cy, a, b] = [root.x + root.w / 2, root.y + root.h / 2, root.w / 2, root.h / 2];
  const dy = Math.max(-b * 0.6, Math.min(b * 0.6, (ty - cy) * 0.3));
  return [cx + sign * a * Math.sqrt(1 - (dy / b) ** 2), cy + dy];
}
function mindTaper(points, widthAt) {
  const normal = (k) => {
    const [a, b] = [points[Math.max(0, k - 1)], points[Math.min(points.length - 1, k + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  const side = (sign) => points.map(([x, y], k) => {
    const [nx, ny] = normal(k);
    const half = sign * widthAt(k) / 2;
    return [Math.round((x + nx * half) * 10) / 10, Math.round((y + ny * half) * 10) / 10];
  });
  return [...side(1), ...side(-1).reverse()];
}

// ui/graph/organic.js
var SPACE = { root: 88, level: 72, branch: 26, gap: 20 };
function organicMetrics(g) {
  const view = g.doc.defaultView;
  const scale = (parseFloat(view?.getComputedStyle?.(g.doc.documentElement).fontSize) || 16) / 16;
  const family = view?.getComputedStyle?.(g.nodeLayer).fontFamily || "sans-serif";
  const coarse = view?.matchMedia?.("(pointer: coarse)").matches;
  const key = [scale, family, coarse, g.doc.fonts?.status].join(":");
  if (g.metrics?.key === key && g.metrics.session === g.sessionKey) return g.metrics;
  const ctx = g.doc.createElement("canvas").getContext?.("2d");
  const widths = /* @__PURE__ */ new Map();
  function width(text2, px, weight) {
    const font = weight + " " + px * scale + "px " + family;
    const id = font + ":" + text2;
    if (widths.has(id)) return widths.get(id);
    if (!ctx) return text2.length * px * 0.55 * scale;
    ctx.font = font;
    const measured = ctx.measureText(text2).width;
    if (widths.size >= 24e3) widths.clear();
    widths.set(id, measured);
    return measured;
  }
  g.metrics = { key, session: g.sessionKey, width, scale, coarse };
  return g.metrics;
}
function wrap(text2, limit, measure3) {
  const length = measure3(text2);
  if (length <= limit) return { width: length, lines: 1 };
  let best = Infinity;
  if (length < 2.6 * limit) {
    const middle3 = Math.floor(text2.length / 2);
    for (const i of [text2.lastIndexOf(" ", middle3), text2.indexOf(" ", middle3)]) {
      if (i > 0) best = Math.min(best, Math.max(measure3(text2.slice(0, i)), measure3(text2.slice(i + 1))));
    }
  }
  return { width: best < 1.3 * limit ? best : limit, lines: 2 };
}
function organicSize(node2, shape, depth, count, compact, metrics = {}) {
  const { scale = 1, coarse, width = (text2, px2) => text2.length * px2 * 0.55 } = metrics;
  const title = (node2.icon ? node2.icon + " " : "") + String(node2.label ?? node2.id);
  const px = depth === 0 ? 20 : depth === 1 ? 17 : 15;
  const limit = (depth === 0 ? 248 : depth === 1 ? 202 : 176) * scale;
  const step = coarse ? 55 : 32;
  const toggle2 = (n) => n ? Math.max(step, 22 + width(String(n), 14, 500)) + 5 : 0;
  const time = !compact && node2.time ? Math.min(116 * scale, width(node2.time.text, 14, 500) + 6) : 0;
  const cues = toggle2(count) + toggle2(node2.activityCount) + time;
  const status = !compact && (node2.status || node2.priority) ? 14 : 0;
  const padding = depth === 0 || shape === "ellipse" ? 48 : 24;
  const measure3 = (text2) => width(text2, px, depth <= 1 || node2.emphasis ? 600 : 500) + 3;
  const label = wrap(title.slice(0, 512), Math.max(limit, cues + status), measure3);
  const w = Math.max(depth ? 88 : 160, Math.max(label.width + (cues ? 0 : status), cues + status) + padding);
  const row = cues ? Math.max(22, 16 * scale) + 3 : 0;
  const h = label.lines * px * scale * 1.25 + row + (depth ? compact ? 11 : 16 : 24);
  return { w: Math.ceil(w), h: Math.max(coarse ? 55 : 44, Math.ceil(h)), shape };
}
function sector(kind) {
  if (kind === "related") return { sign: -1, lane: 0 };
  if (kind === "needed-by") return { sign: -1, lane: 2 };
  if (kind === "depends-on") return { sign: 1, lane: 2 };
  if (kind === "parent") return { sign: -1, lane: 1 };
  if (kind === "child") return { sign: 1, lane: 1 };
}
function partition(mains, bands, prior, sectors) {
  const split2 = mindSplit(mains, bands);
  const peers = sectors && mains.every((id) => sectors.get(id) === "related");
  const side = peers && prior?.get(mains[0])?.sign;
  const regroup = side && mains.length > 1 && mains.every((id) => prior.get(id)?.sign === side);
  if (peers) sectors = null;
  const right = [[], [], []], left = [[], [], []], used = /* @__PURE__ */ new Set(), sides2 = /* @__PURE__ */ new Map();
  let balance = 0, next = 0;
  for (const [i, id] of mains.entries()) {
    const old = prior?.get(id);
    if (old?.depth !== 1) continue;
    const sign = regroup ? i < split2 ? 1 : -1 : sector(sectors?.get(id))?.sign ?? old.sign;
    sides2.set(id, { sign, branch: old.branch });
    used.add(old.branch);
    balance += sign * (bands.get(id) + SPACE.branch);
  }
  const initial = !sectors && !sides2.size;
  for (const [i, id] of mains.entries()) {
    const target = sector(sectors?.get(id));
    if (!sides2.has(id)) {
      const sign = target?.sign ?? ((initial ? i < split2 : balance <= 0) ? 1 : -1);
      while (used.has(next)) next++;
      sides2.set(id, { sign, branch: next++ });
      balance += sign * (bands.get(id) + SPACE.branch);
    }
    (sides2.get(id).sign > 0 ? right : left)[target?.lane ?? 1].push(id);
  }
  return { right: right.flat(), left: sectors ? left.flat() : left.flat().reverse(), sides: sides2 };
}
function prepend(line, width, y) {
  const span = { width, dy: y, next: line?.first };
  if (!line) return { first: span, last: span, end: y };
  line.first.dy -= y;
  line.first = span;
  return line;
}
function shift2(line, dy) {
  line.first.dy += dy;
  line.end += dy;
}
function append(line, tail, first, y, offset) {
  first.dy = y + offset - line.end;
  line.last.next = first;
  line.last = tail.last;
  line.end = tail.end + offset;
}
function pack(group, next, gap) {
  let a = group.bottom.first, b = next.top.first;
  let above = a.dy, below = b.dy, drop = -Infinity;
  while (a && b) {
    drop = Math.max(drop, above - below + gap);
    const width = Math.min(a.width, b.width);
    a.width -= width;
    b.width -= width;
    if (!a.width) {
      a = a.next;
      above += a?.dy ?? 0;
    }
    if (!b.width) {
      b = b.next;
      below += b?.dy ?? 0;
    }
  }
  shift2(next.bottom, drop);
  if (a) append(next.bottom, group.bottom, a, above, 0);
  if (b) append(group.top, next.top, b, below, drop);
  group.bottom = next.bottom;
  return drop;
}
function fan(ids, contours, offsets, main, outlet = 0) {
  if (!ids.length) return null;
  const reach2 = main ? SPACE.root : SPACE.level;
  const gap = main ? SPACE.branch : SPACE.gap;
  const height = ids.reduce((h, id) => h + gap + 2 * contours.get(id).bottom.first.dy, -gap);
  const bow = Math.min(144, Math.max(0, (height - 265) / 4));
  let group, drop = 0;
  for (const [index, id] of ids.entries()) {
    const next = contours.get(id);
    const t = ids.length < 3 ? 1 : 2 * index / (ids.length - 1) - 1;
    const arc = Math.round(24 * (1 - t * t) + bow * (1 - 0.72 * t * t));
    next.top.first.width += arc;
    next.bottom.first.width += arc;
    if (group) drop = pack(group, next, gap);
    else group = next;
    offsets.set(id, { x: reach2 + arc, y: drop });
    contours.delete(id);
  }
  const middle3 = drop / 2;
  for (const id of ids) offsets.get(id).y -= middle3;
  shift2(group.top, -middle3);
  shift2(group.bottom, -middle3);
  group.top = prepend(group.top, reach2, group.top.first.dy);
  group.bottom = prepend(group.bottom, reach2, Math.max(outlet, group.bottom.first.dy));
  return group;
}
function outlines(centre, tree, sizes, offsets) {
  const queue = [centre], contours = /* @__PURE__ */ new Map();
  for (const parent of queue) for (const child of tree.get(parent)) queue.push(child);
  for (let i = queue.length - 1; i > 0; i--) {
    const id = queue[i], { w, h } = sizes.get(id);
    const group = fan(tree.get(id), contours, offsets, false, h / 2);
    const top = prepend(group?.top, w, -h / 2);
    const bottom = prepend(group?.bottom, w, h / 2);
    contours.set(id, { top, bottom });
  }
  return contours;
}
function organicLayout({ centre, tree, sizes, sectors }, prior) {
  const bands = mindBands(tree, sizes, centre, SPACE);
  const { right, left, sides: sides2 } = partition(tree.get(centre), bands, prior, sectors);
  const offsets = /* @__PURE__ */ new Map();
  const contours = outlines(centre, tree, sizes, offsets);
  fan(right, contours, offsets, true);
  fan(left, contours, offsets, true);
  const root = { x: 0, y: 0, ...sizes.get(centre), sign: 0 };
  const at = /* @__PURE__ */ new Map([[centre, root]]);
  for (const [source, parent] of at) for (const id of tree.get(source)) {
    const { w, h } = sizes.get(id);
    const { sign, branch } = parent === root ? sides2.get(id) : parent;
    const offset = offsets.get(id);
    const x = parent.x + (sign > 0 ? parent.w + offset.x : -w - offset.x);
    const y = parent.y + (parent.h - h) / 2 + offset.y;
    at.set(id, { x, y, w, h, sign, branch });
  }
  return at;
}
function occupied() {
  const cells = /* @__PURE__ */ new Map();
  const gap = SPACE.gap;
  function* keys(box2) {
    const right = Math.floor((box2.x + box2.width + gap) / 256);
    const bottom = Math.floor((box2.y + box2.height + gap) / 128);
    for (let x = Math.floor(box2.x / 256); x <= right; x++) {
      for (let y = Math.floor(box2.y / 128); y <= bottom; y++) yield x + ":" + y;
    }
  }
  function add(box2) {
    for (const key of keys(box2)) {
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(box2);
    }
  }
  function hit(box2) {
    const overlaps2 = (b) => b.x < box2.x + box2.width + gap && box2.x < b.x + b.width + gap && b.y < box2.y + box2.height + gap && box2.y < b.y + b.height + gap;
    for (const key of keys(box2)) {
      const other = cells.get(key)?.find(overlaps2);
      if (other) return other;
    }
  }
  return { add, hit };
}
function clearPins(cache, positions) {
  const room = occupied(), shifts = /* @__PURE__ */ new Map();
  if (cache.center) room.add(cache.center);
  for (const [id, box2] of positions) if (box2 !== cache.base.get(id)) room.add(box2);
  for (const [id, base] of cache.base) {
    let box2 = positions.get(id);
    if (box2 === base) {
      const shift3 = shifts.get(id);
      if (shift3) box2 = { ...base, x: base.x + shift3.x, y: base.y + shift3.y };
      for (let hit = room.hit(box2); hit; hit = room.hit(box2)) box2 = { ...box2, y: hit.y + hit.height + SPACE.gap };
      room.add(box2);
      positions.set(id, box2);
    }
    if (box2 === base) continue;
    const move3 = { x: box2.x - base.x, y: box2.y - base.y };
    for (const child of cache.tree.get(id)) shifts.set(child, move3);
  }
}

// ui/graph/strategies.js
var CENTER = /* @__PURE__ */ Symbol("scope");
var TWO_PI = Math.PI * 2;
var GOLDEN = Math.PI * (3 - Math.sqrt(5));
var SPACE2 = { root: 84, level: 60, branch: 32, gap: 18 };
var SHAPES = ["plain", "round", "box", "ellipse"];
function shapeOf(node2, depth, state) {
  if (SHAPES.includes(node2.shape)) return node2.shape;
  const shape = state.appearance?.shape;
  if (SHAPES.includes(shape)) return shape;
  if (!depth && ["organic", "radial"].includes(state.layout)) return "ellipse";
  return state.layout === "organic" ? "plain" : "round";
}
function dimension(value, fallback, low, high) {
  return Number.isFinite(value) && value > 0 ? Math.max(low, Math.min(value, high)) : fallback;
}
function sizeOf(node2, depth, state) {
  const shape = shapeOf(node2, depth, state);
  const compact = state.appearance?.density === "compact";
  const letters = Math.min(36, String(node2.label ?? node2.id).length);
  const room = (node2.icon ? 24 : 0) + (shape === "ellipse" ? 72 : 38);
  const line = Math.round(letters * (depth === 0 ? 9 : 7.7)) + room;
  const meta = node2.time || node2.priority || node2.status || node2.childCount;
  const minimum = !depth ? 186 : compact || !meta ? 120 : node2.time ? 210 : 168;
  const w = dimension(node2.width, Math.max(minimum, Math.min(278, line)), 64, 1024);
  const extra = shape === "ellipse" ? 16 : 0;
  const h = dimension(node2.height, (compact ? 56 : 68) + extra, 44, 512);
  return { w, h, shape };
}
var radiusOf = (item) => Math.hypot(item.w, item.h) / 2 + 12;
function weightsOf(centre, tree) {
  const walk = [centre];
  for (const id of walk) for (const child of tree.get(id)) walk.push(child);
  const weights = /* @__PURE__ */ new Map();
  for (const id of walk.reverse()) {
    const sum = tree.get(id).reduce((n, kid) => n + weights.get(kid), 0);
    weights.set(id, sum || 1);
  }
  return weights;
}
function nextRing(parent, arc, footprint) {
  const clearance = footprint / Math.sin(Math.min(Math.PI, arc) / 2);
  return Math.max(parent.outer + footprint + 20, clearance);
}
function radial(centre, tree, sizes) {
  const weights = weightsOf(centre, tree);
  const at = /* @__PURE__ */ new Map();
  const root = sizes.get(centre);
  at.set(centre, { x: -root.w / 2, y: -root.h / 2, depth: 0, start: -Math.PI / 2, arc: TWO_PI, outer: radiusOf(root) });
  for (const [parent, sector2] of at) {
    let start3 = sector2.start;
    for (const id of tree.get(parent)) {
      const size = sizes.get(id);
      const arc = sector2.arc * (weights.get(id) / weights.get(parent));
      const angle = start3 + arc / 2;
      const footprint = radiusOf(size);
      const radius = nextRing(sector2, arc, footprint);
      const x = Math.cos(angle) * radius - size.w / 2;
      const y = Math.sin(angle) * radius - size.h / 2;
      at.set(id, { x, y, start: start3, arc, outer: radius + footprint, depth: sector2.depth + 1 });
      start3 += arc;
    }
  }
  return at;
}
function network(sizes, edges2) {
  const degree = /* @__PURE__ */ new Map();
  for (const edge of edges2) {
    degree.set(edge.from, (degree.get(edge.from) ?? 0) + 1);
    degree.set(edge.to, (degree.get(edge.to) ?? 0) + 1);
  }
  if (sizes.has(CENTER)) degree.set(CENTER, Infinity);
  const ids = [...sizes.keys()].sort((a, b) => (degree.get(b) || 0) - (degree.get(a) || 0) || (a < b ? -1 : 1));
  const pitch = { x: 0, y: 0 };
  for (const { w, h } of sizes.values()) {
    pitch.x = Math.max(pitch.x, w + 32);
    pitch.y = Math.max(pitch.y, h + 36);
  }
  const at = /* @__PURE__ */ new Map();
  ids.forEach((id, index) => {
    const { w, h } = sizes.get(id);
    const radius = index ? Math.sqrt(index + 0.5) * 1.2 : 0;
    const angle = index * GOLDEN;
    const x = Math.cos(angle) * radius * pitch.x - w / 2;
    const y = Math.sin(angle) * radius * pitch.y - h / 2;
    at.set(id, { x, y });
  });
  return at;
}
function branchMap(map2, state, last) {
  const { centre, tree, sizes } = map2;
  if (map2.live) {
    const same2 = last?.live && last.centre === centre && Boolean(last.inward) === Boolean(map2.inward);
    return organicLayout(map2, same2 ? last.base : null);
  }
  if (state.layout === "radial") return radial(centre, tree, sizes);
  if (state.layout === "network") return network(sizes, state.edges);
  const organic = state.layout === "organic";
  const vertical = !organic && state.orientation === "vertical";
  const looks = vertical ? new Map([...sizes].map(([id, { w, h }]) => [id, { w: h, h: w }])) : sizes;
  const at = mindLayout(centre, tree.get(centre), tree, looks, organic, SPACE2);
  if (vertical) for (const box2 of at.values()) [box2.x, box2.y] = [box2.y, box2.x];
  return at;
}
function adjacency(state) {
  const around = new Map(state.nodes.map(({ id }) => [id, /* @__PURE__ */ new Map()]));
  for (const { from, to, kind } of state.edges) {
    const a = around.get(from), b = around.get(to);
    if (!a.has(to) || kind === "parent") a.set(to, kind === "parent" ? "child" : kind);
    if (!b.has(from) || kind === "parent") b.set(from, kind === "depends-on" ? "needed-by" : kind);
  }
  return around;
}
function aroundSubject(forest, state) {
  const centre = state.subjectId;
  const around = adjacency(state);
  const tree = new Map(state.nodes.map(({ id }) => [id, []]));
  const levels = /* @__PURE__ */ new Map([[centre, 0]]), inward = /* @__PURE__ */ new Map(), sectors = /* @__PURE__ */ new Map();
  function place5(from, to, kind) {
    tree.get(from).push(to);
    levels.set(to, levels.get(from) + 1);
    if (kind) inward.set(to, from);
    if (kind && from === centre) sectors.set(to, kind);
  }
  function walk(start3) {
    const queue = [start3];
    for (const id of queue) for (const [next, kind] of around.get(id)) {
      if (levels.has(next)) continue;
      place5(id, next, kind);
      queue.push(next);
    }
  }
  walk(centre);
  for (const root of forest.roots) {
    if (levels.has(root)) continue;
    place5(centre, root);
    walk(root);
  }
  return { centre, tree, levels, inward, sectors };
}
function hierarchy(forest, state, rows, live) {
  if (live && forest.children.has(state.subjectId)) return aroundSubject(forest, state);
  const neutral = forest.roots.length > 1;
  const centre = neutral ? CENTER : forest.roots[0];
  const tree = neutral ? new Map(forest.children).set(CENTER, forest.roots) : forest.children;
  const levels = new Map(rows.map((row) => [row.id, row.level - (neutral ? 0 : 1)]));
  if (neutral) levels.set(CENTER, 0);
  return { centre, tree, levels };
}
function measure2(forest, state, rows, metrics) {
  const live = Boolean(state.organicEditing && state.layout === "organic");
  const shape = hierarchy(forest, state, rows, live);
  const sizes = /* @__PURE__ */ new Map();
  if (shape.centre === CENTER) {
    const w = Math.min(256, Math.max(144, String(state.centerLabel ?? "").length * 8 + 58));
    sizes.set(CENTER, live ? organicSize({ label: state.centerLabel ?? metrics?.title ?? "" }, "ellipse", 0, 0, false, metrics) : { w, h: 66, shape: "ellipse" });
  }
  for (const node2 of state.nodes) {
    const depth = shape.levels.get(node2.id);
    if (!live) {
      sizes.set(node2.id, sizeOf(node2, depth, state));
      continue;
    }
    const count = node2.childCount ?? forest.children.get(node2.id).length;
    const size = organicSize(node2, shapeOf(node2, depth, state), depth, count, state.appearance?.density === "compact", metrics);
    sizes.set(node2.id, { shape: size.shape, w: dimension(node2.width, size.w, 64, 1024), h: dimension(node2.height, size.h, 44, 512) });
  }
  return { ...shape, sizes, live };
}
function reusable(last, map2, state) {
  if (!last || last.live !== map2.live || last.layout !== state.layout || last.orientation !== state.orientation) return false;
  if (last.sizes.size !== map2.sizes.size || last.centre !== map2.centre) return false;
  if (Boolean(last.inward) !== Boolean(map2.inward)) return false;
  const order = last.sizes.keys();
  for (const [id, size] of map2.sizes) {
    if (order.next().value !== id) return false;
    if (map2.sectors?.get(id) !== last.sectors?.get(id)) return false;
    const old = last.sizes.get(id);
    if (old.w !== size.w || old.h !== size.h || old.shape !== size.shape) return false;
    const children = last.tree.get(id), next = map2.tree.get(id);
    if (children.length !== next.length || children.some((kid, i) => next[i] !== kid)) return false;
  }
  if (state.layout !== "network") return true;
  return state.edges.length === last.edges.length && state.edges.every((edge, i) => edge.from === last.edges[i].from && edge.to === last.edges[i].to);
}
function measuredLayout(map2, state, last) {
  const { tree, sizes, centre, levels } = map2;
  const base = /* @__PURE__ */ new Map();
  const at = branchMap(map2, state, last);
  const tones = map2.live ? null : mindTones(tree.get(centre), tree);
  const origin2 = at.get(centre);
  let center = null;
  for (const [id, { x, y, sign, branch }] of at) {
    const { w, h, shape } = sizes.get(id);
    const box2 = { x: x - origin2.x, y: y - origin2.y, width: w, height: h, depth: levels.get(id), shape, sign, branch: branch ?? tones?.get(id) };
    if (id === CENTER) center = box2;
    else base.set(id, box2);
  }
  return {
    centre,
    tree,
    sizes,
    center,
    base,
    inward: map2.inward,
    sectors: map2.sectors,
    live: map2.live,
    layout: state.layout,
    orientation: state.orientation,
    edges: state.layout === "network" ? state.edges.map(({ from, to }) => ({ from, to })) : []
  };
}
function placed(point, value) {
  if (!Number.isFinite(value?.x) || !Number.isFinite(value?.y)) return point;
  if (Math.max(Math.abs(value.x), Math.abs(value.y)) > 1e7) return point;
  return { ...point, x: value.x, y: value.y };
}
function arrangeGraph(forest, state, rows, last, metrics) {
  if (state.nodes.length === 0) return { positions: /* @__PURE__ */ new Map(), center: null };
  const map2 = measure2(forest, state, rows, metrics);
  const cache = reusable(last, map2, state) ? last : measuredLayout(map2, state, last);
  const positions = new Map(cache.base);
  const overrides = state.placements;
  let pinned = false;
  if (overrides) for (const [id, box2] of positions) {
    if (!Object.hasOwn(overrides, id)) continue;
    const next = placed(box2, overrides[id]);
    positions.set(id, next);
    pinned ||= next !== box2;
  }
  if (pinned && cache.live) clearPins(cache, positions);
  return { cache, positions, center: cache.center };
}

// ui/graph/layout.js
var NODE_WIDTH = 208;
var NODE_HEIGHT = 68;
var LAYER_GAP = 288;
var ROW_GAP = 84;
var ROOT_GAP = 28;
var EDGE_KINDS = Object.freeze(["parent", "related", "depends-on"]);
var text = (value) => value === void 0 || value === null ? "" : String(value);
function timeOf(time) {
  if (typeof time === "string") return time.trim() === "" ? null : { iso: "", text: time, title: "" };
  if (!time || typeof time !== "object" || !time.text) return null;
  return { iso: text(time.iso), text: String(time.text), title: text(time.title ?? time.iso) };
}
function nodeOf(node2, ids) {
  const id = node2?.id;
  if (typeof id !== "string" || id.trim() === "" || ids.has(id)) throw new TypeError(`Invalid or duplicate graph node id: ${String(id)}`);
  ids.add(id);
  const count = Number(node2.childCount);
  const activities = Number(node2.activityCount);
  const activityCount = Number.isSafeInteger(activities) && activities > 0 ? activities : 0;
  return {
    id,
    label: text(node2.label ?? id),
    detail: text(node2.detail),
    status: text(node2.status),
    tone: text(node2.tone),
    icon: text(node2.icon).slice(0, 32),
    priority: text(node2.priority).slice(0, 48),
    match: typeof node2.match === "boolean" ? node2.match : void 0,
    shape: text(node2.shape),
    emphasis: Boolean(node2.emphasis),
    width: node2.width,
    height: node2.height,
    capabilities: node2.capabilities && typeof node2.capabilities === "object" ? { ...node2.capabilities } : {},
    ...activityCount ? { activityCount, activitiesOpen: Boolean(node2.activitiesOpen) } : {},
    time: timeOf(node2.time),
    childCount: Number.isInteger(count) && count > 0 ? count : activityCount ? 0 : null,
    collapsed: Boolean(node2.collapsed)
  };
}
function normalizeGraph(nodes, edges2) {
  if (!Array.isArray(nodes) || !Array.isArray(edges2)) throw new TypeError("Graph nodes and edges must be arrays");
  const ids = /* @__PURE__ */ new Set();
  const clean = nodes.map((node2) => nodeOf(node2, ids));
  const links = [];
  edges2.forEach((edge, index) => {
    if (!ids.has(edge?.from) || !ids.has(edge?.to) || edge.from === edge.to) return;
    const kind = EDGE_KINDS.includes(edge.kind) ? edge.kind : "related";
    links.push({ id: String(edge.id ?? `${edge.from}->${edge.to}#${index}`), from: edge.from, to: edge.to, kind, label: text(edge.label) });
  });
  return { nodes: clean, edges: links };
}
function cutLoops(nodes, parent) {
  const order = new Map(nodes.map((node2, index) => [node2.id, index]));
  const checked2 = /* @__PURE__ */ new Set();
  for (const node2 of nodes) {
    if (checked2.has(node2.id)) continue;
    const path = [];
    const seen = /* @__PURE__ */ new Set();
    let at = node2.id;
    while (parent.has(at) && !checked2.has(at)) {
      checked2.add(at);
      seen.add(at);
      path.push(at);
      at = parent.get(at);
    }
    if (!seen.has(at)) continue;
    const loop = path.slice(path.indexOf(at));
    parent.delete(loop.reduce((first, id) => order.get(id) < order.get(first) ? id : first));
  }
}
function forestOf2(nodes, edges2) {
  const parent = /* @__PURE__ */ new Map();
  for (const edge of edges2) if (edge.kind === "parent" && !parent.has(edge.to)) parent.set(edge.to, edge.from);
  cutLoops(nodes, parent);
  const children = new Map(nodes.map((node2) => [node2.id, []]));
  const roots = [];
  for (const node2 of nodes) (parent.has(node2.id) ? children.get(parent.get(node2.id)) : roots).push(node2.id);
  return { parent, children, roots };
}
function treeRows(forest) {
  const rows = [];
  const stack = [];
  function push(ids, level, parentId) {
    for (let i = ids.length - 1; i >= 0; i--) stack.push({ id: ids[i], level, position: i + 1, size: ids.length, parentId });
  }
  push(forest.roots, 1, null);
  while (stack.length) {
    const row = stack.pop();
    rows.push(row);
    push(forest.children.get(row.id), row.level + 1, row.id);
  }
  return rows;
}
function layoutForest(forest) {
  const positions = /* @__PURE__ */ new Map();
  let cursor = 0;
  const pending = [];
  function finish2() {
    const { id, level } = pending.pop();
    const kids = forest.children.get(id);
    const y = kids.length === 0 ? cursor : (positions.get(kids[0]).y + positions.get(kids.at(-1)).y) / 2;
    if (kids.length === 0) cursor += ROW_GAP;
    positions.set(id, { x: (level - 1) * LAYER_GAP, y });
  }
  for (const row of treeRows(forest)) {
    while (pending.length >= row.level) finish2();
    if (row.level === 1 && row.position > 1) cursor += ROOT_GAP;
    pending.push(row);
  }
  while (pending.length) finish2();
  return positions;
}
function layoutGraph(nodes, edges2, options = {}) {
  if (!options.layout) return layoutForest(forestOf2(nodes, edges2));
  const state = { ...options, ...normalizeGraph(nodes, edges2) };
  const forest = forestOf2(state.nodes, state.edges);
  return arrangeGraph(forest, state, treeRows(forest)).positions;
}
var round = (value) => Math.round(value * 10) / 10;
function anchorsOf(a, b) {
  const ay = a.y + NODE_HEIGHT / 2;
  const by = b.y + NODE_HEIGHT / 2;
  if (b.x >= a.x + NODE_WIDTH) {
    const bend2 = Math.max(24, (b.x - a.x - NODE_WIDTH) / 2);
    return [{ x: a.x + NODE_WIDTH, y: ay }, { x: a.x + NODE_WIDTH + bend2, y: ay }, { x: b.x - bend2, y: by }, { x: b.x, y: by }];
  }
  if (b.x + NODE_WIDTH <= a.x) {
    const bend2 = Math.max(24, (a.x - b.x - NODE_WIDTH) / 2);
    return [{ x: a.x, y: ay }, { x: a.x - bend2, y: ay }, { x: b.x + NODE_WIDTH + bend2, y: by }, { x: b.x + NODE_WIDTH, y: by }];
  }
  const out = Math.max(a.x, b.x) + NODE_WIDTH + 40 + Math.abs(by - ay) / 4;
  return [{ x: a.x + NODE_WIDTH, y: ay }, { x: out, y: ay }, { x: out, y: by }, { x: b.x + NODE_WIDTH, y: by }];
}
function edgePoint(a, b, t) {
  const [p0, p1, p2, p3] = anchorsOf(a, b);
  const u = 1 - t;
  const along2 = (axis) => round(u * u * u * p0[axis] + 3 * u * u * t * p1[axis] + 3 * u * t * t * p2[axis] + t * t * t * p3[axis]);
  return { x: along2("x"), y: along2("y") };
}
function edgePath(a, b) {
  const [p0, p1, p2, p3] = anchorsOf(a, b).map((point) => ({ x: round(point.x), y: round(point.y) }));
  return { d: `M${p0.x} ${p0.y} C${p1.x} ${p1.y} ${p2.x} ${p2.y} ${p3.x} ${p3.y}`, mid: edgePoint(a, b, 0.5) };
}
function boundsOf(positions, center = null) {
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  function include({ x, y, width = NODE_WIDTH, height = NODE_HEIGHT }) {
    left = Math.min(left, x);
    top = Math.min(top, y);
    right = Math.max(right, x + width);
    bottom = Math.max(bottom, y + height);
  }
  if (center) include(center);
  for (const point of positions.values()) include(point);
  return left === Infinity ? null : { left, top, right, bottom };
}
function emphasisOf(selectedId, forest, edges2) {
  if (selectedId === null || !forest.children.has(selectedId)) return null;
  const path = /* @__PURE__ */ new Set([selectedId]);
  for (let at = forest.parent.get(selectedId); at !== void 0; at = forest.parent.get(at)) path.add(at);
  const lit = new Set(path);
  for (const edge of edges2) {
    if (edge.from === selectedId) lit.add(edge.to);
    if (edge.to === selectedId) lit.add(edge.from);
  }
  return { path, lit };
}
function edgeLit(edge, selectedId, emphasis) {
  if (edge.from === selectedId || edge.to === selectedId) return true;
  return edge.kind === "parent" && emphasis.path.has(edge.from) && emphasis.path.has(edge.to);
}
function treeStep(forest, rows, id, key) {
  if (key === "Home") return rows[0]?.id ?? null;
  if (key === "End") return rows.at(-1)?.id ?? null;
  const parentId = forest.parent.get(id);
  if (key === "ArrowLeft") return parentId ?? null;
  if (key === "ArrowRight") return forest.children.get(id)?.[0] ?? null;
  const siblings = parentId === void 0 ? forest.roots : forest.children.get(parentId);
  const step = { ArrowUp: -1, ArrowDown: 1 }[key];
  return step === void 0 ? null : siblings[siblings.indexOf(id) + step] ?? null;
}

// ui/graph/labels.js
var CHAR_PX = 6.6;
var PAD_PX = 4;
var HEIGHT_PX = 16;
var GAP_PX = 2;
var REACH = 0.3;
var STEP = 0.025;
var labelSize = (text2) => ({ width: Math.ceil(text2.length * CHAR_PX) + PAD_PX * 2, height: HEIGHT_PX });
var lap = (a, b) => Math.max(0, Math.min(a.x + a.width / 2, b.x + b.width / 2) - Math.max(a.x - a.width / 2, b.x - b.width / 2) + GAP_PX) * Math.max(0, Math.min(a.y + a.height / 2, b.y + b.height / 2) - Math.max(a.y - a.height / 2, b.y - b.height / 2) + GAP_PX);
var OFFSETS = Array.from({ length: Math.round(REACH / STEP) * 2 + 1 }, (_, at) => at === 0 ? 0 : (at % 2 === 1 ? 1 : -1) * Math.ceil(at / 2) * STEP);
function placeLabels(labels, obstacles2 = []) {
  const placed2 = [];
  const taken = [...obstacles2];
  for (const { text: text2, at } of labels) {
    const size = labelSize(text2);
    let best, cost = Infinity;
    for (const offset of OFFSETS) {
      const chip = { ...at(0.5 + offset), ...size };
      const overlap = taken.reduce((sum, other) => sum + lap(chip, other), 0);
      if (overlap < cost) {
        cost = overlap;
        best = chip;
      }
      if (!cost) break;
    }
    placed2.push(best);
    taken.push(best);
  }
  return placed2;
}

// ui/graph/marks.js
function searchPaths(nodes, edges2, query, supplied) {
  const wanted = query.trim().toLowerCase();
  if (!wanted) return null;
  const matches = /* @__PURE__ */ new Set();
  for (const node2 of nodes) {
    const hit = supplied && typeof node2.match === "boolean" ? node2.match : node2.label.toLowerCase().includes(wanted);
    if (hit) matches.add(node2.id);
  }
  const parents = /* @__PURE__ */ new Map();
  for (const { from, to, kind } of edges2) {
    if (kind !== "parent") continue;
    if (!parents.has(to)) parents.set(to, []);
    parents.get(to).push(from);
  }
  const path = new Set(matches);
  for (const id of path) for (const parent of parents.get(id) ?? []) path.add(parent);
  return { matches, path };
}

// ui/graph/edges.js
var PART = "cloudcanvas-ui-graph";
function arrowDefs2(g) {
  const marker = svg(g.doc, "marker", { id: g.markerId, viewBox: "0 0 10 10", refX: 10, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" });
  marker.append(svg(g.doc, "path", { d: "M0,0 L10,5 L0,10 z", class: `${PART}-arrow` }));
  const defs = svg(g.doc, "defs", {});
  defs.append(marker);
  return defs;
}
function dimmed(g, edge, emphasis) {
  const hits = g.searchHits;
  if (hits) return hits.matches.size > 0 && !(hits.path.has(edge.from) && hits.path.has(edge.to));
  if (emphasis && !edgeLit(edge, g.state.selectedId, emphasis)) return true;
  const label = (id) => g.byId.get(id)?.label ?? "";
  return !matchesQuery(label(edge.from), g.state.query) && !matchesQuery(label(edge.to), g.state.query);
}
var coords = ([x, y]) => Math.round(x * 10) / 10 + " " + Math.round(y * 10) / 10;
function hubPort(box2, side, toward) {
  const a = box2.width / 2, b = box2.height / 2, r = Math.min(a, b);
  const dy = 0.84 * b * Math.tanh((toward - box2.y - b) / (100 + b));
  const cap = Math.max(0, Math.abs(dy) - (b - r));
  const dx = a - r + Math.sqrt(r * r - cap * cap);
  return [box2.x + a + side * dx, box2.y + b + dy];
}
function sides(a, b, underline, live) {
  const ay = a.y + a.height / 2;
  const by = b.y + b.height / 2;
  const sign = b.x + b.width / 2 >= a.x + a.width / 2 ? 1 : -1;
  function end3(box2, side, toward) {
    if (box2.shape === "ellipse") {
      if (live) return hubPort(box2, side, toward);
      return mindRim({ ...box2, w: box2.width, h: box2.height }, [0, toward], side);
    }
    const line = underline && box2.shape === "plain" && box2.depth > 0;
    return [side > 0 ? box2.x + box2.width : box2.x, box2.y + box2.height / (line ? 1 : 2)];
  }
  return [end3(a, sign, by), end3(b, -sign, ay)];
}
function ports(g, a, b, primary) {
  const horizontal = b.x >= a.x + a.width || a.x >= b.x + b.width;
  const vertical = b.y >= a.y + a.height || a.y >= b.y + b.height;
  const treeDown = g.state.layout === "tree" && g.state.orientation === "vertical";
  const below = vertical && (!horizontal || treeDown && primary);
  if (!below) return sides(a, b, primary && g.state.layout === "organic", g.layoutCache?.live);
  const down = b.y > a.y;
  return [[a.x + a.width / 2, down ? a.y + a.height : a.y], [b.x + b.width / 2, down ? b.y : b.y + b.height]];
}
function bend(start3, end3, vertical, elbow) {
  const [x, y] = start3, [u, v] = end3;
  const mx = (x + u) / 2, my = (y + v) / 2;
  const path = vertical ? [[x, my], [u, my]] : [[mx, y], [mx, v]];
  if (elbow) return { d: "M" + [start3, ...path, end3].map(coords).join(" L"), points: [start3, ...path, end3] };
  const flip = ([a, b]) => [b, a];
  const points = vertical ? mindCurve(flip(start3), flip(end3)).map(flip) : mindCurve(start3, end3);
  return { d: "M" + coords(start3) + " C" + [...path, end3].map(coords).join(" "), points };
}
function along(points, t) {
  const n = (points.length - 1) * t;
  const a = points[Math.floor(n)], b = points[Math.ceil(n)];
  const f = n - Math.floor(n);
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f };
}
function taper(points, to, live) {
  const path = points.slice();
  const start3 = live ? Math.max(1.5, 6 / 2 ** (to.depth - 1)) : to.depth === 1 ? 9 : to.depth === 2 ? 4 : 2.5;
  const end3 = to.depth === 1 ? 3 : live ? 1.5 : 1.8;
  const width = (i) => start3 + (end3 - start3) * Math.min(1, i / (points.length - 1));
  if (to.shape === "plain") {
    const [x, y] = path.at(-1);
    path.push([x < to.x + to.width / 2 ? to.x + to.width : to.x, y]);
  }
  return "M" + mindTaper(path, width).map(coords).join(" L") + " Z";
}
function lane(box2, sign, boxes) {
  const x = sign > 0 ? box2.r : box2.l, y = (box2.t + box2.b) / 2;
  const outer = x + sign * 14;
  let top = -Infinity, bottom = Infinity;
  for (const other of boxes) {
    if (outer < other.l - 6 || outer > other.r + 6) continue;
    if (other.b + 6 <= y) top = Math.max(top, other.b + 6);
    else if (other.t - 6 >= y) bottom = Math.min(bottom, other.t - 6);
    else return null;
  }
  return { x, y, outer, top, bottom };
}
function corridor(a, b, boxes) {
  const low = Math.min(a.outer, b.outer), high = Math.max(a.outer, b.outer);
  const end3 = Math.min(a.bottom, b.bottom), middle3 = (a.y + b.y) / 2;
  let start3 = Math.max(a.top, b.top), best;
  function consider(until) {
    if (start3 > until) return;
    const y = Math.max(start3, Math.min(middle3, until));
    if (best == null || Math.abs(y - middle3) < Math.abs(best - middle3)) best = y;
  }
  for (const box2 of boxes) {
    if (box2.l > high + 6 || box2.r < low - 6 || box2.b + 6 < start3) continue;
    consider(Math.min(end3, box2.t - 6));
    start3 = Math.max(start3, box2.b + 6);
    if (start3 > end3) break;
  }
  consider(end3);
  if (best == null) return;
  const cost = high - low + Math.abs(a.y - best) + Math.abs(b.y - best);
  return { cost, points: [[a.x, a.y], [a.outer, a.y], [a.outer, best], [b.outer, best], [b.outer, b.y], [b.x, b.y]] };
}
function lanes(boxes, vertical) {
  const rect = ({ x, y, width, height }) => vertical ? { l: y, r: y + height, t: x, b: x + width } : { l: x, r: x + width, t: y, b: y + height };
  const walls = boxes.map(rect).sort((a, b) => a.t - b.t);
  const ports2 = (box2) => [-1, 1].map((sign) => lane(rect(box2), sign, walls)).filter(Boolean);
  return (from, to, best) => {
    const targets = ports2(to);
    for (const a of ports2(from)) for (const b of targets) {
      const next = corridor(a, b, walls);
      if (next && (!best || next.cost < best.cost)) best = { ...next, vertical };
    }
    return best;
  };
}
function rounded({ points, vertical }) {
  const path = vertical ? points.map(([x, y]) => [y, x]) : points;
  const step = (a, b) => a.map((x, i) => x + Math.sign(b[i] - x) * Math.min(4, Math.abs(b[i] - x) / 2));
  let d = "M" + coords(path[0]);
  for (let i = 1; i < path.length - 1; i++) {
    const p = path[i];
    d += " L" + coords(step(p, path[i - 1])) + " Q" + coords(p) + " " + coords(step(p, path[i + 1]));
  }
  return { d: d + " L" + coords(path.at(-1)), at: (t) => along(path, t) };
}
function detours(g) {
  const boxes = [], moved = [];
  for (const id of g.visibleIds ?? g.positions.keys()) {
    const box2 = g.positions.get(id);
    boxes.push(box2);
    if (box2 !== g.layoutCache.base.get(id)) moved.push(box2);
  }
  if (g.center) boxes.push(g.center);
  let across2, down;
  return (a, b, points, natural) => {
    const blocks = (box2) => box2 !== a && box2 !== b && points.some(([x, y], i) => {
      const [u, v] = points[i + 1] ?? points[i];
      return Math.max(x, u) > box2.x - 6 && Math.min(x, u) < box2.x + box2.width + 6 && Math.max(y, v) > box2.y - 6 && Math.min(y, v) < box2.y + box2.height + 6;
    });
    if (!(natural ? moved : boxes).some(blocks)) return;
    across2 ??= lanes(boxes, false);
    down ??= lanes(boxes, true);
    const best = down(a, b, across2(a, b));
    return best && rounded(best);
  };
}
function across(g, a, b) {
  if (g.state.layout !== "organic") return null;
  const root = g.center ?? g.positions.get(g.forest.roots[0]);
  const left = (box2) => box2.x + box2.width < root.x;
  const right = (box2) => box2.x > root.x + root.width;
  if (!(left(a) && right(b) || left(b) && right(a))) return null;
  const over = a.y + b.y < root.y * 2;
  const exit = (box2) => [box2.x + box2.width / 2, over ? box2.y : box2.y + box2.height];
  const p = exit(a), q = exit(b);
  const y = over ? Math.min(p[1], q[1], root.y) - 86 : Math.max(p[1], q[1], root.y + root.height) + 86;
  const d = "M" + coords(p) + " C" + [[p[0], y], [q[0], y], q].map(coords).join(" ");
  const at = (t) => ({
    x: p[0] + (q[0] - p[0]) * t * t * (3 - 2 * t),
    y: p[1] * (1 - t) ** 3 + 3 * y * t * (1 - t) + q[1] * t ** 3
  });
  return { d, at };
}
function route(g, a, b, primary, detour, natural = false) {
  if (!g.state.layout) return { d: edgePath(a, b).d, at: (t) => edgePoint(a, b, t) };
  const style = g.state.appearance?.connector ?? "curve";
  const [p, q] = ports(g, a, b, primary);
  if (style === "line") return detour?.(a, b, [p, q], natural) ?? { d: "M" + coords(p) + " L" + coords(q), at: (t) => along([p, q], t) };
  const cross = !detour && !primary && style === "curve" && across(g, a, b);
  if (cross) return cross;
  const vertical = p[1] === a.y || p[1] === a.y + a.height && p[0] === a.x + a.width / 2;
  const curve = bend(p, q, vertical, style === "elbow");
  const reroute = detour?.(a, b, curve.points, natural);
  if (reroute) return reroute;
  const tapered = primary && g.state.layout === "organic" && style === "curve" && !vertical;
  return { d: tapered ? taper(curve.points, b, g.layoutCache?.live) : curve.d, tapered, at: (t) => along(curve.points, t) };
}
function edgeShapes(g, edge, emphasis, detour) {
  const from = g.positions.get(edge.from);
  const to = g.positions.get(edge.to);
  if (!from || !to) return null;
  const parent = edge.kind === "parent";
  const primary = parent && g.forest.parent.get(edge.to) === edge.from;
  const { inward, base } = g.layoutCache ?? {};
  const reverse = primary && inward?.get(edge.from) === edge.to;
  const branch = primary && (!inward || reverse || inward.get(edge.to) === edge.from);
  const natural = branch && base?.get(edge.from) === from && base.get(edge.to) === to;
  const outer = reverse ? from : to;
  const { d, at, tapered } = route(g, reverse ? to : from, outer, branch, detour, natural);
  const dim = dimmed(g, edge, emphasis) ? " is-dim" : "";
  const extra = parent && !primary && g.state.layout ? " is-cross" : tapered ? " is-tapered" : "";
  const path = svg(g.doc, "path", { d, class: `${PART}-edge is-${edge.kind}${dim}${extra}`, "data-kind": edge.kind });
  if (g.state.layout) path.setAttribute("data-edge-id", edge.id);
  if (g.state.layout && primary) path.style.setProperty("--graph-branch", g.branchColor(outer));
  if (edge.kind === "depends-on") path.setAttribute("marker-end", `url(#${g.markerId})`);
  return { path, label: edge.label ? { text: edge.label, dim, at } : null };
}
function labelNode(g, { text: text2, dim }, chip) {
  const group = svg(g.doc, "g", { class: `${PART}-edge-label${dim}` });
  group.append(svg(g.doc, "rect", { class: `${PART}-edge-label-back`, x: chip.x - chip.width / 2, y: chip.y - chip.height / 2, width: chip.width, height: chip.height, rx: 4 }));
  const words2 = svg(g.doc, "text", { class: `${PART}-edge-label-text`, x: chip.x, y: chip.y, "text-anchor": "middle", "dominant-baseline": "central" });
  words2.textContent = text2;
  group.append(words2);
  return group;
}
function guides(g, detour) {
  if (!g.center || g.state.layout === "network") return [];
  const roots = g.visibleIds ? g.forest.roots.filter((id) => g.visibleIds.has(id)) : g.forest.roots;
  return roots.map((id) => {
    const to = g.positions.get(id);
    const { d, tapered } = route(g, g.center, to, true, detour, g.layoutCache?.base.get(id) === to);
    const color = g.branchColor(to);
    return svg(g.doc, "path", {
      d,
      class: `${PART}-guide`,
      fill: tapered ? color : "none",
      opacity: 0.72,
      stroke: color,
      "stroke-width": tapered ? 0.5 : 2
    });
  });
}
function overview(g) {
  if (!g.overviewRows) return [];
  const groups = /* @__PURE__ */ new Map();
  for (const { id } of g.overviewRows) {
    if (g.visibleIds.has(id)) continue;
    const box2 = g.positions.get(id);
    const color = g.state.selectedIds.has(id) ? "var(--cc-accent, #2087ba)" : g.branchColor(box2);
    if (!groups.has(color)) groups.set(color, []);
    groups.get(color).push(`M${coords([box2.x, box2.y])}h${box2.width}v${box2.height}h-${box2.width}Z`);
  }
  return [...groups].map(([fill2, runs]) => svg(g.doc, "path", { d: runs.join(""), fill: fill2, opacity: 0.75, class: `${PART}-marks` }));
}
function displayedEdges(g) {
  if (!g.visibleIds) return g.state.edges;
  let outside = 80;
  return g.state.edges.filter((edge) => {
    const from = g.visibleIds.has(edge.from);
    const to = g.visibleIds.has(edge.to);
    return from && to || (from || to) && !g.overviewRows && outside-- > 0;
  });
}
function obstacles(g) {
  if (!g.state.layout) return [];
  const boxes = g.visibleIds ? Array.from(g.visibleIds, (id) => g.positions.get(id)) : [...g.positions.values()];
  if (g.center) boxes.push(g.center);
  return boxes.map(({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2, width, height }));
}
function drawEdges(g, emphasis) {
  const detour = g.layoutCache?.live && !g.drag ? detours(g) : void 0;
  const shapes = displayedEdges(g).map((edge) => edgeShapes(g, edge, emphasis, detour)).filter(Boolean);
  const labels = shapes.map((shape) => shape.label).filter(Boolean);
  const wanted = g.visibleIds ? labels.slice(0, 80) : labels;
  const taken = wanted.length ? obstacles(g) : [];
  const chips = placeLabels(wanted, taken);
  const labelsToDraw = [];
  g.chips = [];
  for (const [i, chip] of chips.entries()) {
    if (detour && taken.some((box2) => Math.abs(chip.x - box2.x) * 2 < chip.width + box2.width && Math.abs(chip.y - box2.y) * 2 < chip.height + box2.height)) continue;
    g.chips.push(chip);
    taken.push(chip);
    labelsToDraw.push(labelNode(g, wanted[i], chip));
  }
  g.svg.replaceChildren(
    arrowDefs2(g),
    ...guides(g, detour),
    ...shapes.map((shape) => shape.path),
    ...overview(g),
    ...labelsToDraw
  );
}
function drawDraft2(g, fromId, to) {
  if (to === null) {
    g.draft?.remove();
    g.draft = null;
    return;
  }
  const start3 = g.positions.get(fromId);
  if (!start3) return;
  const side = g.state.layout && to.x < start3.x + start3.width / 2 ? -1 : 1;
  const sx = start3.x + (side > 0 ? start3.width ?? NODE_WIDTH : 0);
  const sy = start3.y + (start3.height ?? NODE_HEIGHT) / 2;
  const bend2 = side * Math.round(Math.max(24, Math.abs(to.x - sx) / 2));
  if (!g.draft) {
    g.draft = svg(g.doc, "path", { class: `${PART}-draft` });
    g.overlay.append(g.draft);
  }
  g.draft.setAttribute("d", `M${sx} ${sy} C${sx + bend2} ${sy} ${Math.round(to.x - bend2)} ${Math.round(to.y)} ${Math.round(to.x)} ${Math.round(to.y)}`);
}

// ui/graph/arrange.js
var AXES = {
  horizontal: { at: "x", size: "width" },
  vertical: { at: "y", size: "height" }
};
function extent(boxes, { at, size }) {
  let lo = Infinity, hi = -Infinity, total = 0;
  for (const box2 of boxes.values()) {
    lo = Math.min(lo, box2[at]);
    hi = Math.max(hi, box2[at] + box2[size]);
    total += box2[size];
  }
  return { lo, hi, total };
}
function setPoint(out, id, point, axis, value) {
  if (point[axis] !== value) out.set(id, { x: point.x, y: point.y, [axis]: value });
}
function align(boxes, edge) {
  const changes = /* @__PURE__ */ new Map();
  if (boxes.size < 2) return changes;
  const horizontal = ["left", "center", "right"];
  const vertical = ["top", "middle", "bottom"];
  const choices2 = horizontal.includes(edge) ? horizontal : vertical;
  if (!choices2.includes(edge)) return changes;
  const axis = choices2 === horizontal ? AXES.horizontal : AXES.vertical;
  const { lo, hi } = extent(boxes, axis);
  const factor = choices2.indexOf(edge) / 2;
  for (const [id, box2] of boxes) {
    setPoint(changes, id, box2, axis.at, lo + factor * (hi - lo - box2[axis.size]));
  }
  return changes;
}
function distribute(boxes, direction) {
  const changes = /* @__PURE__ */ new Map();
  if (boxes.size < 3 || !Object.hasOwn(AXES, direction)) return changes;
  const axis = AXES[direction];
  const { lo, hi, total } = extent(boxes, axis);
  const gap = hi - lo > total ? (hi - lo - total) / (boxes.size - 1) : 16;
  const ordered = [...boxes].sort(([, a], [, b]) => a[axis.at] - b[axis.at]);
  let cursor = lo;
  for (const [id, box2] of ordered) {
    setPoint(changes, id, box2, axis.at, cursor);
    cursor += box2[axis.size] + gap;
  }
  return changes;
}
function branches(ids, edges2) {
  const children = /* @__PURE__ */ new Map();
  for (const edge of edges2) {
    if (edge.kind !== "parent") continue;
    if (!children.has(edge.from)) children.set(edge.from, []);
    children.get(edge.from).push(edge.to);
  }
  const found = new Set(ids);
  for (const id of found) {
    for (const child of children.get(id) ?? []) found.add(child);
  }
  return found;
}
function boxesOf(positions, ids) {
  const boxes = /* @__PURE__ */ new Map();
  for (const id of ids) {
    const box2 = positions.get(id);
    if (box2) boxes.set(id, box2);
  }
  return boxes;
}
function translate(boxes, dx, dy) {
  const changes = /* @__PURE__ */ new Map();
  if (!dx && !dy) return changes;
  for (const [id, box2] of boxes) changes.set(id, { x: box2.x + dx, y: box2.y + dy });
  return changes;
}
function arrangement(g, name, arg) {
  const { selectedIds, placements, edges: edges2 } = g.state;
  if (name === "align") return align(boxesOf(g.positions, selectedIds), arg);
  if (name === "distribute") return distribute(boxesOf(g.positions, selectedIds), arg);
  const release2 = /* @__PURE__ */ new Map();
  const ids = name === "arrange" ? branches(selectedIds, edges2) : g.byId.keys();
  for (const id of name === "reset" ? Object.keys(placements) : ids) {
    if (Object.hasOwn(placements, id)) release2.set(id, null);
  }
  return release2;
}

// ui/graph/drop.js
function attached(g, roots, placements = g.state.placements) {
  const ids = new Set(roots);
  for (const id of ids) {
    for (const child of g.forest.children.get(id) ?? []) {
      if (!Object.hasOwn(placements, child)) ids.add(child);
    }
  }
  return ids;
}
function releaseBranch(g) {
  const changes = /* @__PURE__ */ new Map();
  for (const id of attached(g, g.state.selectedIds, {})) {
    if (Object.hasOwn(g.state.placements, id)) changes.set(id, null);
  }
  return changes;
}
function band(g, id) {
  const box2 = g.positions.get(id);
  let top = box2.y, bottom = box2.y + box2.height;
  for (const child of attached(g, [id])) {
    const at = g.positions.get(child);
    top = Math.min(top, at.y);
    bottom = Math.max(bottom, at.y + at.height);
  }
  return { id, box: box2, top, bottom };
}
function siblingBands(g, id) {
  const parent = g.forest.parent.get(id);
  const ids = g.forest.children.get(parent) ?? g.forest.roots;
  const side = g.positions.get(id).sign;
  const rows = ids.filter((other) => g.positions.get(other).sign === side).map((other) => band(g, other));
  return rows.sort((a, b) => a.top - b.top);
}
function reorder(rows, id, slot) {
  const before = rows.findIndex((row) => row.id === id);
  if (before < 0 || slot < 0 || slot > rows.length || slot === before || slot === before + 1) return null;
  const ordered = rows.filter((row) => row.id !== id);
  ordered.splice(slot > before ? slot - 1 : slot, 0, rows[before]);
  const changes = /* @__PURE__ */ new Map();
  let top = rows[0].top;
  for (const [i, row] of ordered.entries()) {
    if (top !== row.top) changes.set(row.id, { x: row.box.x, y: row.box.y + top - row.top });
    top += row.bottom - row.top;
    if (i + 1 < rows.length) top += Math.max(12, rows[i + 1].top - rows[i].bottom);
  }
  return changes;
}
function gapAt(drag, point, scale) {
  const margin = 16 / scale;
  for (const [i, row] of drag.rows.entries()) {
    const { x, width } = row.box;
    if (row.id === drag.id || point.x < x - margin || point.x > x + width + margin) continue;
    const above = point.y < row.box.y;
    const edge = above ? row.box.y : row.box.y + row.box.height;
    const outer = above ? row.top : row.bottom;
    const y = Math.abs(point.y - edge) <= margin ? edge : outer;
    if (Math.abs(point.y - y) > margin) continue;
    const changes = reorder(drag.rows, drag.id, above ? i : i + 1);
    if (changes) return { changes, line: "M" + x + " " + (y + (above ? -6 : 6)) + "h" + width };
  }
  return null;
}
function obstructed(g, changes) {
  if (!g.state.organicEditing || g.state.layout !== "organic") return false;
  const room = occupied();
  if (g.center) room.add(g.center);
  for (const id of Object.keys(g.state.placements)) {
    if (!changes.has(id) && g.positions.has(id)) room.add(g.positions.get(id));
  }
  for (const [id, point] of changes) {
    const box2 = { ...g.positions.get(id), ...point };
    if (room.hit(box2)) return true;
    room.add(box2);
  }
  return false;
}
function lift2(g, id, ids) {
  const organic = g.state.layout === "organic";
  const roots = boxesOf(g.positions, ids);
  const single = roots.size === 1;
  const boxes = organic ? boxesOf(g.positions, attached(g, ids)) : roots;
  const rows = single && organic ? siblingBands(g, id) : [];
  const line = svg(g.doc, "path", { class: "cloudcanvas-ui-graph-slot" });
  const hint = el(g.doc, "span", { className: "cloudcanvas-ui-graph-intent", attrs: { role: "status" } });
  g.overlay.append(line);
  g.viewport.append(hint);
  return { boxes, roots, rows, single, line, hint };
}
function resolve(g, drag, target, world, delta2) {
  if (target && drag.single && g.callbacks.onTopicDrop) {
    const id = target.getAttribute("data-ui-id");
    return g.editor.can("topicDrop", drag.id) && g.editor.can("topicDrop", id) ? { target: id, label: "Review relationship" } : { label: "Cannot connect here" };
  }
  const gap = gapAt(drag, world, g.view.k);
  const changes = gap?.changes ?? translate(drag.roots, ...delta2);
  if (obstructed(g, changes)) return { label: "Space reserved" };
  return { changes, line: gap?.line, label: gap ? "Reorder branches" : "Move freely" };
}
function previewIntent(drag, intent) {
  if (drag.hint.textContent !== intent.label) drag.hint.textContent = intent.label;
  drag.line.setAttribute("d", intent.line ?? "");
}

// ui/graph/selection.js
function inside(path, x, y) {
  let hit = false, a = path.at(-1);
  for (const b of path) {
    const crosses = a.y > y !== b.y > y;
    if (crosses && x < a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y)) hit = !hit;
    a = b;
  }
  return hit;
}
function enclosed(positions, path, lasso = false) {
  const hits = [];
  if (path.length < (lasso ? 3 : 2)) return hits;
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
  for (const { x, y } of path) {
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  for (const [id, box2] of positions) {
    const x = box2.x + box2.width / 2, y = box2.y + box2.height / 2;
    if (x < left || x > right || y < top || y > bottom) continue;
    if (!lasso || inside(path, x, y)) hits.push(id);
  }
  return hits;
}
function sample(points, point, scale) {
  const prev = points.at(-1);
  if (Math.hypot(point.x - prev.x, point.y - prev.y) * scale < 2) return;
  if (points.length >= 1024) points.splice(0, points.length, ...points.filter((_, i) => i % 2 === 0));
  points.push(point);
}
function marquee(g, start3, lasso) {
  const path = svg(g.doc, "path", { class: "cloudcanvas-ui-graph-marquee" });
  const points = [start3];
  g.overlay.append(path);
  return {
    draw(point) {
      if (lasso) {
        sample(points, point, g.view.k);
        path.setAttribute("d", "M" + points.map((p) => p.x + " " + p.y).join(" L") + " Z");
      } else {
        points[1] = point;
        path.setAttribute("d", "M" + start3.x + " " + start3.y + " H" + point.x + " V" + point.y + " H" + start3.x + " Z");
      }
    },
    finish(keep) {
      path.remove();
      return keep ? enclosed(g.positions, points, lasso) : [];
    }
  };
}
function sameSelection(ids, next) {
  return ids.size === next.size && [...ids].every((id) => next.has(id));
}
function graphSelection(g) {
  const { state } = g;
  state.selectedIds = /* @__PURE__ */ new Set();
  let previous, supplied, pending;
  return {
    adopt(model, replaced) {
      if (replaced || !state.layout) {
        state.selectedIds.clear();
        previous = supplied = pending = void 0;
      }
      if (!Array.isArray(model.selectedIds) || !state.layout) {
        supplied = void 0;
        return;
      }
      const ids = new Set(model.selectedIds);
      if (model.selectedId != null) ids.add(model.selectedId);
      if (supplied && sameSelection(supplied, ids)) return;
      supplied = pending = ids;
    },
    sync() {
      const ids = new Set(pending ?? state.selectedIds);
      for (const id of ids) if (!g.byId.has(id)) ids.delete(id);
      if (!pending && previous !== state.selectedId) ids.clear();
      if (!pending && g.byId.has(state.selectedId)) ids.add(state.selectedId);
      if (pending && !ids.has(state.selectedId)) state.selectedId = ids.values().next().value ?? null;
      pending = void 0;
      previous = state.selectedId;
      state.selectedIds = ids;
    },
    select(id, { toggle: toggle2, extend: extend2, ids } = {}) {
      const next = new Set(toggle2 || extend2 ? state.selectedIds : []);
      if (ids) {
        for (const item of ids) if (g.byId.has(item)) next.add(item);
      }
      if (toggle2 && next.has(id)) next.delete(id);
      else if (g.byId.has(id)) next.add(id);
      const primary = next.has(id) ? id : [...next].at(-1) ?? null;
      const changed = primary !== state.selectedId || !sameSelection(next, state.selectedIds);
      previous = state.selectedId = primary;
      state.selectedIds = next;
      if (changed && state.layout) g.callbacks.onSelection?.([...next], primary);
      return state.selectedId;
    }
  };
}

// ui/graph/node.js
var PART2 = "cloudcanvas-ui-graph";
var NODE_CLASS = `${PART2}-node`;
var TOGGLE_CLASS = `${PART2}-toggle`;
var HANDLE_CLASS = `${PART2}-handle`;
function nodeElement(doc) {
  const node2 = el(doc, "div", { className: NODE_CLASS, attrs: { role: "treeitem", tabindex: "-1" } });
  const meta = el(doc, "span", { className: `${PART2}-node-meta`, attrs: { "aria-hidden": "true" } });
  meta.append(
    el(doc, "span", { className: `${PART2}-status` }),
    el(doc, "time", { className: `${PART2}-time` }),
    el(doc, "span", { className: TOGGLE_CLASS })
  );
  node2.append(
    el(doc, "span", { className: `${PART2}-node-label`, attrs: { "aria-hidden": "true" } }),
    meta,
    el(doc, "span", { className: HANDLE_CLASS, attrs: { "aria-hidden": "true" } })
  );
  return node2;
}
function counted(labels, count) {
  return (count === 1 ? labels.child : labels.children).replace("{count}", String(count));
}
function relationsOf(g, id) {
  const name = (other) => g.byId.get(other)?.label ?? other;
  const groups = { dependsOn: [], neededBy: [], relatedTo: [] };
  for (const edge of g.relations.get(id) ?? []) {
    if (edge.kind === "parent") {
      if (g.state.layout && edge.to === id) (groups.alsoUnder ??= []).push(name(edge.from));
      continue;
    }
    const other = edge.from === id ? edge.to : edge.from;
    if (edge.kind === "related") groups.relatedTo.push(name(other));
    else groups[edge.from === id ? "dependsOn" : "neededBy"].push(name(other));
  }
  return Object.entries(groups).filter(([, names]) => names.length > 0).map(([phrase, names]) => `${g.labels[phrase] ?? "also under"} ${names.join(", ")}`);
}
function describeNode(g, node2, count) {
  const activities = node2.activityCount ? node2.activityCount + (node2.activityCount === 1 ? " activity" : " activities") : "";
  const detail = node2.detail || g.state.organicEditing && activities;
  const parts = [node2.label, detail, node2.priority, node2.status, node2.time?.text, count > 0 ? counted(g.labels, count) : ""];
  return [...parts.filter(Boolean), ...relationsOf(g, node2.id)].join("; ");
}
function writeChip2(chip, value) {
  chip.textContent = value;
  chip.hidden = value === "";
}
function writeTime(element, time) {
  element.textContent = time?.text ?? "";
  element.hidden = !time;
  for (const [name, value] of [["datetime", time?.iso], ["title", time?.title]]) {
    if (value) element.setAttribute(name, value);
    else element.removeAttribute(name);
  }
}
function writeToggle(g, toggle2, node2, count) {
  writeChip2(toggle2, count > 0 ? String(count) : "");
  toggle2.setAttribute("title", node2.collapsed ? g.labels.expand : g.labels.collapse);
}
function writeCues(g, element, meta, node2, count) {
  const active = g.state.organicEditing && g.state.layout;
  const visible = g.state.appearance?.density !== "compact";
  const row = count || node2.activityCount || visible && node2.time;
  const dot = visible && (node2.status || node2.priority);
  attribute(element, "data-cues", active && !row ? dot ? "dot" : "none" : "");
  let activities = meta.children[3];
  if (!active || !node2.activityCount) {
    activities?.remove();
    element.removeAttribute("aria-keyshortcuts");
    return;
  }
  if (!activities) {
    activities = el(g.doc, "span", { attrs: { "data-graph-activities": "" } });
    meta.append(activities);
  }
  const verb = node2.activitiesOpen ? "Hide" : "Show";
  const enabled2 = Boolean(g.callbacks.onAction);
  activities.textContent = String(node2.activityCount);
  activities.setAttribute("data-open", String(node2.activitiesOpen));
  activities.setAttribute("title", enabled2 ? verb + " activities · Shift+Space" : "Activities");
  attribute(element, "aria-keyshortcuts", enabled2 ? "Shift+Space" : "");
}
function writeTree(element, row, node2, count) {
  element.setAttribute("aria-level", String(row.level));
  element.setAttribute("aria-posinset", String(row.position));
  element.setAttribute("aria-setsize", String(row.size));
  if (count > 0) element.setAttribute("aria-expanded", String(!node2.collapsed));
  else element.removeAttribute("aria-expanded");
}
function placeNode(element, point) {
  element.style.setProperty("--graph-x", `${point.x}px`);
  element.style.setProperty("--graph-y", `${point.y}px`);
  element.style.setProperty("width", `${point.width ?? NODE_WIDTH}px`);
  element.style.setProperty("height", `${point.height ?? NODE_HEIGHT}px`);
}
function attribute(element, name, value) {
  if (value === void 0 || value === "") element.removeAttribute(name);
  else element.setAttribute(name, String(value));
}
function writeAppearance(g, element, node2, point) {
  const [label, meta, handle] = element.children;
  const status = meta.firstElementChild;
  const advanced = g.state.layout;
  attribute(element, "data-depth", point.depth);
  attribute(element, "data-shape", point.shape);
  if (advanced && node2.emphasis) element.setAttribute("data-emphasis", "");
  else element.removeAttribute("data-emphasis");
  attribute(label, "data-icon", advanced ? node2.icon : "");
  attribute(status, "data-priority", advanced ? node2.priority : "");
  if (advanced && node2.priority) status.hidden = false;
  if (advanced) element.style.setProperty("--graph-branch", g.branchColor(point));
  else element.style.removeProperty("--graph-branch");
  handle.hidden = Boolean(advanced && (g.state.capabilities?.connect === false || node2.capabilities.connect === false));
  if (handle.hidden) handle.style.display = "none";
  else handle.style.removeProperty("display");
}
function writeNode(g, element, row) {
  const node2 = g.byId.get(row.id);
  const count = g.countOf(row.id);
  const [label, meta, handle] = element.children;
  const [status, time, toggle2] = meta.children;
  element.setAttribute("data-ui-id", node2.id);
  element.setAttribute("title", node2.label);
  element.setAttribute("aria-label", describeNode(g, node2, count));
  writeTree(element, row, node2, count);
  if (node2.tone) element.setAttribute("data-tone", node2.tone);
  else element.removeAttribute("data-tone");
  label.textContent = node2.label;
  writeChip2(status, node2.status);
  writeTime(time, node2.time);
  writeToggle(g, toggle2, node2, count);
  writeCues(g, element, meta, node2, count);
  attribute(status, "title", g.state.organicEditing ? [node2.priority, node2.status].filter(Boolean).join(" · ") : "");
  handle.setAttribute("title", g.labels.link);
  const point = g.positions.get(row.id);
  writeAppearance(g, element, node2, point);
  placeNode(element, point);
}

// ui/graph/keys.js
var MOVES = /* @__PURE__ */ new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"]);
function toggle(g, id, collapsed) {
  if (!g.callbacks.onToggle || g.countOf(id) === 0) return false;
  g.callbacks.onToggle(id, collapsed);
  return true;
}
function moveKey(g, id, key, extend2) {
  const open2 = g.countOf(id) > 0 && !g.byId.get(id).collapsed;
  if (key === "ArrowRight" && !open2 && toggle(g, id, false)) return;
  if (key === "ArrowLeft" && open2 && toggle(g, id, true)) return;
  const next = treeStep(g.forest, g.rows, id, key);
  if (next !== null) g.select(next, { focus: true, extend: extend2 });
}
function menuPoint2(element) {
  const rect = element.getBoundingClientRect();
  return { x: rect.left, y: rect.bottom };
}
function verbOf2(g, id, event, element) {
  const cb = g.callbacks;
  const menu = event.key === "ContextMenu" || event.key === "F10" && event.shiftKey;
  if (menu) return cb.onMenu ? () => cb.onMenu(id, menuPoint2(element)) : null;
  if (event.key === "Enter" && cb.onOpen) return () => {
    event.stopPropagation();
    if (!event.repeat && !event.shiftKey && !g.state.connectId) cb.onOpen(id);
  };
  if (event.key === "Enter") return cb.onActivate ? () => cb.onActivate(id) : null;
  if (event.key === "+" || event.key === "Insert") return cb.onAdd ? () => cb.onAdd(id) : null;
  if (event.key === "Delete" || event.key === "Backspace") return cb.onDelete ? () => cb.onDelete(id) : null;
  if (event.key === " ") return cb.onToggle ? () => toggle(g, id, !g.byId.get(id).collapsed) : null;
  if (event.key === "/") return () => {
    g.search.focus();
    g.search.select?.();
  };
  if (event.key === "0") return () => g.fit({ report: true });
  return null;
}
function editKey(g, id, event) {
  const { key, shiftKey } = event;
  if (event.altKey) return nudge(g, id, event);
  if (event.ctrlKey || event.metaKey) return chord(g, id, event);
  if (key === "Escape" && !g.drag && g.state.tool === "pan" && g.state.selectedIds.size > 1) {
    g.select(id, { focus: true });
    return true;
  }
  let name;
  if (key === "Enter" && g.state.connectId) name = "connect";
  else if (key === "Enter" && shiftKey) name = "sibling";
  else if (key === " " && shiftKey && g.editor.can("activities", id)) name = "activities";
  else if (key === "+" || key === "Insert") name = "child";
  else if (key === "F2") name = "rename";
  else if (key === "Delete" || key === "Backspace") name = "delete";
  if (!name) return false;
  if (!event.repeat) g.editor.command(name, id);
  return true;
}
function nudge(g, id, event) {
  const distance = event.shiftKey ? 1 : 8;
  switch (event.key) {
    case "ArrowLeft":
      return g.editor.nudge(id, -distance, 0);
    case "ArrowRight":
      return g.editor.nudge(id, distance, 0);
    case "ArrowUp":
      return g.editor.nudge(id, 0, -distance);
    case "ArrowDown":
      return g.editor.nudge(id, 0, distance);
    default:
      return false;
  }
}
function chord(g, id, event) {
  switch (event.key.toLowerCase()) {
    case "a":
      g.editor.command("selectAll");
      break;
    case " ":
      g.select(id, { toggle: true, focus: false });
      break;
    case "z":
      return g.editor.command(event.shiftKey ? "redo" : "undo") || !g.state.organicEditing;
    case "y":
      return g.editor.command("redo") || !g.state.organicEditing;
    default:
      return false;
  }
  return true;
}
function onGraphKey(g, event) {
  const element = event.target.closest?.(`.${NODE_CLASS}`);
  if (!element || !g.nodeLayer.contains(element) || isMore(event.target) || event.defaultPrevented || event.isComposing) return;
  if (g.callbacks.onOpen && event.target !== element && event.target.closest("button, input, textarea, [contenteditable]")) return;
  const id = element.getAttribute("data-ui-id");
  if (!g.byId.has(id) || g.drag && g.state.layout) return;
  if (g.state.layout && editKey(g, id, event)) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (MOVES.has(event.key)) {
    event.preventDefault();
    moveKey(g, id, event.key, Boolean(g.state.layout && event.shiftKey));
    return;
  }
  const verb = verbOf2(g, id, event, element);
  if (!verb) return;
  event.preventDefault();
  verb();
}

// ui/graph/more.js
var PART3 = "cloudcanvas-ui-graph";
function elementOf(g, id) {
  return Array.from(g.nodeLayer.children).find((node2) => node2.getAttribute("data-ui-id") === id) ?? null;
}
function syncMore3(g) {
  const id = g.state.selectedId;
  const node2 = id !== null && typeof g.callbacks.onMenu === "function" && g.drag === null ? elementOf(g, id) : null;
  if (!node2) {
    g.more?.remove();
    return;
  }
  g.more ??= moreButton(g.doc, `${PART3}-more`);
  nameMore(g.more, g.labels.more, g.byId.get(id).label);
  if (g.more.parentElement !== node2) node2.append(g.more);
}
function pressMore3(g, target) {
  if (!isMore(target)) return false;
  const node2 = target.closest(`.${PART3}-node`);
  g.callbacks.onMenu?.(node2.getAttribute("data-ui-id"), belowMore(target.closest(`.${MORE_CLASS}`)));
  return true;
}

// ui/graph/interact.js
var NODE = `.${NODE_CLASS}`;
var MINIMAP = ".cloudcanvas-ui-graph-minimap";
var NO_DRAG = `${MINIMAP}, input, button, .${TOGGLE_CLASS}, [data-graph-activities]`;
var pointOf2 = (event) => ({ x: event.clientX, y: event.clientY });
var idOf = (node2) => node2?.getAttribute("data-ui-id");
function dragModeOf(g, event) {
  const { target } = event;
  if (target.closest?.(NO_DRAG) || isMore(target)) return null;
  const node2 = target.closest?.(NODE);
  const id = idOf(node2);
  if (node2 && !g.byId.has(id)) return null;
  if (target.closest?.(`.${HANDLE_CLASS}`)) {
    const enabled2 = g.state.layout ? g.editor.can("connect", id) : g.callbacks.onConnect;
    return enabled2 ? "link" : null;
  }
  if (!g.state.layout) return node2 && g.callbacks.onDropOn ? "move" : null;
  if (g.state.tool === "box" || g.state.tool === "lasso") return g.state.tool;
  if (!node2) return event.altKey ? "lasso" : event.shiftKey ? "box" : null;
  if (event.pointerType === "touch" && !g.state.selectedIds.has(id)) return null;
  return !g.state.connectId && g.editor.can("move", id) ? "place" : null;
}
function worldAt(g, point, inside2 = false) {
  const rect = g.viewport.getBoundingClientRect();
  if (inside2 && (point.x < rect.left || point.x > rect.right || point.y < rect.top || point.y > rect.bottom)) return null;
  return { x: (point.x - rect.left - g.view.x) / g.view.k, y: (point.y - rect.top - g.view.y) / g.view.k };
}
function targetAt(g, drag, point) {
  const node2 = g.doc.elementFromPoint?.(point.x, point.y)?.closest?.(NODE);
  if (!node2 || !g.nodeLayer.contains(node2) || node2 === drag.element) return null;
  if (g.state.layout && drag.mode !== "place" && !g.editor.can("connect", idOf(node2))) return null;
  return node2;
}
function startDrag2(g, gesture, point) {
  g.pressId = null;
  const { mode, element, extend: extend2 } = gesture;
  if (mode === "box" || mode === "lasso") {
    g.drag = { mode, extend: extend2, marquee: marquee(g, worldAt(g, point), mode === "lasso") };
  } else {
    const id = idOf(element);
    if (!g.positions.has(id) || !g.nodeLayer.contains(element)) return;
    const group = mode === "place" && g.state.selectedIds.has(id);
    const ids = group ? g.state.selectedIds : [id];
    const lifted = mode === "place" && g.state.organicEditing ? lift2(g, id, ids) : null;
    const boxes = lifted?.boxes ?? boxesOf(g.positions, ids);
    const faces = Array.from(g.nodeLayer.children).filter((node2) => boxes.has(idOf(node2)));
    g.drag = { mode, id, element, press: point, boxes, faces, target: null, ...lifted };
    if (mode !== "link") for (const node2 of faces) node2.classList.add("is-dragging");
  }
  syncMore3(g);
}
function delta(g, drag, point) {
  return [(point.x - drag.press.x) / g.view.k, (point.y - drag.press.y) / g.view.k];
}
function dropAt2(g, drag, target, point) {
  const world = worldAt(g, point, true);
  return world ? resolve(g, drag, target, world, delta(g, drag, point)) : { label: "Release to cancel" };
}
function preview2(g, drag, point) {
  const [dx, dy] = delta(g, drag, point);
  for (const node2 of drag.faces) {
    const id = idOf(node2);
    const box2 = drag.boxes.get(id);
    const at = { ...box2, x: box2.x + dx, y: box2.y + dy };
    g.positions.set(id, at);
    placeNode(node2, at);
  }
  drawEdges(g, g.emphasis);
}
function moveDrag(g, point) {
  const drag = g.drag;
  if (drag.marquee) return drag.marquee.draw(worldAt(g, point));
  if (drag.hint) {
    const target = targetAt(g, drag, point);
    const intent = dropAt2(g, drag, target, point);
    setDropTarget(drag, intent.target ? target : null);
    previewIntent(drag, intent);
  }
  if (drag.mode === "link") drawDraft2(g, drag.id, worldAt(g, point));
  else preview2(g, drag, point);
  if (drag.mode !== "place") setDropTarget(drag, targetAt(g, drag, point));
}
function finishMarquee(g, drag, point) {
  if (point) drag.marquee.draw(worldAt(g, point));
  const ids = drag.marquee.finish(Boolean(point));
  if (g.updating) return;
  if (g.state.tool !== "pan") g.editor.command("pan");
  if (point) g.select(ids[0] ?? null, { ids, extend: drag.extend, focus: false });
  else syncMore3(g);
}
function place3(g, drag, point, intent) {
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
  const target = point && (mode !== "place" || drag.hint) ? targetAt(g, drag, point) : null;
  const intent = drag.hint && point && dropAt2(g, drag, target, point);
  drag.hint?.remove();
  drag.line?.remove();
  setDropTarget(drag, null);
  drawDraft2(g, id, null);
  for (const node2 of drag.faces) {
    node2.classList.remove("is-dragging");
    g.positions.set(idOf(node2), drag.boxes.get(idOf(node2)));
  }
  if (g.updating) return;
  if (point && mode === "place") return place3(g, drag, point, intent);
  g.render();
  if (!target || !g.byId.has(id) || !g.byId.has(idOf(target))) return;
  if (mode === "move") g.callbacks.onDropOn(id, idOf(target));
  else if (g.state.layout) g.editor.join(id, idOf(target));
  else g.callbacks.onConnect(id, idOf(target));
}
function bindNodeDrag(g) {
  let gesture;
  return trackDrag(g.life, g.viewport, {
    selector: ".cloudcanvas-ui-graph-viewport",
    get touchDelay() {
      return g.state.layout ? 0 : void 0;
    },
    canStart: (_, event) => {
      const mode = dragModeOf(g, event);
      if (!mode || g.drag) return false;
      gesture = { mode, element: event.target.closest(NODE), extend: event.ctrlKey || event.metaKey };
      return true;
    },
    onStart: (_, point) => startDrag2(g, gesture, point),
    onMove: (point) => {
      if (g.drag) moveDrag(g, point);
    },
    onEnd: (point) => {
      if (g.drag) endDrag(g, point);
    }
  });
}
var middle2 = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
var apart2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function follow3(g, gesture, pointers) {
  const points = [...pointers.values()];
  const rect = g.viewport.getBoundingClientRect();
  if (points.length === 1) {
    g.view = { ...gesture.view, x: gesture.view.x + points[0].x - gesture.at.x, y: gesture.view.y + points[0].y - gesture.at.y };
  } else {
    const centre = middle2(points[0], points[1]);
    const anchor = { x: (gesture.at.x - rect.left - gesture.view.x) / gesture.view.k, y: (gesture.at.y - rect.top - gesture.view.y) / gesture.view.k };
    const k = g.clampScale(gesture.view.k * apart2(points[0], points[1]) / gesture.span);
    g.view = { k, x: centre.x - rect.left - anchor.x * k, y: centre.y - rect.top - anchor.y * k };
  }
  g.fitted = true;
  g.applyView({ report: true });
}
function gestureOf(g, pointers) {
  const points = [...pointers.values()].slice(0, 2);
  const at = points.length === 2 ? middle2(points[0], points[1]) : points[0];
  return { at, view: { ...g.view }, span: points.length === 2 ? Math.max(1, apart2(points[0], points[1])) : 1 };
}
var PAN_SLOP_PX = 4;
function holdClick(g) {
  g.panned = true;
  g.life.later(() => {
    g.panned = false;
  }, 0);
}
function capture(g, pointerId) {
  try {
    g.viewport.setPointerCapture?.(pointerId);
  } catch {
  }
}
function bindPan(g, drag) {
  const pointers = /* @__PURE__ */ new Map();
  let gesture = null;
  g.life.on(g.viewport, "pointerdown", (event) => {
    g.cancelledPress = false;
    if (event.button !== 0 || event.target.closest?.(NO_DRAG) || pointers.size >= 2) return;
    const touch = g.state.layout && event.pointerType === "touch";
    if (g.drag && (!touch || !pointers.size)) return;
    const reserved = dragModeOf(g, event) !== null;
    if (reserved && !touch) return;
    pointers.set(event.pointerId, pointOf2(event));
    if (pointers.size > 1) drag.cancel();
    gesture = { ...gestureOf(g, pointers), moved: pointers.size > 1, reserved: pointers.size === 1 && reserved };
  });
  g.life.on(g.viewport, "pointermove", (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, pointOf2(event));
    if (g.drag || gesture.reserved || g.held) return;
    if (!gesture.moved && apart2(gesture.at, { x: event.clientX, y: event.clientY }) > PAN_SLOP_PX) gesture.moved = true;
    if (!gesture.moved) return;
    for (const id of pointers.keys()) capture(g, id);
    g.viewport.classList.add("is-panning");
    follow3(g, gesture, pointers);
  });
  const end3 = (event) => {
    if (!pointers.delete(event.pointerId)) return;
    if (gesture?.moved) holdClick(g);
    gesture = pointers.size > 0 ? { ...gestureOf(g, pointers), moved: true } : null;
    if (!gesture) g.viewport.classList.remove("is-panning");
  };
  g.life.on(g.viewport, "pointerup", end3);
  g.life.on(g.viewport, "pointercancel", end3);
}
function bindWheel2(g) {
  g.life.on(g.viewport, "wheel", (event) => {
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
    g.editor.command("connect", id);
    return;
  }
  if (state.layout && (event.ctrlKey || event.metaKey || event.shiftKey)) {
    event.stopPropagation();
    g.select(id, { focus: false, toggle: true });
    return;
  }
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
function onPress2(g, event) {
  const firstId = g.pressId;
  g.pressId = null;
  if (g.panned || g.cancelledPress || g.held || g.drag) {
    event.stopPropagation();
    return;
  }
  if (pressMore3(g, event.target)) return;
  if (g.callbacks.onOpen && (event.defaultPrevented || event.button || event.target.closest("button, input, textarea, [contenteditable]"))) return;
  const element = event.target.closest?.(NODE);
  if (!element || !g.nodeLayer.contains(element) || !g.byId.has(idOf(element))) return;
  const id = idOf(element);
  if (g.state.organicEditing && event.target.closest("[data-graph-activities]")) {
    event.stopPropagation();
    g.editor.command("activities", id);
    return;
  }
  if (event.target.closest(`.${TOGGLE_CLASS}`)) {
    if (g.callbacks.onToggle && g.countOf(id) > 0) g.callbacks.onToggle(id, !g.byId.get(id).collapsed);
    return;
  }
  if (event.target.closest(`.${HANDLE_CLASS}`)) {
    if (g.state.layout) g.editor.command("connect", id);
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
  if (g.state.layout && event.pointerType === "touch") {
    g.cancelInput();
    g.held = true;
  }
  g.callbacks.onMenu(idOf(element), pointOf2(event));
}
function bindHold(g, drag) {
  let press2;
  g.endHold = () => {
    press2?.cancel();
    press2 = null;
  };
  g.life.on(g.viewport, "pointerdown", (event) => {
    g.held = false;
    g.endHold();
    if (!g.state.layout || event.pointerType !== "touch" || !g.callbacks.onMenu) return;
    const id = idOf(event.target.closest?.(NODE));
    if (!id || event.target.closest(NO_DRAG) || event.target.closest(`.${HANDLE_CLASS}`)) return;
    event.stopPropagation();
    if (event.isPrimary === false) return;
    const start3 = pointOf2(event);
    const cancel = g.life.later(() => {
      press2 = null;
      if (g.drag || !g.byId.has(id)) return;
      drag.cancel();
      g.held = true;
      g.callbacks.onMenu(id, start3);
    }, 500);
    press2 = { start: start3, cancel };
  });
  g.life.on(g.viewport, "pointermove", (event) => {
    if (press2 && apart2(press2.start, pointOf2(event)) > 8) g.endHold();
  });
  g.life.on(g.viewport, "pointerup", g.endHold);
  g.life.on(g.viewport, "pointercancel", g.endHold);
}
function bindCancellation(g, drag) {
  g.cancelInput = () => {
    g.endHold();
    g.updating = true;
    try {
      drag.cancel();
    } finally {
      g.updating = false;
    }
  };
  const cancel = (event) => {
    if (!g.state.layout || event.key !== "Escape" || g.edit || event.defaultPrevented) return;
    if (!g.drag && g.state.tool === "pan") return;
    event.preventDefault();
    event.stopPropagation();
    drag.cancel();
    if (g.state.tool !== "pan") g.editor.command("pan");
  };
  g.life.on(g.root, "keydown", cancel, { capture: true });
  g.life.on(g.doc, "keydown", (event) => {
    if (event.target === g.doc.body) cancel(event);
  });
  g.life.on(g.viewport, "pointermove", (event) => {
    if (!g.state.connectId || g.drag || event.buttons) return;
    drawDraft2(g, g.state.connectId, worldAt(g, pointOf2(event)));
  });
  g.life.on(g.viewport, "pointerleave", () => {
    if (g.state.connectId && !g.drag) drawDraft2(g, g.state.connectId, null);
  });
}
function bindGraph(g) {
  g.life.on(g.viewport, "click", (event) => onPress2(g, event));
  g.life.on(g.viewport, "contextmenu", (event) => onMenu(g, event));
  g.life.on(g.viewport, "keydown", (event) => onGraphKey(g, event));
  g.life.on(g.viewport, "focusin", (event) => {
    const element = event.target.closest?.(NODE);
    if (element && g.nodeLayer.contains(element)) g.state.focusId = element.getAttribute("data-ui-id");
  });
  const drag = bindNodeDrag(g);
  bindHold(g, drag);
  bindPan(g, drag);
  bindCancellation(g, drag);
  bindWheel2(g);
}

// ui/graph/minimap.js
var PART4 = "cloudcanvas-ui-graph-minimap";
var MARGIN = 40;
function fitsInView(g, box2, rect) {
  const { x, y, k } = g.view;
  return box2.left * k + x >= 0 && box2.top * k + y >= 0 && box2.right * k + x <= rect.width && box2.bottom * k + y <= rect.height;
}
function worldAt2(map2, event) {
  const rect = map2.element.getBoundingClientRect();
  const { box: box2 } = map2;
  const width = box2.right - box2.left;
  const height = box2.bottom - box2.top;
  const scale = Math.min(rect.width / width, rect.height / height);
  if (!(scale > 0)) return null;
  const left = rect.left + (rect.width - width * scale) / 2;
  const top = rect.top + (rect.height - height * scale) / 2;
  return { x: box2.left + (event.clientX - left) / scale, y: box2.top + (event.clientY - top) / scale };
}
function centreOn(g, map2, event) {
  const point = map2.box ? worldAt2(map2, event) : null;
  const rect = g.viewport.getBoundingClientRect();
  if (!point) return;
  const { k } = g.view;
  g.view = { k, x: rect.width / 2 - point.x * k, y: rect.height / 2 - point.y * k };
  g.fitted = true;
  g.applyView({ report: true });
}
function bindMinimap(g, map2) {
  let pressed = null;
  g.life.on(map2.element, "pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    pressed = event.pointerId;
    try {
      map2.element.setPointerCapture?.(event.pointerId);
    } catch {
    }
    centreOn(g, map2, event);
  });
  g.life.on(map2.element, "pointermove", (event) => {
    if (event.pointerId === pressed) centreOn(g, map2, event);
  });
  const release2 = (event) => {
    if (event.pointerId === pressed) pressed = null;
  };
  g.life.on(map2.element, "pointerup", release2);
  g.life.on(map2.element, "pointercancel", release2);
}
function smallBox(g, id, point) {
  return svg(g.doc, "rect", {
    x: point.x,
    y: point.y,
    width: point.width ?? NODE_WIDTH,
    height: point.height ?? NODE_HEIGHT,
    rx: 8,
    class: `${PART4}-node${id === g.state.selectedId ? " is-selected" : ""}`
  });
}
function compactMap(g, map2, nodes) {
  if (map2.drawn !== g.positions) {
    const runs = [];
    for (const { x, y, width, height } of g.positions.values()) {
      runs.push(`M${Math.round(x)} ${Math.round(y)}h${width}v${height}h-${width}Z`);
    }
    nodes.replaceChildren(svg(g.doc, "path", { class: `${PART4}-node`, d: runs.join("") }));
    map2.drawn = g.positions;
  }
  map2.selection?.remove();
  const id = g.state.selectedId;
  if (!g.positions.has(id)) return;
  map2.selection = smallBox(g, id, g.positions.get(id));
  nodes.append(map2.selection);
}
function createMinimap(g) {
  const element = el(g.doc, "div", { className: PART4, attrs: { "aria-hidden": "true" } });
  const picture = svg(g.doc, "svg", { class: `${PART4}-picture`, preserveAspectRatio: "xMidYMid meet" });
  const nodes = svg(g.doc, "g", {});
  const frame = svg(g.doc, "rect", { class: `${PART4}-view` });
  picture.append(nodes, frame);
  element.append(picture);
  element.hidden = true;
  const map2 = { element, box: null };
  map2.drawNodes = () => {
    const bounds = boundsOf(g.positions, g.center);
    map2.bounds = bounds;
    map2.box = bounds && { left: bounds.left - MARGIN, top: bounds.top - MARGIN, right: bounds.right + MARGIN, bottom: bounds.bottom + MARGIN };
    if (map2.box) picture.setAttribute("viewBox", `${map2.box.left} ${map2.box.top} ${map2.box.right - map2.box.left} ${map2.box.bottom - map2.box.top}`);
    if (g.state.layout && g.positions.size > 280) compactMap(g, map2, nodes);
    else {
      map2.drawn = null;
      nodes.replaceChildren(...[...g.positions].map(([id, point]) => smallBox(g, id, point)));
    }
  };
  map2.drawView = () => {
    const rect = g.viewport.getBoundingClientRect();
    const bounds = map2.bounds;
    element.hidden = !bounds || !(rect.width > 0) || !(rect.height > 0) || fitsInView(g, bounds, rect);
    if (element.hidden) return;
    const { x, y, k } = g.view;
    const box2 = map2.box;
    const left = Math.max(box2.left, -x / k);
    const top = Math.max(box2.top, -y / k);
    const seen = { x: left, y: top, width: Math.min(box2.right, (rect.width - x) / k) - left, height: Math.min(box2.bottom, (rect.height - y) / k) - top };
    frame.setAttribute("visibility", seen.width > 0 && seen.height > 0 ? "visible" : "hidden");
    for (const [name, value] of Object.entries(seen)) frame.setAttribute(name, String(Math.round(name === "x" || name === "y" ? value : Math.max(0, value))));
  };
  bindMinimap(g, map2);
  return map2;
}

// ui/graph/view.js
var MIN_SCALE = 0.2;
var MAX_SCALE = 3;
var FIT_MAX = 1;
var READABLE = 0.8;
var PAD = 24;
var MARGIN2 = 16;
var REPORT_MS = 300;
function scheduleReport(g) {
  g.cancelReport?.();
  g.cancelReport = g.life.later(() => {
    g.cancelReport = null;
    const view = { x: Math.round(g.view.x), y: Math.round(g.view.y), scale: +g.view.k.toFixed(g.state.layout ? 6 : 3) };
    g.seen.viewport = `${view.x},${view.y},${view.scale}`;
    g.callbacks.onViewport?.(view);
  }, REPORT_MS);
}
function keepAnchor(g, { cache, positions }) {
  if (g.restoreCamera) {
    g.restoreCamera = false;
    return;
  }
  const prior = g.layoutCache;
  const id = g.state.selectedId;
  if (!g.fitted || !prior?.live || !cache || cache === prior || cache.centre !== prior.centre) return;
  const a = g.positions.get(id), b = positions.get(id);
  if (!a || !b || a !== prior.base.get(id) || b !== cache.base.get(id)) return;
  const dx = a.x - b.x + (a.width - b.width) / 2;
  const dy = a.y - b.y + (a.height - b.height) / 2;
  if (!dx && !dy) return;
  g.view.x += dx * g.view.k;
  g.view.y += dy * g.view.k;
  scheduleReport(g);
}
function applyView(g, report, ease = false) {
  const { x, y, k } = g.view;
  const previous = g.world.style.transform;
  const next = `translate(${x}px, ${y}px) scale(${k})`;
  if (g.state.layout && previous && previous !== next && ease && !prefersReducedMotion()) {
    g.flight?.cancel();
    g.flight = g.world.animate?.([{ transform: previous }, { transform: next }], { duration: 165, easing: "ease-out" });
    if (g.flight) g.flight.onfinish = () => {
      if (!g.life.dead) g.onView?.();
    };
  } else if (previous !== next) g.flight?.cancel();
  g.world.style.setProperty("transform", next);
  g.world.style.setProperty("--graph-k", String(k));
  g.refreshWindow?.();
  g.minimap.drawView();
  g.onView?.();
  if (!report) return;
  g.wait.focusId = null;
  scheduleReport(g);
}
function drawingRoom(g) {
  const { width, height } = g.viewport.getBoundingClientRect();
  const inset = g.state.layout && height > 220 ? 56 : 0;
  return { width, height: height - inset };
}
function frameOf(g, ids) {
  const positions = ids ? new Map(Array.from(ids, (id) => [id, g.positions.get(id)]).filter(([, box3]) => box3)) : g.positions;
  const box2 = boundsOf(positions, ids ? null : g.center);
  const rect = drawingRoom(g);
  if (!box2 || !(rect.width > 0) || !(rect.height > 0)) return null;
  if (ids) return { box: box2, rect };
  for (const chip of g.chips ?? []) {
    box2.left = Math.min(box2.left, chip.x - chip.width / 2);
    box2.right = Math.max(box2.right, chip.x + chip.width / 2);
    box2.top = Math.min(box2.top, chip.y - chip.height / 2);
    box2.bottom = Math.max(box2.bottom, chip.y + chip.height / 2);
  }
  return { box: box2, rect };
}
function fitScale({ box: box2, rect }) {
  return Math.min((rect.width - PAD * 2) / (box2.right - box2.left), (rect.height - PAD * 2) / (box2.bottom - box2.top));
}
function markAuto(g, width, fitAll = false) {
  g.auto = { x: g.view.x, y: g.view.y, k: g.view.k, width, fitAll };
}
function followsWidth(g, width) {
  const auto = g.auto;
  return auto !== null && auto.width !== width && auto.x === g.view.x && auto.y === g.view.y && auto.k === g.view.k;
}
function fit3(g, report, ids) {
  const frame = frameOf(g, ids);
  if (!frame) return false;
  const { box: box2, rect } = frame;
  const k = g.clampScale(Math.min(fitScale(frame), FIT_MAX));
  g.view = { k, x: (rect.width - (box2.right - box2.left) * k) / 2 - box2.left * k, y: (rect.height - (box2.bottom - box2.top) * k) / 2 - box2.top * k };
  g.fitted = true;
  if (ids) g.auto = null;
  else markAuto(g, rect.width, true);
  applyView(g, report, report);
  return true;
}
function startOrganic(g) {
  const { width, height } = drawingRoom(g);
  const hub = g.positions.get(g.layoutCache.centre) ?? g.center;
  if (!hub || !(width > 0) || !(height > 0)) return;
  g.view = { k: 1, x: (width - hub.width) / 2 - hub.x, y: (height - hub.height) / 2 - hub.y };
  g.fitted = true;
  markAuto(g, width);
}
function start2(g) {
  if (g.layoutCache?.live) return startOrganic(g);
  const frame = frameOf(g);
  if (!frame) return;
  if (fitScale(frame) >= READABLE) {
    fit3(g, false);
    return;
  }
  const { box: box2, rect } = frame;
  const k = READABLE;
  const root = g.center ?? g.positions.get(g.forest.roots[0]);
  const subject = g.state.layout === "organic" || g.state.layout === "radial" || g.state.layout === "network";
  const vertical = g.state.layout === "tree" && g.state.orientation === "vertical";
  const x = subject || vertical ? rect.width / 2 - (root.x + root.width / 2) * k : PAD - box2.left * k;
  const whole = (box2.bottom - box2.top) * k <= rect.height - PAD * 2;
  const y = vertical || whole && !g.state.layout ? PAD - box2.top * k : rect.height / 2 - (root.y + (root.height ?? NODE_HEIGHT) / 2) * k;
  g.view = { k, x, y };
  g.fitted = true;
  if (g.state.selectedId !== null) reveal2(g, g.state.selectedId, { report: false, nearest: true });
  markAuto(g, rect.width);
}
function zoomAt(g, factor, point) {
  const rect = g.viewport.getBoundingClientRect();
  const at = Number.isFinite(point?.x) && Number.isFinite(point?.y);
  const px = at ? point.x - rect.left : rect.width / 2;
  const py = at ? point.y - rect.top : rect.height / 2;
  const k = g.clampScale(g.view.k * factor);
  g.view = { k, x: px - (px - g.view.x) * (k / g.view.k), y: py - (py - g.view.y) * (k / g.view.k) };
  g.fitted = true;
  applyView(g, true);
}
var nudge2 = (at, size, room) => at < MARGIN2 ? MARGIN2 - at : room - MARGIN2 - (at + size);
function reveal2(g, id, { report, nearest = false }) {
  const point = g.positions.get(id);
  const rect = drawingRoom(g);
  if (!point || !(rect.width > 0) || !(rect.height > 0)) return;
  const { k } = g.view;
  const { width = NODE_WIDTH, height = NODE_HEIGHT } = point;
  let { x, y } = g.view;
  const left = point.x * k + x;
  const top = point.y * k + y;
  if (left < MARGIN2 || left + width * k > rect.width - MARGIN2) x = nearest ? x + nudge2(left, width * k, rect.width) : rect.width / 2 - (point.x + width / 2) * k;
  if (top < MARGIN2 || top + height * k > rect.height - MARGIN2) y = nearest ? y + nudge2(top, height * k, rect.height) : rect.height / 2 - (point.y + height / 2) * k;
  if (x === g.view.x && y === g.view.y) return;
  g.view = { k, x, y };
  g.fitted = true;
  applyView(g, report, !nearest);
}
function adopt2(g, viewport, replaced) {
  if (!viewport || ![viewport.x, viewport.y, viewport.scale].every(Number.isFinite)) {
    if (replaced) g.fitted = false;
    return;
  }
  const key = `${viewport.x},${viewport.y},${viewport.scale}`;
  if (key === g.seen.viewport) return;
  g.seen.viewport = key;
  g.cancelReport?.();
  g.auto = null;
  g.view = { x: viewport.x, y: viewport.y, k: g.clampScale(viewport.scale) };
  if (g.state.organicEditing) g.restoreCamera = true;
  g.fitted = true;
}
function observeSize(g) {
  const Observer = g.doc.defaultView?.ResizeObserver;
  if (typeof Observer !== "function") return;
  const observer = new Observer(() => {
    if (g.life.dead || g.drag) return;
    if (!g.fitted) start2(g);
    else if (followsWidth(g, g.viewport.getBoundingClientRect().width)) {
      if (g.layoutCache?.live && g.auto.fitAll) fit3(g, false);
      else start2(g);
    }
    applyView(g, false);
  });
  observer.observe(g.viewport);
  g.life.add(() => observer.disconnect());
}
function createViewModel(g) {
  g.clampScale = (k) => clamp(k, g.state.layout ? 1e-5 : MIN_SCALE, MAX_SCALE);
  g.fitIds = (ids) => fit3(g, true, ids);
  g.life.on(g.viewport, "pointerdown", () => g.flight?.cancel());
  g.life.add(() => g.flight?.cancel());
  g.applyView = ({ report = false } = {}) => applyView(g, report);
  g.fit = ({ report = false } = {}) => fit3(g, report);
  g.zoomAt = (factor, point) => zoomAt(g, factor, point);
  observeSize(g);
  return { start: () => start2(g), reveal: (id, options) => reveal2(g, id, options), adopt: (viewport, replaced) => adopt2(g, viewport, replaced) };
}

// ui/graph/render.js
var PALETTE = ["#2087ba", "#16a18e", "#da8541", "#ab69ce", "#dc6078", "#798b36", "#5482e0"];
var WINDOW_SIZE = 280;
var BUFFER = 160;
function paletteOf(g) {
  const palette = g.state.appearance?.palette;
  if (!Array.isArray(palette)) return PALETTE;
  const colors = palette.slice(0, 64).filter((value) => typeof value === "string" && /^(?:#[\da-f]{3,4}|#[\da-f]{6}(?:[\da-f]{2})?|[a-z]+|(?:rgba?|hsla?)\([\d.+% ,/-]+\))$/i.test(value));
  return colors.length ? colors : PALETTE;
}
function indexRelations(g) {
  const index = /* @__PURE__ */ new Map();
  for (const edge of g.state.edges) {
    if (edge.kind === "parent" && g.forest.parent.get(edge.to) === edge.from) continue;
    for (const id of [edge.from, edge.to]) {
      if (!index.has(id)) index.set(id, []);
      index.get(id).push(edge);
    }
  }
  return index;
}
function centerOf(g) {
  if (!g.center) {
    g.centerElement?.remove();
    g.centerElement = null;
    return;
  }
  if (!g.centerElement) {
    g.centerElement = el(g.doc, "div", { className: "cloudcanvas-ui-graph-center", attrs: { "aria-hidden": "true" } });
    g.world.insertBefore(g.centerElement, g.nodeLayer);
  }
  g.centerElement.textContent = g.state.centerLabel || g.root.getAttribute("aria-label");
  placeNode(g.centerElement, g.center);
}
function visibleBounds(g) {
  const rect = g.viewport.getBoundingClientRect();
  const { x, y, k } = g.view;
  return { left: -x / k, top: -y / k, right: (rect.width - x) / k, bottom: (rect.height - y) / k, k };
}
function within(bounds, point) {
  return point.x + point.width >= bounds.left && point.x <= bounds.right && point.y + point.height >= bounds.top && point.y <= bounds.bottom;
}
function covers(window2, view) {
  return window2 && window2.k === view.k && window2.left <= view.left && view.right <= window2.right && window2.top <= view.top && view.bottom <= window2.bottom;
}
function windowOf2(g, view, target) {
  const margin = BUFFER / view.k;
  const bounds = {
    left: view.left - margin,
    right: view.right + margin,
    top: view.top - margin,
    bottom: view.bottom + margin,
    k: view.k
  };
  g.drawnBounds = bounds;
  const stop = g.byId.has(g.state.focusId) ? g.state.focusId : g.state.selectedId ?? g.rows[0]?.id;
  const keep = /* @__PURE__ */ new Set([target, stop, g.state.selectedId]);
  const rows = g.rows.filter((row) => keep.has(row.id) || within(bounds, g.positions.get(row.id)));
  const overview2 = rows.length > 500 && view.k < 0.7;
  const faces = overview2 ? rows.filter((row) => keep.has(row.id)) : rows;
  g.overviewRows = overview2 ? rows : null;
  g.visibleIds = new Set(faces.map((row) => row.id));
  return faces;
}
function reconcile(g, rows, fresh2) {
  const active = g.doc.activeElement;
  const ownFocus = g.nodeLayer.contains(active);
  reconcileKeyedList(g.nodeLayer, rows, {
    create: () => nodeElement(g.doc),
    update(node2, row) {
      if (fresh2 || !node2.hasAttribute("data-ui-id")) writeNode(g, node2, row);
    }
  });
  if (ownFocus && g.nodeLayer.contains(active) && g.doc.activeElement !== active) active.focus({ preventScroll: true });
}
function refresh(g, target) {
  const view = visibleBounds(g);
  if (g.drag || covers(g.drawnBounds, view) && (!target || g.visibleIds.has(target))) return;
  reconcile(g, windowOf2(g, view, target), false);
  if (!target) g.paint();
}
function renderGraph(g) {
  if (!g.overviewBound) bindOverview(g);
  const advanced = Boolean(g.state.layout);
  const live = g.state.organicEditing && g.state.layout === "organic";
  const metrics = live ? { ...organicMetrics(g), title: g.root.getAttribute("aria-label") } : null;
  if (g.layoutSession !== g.sessionKey) {
    g.layoutCache = null;
    g.layoutSession = g.sessionKey;
  }
  const result = advanced ? arrangeGraph(g.forest, g.state, g.rows, g.layoutCache, metrics) : { positions: layoutForest(g.forest) };
  if (live) keepAnchor(g, result);
  else g.metrics = null;
  g.layoutCache = result.cache;
  g.positions = result.positions;
  g.center = result.center;
  g.relations = indexRelations(g);
  const palette = paletteOf(g);
  g.branchColor = (box2) => box2.branch == null ? "var(--cc-accent, #2087ba)" : palette[box2.branch % palette.length];
  centerOf(g);
  const virtual = advanced && g.rows.length > WINDOW_SIZE;
  g.visibleIds = null;
  g.overviewRows = null;
  g.ensureVisible = virtual ? (id) => refresh(g, id) : null;
  g.refreshWindow = virtual ? () => refresh(g) : null;
  reconcile(g, virtual ? windowOf2(g, visibleBounds(g)) : g.rows, true);
}
function bindOverview(g) {
  g.overviewBound = true;
  g.life.on(g.viewport, "click", (event) => {
    if (!g.overviewRows || g.panned || event.target !== g.viewport) return;
    const rect = g.viewport.getBoundingClientRect();
    const x = (event.clientX - rect.left - g.view.x) / g.view.k;
    const y = (event.clientY - rect.top - g.view.y) / g.view.k;
    const hit = g.overviewRows.find((row) => within({ left: x, right: x, top: y, bottom: y }, g.positions.get(row.id)));
    if (!hit) return;
    g.fitIds([hit.id]);
    g.select(hit.id, { focus: true });
  });
}

// ui/graph/history.js
var LIMIT = 50;
var same = (a, b) => a?.x === b?.x && a?.y === b?.y;
function copyPlacements(input2) {
  const entries = Object.entries(input2 ?? {}).filter(([, p]) => Number.isFinite(p?.x) && Number.isFinite(p?.y));
  return Object.fromEntries(entries.map(([id, p]) => [id, { x: p.x, y: p.y }]));
}
function equal(a, b) {
  if (!a || !b || Object.keys(a).length !== Object.keys(b).length) return false;
  return Object.keys(a).every((id) => Object.hasOwn(b, id) && same(a[id], b[id]));
}
function apply(current, changes) {
  const next = { ...current };
  for (const [id, point] of changes) {
    if (point === null) delete next[id];
    else Object.defineProperty(next, id, { value: point, enumerable: true, configurable: true, writable: true });
  }
  return next;
}
function edit(frame, updates) {
  const before = /* @__PURE__ */ new Map(), after = /* @__PURE__ */ new Map();
  for (const [id, value] of updates) {
    const old = Object.hasOwn(frame.current, id) ? frame.current[id] : null;
    if (value !== null && !(Number.isFinite(value.x) && Number.isFinite(value.y))) return null;
    if (same(old, value)) continue;
    before.set(id, old);
    after.set(id, value === null ? null : { x: value.x, y: value.y });
  }
  if (!after.size) return null;
  frame.undo.push({ before, after });
  if (frame.undo.length > LIMIT) frame.undo.shift();
  frame.redo.length = 0;
  frame.current = apply(frame.current, after);
  return frame.current;
}
function fresh(positions = {}) {
  return { current: positions, external: positions, undo: [], redo: [] };
}
function layoutHistory() {
  const frames = /* @__PURE__ */ new Map();
  let frame = fresh();
  return {
    adopt(layout, placements, replace = false) {
      if (replace) frames.clear();
      frame = frames.get(layout) ?? fresh();
      if (placements !== void 0) {
        const supplied = copyPlacements(placements);
        if (equal(supplied, frame.current)) frame.external = supplied;
        else if (!equal(supplied, frame.external)) frame = fresh(supplied);
      }
      frames.set(layout, frame);
      return frame.current;
    },
    edit: (updates) => edit(frame, updates),
    can: (name) => (name === "undo" || name === "redo") && frame[name].length > 0,
    step(name) {
      if (name !== "undo" && name !== "redo") return null;
      const change = frame[name].pop();
      if (!change) return null;
      frame[name === "undo" ? "redo" : "undo"].push(change);
      frame.current = apply(frame.current, name === "undo" ? change.before : change.after);
      return frame.current;
    }
  };
}

// ui/graph/rename.js
function place4(g, edit2) {
  const box2 = g.positions.get(edit2.id);
  if (!box2) return;
  const { field } = edit2;
  const { x, y, k } = g.view;
  const { clientWidth, clientHeight } = g.viewport;
  const width = Math.min(clientWidth || 320, Math.max(168, Math.min(420, box2.width * k)));
  const height = field.offsetHeight || 36;
  const left = x + (box2.x + box2.width / 2) * k - width / 2;
  const top = y + (box2.y + box2.height / 2) * k - height / 2;
  field.style.width = width + "px";
  field.style.left = clamp(left, 0, Math.max(0, clientWidth - width)) + "px";
  field.style.top = clamp(top, 0, Math.max(0, clientHeight - height)) + "px";
}
function focusNode(g, id) {
  const node2 = Array.from(g.nodeLayer.children).find((item) => item.getAttribute("data-ui-id") === id);
  node2?.focus({ preventScroll: true });
}
function detach2(g, edit2, focus = false) {
  if (g.edit !== edit2) return;
  g.edit = null;
  edit2.field.remove();
  if (focus && !g.life.dead) focusNode(g, edit2.id);
}
function failed(g, edit2) {
  if (g.edit !== edit2) return;
  edit2.field.readOnly = false;
  edit2.field.removeAttribute("aria-busy");
  edit2.field.setAttribute("aria-invalid", "true");
  g.say(g.labels.renameFailed ?? "Rename not applied. Check the title and try again.");
}
async function submit2(g, edit2, focus) {
  if (g.edit !== edit2 || edit2.field.readOnly) return;
  const next = edit2.field.value.trim();
  if (!next && focus) {
    edit2.field.setAttribute("aria-invalid", "true");
    g.say(g.labels.emptyTitle ?? "Enter a title.");
    return;
  }
  if (!next || next === edit2.original.trim()) return detach2(g, edit2, focus);
  edit2.field.readOnly = true;
  edit2.field.setAttribute("aria-busy", "true");
  try {
    const result = await g.callbacks.onRename(edit2.id, next);
    if (result === false || result?.tag === "conflict") return failed(g, edit2);
    detach2(g, edit2, focus && g.doc.activeElement === edit2.field);
  } catch {
    failed(g, edit2);
  }
}
function listen2(g, edit2) {
  const { field } = edit2;
  field.addEventListener("input", () => field.removeAttribute("aria-invalid"));
  field.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.isComposing || event.key !== "Escape" && event.key !== "Enter") return;
    event.preventDefault();
    if (event.key === "Escape") detach2(g, edit2, true);
    else void submit2(g, edit2, true);
  });
  field.addEventListener("blur", () => {
    void submit2(g, edit2, false);
  });
}
function labelEditor(g) {
  const cancel = () => {
    if (g.edit) detach2(g, g.edit);
  };
  g.life.add(cancel);
  return {
    open(id) {
      if (g.edit || !g.positions.has(id)) return false;
      const original = g.byId.get(id).label;
      g.views.reveal(id, { report: true });
      const field = input(g.doc, {
        className: "cloudcanvas-ui-graph-rename",
        label: g.labels.rename ?? "Rename topic",
        value: original,
        attrs: { autocomplete: "off" }
      });
      g.edit = { id, original, field };
      g.viewport.append(field);
      place4(g, g.edit);
      listen2(g, g.edit);
      field.focus({ preventScroll: true });
      field.select();
      return true;
    },
    cancel,
    sync() {
      if (!g.edit) return;
      const node2 = g.byId.get(g.edit.id);
      if (!node2 || node2.capabilities?.rename === false || node2.label !== g.edit.original) cancel();
    },
    reposition() {
      if (g.edit) place4(g, g.edit);
    }
  };
}

// ui/graph/editor.js
var TOOLS = ["pan", "box", "lasso"];
var LAYOUT_EDITS = ["arrange", "balance", "reset", "align", "distribute"];
function allowed(g, id, action2) {
  const node2 = g.byId.get(id);
  if (!node2 || g.state.capabilities?.[action2] === false || node2.capabilities?.[action2] === false) return false;
  const cb = g.callbacks;
  switch (action2) {
    case "activities":
      return g.state.organicEditing && node2.activityCount > 0 && typeof cb.onAction === "function";
    case "topicDrop":
      return g.state.organicEditing && typeof cb.onTopicDrop === "function" && g.state.capabilities?.connect !== false && node2.capabilities.connect !== false;
    case "rename":
      return typeof cb.onRename === "function";
    case "delete":
      return typeof cb.onDelete === "function" && g.state.selectedIds.size <= 1;
    case "connect":
      return typeof cb.onConnect === "function";
    case "child":
    case "sibling":
      if (node2.capabilities?.create === false || g.state.capabilities?.create === false) return false;
      return typeof cb.onCreate === "function" || action2 === "child" && typeof cb.onAdd === "function";
    default:
      return false;
  }
}
function enabled(g, history, name, id = g.state.selectedId) {
  if (g.life.dead || !g.state.layout) return false;
  const count = g.state.selectedIds.size;
  if (TOOLS.includes(name)) return true;
  if (name === "fitBranch") return g.byId.has(id);
  if (name === "fitSelection" || name === "clear") return count > 0;
  if (name === "selectAll") return g.byId.size > 0;
  if (name === "connect" && id && id === g.state.connectId) return true;
  if (g.state.capabilities?.arrange === false) return allowed(g, id, name);
  switch (name) {
    case "undo":
    case "redo":
      return history.can(name);
    case "align":
      return count >= 2;
    case "distribute":
      return count >= 3;
    case "arrange":
      return count > 0;
    case "balance":
      return g.byId.size > 0;
    case "reset":
      return Object.keys(g.state.placements).length > 0;
    case "move":
      return g.byId.has(id);
    default:
      return allowed(g, id, name);
  }
}
function setTool(g, name, id = null) {
  if (g.state.connectId) drawDraft2(g, g.state.connectId, null);
  g.state.tool = name;
  g.state.connectId = id;
  if (g.state.layout) g.root.setAttribute("data-tool", name);
  else g.root.removeAttribute("data-tool");
}
function tool(g, name, id) {
  setTool(g, name, id);
  g.paint();
  if (name === "connect") g.say(g.labels.pickTarget ?? "Choose a second topic to connect. Escape cancels.");
  return true;
}
function join(g, from, to) {
  if (from === to || !allowed(g, from, "connect") || !allowed(g, to, "connect")) return false;
  g.callbacks.onConnect(from, to);
  return true;
}
function connect(g, id) {
  const from = g.state.connectId;
  if (!from) return tool(g, "connect", id);
  tool(g, "pan");
  return from === id || join(g, from, id);
}
function publish(g, placements) {
  if (!placements) return false;
  const { layout } = g.state;
  g.state.placements = placements;
  g.render();
  g.callbacks.onArrange?.(copyPlacements(placements), layout);
  return true;
}
function nodeCommand(g, label, name, id) {
  switch (name) {
    case "activities": {
      const face = Array.from(g.nodeLayer.children).find((node2) => node2.getAttribute("data-ui-id") === id);
      if (!face) return false;
      const { left: x, bottom: y } = face.getBoundingClientRect();
      g.callbacks.onAction(id, name, { x, y });
      break;
    }
    case "rename":
      return label.open(id);
    case "connect":
      return connect(g, id);
    case "fitBranch":
      return g.fitIds(branches([id], g.state.edges));
    case "delete":
      g.callbacks.onDelete(id);
      break;
    case "child":
    case "sibling":
      if (g.callbacks.onCreate) g.callbacks.onCreate(id, name);
      else g.callbacks.onAdd(id);
      break;
    default:
      return false;
  }
  return true;
}
function run(g, history, label, name, arg) {
  if (g.drag) return false;
  if (name === "undo" || name === "redo") return publish(g, history.step(name));
  if (LAYOUT_EDITS.includes(name)) {
    const organic = g.state.organicEditing && g.state.layout === "organic";
    const changes = organic && name === "arrange" ? releaseBranch(g) : arrangement(g, name, arg);
    const balance = name === "balance" || name === "reset";
    const rebuild = balance && organic;
    if (rebuild) g.layoutCache = null;
    const changed = publish(g, history.edit(changes));
    if (rebuild && !changed) g.render();
    if (balance) return g.fit({ report: true }) || changed;
    return changed;
  }
  if (TOOLS.includes(name)) return tool(g, name === g.state.tool ? "pan" : name);
  if (name === "fitSelection") return g.fitIds(g.state.selectedIds);
  if (name === "selectAll" || name === "clear") {
    const ids = name === "clear" ? [] : [...g.byId.keys()];
    g.select(ids.length ? g.state.selectedId ?? ids[0] : null, { ids, focus: false });
    return true;
  }
  return nodeCommand(g, label, name, arg ?? g.state.selectedId);
}
function adopt3(g, model, replaced, tools) {
  const { state } = g;
  const reset = replaced || tools.key !== model.sessionKey;
  const switched = reset || tools.layout !== state.layout;
  if (tools.layout || state.layout) g.cancelInput?.();
  if (tools.key !== model.sessionKey) {
    state.selectedId = model.selectedId ?? null;
    state.focusId = model.focusId ?? state.selectedId;
    g.wait.selectedId = state.selectedId;
    g.wait.focusId = model.focusId ?? null;
  }
  if (switched) {
    tools.label.cancel();
    setTool(g, "pan");
  }
  tools.key = model.sessionKey;
  tools.layout = state.layout;
  state.capabilities = model.capabilities;
  state.placements = tools.history.adopt(state.layout, model.placements, reset);
  tools.selection.adopt(model, reset);
}
function createEditor(g) {
  const history = layoutHistory();
  const label = labelEditor(g);
  const selection = graphSelection(g);
  const tools = { history, label, selection };
  const can = (name, id) => enabled(g, history, name, id);
  const commit = (changes) => publish(g, history.edit(changes));
  setTool(g, "pan");
  return {
    adopt: (model, replaced) => adopt3(g, model, replaced, tools),
    sync() {
      selection.sync();
      label.sync();
      if (g.state.capabilities?.rename === false) label.cancel();
      if (g.state.connectId && !allowed(g, g.state.connectId, "connect")) setTool(g, "pan");
    },
    select: selection.select,
    can,
    command(name, arg) {
      return can(name, arg) && run(g, history, label, name, arg);
    },
    commit,
    nudge(id, dx, dy) {
      if (g.drag || !can("move", id)) return false;
      const ids = g.state.selectedIds.has(id) ? g.state.selectedIds : [id];
      const changes = translate(boxesOf(g.positions, ids), dx, dy);
      if (obstructed(g, changes)) {
        g.say("Space reserved");
        return true;
      }
      const changed = commit(changes);
      if (changed) g.views.reveal(id, { report: true });
      return changed;
    },
    join: (from, to) => join(g, from, to),
    reposition: label.reposition
  };
}

// ui/graph/toolbar.js
var PART5 = "cloudcanvas-ui-graph";
var GAP3 = 10;
function toolbar3(g, life, name, label) {
  const bar = el(g.doc, "div", { className: PART5 + "-" + name, attrs: { role: "toolbar", "aria-label": label } });
  const buttons = () => Array.from(bar.querySelectorAll("button:not([hidden])"));
  life.on(bar, "focusin", ({ target }) => setTabStop(buttons(), target));
  life.on(bar, "keydown", (event) => {
    const list2 = buttons();
    const next = nextIndex(event.key, list2.indexOf(event.target), list2.length, { orientation: "horizontal", wrap: true });
    if (next === null) return;
    event.preventDefault();
    list2[next].focus();
  });
  return bar;
}
function cameraButton(g, life, label, path, onClick3) {
  const control = button(g.doc, { title: label, ariaLabel: label, onClick: onClick3, signal: life.signal });
  const icon = svg(g.doc, "svg", {
    viewBox: "0 0 24 24",
    width: 17,
    height: 17,
    "aria-hidden": true,
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 1.8,
    "stroke-linecap": "round"
  });
  icon.append(svg(g.doc, "path", { d: path }));
  control.append(icon);
  return control;
}
function fullScreen(g, life) {
  function toggle2() {
    const expanded = g.root.classList.toggle("is-expanded");
    control.setAttribute("aria-pressed", String(expanded));
    control.title = expanded ? "Exit full screen" : "Full screen";
    g.controls?.view();
  }
  const control = cameraButton(g, life, "Full screen", "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6", toggle2);
  control.setAttribute("aria-pressed", "false");
  life.on(g.root, "keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented || !g.root.classList.contains("is-expanded")) return;
    if (g.drag || g.edit || g.state.tool !== "pan" || event.target === g.search) return;
    event.preventDefault();
    toggle2();
    control.focus({ preventScroll: true });
  });
  life.add(() => g.root.classList.remove("is-expanded"));
  return control;
}
function camera(g, life) {
  const bar = toolbar3(g, life, "camera", "Map view");
  const [minus, plus, fit4] = ["zoom-out", "zoom-in", "fit"].map((suffix) => g.toolbar.querySelector("." + PART5 + "-" + suffix));
  if (g.state.organicEditing) {
    minus.title = g.labels.zoomOut;
    plus.title = g.labels.zoomIn;
    fit4.title = g.labels.fit + " (0)";
  }
  const scale = button(g.doc, { className: PART5 + "-scale", title: "Reset zoom", signal: life.signal, onClick: () => g.zoomAt(1 / g.view.k) });
  const locate = cameraButton(g, life, "Locate selection", "M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16M12 1v6m0 10v6M1 12h6m10 0h6", () => {
    const id = g.state.selectedId;
    if (id !== null) g.fitIds([id]);
  });
  bar.append(minus, scale, plus, fit4, locate, fullScreen(g, life));
  setTabStop(bar.children, minus);
  g.root.append(bar);
  life.add(() => {
    for (const control of [minus, plus, fit4]) control.removeAttribute("tabindex");
    g.toolbar.append(minus, plus, fit4);
    bar.remove();
  });
  return { bar, update() {
    const percent = g.view.k < 0.01 ? "<1%" : Math.round(g.view.k * 100) + "%";
    if (scale.textContent !== percent) scale.textContent = percent;
    setOff(locate, !g.byId.has(g.state.selectedId));
  } };
}
function actionsOf2(g) {
  const { selectedId: id, selectedIds, actions, actionOwner } = g.state;
  if (!g.byId.has(id)) return [];
  if (selectedIds.size > 1) return [
    { id: "fitSelection", label: "Fit " + selectedIds.size },
    { id: "arrange", label: "Arrange" },
    { id: "clear", label: "Clear" }
  ].filter((action2) => g.editor.can(action2.id));
  if (actions) return actionOwner === id && g.callbacks.onAction ? actions : [];
  return [{ id: "child", label: "+ Branch" }, { id: "connect", label: "Connect" }, { id: "rename", label: "Rename" }].filter((action2) => g.editor.can(action2.id));
}
function runAction(g, face, name) {
  const { selectedId: id, selectedIds, actions } = g.state;
  if (!g.byId.has(id)) return;
  const { left: x, bottom: y } = face.getBoundingClientRect();
  if (name === null) return g.callbacks.onMenu?.(id, { x, y });
  if (!actionsOf2(g).some((action2) => action2.id === name && !action2.disabled)) return;
  if (actions && selectedIds.size === 1) g.callbacks.onAction(id, name, { x, y });
  else g.editor.command(name);
}
function topicActions(g, life) {
  const bar = toolbar3(g, life, "actions", "Selected topic");
  const items = el(g.doc, "div", { className: PART5 + "-commands" });
  const more = button(g.doc, {
    ariaLabel: "More actions",
    title: "More actions",
    attrs: { "aria-haspopup": "menu" },
    signal: life.signal,
    onClick: () => runAction(g, more, null)
  });
  more.append(createIcon(g.doc, "more"));
  bar.append(items, more);
  g.root.append(bar);
  life.add(() => bar.remove());
  life.on(items, "click", (event) => {
    const face = event.target.closest("button");
    if (face) runAction(g, face, face.getAttribute("data-command"));
  });
  return { bar, update() {
    const { selectedId, selectedIds } = g.state;
    const actions = actionsOf2(g);
    more.hidden = !g.callbacks.onMenu || !selectedId || selectedIds.size > 1;
    reconcileKeyedList(items, actions, {
      key: (action2) => action2.id,
      create: () => button(g.doc),
      update(face, { id, label, disabled, ariaLabel, title }) {
        face.setAttribute("data-command", id);
        if (face.textContent !== label) face.textContent = label;
        if (g.state.organicEditing) {
          face.title = title ?? ariaLabel ?? label;
          if (ariaLabel) face.setAttribute("aria-label", ariaLabel);
          else face.removeAttribute("aria-label");
        }
        setOff(face, Boolean(disabled));
      }
    });
    bar.hidden = !actions.length && more.hidden;
    const active = g.doc.activeElement;
    const current = bar.contains(active) && !active.hidden ? active : items.firstElementChild ?? more;
    setTabStop(bar.querySelectorAll("button"), current);
  } };
}
function collides(a, b) {
  return a.left < b.right + 4 && b.left < a.right + 4 && a.top < b.bottom + 4 && b.top < a.bottom + 4;
}
function traySlots(g, view, item, width, height) {
  const align2 = (left) => clamp(left, view.left + GAP3, view.right - GAP3 - width);
  const x = align2((item.left + item.right - width) / 2);
  const y = (item.top + item.bottom - height) / 2;
  const above = item.top - height - GAP3, below = item.bottom + GAP3;
  const slots2 = [[x, above]];
  if (g.state.organicEditing) {
    slots2.push([x, above - 16], [x, above - 36], [x, below], [x, below + 16], [x, below + 36]);
    for (const left of [align2(item.left - GAP3), align2(item.right - width + GAP3)]) {
      slots2.push([left, above], [left, below]);
    }
  } else slots2.push([x, below]);
  return slots2.concat([[item.right + GAP3, y], [item.left - width - GAP3, y]]);
}
function openSpace(g, bar, view, dock) {
  if (view.width < 560 || g.state.selectedIds.size !== 1) return null;
  if (g.state.organicEditing && g.nodeLayer.childElementCount > 160) return null;
  const nodes = Array.from(g.nodeLayer.children);
  const current = nodes.find((node2) => node2.getAttribute("data-ui-id") === g.state.selectedId);
  if (!current) return null;
  const item = current.getBoundingClientRect();
  if (!collides(view, item)) return null;
  const { width, height } = bar.getBoundingClientRect();
  if (width > view.width - 2 * GAP3 || !height) return null;
  const obstacles2 = nodes.concat(dock, g.minimap.element);
  if (g.state.organicEditing) {
    const links = g.svg.querySelectorAll(".is-cross,.is-related,.is-depends-on,." + PART5 + "-edge-label");
    if (links.length > 160) return null;
    obstacles2.push(...links);
  }
  const center = g.world.querySelector("." + PART5 + "-center");
  if (center) obstacles2.push(center);
  const boxes = obstacles2.filter((node2) => !node2.hidden).map((node2) => node2.getBoundingClientRect());
  for (const [left, top] of traySlots(g, view, item, width, height)) {
    const right = left + width, bottom = top + height;
    if (left < view.left + 4 || top < view.top + 4 || right > view.right - 4 || bottom > view.bottom - 4) continue;
    if (!boxes.some((box2) => collides(box2, { left, top, right, bottom }))) return { left, top };
  }
  return null;
}
function position(g, tray, camera2) {
  const host = g.root.getBoundingClientRect();
  const room = g.viewport.getBoundingClientRect();
  const left = host.left + g.root.clientLeft, top = host.top + g.root.clientTop;
  camera2.style.top = Math.round(room.bottom - top - GAP3) + "px";
  g.root.toggleAttribute("data-narrow", room.width < 425);
  if (tray.hidden) return;
  const spot = openSpace(g, tray, room, camera2);
  tray.toggleAttribute("data-floating", Boolean(spot));
  if (!spot) return;
  tray.style.left = Math.round(spot.left - left) + "px";
  tray.style.top = Math.round(spot.top - top) + "px";
}
function createToolbars(g, life) {
  const dock = camera(g, life);
  const tray = topicActions(g, life);
  const win = g.doc.defaultView;
  let pending;
  function view() {
    dock.update();
    const detail = g.view.k < 0.55 ? "far" : "near";
    if (g.root.getAttribute("data-zoom") !== detail) g.root.setAttribute("data-zoom", detail);
    if (!win?.requestAnimationFrame || pending !== void 0) return;
    pending = win.requestAnimationFrame(() => {
      pending = void 0;
      position(g, tray.bar, dock.bar);
    });
  }
  life.add(() => {
    if (pending !== void 0) win.cancelAnimationFrame(pending);
  });
  function adopt5(model) {
    g.state.actionOwner = model.selectedId;
    g.state.actions = model.actions == null ? null : uniqueItems(model.actions, "graph action");
  }
  return { adopt: adopt5, view, paint() {
    tray.update();
    view();
  } };
}

// ui/graph/controls.js
var PART6 = "cloudcanvas-ui-graph";
var LAYOUTS = { organic: "Organic", radial: "Radial", tree: "Tree", network: "Network" };
var SHAPES2 = ["auto", "plain", "round", "box", "ellipse"];
var ICONS = ["★", "✓", "◆", "⚑", "!", "?"];
var PALETTES = {
  lagoon: ["#148c8a", "#4687d9", "#6a69ca", "#cd6c44", "#5e9654", "#bb588e"],
  orchard: ["#7c994b", "#ad7250", "#b24d64", "#a178c8", "#35887a", "#cb9335"],
  ink: ["#7185a3", "#536e9b", "#7592bc", "#507e97", "#668c94", "#687491"]
};
function layoutItems({ layout, orientation }) {
  return Object.entries(LAYOUTS).flatMap(([key, label]) => {
    if (key !== "tree") return [{ id: key, label, icon: key === layout ? "check" : null }];
    return ["horizontal", "vertical"].map((direction) => ({
      id: "tree:" + direction,
      label: label + " · " + direction,
      icon: key === layout && direction === orientation ? "check" : null
    }));
  });
}
function mapItems(g) {
  const { editor: editor2, state } = g;
  const item = (id, label, separatorBefore = false) => ({
    id,
    label,
    separatorBefore,
    disabled: !editor2.can(id),
    icon: id === state.tool ? "check" : null
  });
  const group = (id, label, items) => ({ id, label, items, disabled: items.every((entry) => entry.disabled) });
  const directions = (name, names) => names.map((label) => ({
    id: name + ":" + label.toLowerCase(),
    label,
    disabled: !editor2.can(name)
  }));
  const edits = [
    item("rename", "Rename"),
    item("child", "Add child"),
    item("sibling", "Add sibling"),
    item("connect", state.organicEditing ? "Add link" : "Connect"),
    item("delete", "Delete")
  ];
  return [
    item("undo", "Undo arrangement"),
    item("redo", "Redo arrangement"),
    group("selection", "Select", [
      item("pan", "Pan"),
      item("box", "Rectangle"),
      item("lasso", "Lasso"),
      item("selectAll", "Select all", true),
      item("clear", "Clear selection")
    ]),
    { ...group("edit", "Edit topic", edits), disabled: state.selectedIds.size !== 1 || edits.every((entry) => entry.disabled) },
    group("alignGroup", "Align", directions("align", ["Left", "Center", "Right", "Top", "Middle", "Bottom"])),
    group("distributeGroup", "Distribute", directions("distribute", ["Horizontal", "Vertical"])),
    item("arrange", "Arrange branch", true),
    item("balance", "Balance branches"),
    item("reset", "Reset arrangement"),
    item("fitSelection", "Fit selection", true),
    item("fitBranch", "Zoom to branch")
  ];
}
function menuControl(g, life, name, label, items, onSelect) {
  const anchor = button(g.doc, {
    className: PART6 + "-" + name,
    ariaLabel: label,
    title: label,
    attrs: { "aria-haspopup": "menu", "aria-expanded": "false" }
  });
  let openedFor;
  const choose = (id) => {
    if (openedFor === g.state.selectedId || name === "layout") onSelect(id);
  };
  const menu = createMenu(g.root, { onSelect: choose, onClose: () => anchor.setAttribute("aria-expanded", "false") });
  let wasOpen = false;
  const open2 = () => anchor.getAttribute("aria-expanded") === "true";
  life.on(g.doc, "pointerdown", (event) => {
    wasOpen = open2() && anchor.contains(event.target);
  }, { capture: true });
  life.on(anchor, "click", (event) => {
    if (event.detail && wasOpen) {
      wasOpen = false;
      return;
    }
    anchor.setAttribute("aria-expanded", "true");
    openedFor = g.state.selectedId;
    menu.update({ open: true, anchor, label, items: items() });
  });
  life.add(() => {
    menu.destroy();
    anchor.remove();
  });
  g.toolbar.append(anchor);
  return anchor;
}
function paletteOf2(palette) {
  if (!Array.isArray(palette)) return "auto";
  return Object.keys(PALETTES).find((name) => palette.join() === PALETTES[name].join()) ?? "custom";
}
function optionsOf(values) {
  return values.map((value) => ({ value, label: value.charAt(0).toUpperCase() + value.slice(1) }));
}
function changeSetting(g, key, value) {
  const next = { ...g.state.appearance };
  if (value === "auto") delete next[key];
  else next[key] = key === "palette" ? [...PALETTES[value]] : value;
  g.callbacks.onAppearance(next);
}
function changeTopic(g, id, key, value) {
  if (id !== g.state.selectedId || !g.byId.has(id)) return;
  const next = { ...overrideOf(g.state.nodeStyles, id) };
  if (value === "auto") delete next[key];
  else next[key] = key === "emphasis" ? value === "bold" : value;
  g.callbacks.onNodeStyle(id, Object.keys(next).length ? next : null);
}
function settingsRows(g, life, panel, topic) {
  const fields = topic ? [
    ["shape", "Topic shape", SHAPES2],
    ["icon", "Icon", ["auto", ...ICONS]],
    ["emphasis", "Emphasis", ["auto", "bold", "regular"]]
  ] : [
    ["theme", "Theme", ["auto", "light", "dark"]],
    ["palette", "Branches", ["auto", ...Object.keys(PALETTES)]],
    ["shape", "Node shape", SHAPES2],
    ["connector", "Lines", ["curve", "line", "elbow"]],
    ["density", "Detail", ["compact", "detail"]]
  ];
  let owner;
  const rows = fields.map(([key, label, values]) => {
    const row = createSelect(panel, { onChange: (value) => topic ? changeTopic(g, owner, key, value) : changeSetting(g, key, value) });
    life.add(() => row.destroy());
    return { key, label, options: optionsOf(values), row };
  });
  return (id, settings) => {
    owner = id;
    for (const { key, label, options, row } of rows) {
      const value = settings[key] ?? options[0].value;
      const custom = !options.some((option) => option.value === value);
      row.update({ label, value, options: custom ? [...options, { value, label: "Custom", disabled: true }] : options });
    }
  };
}
function topicPanel(g, life, content) {
  const panel = el(g.doc, "div", { className: PART6 + "-topic-look" });
  const heading = el(g.doc, "strong");
  panel.append(heading);
  const rows = settingsRows(g, life, panel, true);
  panel.append(button(g.doc, { label: "Reset topic style", signal: life.signal, onClick: () => {
    if (g.byId.has(g.state.selectedId)) g.callbacks.onNodeStyle(g.state.selectedId, null);
  } }));
  content.append(panel);
  return () => {
    const id = g.state.selectedId;
    panel.hidden = !g.byId.has(id) || g.state.selectedIds.size !== 1;
    if (panel.hidden) return;
    heading.textContent = g.byId.get(id).label;
    const { shape, icon, emphasis } = overrideOf(g.state.nodeStyles, id);
    rows(id, { shape, icon, emphasis: typeof emphasis === "boolean" ? emphasis ? "bold" : "regular" : "auto" });
  };
}
function styleControl(g, life) {
  const anchor = button(g.doc, {
    label: "Style",
    className: PART6 + "-style",
    attrs: { "aria-haspopup": "dialog", "aria-expanded": "false" }
  });
  if (g.state.organicEditing) anchor.title = "Style map and selected topic";
  const content = el(g.doc, "div", { className: PART6 + "-settings" });
  const global = g.callbacks.onAppearance ? settingsRows(g, life, content, false) : null;
  const topic = g.callbacks.onNodeStyle ? topicPanel(g, life, content) : null;
  const popover = createPopover(anchor, { host: g.root, onClose: () => anchor.setAttribute("aria-expanded", "false") });
  function update3() {
    anchor.hidden = !global && (!g.byId.has(g.state.selectedId) || g.state.selectedIds.size !== 1);
    if (anchor.getAttribute("aria-expanded") !== "true") return;
    if (anchor.hidden) return popover.update({ open: false });
    const look = g.state.appearance;
    global?.(null, { ...look, palette: paletteOf2(look.palette), density: look.density ?? "detail" });
    topic?.();
    popover.update({ open: true, label: "Map style", content });
  }
  life.on(anchor, "click", () => {
    if (anchor.getAttribute("aria-expanded") === "true") return popover.update({ open: false });
    anchor.setAttribute("aria-expanded", "true");
    update3();
  });
  life.add(() => {
    popover.destroy();
    anchor.remove();
  });
  g.toolbar.append(anchor);
  return update3;
}
function searchControls(g, life) {
  function step(direction) {
    const hits = g.searchHits?.matches;
    if (!hits?.size) return;
    const ids = g.rows.filter((row) => hits.has(row.id)).map((row) => row.id);
    const index = ids.indexOf(g.state.selectedId);
    const next = index < 0 && direction > 0 ? 0 : ((index < 0 ? 0 : index) + direction + ids.length) % ids.length;
    g.select(ids[next], { focus: true });
    g.say(next + 1 + " of " + ids.length);
  }
  const pair = el(g.doc, "div", { className: PART6 + "-matches" });
  for (const [direction, label, name] of [[-1, "↑", "Previous match"], [1, "↓", "Next match"]]) {
    pair.append(button(g.doc, { label, ariaLabel: name, title: name, signal: life.signal, onClick: () => step(direction) }));
  }
  g.toolbar.append(pair);
  life.add(() => pair.remove());
  life.on(g.root, "keydown", (event) => {
    if (event.isComposing || event.defaultPrevented) return;
    if (event.key === "F3" && g.searchHits?.matches.size) {
      event.preventDefault();
      step(event.shiftKey ? -1 : 1);
    }
    if (event.key === "/" && g.search.hidden && g.nodeLayer.contains(event.target)) {
      event.preventDefault();
      g.callbacks.onSearchFocus?.();
    }
  }, { capture: true });
  return () => {
    pair.hidden = g.search.hidden || !(g.searchHits?.matches.size > 1);
  };
}
function createControls(g) {
  const life = createLife();
  if (g.state.organicEditing) g.search.title = g.labels.search + " (/)";
  const bars2 = createToolbars(g, life);
  const search = searchControls(g, life);
  const layout = menuControl(g, life, "layout", "Layout", () => layoutItems(g.state), (id) => {
    const [name, direction] = id.split(":");
    g.callbacks.onLayout(name, direction ?? g.state.orientation);
  });
  layout.hidden = !g.callbacks.onLayout;
  const style = g.callbacks.onAppearance || g.callbacks.onNodeStyle ? styleControl(g, life) : null;
  const tool2 = menuControl(g, life, "tools", "Map tools", () => mapItems(g), (choice) => g.editor.command(...choice.split(":")));
  tool2.append(createIcon(g.doc, "more"));
  const cancel = button(g.doc, { className: PART6 + "-cancel", signal: life.signal, onClick: () => g.editor.command("pan") });
  g.toolbar.insertBefore(cancel, layout);
  g.nodeLayer.setAttribute("aria-multiselectable", "true");
  g.nodeLayer.setAttribute("aria-describedby", g.hint.id);
  g.hint.classList.add(SR_ONLY_CLASS);
  life.add(() => {
    cancel.remove();
    g.search.hidden = false;
    g.hint.classList.remove(SR_ONLY_CLASS);
    g.nodeLayer.removeAttribute("aria-multiselectable");
    g.nodeLayer.removeAttribute("aria-describedby");
    for (const attr of ["layout", "density", "zoom", "narrow", "shape", "graph-theme"]) g.root.removeAttribute("data-" + attr);
  });
  return { ...bars2, destroy: () => life.destroy(), paint() {
    const { tool: mode } = g.state;
    layout.textContent = LAYOUTS[g.state.layout];
    layout.title = "Layout · " + layout.textContent;
    cancel.hidden = !mode || mode === "pan";
    if (!cancel.hidden) cancel.textContent = { box: "Rectangle", lasso: "Lasso", connect: "Choose target" }[mode] + " ×";
    style?.();
    search();
    bars2.paint();
  } };
}
function overrideOf(styles, id) {
  const raw = styles && Object.hasOwn(styles, id) && styles[id];
  const result = {};
  if (SHAPES2.includes(raw?.shape) && raw.shape !== "auto") result.shape = raw.shape;
  if (ICONS.includes(raw?.icon)) result.icon = raw.icon;
  if (typeof raw?.emphasis === "boolean") result.emphasis = raw.emphasis;
  return result;
}
function adoptPresentation(g, model) {
  const { layout, nodeStyles } = model;
  if (layout != null && !Object.hasOwn(LAYOUTS, layout)) throw new TypeError("Unknown graph layout");
  const orientation = model.orientation === "vertical" ? "vertical" : "horizontal";
  const appearance = model.appearance ?? {};
  Object.assign(g.state, { layout, orientation, appearance, nodeStyles, centerLabel: model.centerLabel });
  if (!layout) {
    g.controls?.destroy();
    g.controls = null;
    return;
  }
  if (nodeStyles) {
    for (const node2 of g.state.nodes) if (Object.hasOwn(nodeStyles, node2.id)) Object.assign(node2, overrideOf(nodeStyles, node2.id));
  }
  g.root.setAttribute("data-layout", layout);
  g.root.setAttribute("data-shape", appearance.shape ?? "auto");
  g.root.setAttribute("data-density", appearance.density === "compact" ? "compact" : "detail");
  g.root.setAttribute("data-graph-theme", appearance.theme ?? "auto");
  g.search.hidden = Boolean(model.externalSearch);
  g.controls ??= createControls(g);
  g.controls.adopt(model);
}

// ui/graph/graph.js
var GRAPH = "cloudcanvas-ui-graph";
var GRAPH_LABELS = /* @__PURE__ */ Object.freeze({
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Fit",
  search: "Search the map",
  searchPlaceholder: "Search",
  child: "1 child",
  children: "{count} children",
  dependsOn: "depends on",
  neededBy: "needed by",
  relatedTo: "related to",
  expand: "Show children",
  collapse: "Hide children",
  link: "Drag to another node to link them",
  matches: "{count} matching",
  noMatches: "Nothing matches “{query}”",
  more: MORE_WORDS,
  hintNone: "Select a node to see what it can do · drag the background to pan",
  hintSearch: "/ searches",
  hintOpen: "Enter opens",
  hintAdd: "+ or Insert to add a child",
  hintCollapse: "Space collapses",
  hintExpand: "Space expands",
  hintMove: "drag onto a node to move it",
  hintLink: "drag the dot to link",
  hintDelete: "Delete removes",
  hintMore: "Shift+F10 or right-click for more"
});
function nothingMatches(g) {
  if (g.searchHits) return !g.searchHits.matches.size;
  const { query, nodes } = g.state;
  return query.trim() !== "" && !nodes.some((node2) => matchesQuery(node2.label, query));
}
var noMatchWords = (g) => g.labels.noMatches.replace("{query}", g.state.query.trim());
function hintOf3(g) {
  const { labels, callbacks: cb } = g;
  const id = g.state.selectedId;
  if (nothingMatches(g)) return noMatchWords(g);
  if (g.state.layout) return editorHint(g, id);
  if (id === null) return [labels.hintNone, cb.onMenu && labels.hintMore, labels.hintSearch].filter(Boolean).join(" · ");
  const folds = cb.onToggle && g.countOf(id) > 0;
  return [
    (cb.onOpen || cb.onActivate) && labels.hintOpen,
    cb.onAdd && labels.hintAdd,
    folds && (g.byId.get(id).collapsed ? labels.hintExpand : labels.hintCollapse),
    !g.state.layout && cb.onDropOn && labels.hintMove,
    cb.onConnect && labels.hintLink,
    cb.onDelete && labels.hintDelete,
    cb.onMenu && labels.hintMore
  ].filter(Boolean).join(" · ");
}
function editorHint(g, id) {
  const { editor: editor2, labels, callbacks } = g;
  const folds = callbacks.onToggle && g.countOf(id) > 0;
  return [
    id === null ? labels.hintNone : (callbacks.onOpen || callbacks.onActivate) && labels.hintOpen,
    !g.search.hidden && labels.hintSearch,
    editor2.can("child") && labels.hintAdd,
    editor2.can("rename") && "F2 renames",
    editor2.can("move") && "Alt + arrows move",
    editor2.can("activities") && "Shift + Space shows or hides activities",
    folds && (g.byId.get(id)?.collapsed ? labels.hintExpand : labels.hintCollapse),
    editor2.can("connect") && labels.hintLink,
    editor2.can("delete") && labels.hintDelete,
    callbacks.onMenu && labels.hintMore
  ].filter(Boolean).join(" · ");
}
function paint4(g) {
  const { selectedId, selectedIds, layout, query } = g.state;
  const faded = !nothingMatches(g);
  g.emphasis = emphasisOf(selectedId, g.forest, g.state.edges);
  const hits = g.searchHits;
  for (const element of g.nodeLayer.children) {
    const id = element.getAttribute("data-ui-id");
    const selected = id === selectedId || Boolean(layout) && selectedIds.has(id);
    markSelected(element, selected);
    if (id !== selectedId) element.removeAttribute("aria-current");
    if (selectedId === null && !layout) element.removeAttribute("aria-selected");
    else element.setAttribute("aria-selected", String(selected));
    const path = hits ? hits.path.has(id) : g.emphasis?.path.has(id);
    const matched = hits ? path : matchesQuery(g.byId.get(id).label, query);
    element.classList.toggle("is-path", !selected && Boolean(path));
    element.classList.toggle("is-dim", !selected && !hits && Boolean(g.emphasis) && !g.emphasis.lit.has(id));
    element.classList.toggle("is-unmatched", faded && !matched);
    element.classList.toggle("is-match", Boolean(hits?.matches.has(id)));
  }
  syncMore3(g);
  drawEdges(g, g.emphasis);
  const hint = hintOf3(g);
  writeText(g.hintText, hint);
  g.hint.hidden = hint === "";
  g.controls?.paint();
}
function stopId(g) {
  const { focusId, selectedId } = g.state;
  if (g.byId.has(focusId)) return focusId;
  return g.byId.has(selectedId) ? selectedId : g.rows[0]?.id ?? null;
}
function placeStop(g, { focus }) {
  const id = stopId(g);
  g.state.focusId = id;
  let stop = null;
  for (const element of g.nodeLayer.children) {
    const here = element.getAttribute("data-ui-id") === id;
    element.setAttribute("tabindex", here ? "0" : "-1");
    if (here) stop = element;
  }
  if (focus) stop?.focus({ preventScroll: true });
}
function render7(g) {
  const { nodes, edges: edges2 } = g.state;
  g.byId = new Map(nodes.map((node2) => [node2.id, node2]));
  g.forest = forestOf2(nodes, edges2);
  g.rows = treeRows(g.forest);
  if (!g.byId.has(g.state.selectedId)) unselectGone(g);
  g.editor.sync();
  g.searchHits = g.state.layout ? searchPaths(nodes, edges2, g.state.query, g.state.query === g.seen.query) : null;
  const had = g.nodeLayer.contains(g.doc.activeElement);
  renderGraph(g);
  paint4(g);
  placeStop(g, { focus: had && !g.nodeLayer.contains(g.doc.activeElement) });
  g.minimap.drawNodes();
  if (!g.fitted) g.views.start();
  g.applyView();
}
function unselectGone(g) {
  const id = g.state.selectedId;
  if (id !== null && id === g.seen.selectedId) g.wait.selectedId = id;
  g.state.selectedId = null;
}
function select3(g, id, options = {}) {
  const { focus } = options;
  Object.assign(g.wait, { selectedId: null, focusId: null });
  const primary = g.editor.select(id, options);
  if (g.life.dead || primary !== null && !g.byId.has(primary)) return;
  g.state.selectedId = primary;
  g.state.focusId = primary ?? id;
  if (g.state.focusId !== null) g.ensureVisible?.(g.state.focusId);
  paint4(g);
  g.minimap.drawNodes();
  placeStop(g, { focus });
  if (focus && primary !== null) g.views.reveal(primary, { report: true });
}
function onSearch(g, text2) {
  g.state.query = text2;
  if (g.state.layout) g.searchHits = searchPaths(g.state.nodes, g.state.edges, text2, false);
  paint4(g);
  const count = g.searchHits?.matches.size ?? g.state.nodes.filter((node2) => matchesQuery(node2.label, text2)).length;
  if (text2.trim() !== "") g.say(count === 0 ? noMatchWords(g) : g.labels.matches.replace("{count}", String(count)));
  g.callbacks.onQuery?.(text2);
}
function onSearchKey(g, event) {
  if (event.key === "Escape") {
    event.preventDefault();
    if (g.search.value !== "") {
      g.search.value = "";
      onSearch(g, "");
    }
    placeStop(g, { focus: true });
    return;
  }
  if (event.key !== "Enter" && event.key !== "ArrowDown") return;
  const first = g.state.query.trim() === "" ? null : g.rows.find(({ id }) => g.searchHits ? g.searchHits.matches.has(id) : matchesQuery(g.byId.get(id).label, g.state.query));
  if (!first) return;
  event.preventDefault();
  select3(g, first.id, { focus: true });
}
function toolbar4(g) {
  const { doc, labels, life } = g;
  const bar = el(doc, "div", { className: `${GRAPH}-toolbar` });
  g.search = input(doc, {
    type: "search",
    label: labels.search,
    placeholder: labels.searchPlaceholder,
    className: `${GRAPH}-search`,
    signal: life.signal,
    onInput: (value) => onSearch(g, String(value ?? ""))
  });
  life.on(g.search, "keydown", (event) => onSearchKey(g, event));
  bar.append(
    g.search,
    button(doc, { className: `${GRAPH}-zoom-out`, label: "−", ariaLabel: labels.zoomOut, signal: life.signal, onClick: () => g.zoomAt(0.8) }),
    button(doc, { className: `${GRAPH}-zoom-in`, label: "+", ariaLabel: labels.zoomIn, signal: life.signal, onClick: () => g.zoomAt(1.25) }),
    button(doc, { className: `${GRAPH}-fit`, label: labels.fit, signal: life.signal, onClick: () => g.fit({ report: true }) })
  );
  return bar;
}
function adopt4(g, model, replaced) {
  const { seen, wait, state } = g;
  const previousLayout = state.layout;
  const previousOrientation = state.orientation;
  adoptPresentation(g, model);
  const selectedId = model.selectedId ?? null;
  if (selectedId !== seen.selectedId) {
    seen.selectedId = selectedId;
    wait.selectedId = selectedId;
    if (selectedId === null) state.selectedId = null;
  }
  const query = String(model.query ?? "");
  if (query !== seen.query) {
    seen.query = query;
    state.query = query;
    g.search.value = query;
  }
  const subject = state.organicEditing && state.layout === "organic" ? state.subjectId : null;
  const switched = state.layout !== previousLayout || state.orientation !== previousOrientation || subject !== seen.subject;
  seen.subject = subject;
  if (switched) {
    g.cancelReport?.();
    g.pressId = null;
    seen.viewport = void 0;
  }
  g.views.adopt(model.viewport, replaced || switched);
  const focusId = model.focusId ?? null;
  if (focusId !== seen.focusId) {
    seen.focusId = focusId;
    wait.focusId = focusId;
  }
  g.editor.adopt(model, replaced);
}
function takeWaiting(g) {
  const { wait, state } = g;
  const drawn = (id2) => id2 !== null && state.nodes.some((node2) => node2.id === id2);
  if (drawn(wait.selectedId)) {
    state.selectedId = wait.selectedId;
    state.focusId = wait.selectedId;
    wait.selectedId = null;
  }
  if (!drawn(wait.focusId)) return null;
  const id = wait.focusId;
  wait.focusId = null;
  state.focusId = id;
  return id;
}
function surface(g) {
  const { doc } = g;
  g.viewport = el(doc, "div", { className: `${GRAPH}-viewport` });
  g.world = el(doc, "div", { className: `${GRAPH}-world` });
  g.svg = svg(doc, "svg", { class: `${GRAPH}-edges`, "aria-hidden": "true", width: 1, height: 1 });
  g.nodeLayer = el(doc, "div", { className: `${GRAPH}-nodes`, attrs: { role: "tree" } });
  g.overlay = svg(doc, "svg", { class: `${GRAPH}-edges ${GRAPH}-overlay`, "aria-hidden": "true", width: 1, height: 1 });
  g.world.append(g.svg, g.nodeLayer, g.overlay);
  g.minimap = createMinimap(g);
  g.viewport.append(g.world, g.minimap.element);
  g.hint = el(doc, "p", { className: `${GRAPH}-hint`, attrs: { id: uniqueId("graph-hint") } });
  g.hintText = textNode(doc, g.hint);
}
function markAbilities2(root, callbacks) {
  for (const [name, callback] of [["data-can-move", "onDropOn"], ["data-can-link", "onConnect"], ["data-can-fold", "onToggle"], ["data-can-menu", "onMenu"]]) {
    if (typeof callbacks[callback] === "function") root.setAttribute(name, "");
  }
}
function graphState(doc, life, root, callbacks) {
  const g = {
    doc,
    life,
    root,
    callbacks,
    labels: { ...GRAPH_LABELS, ...callbacks.labels },
    markerId: uniqueId(`${GRAPH}-arrow`),
    view: { x: 0, y: 0, k: 1 },
    fitted: false,
    auto: null,
    positions: /* @__PURE__ */ new Map(),
    byId: /* @__PURE__ */ new Map(),
    forest: forestOf2([], []),
    rows: [],
    emphasis: null,
    drag: null,
    draft: null,
    panned: false,
    state: { nodes: [], edges: [], selectedId: null, focusId: null, query: "" },
    seen: { selectedId: void 0, query: void 0, focusId: void 0, viewport: void 0 },
    wait: { selectedId: null, focusId: null }
  };
  g.state.organicEditing = callbacks.organicEditing === true;
  if (g.state.organicEditing) root.setAttribute("data-organic-editing", "");
  g.countOf = (id) => g.byId.get(id)?.childCount ?? g.forest.children.get(id)?.length ?? 0;
  g.render = () => render7(g);
  g.select = (id, options) => select3(g, id, options);
  g.paint = () => paint4(g);
  g.onView = () => {
    g.controls?.view();
    g.editor?.reposition();
  };
  return g;
}
function changeSession(g, sessionKey) {
  if (sessionKey === g.sessionKey) return false;
  g.sessionKey = sessionKey;
  g.cancelReport?.();
  g.controls?.destroy();
  g.controls = null;
  g.seen = {};
  g.wait = { selectedId: null, focusId: null };
  Object.assign(g.state, { selectedId: null, focusId: null, query: "" });
  return true;
}
function createGraph(host, callbacks = {}) {
  const doc = documentOf(host);
  injectGraphStyles(doc);
  const life = createLife();
  const root = el(doc, "div", { className: GRAPH, attrs: { role: "region", [CONTROL_ATTR]: true } });
  markAbilities2(root, callbacks);
  const g = graphState(doc, life, root, callbacks);
  surface(g);
  g.views = createViewModel(g);
  g.editor = createEditor(g);
  g.toolbar = toolbar4(g);
  root.append(g.toolbar, g.hint, g.viewport);
  g.region = createLiveRegion(root);
  g.say = (text2) => say(g.region, text2);
  bindGraph(g);
  host.append(root);
  return {
    update(model = {}) {
      if (life.dead) return;
      const { nodes, edges: edges2 } = normalizeGraph(model.nodes ?? [], model.edges ?? []);
      const replaced = changeSession(g, model.sessionKey) || g.state.nodes.length > 0 && !nodes.some((node2) => g.byId.has(node2.id));
      const subjectId = model.subjectId != null && nodes.some((node2) => node2.id === model.subjectId) ? model.subjectId : null;
      Object.assign(g.state, { nodes, edges: edges2, subjectId });
      const label = String(model.label ?? "Relationships");
      root.setAttribute("aria-label", label);
      g.nodeLayer.setAttribute("aria-label", label);
      adopt4(g, model, replaced);
      if (g.drag) return;
      const reveal3 = takeWaiting(g);
      render7(g);
      if (reveal3 !== null) g.views.reveal(reveal3, { report: false });
    },
    fit: () => life.dead ? false : g.fit({ report: true }),
    command: (name, ...args) => !life.dead && Boolean(g.state.layout) && g.editor.command(name, ...args),
    can: (name, id) => !life.dead && Boolean(g.state.layout) && g.editor.can(name, id),
    destroy() {
      if (life.destroy()) {
        g.controls?.destroy();
        root.remove();
      }
    }
  };
}

// ui/index.js
var UI_CSS2 = UI_CSS + GRAPH_CSS;
function injectUiStyles2(doc = globalThis.document, options) {
  const base = installUiSheet(doc, UI_CSS2, options);
  if (base?.getAttribute("data-cc-ui-sheet") === "base") injectGraphStyles(doc, options);
  return base;
}
export {
  BUTTON_CLASS,
  CALENDAR_LABELS,
  CALENDAR_VIEWS,
  DRAG_START_PX,
  FIELD_CLASS,
  GRAPH_LABELS,
  ICON_CLASS,
  ICON_NAMES,
  MATH_STYLE_ID,
  SR_ONLY_CLASS,
  STATUS_LABELS,
  STICKY_SCROLL_LABELS,
  TIMELINE_LABELS,
  TIMELINE_SCALES,
  TOUCH_DRAG_DELAY_MS,
  TOUCH_DRAG_START_PX,
  UI_CSS2 as UI_CSS,
  UI_STYLE_ID,
  UI_TOKENS,
  VOICE_LABELS,
  VOICE_MAX_LENGTH,
  VOICE_MESSAGES,
  addDays,
  addMinutes,
  addMonths,
  atMinutes,
  button,
  clamp,
  confirmDialog,
  countLabel,
  createBadge,
  createBreadcrumbs,
  createCalendar,
  createChips,
  createCombobox,
  createComposer,
  createContextActions,
  createContextWindow,
  createDialog,
  createDrawer,
  createEmptyState,
  createGraph,
  createIcon,
  createKanban,
  createLife,
  createMarkdownView,
  createMenu,
  createNavBar,
  createPopover,
  createProgress,
  createResults,
  createScopePicker,
  createSelect,
  createSpinner,
  createSplitter,
  createStatus,
  createStickyScroll,
  createSwitch,
  createTabs,
  createTimeline,
  createToaster,
  createTree,
  createVoiceDraft,
  createVoiceInput,
  dayKey,
  daysBetween,
  documentOf,
  el,
  focusablesIn,
  formatCount,
  fromDayKey,
  injectUiStyles2 as injectUiStyles,
  input,
  isControlTarget,
  isOff,
  isTypingTarget,
  itemIdOf,
  keepFocus,
  layoutGraph,
  loadMath,
  minutesOfDay,
  monthGrid,
  moveVerdict,
  nextIndex,
  placeChildren,
  reconcileKeyedList,
  renderMarkdown,
  renderMath,
  rowCache,
  safeHref,
  sameDay,
  setLabel,
  setOff,
  setTabStop,
  setValue,
  shiftAnchor,
  show,
  splitterKeyValue,
  splitterLimits,
  startOfDay,
  startOfMonth,
  startOfWeek,
  textNode,
  toDate,
  toggleTaskLine,
  touchesDay,
  trackDrag,
  uniqueId,
  uniqueItems,
  viewDays,
  writeText
};
