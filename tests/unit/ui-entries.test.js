// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import * as base from 'cloudcanvas-lib/ui/base';
import * as graph from 'cloudcanvas-lib/ui/graph';
import * as full from 'cloudcanvas-lib/ui';

test('the full entry preserves synchronous identities and the base excludes graph code and styles', () => {
  for (const key of ['createGraph', 'layoutGraph', 'GRAPH_LABELS']) {
    assert.equal(key in base, false);
    assert.equal(full[key], graph[key]);
  }
  for (const key of ['createTree', 'createScopePicker', 'createKanban', 'createCalendar', 'createTimeline']) {
    assert.equal(typeof base[key], 'function');
    assert.equal(full[key], base[key]);
  }
  assert.doesNotMatch(base.UI_CSS, /\.cloudcanvas-ui-graph-viewport/);
  assert.match(graph.GRAPH_CSS, /\.cloudcanvas-ui-graph-viewport/);
  assert.equal(full.UI_CSS, base.UI_CSS + graph.GRAPH_CSS);
  assert.equal(graph.injectGraphStyles(null), null);
});

test('base, graph and full reuse sheets in either order and inherit the first nonce', () => {
  const install = [base.injectUiStyles, graph.injectGraphStyles, full.injectUiStyles];
  for (const first of install) {
    const doc = document.implementation.createHTMLDocument();
    first(doc, { nonce: 'first' });
    for (const inject of [...install, ...install]) inject(doc, { nonce: 'second' });
    const sheets = [...doc.querySelectorAll('style')];
    assert.equal(sheets.length, first === full.injectUiStyles ? 1 : 2);
    assert.equal(sheets.map((s) => s.textContent).join(''), full.UI_CSS);
    assert.ok(sheets.every((s) => s.getAttribute('nonce') === 'first'));
  }
});

test('an older kit occupying the legacy style ID never suppresses the new controls', () => {
  const doc = document.implementation.createHTMLDocument();
  const legacy = doc.createElement('style');
  legacy.id = full.UI_STYLE_ID;
  legacy.textContent = '.older-kit {}';
  doc.head.append(legacy);
  const sheet = base.injectUiStyles(doc);
  full.injectUiStyles(doc);
  assert.equal(base.injectUiStyles(doc), sheet);
  assert.equal(legacy.textContent, '.older-kit {}');
  assert.match(sheet.textContent, /\.cloudcanvas-ui-scope-frame/);
  assert.equal(doc.getElementById(graph.GRAPH_STYLE_ID).textContent, graph.GRAPH_CSS);
});
