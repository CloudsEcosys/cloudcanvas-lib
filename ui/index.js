/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Synchronous, all-in-one compatibility entry. For a cold load without the
 * graph use ui/base, then import ui/graph on demand. No import mounts a sheet.
 */
import { UI_CSS as BASE_CSS, installUiSheet } from './styles.js';
import { GRAPH_CSS, injectGraphStyles } from './graph/styles.js';

export * from './base.js';
export { createGraph, GRAPH_LABELS, layoutGraph } from './graph.js';

export const UI_CSS = BASE_CSS + GRAPH_CSS;

/** One sheet on first explicit install; never replace a live base sheet. */
export function injectUiStyles(doc = globalThis.document, options) {
  const base = installUiSheet(doc, UI_CSS, options);
  if (base?.getAttribute('data-cc-ui-sheet') === 'base') injectGraphStyles(doc, options);
  return base;
}
