/**
 * CloudCanvas - NeoTec, LLC, Richard Christopher
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * The World widgets' stylesheet: `cc-slotted`, `diagram`, `world-recipe`,
 * `scene3d`, and `integration`, styled by `.cloudcanvas-*` class on core tokens
 * with dark defaults as fallbacks.
 */

/** Id of the single World widget stylesheet element. */
export const WORLD_STYLE_ID = 'cloudcanvas-world-styles';

/** Default stylesheet for the World widget group, held to `checkStyleDiscipline`. */
export const WORLD_DEFAULT_CSS = `
.cloudcanvas-card-slots {
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-2, 8px);
}
.cloudcanvas-card-slot {
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-1, 4px);
}
.cloudcanvas-card-slot-field {
  color: var(--cc-text, #e2e8f0);
  font-size: var(--cc-type-sm, 12px);
}
.cloudcanvas-diagram-widget {
  margin: 0;
  padding: var(--cc-space-2, 8px);
  border-radius: var(--cc-radius-md, 10px);
  background: var(--cc-card-bg, rgba(20, 24, 33, 0.92));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
}
.cloudcanvas-diagram-widget-svg {
  display: block;
}
.cloudcanvas-world-recipe {
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-2, 8px);
  padding: var(--cc-space-3, 12px);
  border-radius: var(--cc-radius-md, 10px);
  background: var(--cc-card-bg, rgba(20, 24, 33, 0.92));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  color: var(--cc-text, #e2e8f0);
}
.cloudcanvas-world-recipe-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--cc-space-2, 8px);
}
.cloudcanvas-world-recipe-title {
  margin: 0;
  font-size: var(--cc-type-lg, 15px);
  font-weight: var(--cc-weight-semibold, 600);
  color: var(--cc-text, #e2e8f0);
}
.cloudcanvas-world-recipe-legend {
  font-size: var(--cc-type-xs, 11px);
  color: var(--cc-text-muted, #94a3b8);
}
.cloudcanvas-world-recipe-stage {
  position: relative;
}
.cloudcanvas-world-recipe-mark {
  position: absolute;
  font-size: var(--cc-type-xs, 11px);
  font-weight: var(--cc-weight-semibold, 600);
  color: var(--cc-text-muted, #94a3b8);
}
.cloudcanvas-world-recipe-card {
  position: absolute;
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-1, 4px);
  padding: var(--cc-space-2, 8px) var(--cc-space-3, 12px);
  border-radius: var(--cc-radius-sm, 6px);
  background: var(--cc-card-bg, rgba(20, 24, 33, 0.92));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  box-shadow: var(--cc-shadow-1, 0 2px 8px rgba(0, 0, 0, 0.4));
  cursor: grab;
  box-sizing: border-box;
}
.cloudcanvas-world-recipe-card.is-dragging {
  cursor: grabbing;
  box-shadow: var(--cc-shadow-2, 0 12px 32px rgba(0, 0, 0, 0.55));
}
.cloudcanvas-world-recipe-card-title {
  font-size: var(--cc-type-sm, 12px);
  font-weight: var(--cc-weight-semibold, 600);
  color: var(--cc-text, #e2e8f0);
}
.cloudcanvas-world-recipe-card-body {
  font-size: var(--cc-type-xs, 11px);
  color: var(--cc-text-muted, #94a3b8);
}
.cloudcanvas-world-recipe-card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--cc-space-1, 4px);
}
.cloudcanvas-world-recipe-chip {
  padding: var(--cc-space-1, 2px) var(--cc-space-2, 6px);
  border-radius: var(--cc-radius-pill, 999px);
  background: var(--cc-badge-bg, rgba(56, 189, 248, 0.15));
  color: var(--cc-badge-text, #38bdf8);
  font-size: var(--cc-type-xs, 11px);
}
.cloudcanvas-scene3d {
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-2, 8px);
  min-width: 300px;
  padding: var(--cc-space-3, 12px);
  border-radius: var(--cc-radius-md, 10px);
  background: var(--cc-card-bg, rgba(20, 24, 33, 0.92));
  color: var(--cc-text, #e2e8f0);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
}
.cloudcanvas-scene3d-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cc-space-2, 8px);
}
.cloudcanvas-scene3d-title {
  margin: 0;
  font-size: var(--cc-type-md, 13px);
  font-weight: var(--cc-weight-semibold, 600);
}
.cloudcanvas-scene3d-badge {
  font-size: var(--cc-type-xs, 11px);
  text-transform: uppercase;
  padding: var(--cc-space-1, 2px) var(--cc-space-2, 7px);
  border-radius: var(--cc-radius-pill, 999px);
  background: var(--cc-badge-bg, rgba(56, 189, 248, 0.15));
  color: var(--cc-badge-text, #38bdf8);
}
.cloudcanvas-scene3d-stage {
  position: relative;
  width: 100%;
  height: 200px;
  border-radius: var(--cc-radius-sm, 6px);
  overflow: hidden;
  cursor: grab;
  background: var(--cc-bg, #0b0f19);
  touch-action: none;
  user-select: none;
}
.cloudcanvas-scene3d-stage:active {
  cursor: grabbing;
}
.cloudcanvas-scene3d-svg,
.cloudcanvas-scene3d-gl {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
.cloudcanvas-scene3d-controls {
  display: flex;
  align-items: center;
  gap: var(--cc-space-2, 8px);
  flex-wrap: wrap;
  font-size: var(--cc-type-sm, 12px);
}
.cloudcanvas-scene3d-slider {
  flex: 1;
  min-width: 110px;
  accent-color: var(--cc-accent, #38bdf8);
}
.cloudcanvas-scene3d-btn {
  padding: var(--cc-space-1, 3px) var(--cc-space-2, 8px);
  border-radius: var(--cc-radius-sm, 6px);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.16));
  background: var(--cc-card-bg, rgba(30, 41, 59, 0.7));
  color: var(--cc-text, #e2e8f0);
  font-size: var(--cc-type-xs, 11px);
  cursor: pointer;
}
.cloudcanvas-scene3d-parts {
  display: flex;
  gap: var(--cc-space-1, 5px);
  flex-wrap: wrap;
}
.cloudcanvas-scene3d-part {
  font-size: var(--cc-type-xs, 11px);
  padding: var(--cc-space-1, 2px) var(--cc-space-2, 6px);
  border-radius: var(--cc-radius-sm, 5px);
  background: var(--cc-badge-bg, rgba(148, 163, 184, 0.14));
  color: var(--cc-text, #e2e8f0);
}
.cloudcanvas-integration-card {
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-2, 8px);
  min-width: 240px;
  padding: var(--cc-space-3, 12px);
  border-radius: var(--cc-radius-md, 10px);
  background: var(--cc-card-bg, rgba(20, 24, 33, 0.92));
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  color: var(--cc-text, #e2e8f0);
}
.cloudcanvas-integration-card-head,
.cloudcanvas-integration-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cc-space-2, 8px);
}
.cloudcanvas-integration-card-badge {
  font-size: var(--cc-type-xs, 11px);
  padding: var(--cc-space-1, 2px) var(--cc-space-2, 6px);
  border-radius: var(--cc-radius-pill, 999px);
  background: var(--cc-badge-bg, rgba(56, 189, 248, 0.15));
  color: var(--cc-badge-text, #38bdf8);
}
.cloudcanvas-integration-card-title {
  margin: 0;
  font-size: var(--cc-type-md, 13px);
  font-weight: var(--cc-weight-semibold, 600);
}
.cloudcanvas-integration-card-meta,
.cloudcanvas-integration-card-status {
  margin: 0;
  font-size: var(--cc-type-xs, 11px);
  color: var(--cc-text-muted, #94a3b8);
}
.cloudcanvas-integration-card-run {
  padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px);
  border-radius: var(--cc-radius-sm, 6px);
  border: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.16));
  background: var(--cc-badge-bg, rgba(56, 189, 248, 0.15));
  color: var(--cc-badge-text, #38bdf8);
  font-size: var(--cc-type-xs, 11px);
  cursor: pointer;
}
`;

/** Inject the World widget stylesheet once per document; returns null when headless. */
export function injectWorldStyles() {
  if (typeof document === 'undefined') return null;
  const existing = document.getElementById(WORLD_STYLE_ID);
  if (existing) return existing;
  const style = document.createElement('style');
  style.id = WORLD_STYLE_ID;
  style.textContent = WORLD_DEFAULT_CSS;
  document.head.appendChild(style);
  return style;
}
