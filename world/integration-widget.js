/**
 * CloudCanvas - NeoTec, LLC, Richard Christopher
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * `integration`: project-agnostic widget representing an external API connector
 * or signed webhook card on a board. Holds metadata only (never secrets) and
 * emits `integration:invoke` when the user presses its explicit Run button.
 */

import { blit } from 'cloudcanvas';
import { contentOf, leadingText, setText, setVisible, widget } from '../plugins/widget.js';
import { asObject } from './json.js';
import { injectWorldStyles } from './styles.js';

export const INTEGRATION_TYPE = 'integration';
export const INTEGRATION_INVOKE_EVENT = 'integration:invoke';

const CLS_ROOT = 'cloudcanvas-integration-card';

const HTML = `<section class="${CLS_ROOT}" data-cc-control>`
  + `<header class="${CLS_ROOT}-head"><span class="${CLS_ROOT}-badge"></span>`
  + `<h3 class="${CLS_ROOT}-title"></h3></header>`
  + `<p class="${CLS_ROOT}-meta"></p>`
  + `<footer class="${CLS_ROOT}-foot"><span class="${CLS_ROOT}-status"></span>`
  + `<button type="button" class="${CLS_ROOT}-run">Run…</button></footer></section>`;

function bind(host, on) {
  const badge = host.querySelector(`.${CLS_ROOT}-badge`);
  const title = host.querySelector(`.${CLS_ROOT}-title`);
  const meta = host.querySelector(`.${CLS_ROOT}-meta`);
  const status = host.querySelector(`.${CLS_ROOT}-status`);
  const runBtn = host.querySelector(`.${CLS_ROOT}-run`);
  on(runBtn, 'click', (event) => {
    event.stopPropagation();
    const b = blit(host);
    const c = contentOf(b);
    b.emit(INTEGRATION_INVOKE_EVENT, {
      id: host.id,
      kind: String(c.kind || 'provider'),
      target: String(c.target || ''),
      action: String(c.action || ''),
      set: String(c.set || ''),
      params: asObject(c.params)
    });
  });
  return {
    badge, badgeNode: leadingText(badge),
    title, titleNode: leadingText(title),
    meta, metaNode: leadingText(meta),
    status, statusNode: leadingText(status),
    runBtn, runNode: leadingText(runBtn)
  };
}

function render(bindings, contents) {
  const kind = String(contents.get('kind') || 'provider');
  const target = String(contents.get('target') || 'connector');
  const action = String(contents.get('action') || '');
  const setName = String(contents.get('set') || '');
  const title = String(contents.get('title') || `${target}${action ? ` · ${action}` : ''}`);
  const status = String(contents.get('status') || contents.get('lastRun') || 'Ready');
  setText(bindings.badgeNode, kind === 'endpoint' ? 'Webhook' : 'Integration');
  setText(bindings.titleNode, title);
  const parts = [target, action, setName ? `→ set "${setName}"` : ''].filter(Boolean);
  setText(bindings.metaNode, parts.join(' · '));
  setVisible(bindings.meta, parts.length > 0);
  setText(bindings.statusNode, status);
  setText(bindings.runNode, kind === 'endpoint' ? 'Send…' : 'Run…');
}

const SPEC = /* @__PURE__ */ Object.freeze({
  name: INTEGRATION_TYPE,
  html: HTML,
  keys: /* @__PURE__ */ Object.freeze([
    'title', 'kind', 'target', 'action', 'set', 'params', 'status', 'lastRun'
  ]),
  bind,
  render
});

/** Register the `integration` widget once. @returns {object} its potential blit */
export function registerIntegrationWidget() {
  injectWorldStyles();
  return widget(SPEC);
}
