// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import { UI_GRAPH_CSS } from '../css/graph.js';
import { UI_ORGANIC_CSS } from '../css/graph-organic.js';
import { injectSheet, injectUiStyles } from '../styles.js';

export const GRAPH_STYLE_ID = 'cloudcanvas-lib-ui-graph-styles';
export const GRAPH_CSS = UI_GRAPH_CSS + UI_ORGANIC_CSS;

/** The graph needs the common controls too. A preloaded full sheet already has both. */
export function injectGraphStyles(doc = globalThis.document, options = {}) {
  const base = injectUiStyles(doc, options);
  if (!base || base.getAttribute('data-cc-ui-sheet') === 'full') return base;
  const nonce = base.nonce || base.getAttribute('nonce') || options.nonce;
  return injectSheet(doc, GRAPH_STYLE_ID, GRAPH_CSS, { nonce });
}
