// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadChromium, startStaticServer } from './harness.js';

const chromium = await loadChromium();
test('layout, global and topic styles, touch commands and accessible camera controls', { skip: !chromium, timeout: 30000 }, async t => {
  const server = await startStaticServer();
  t.after(() => server.close());
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(server.url + '/tests/browser/fixtures/ui-graph.html');
  await page.waitForFunction(() => window.ready);
  await page.evaluate(() => {
    window.graph.destroy();
    const model = { ...window.MAPS.plan, layout: 'organic', selectedId: 'plan' };
    const show = patch => window.graph.update(Object.assign(model, patch));
    window.graph = window.ui.createGraph(document.querySelector('#graph-host'), {
      onLayout: (layout, orientation) => show({ layout, orientation }),
      onAppearance: appearance => show({ appearance }), onCreate: (...args) => window.log.push(args),
      onNodeStyle: (id, value) => show({ nodeStyles: { [id]: value } })
    });
    show({});
  });
  const button = name => page.getByRole('button', { name, exact: true });
  const change = (name, value) => page.getByRole('combobox', { name, exact: true }).selectOption(value);
  await button('+ Branch').tap();
  assert.deepEqual(await page.evaluate(() => window.log[0]), ['plan', 'child']);
  await button('Layout').tap();
  await page.getByRole('menuitem', { name: 'Radial' }).tap();
  await button('Style').tap();
  await change('Theme', 'light');
  await change('Node shape', 'box');
  await change('Topic shape', 'round');
  await change('Icon', '★');
  const target = page.locator('[role=treeitem][aria-selected=true]');
  assert.equal(await target.getAttribute('data-shape'), 'round');
  assert.equal(await target.locator('[data-icon]').getAttribute('data-icon'), '★');
  await button('Reset topic style').tap();
  await page.keyboard.press('Escape');
  assert.equal(await target.getAttribute('data-shape'), 'box');
  await page.locator('[data-layout=radial][data-graph-theme=light]').waitFor();
  await button('Full screen').tap();
  await button('Zoom in').focus();
  await page.keyboard.press('ArrowRight');
  assert.ok(await button('Fit').evaluate(face => document.activeElement === face));
  await page.keyboard.press('Escape');
  assert.equal(await button('Full screen').getAttribute('aria-pressed'), 'false');
  assert.deepEqual(errors, []);
});
