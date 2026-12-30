// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadChromium, startStaticServer } from './harness.js';

const entries = [
  ['cloudcanvas-lib/ui/base', 'cloudcanvas-lib/ui/graph'],
  ['/dist/cloudcanvas-ui-base.esm.js', '/dist/cloudcanvas-ui-graph.esm.js'],
  ['/dist/esm/ui/base.js', '/dist/esm/ui/graph.js']
];

async function exercise(page, [base, graph]) {
  const requests = [];
  page.on('request', (request) => requests.push(new URL(request.url()).pathname));
  await page.evaluate(async (specifier) => {
    const ui = await import(specifier);
    ui.injectUiStyles(document, { nonce: 'kit123' });
    const picker = ui.createScopePicker(document.querySelector('header'));
    picker.update({ tree: [{ id: 'one', label: 'Pictures' }] });
  }, base);
  assert.equal(await page.locator('.cloudcanvas-ui-scope-bar').evaluate(el => getComputedStyle(el).display), 'flex');
  assert.deepEqual(requests.filter(path => /graph[./-]|math-engine|temml/.test(path)), []);
  assert.equal(await page.locator('style').count(), 1);
  await page.evaluate(async (specifier) => {
    const ui = await import(specifier);
    const map = ui.createGraph(document.querySelector('main'), { organicEditing: true });
    map.update({ layout: 'organic', nodes: [{ id: 'one', label: 'Pictures' }] });
  }, graph);
  assert.equal(await page.locator('.cloudcanvas-ui-graph').evaluate(el => getComputedStyle(el).display), 'grid');
  assert.deepEqual(await page.locator('style').evaluateAll(sheets => sheets.map(sheet => sheet.nonce)), ['kit123', 'kit123']);
  assert.match(await page.locator('.cloudcanvas-ui-graph-node').textContent(), /Pictures/);
  if (graph.endsWith('-graph.esm.js')) {
    assert.equal(requests.filter(path => path.endsWith('-shared.esm.js')).length, 1);
  }
}

const chromium = await loadChromium();
test('the base mounts by itself; a late graph shares the same sheet nonce and module cache',
  { skip: !chromium, timeout: 30000 }, async (t) => {
    const server = await startStaticServer();
    t.after(() => server.close());
    const browser = await chromium.launch();
    t.after(() => browser.close());
    const errors = [];
    for (const pair of entries) {
      const page = await browser.newPage();
      page.setDefaultTimeout(4000);
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      await page.goto(server.url + '/tests/browser/fixtures/ui-entries.html');
      await exercise(page, pair);
      await page.close();
    }
    assert.deepEqual(errors, []);
  });
