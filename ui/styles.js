/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * The UI kit's shared stylesheet. The graph's own rules stay with its entry.
 *
 * Same discipline as the canvas sheet (`cloudcanvas: graphics/style-gates.js`): every
 * themable value is a `var(--cc-*, <dark default>)` read, every class carries
 * the `cloudcanvas-` prefix, and there is no `!important` outside structural
 * resets. The kit's own tokens chain to the core's (`--cc-ui-surface` falls back
 * to `--cc-card-bg`), so a host that already themes the canvas themes the kit.
 */
import { UI_CONTROLS_CSS } from './css/controls.js';
import { UI_SCOPE_PICKER_CSS } from './css/scope-picker.js';
import { UI_FORMS_CSS } from './css/forms.js';
import { UI_OVERLAYS_CSS } from './css/overlays.js';
import { UI_VIEWS_CSS } from './css/views.js';
import { UI_TIMELINE_CSS } from './css/timeline.js';
import { UI_CALENDAR_CSS } from './css/calendar.js';
import { UI_CONTEXT_CSS } from './css/context.js';
import { UI_MENU_CSS } from './css/menu.js';
import { UI_TABS_CSS } from './css/tabs.js';
import { UI_TAB_LAYERS_CSS } from './css/tabs-layers.js';

/** Keep the public ID. A page may already have an older kit under this name. */
export const UI_STYLE_ID = 'cloudcanvas-ui-styles';
const ALTERNATE_ID = 'cloudcanvas-lib-ui-styles';

/** All shared controls and views, including the scope picker. */
export const UI_CSS = `${UI_CONTROLS_CSS}${UI_FORMS_CSS}${UI_OVERLAYS_CSS}${UI_VIEWS_CSS}${UI_CALENDAR_CSS}${UI_TIMELINE_CSS}${UI_CONTEXT_CSS}${UI_MENU_CSS}${UI_TABS_CSS}${UI_TAB_LAYERS_CSS}${UI_SCOPE_PICKER_CSS}`;

/**
 * Put the sheet `css` in `doc` once, as the `<style>` with `id`. An existing
 * element is returned untouched: rewriting a live `<style>` invalidates every
 * rule already matched. The one path every kit sheet takes into a document.
 * @param {Document} doc
 * @param {string} id
 * @param {string} css
 * @param {{nonce?: string}} [options] a CSP nonce for the style element
 * @returns {HTMLStyleElement|null} null without a document
 */
export function injectSheet(doc, id, css, { nonce } = {}) {
  if (!doc?.createElement || !doc.head) return null;
  const existing = doc.getElementById(id);
  if (existing) return existing;
  const style = doc.createElement('style');
  style.id = id;
  if (nonce) style.setAttribute('nonce', String(nonce));
  style.textContent = css;
  doc.head.append(style);
  return style;
}

/**
 * Put the kit sheet in `doc` once (`injectSheet`).
 * @param {Document} [doc]
 * @param {{nonce?: string}} [options] a CSP nonce for the style element
 * @returns {HTMLStyleElement|null} null without a document
 */
export function injectUiStyles(doc = globalThis.document, options) {
  return installUiSheet(doc, UI_CSS, options);
}

/** Share once per document across source and built entries, independent of import order. */
export function installUiSheet(doc, css, options) {
  if (!doc?.createElement || !doc.head) return null;
  const current = doc.getElementById(UI_STYLE_ID);
  if (current?.getAttribute('data-cc-ui-sheet')) return current;
  const alternate = doc.getElementById(ALTERNATE_ID);
  if (alternate) return alternate;
  const sheet = injectSheet(doc, current ? ALTERNATE_ID : UI_STYLE_ID, css, options);
  sheet.setAttribute('data-cc-ui-sheet', css === UI_CSS ? 'base' : 'full');
  return sheet;
}
