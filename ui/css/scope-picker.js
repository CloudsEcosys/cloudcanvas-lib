// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
/** Scope picker: a compact bar, and one bounded scrolling window in the popover or phone sheet. */
export const UI_SCOPE_PICKER_CSS = `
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
