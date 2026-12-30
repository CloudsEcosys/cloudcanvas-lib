// Written by Richard Christopher, Copyright 2026 NeoTec, LLC
import test from 'node:test';
import assert from 'node:assert/strict';
import { declared } from './ui-sheet.js';

test('scope window: seven rows and headings, smooth except under reduced motion; fades never intercept a pick', () => {
  const list = '.cloudcanvas-ui-scope-browse';
  assert.equal(declared(list, 'overflow'), 'auto');
  assert.equal(declared(list, 'scroll-behavior'), 'smooth');
  assert.equal(declared(list, 'scroll-behavior', '(prefers-reduced-motion: reduce)'), 'auto');
  assert.match(declared('.cloudcanvas-ui-scope-frame', 'max-height'), /7 \* var\(--scope-row\)/);
  for (const [side, part] of [['is-above', 'before'], ['is-below', 'after']]) {
    const edge = `.cloudcanvas-ui-scope-frame::${part}`;
    assert.equal(declared(edge, 'opacity'), '0');
    assert.match(declared(edge, 'transition'), /opacity/);
    assert.equal(declared(edge, 'transition', '(prefers-reduced-motion: reduce)'), 'none');
    assert.ok(Number(declared(`.cloudcanvas-ui-scope-frame.${side}::${part}`, 'opacity')) > 0);
    assert.equal(declared(edge, 'pointer-events'), 'none');
    assert.match(declared(edge, 'height'), /3 \* var\(--scope-row\)/);
    assert.match(declared(edge, '--scope-edge'), /--cc-ui-scope-fade, var\(--cc-ui-surface/);
    assert.match(declared(edge, 'background'), /linear-gradient\(to bottom, var\(--scope-edge\), var\(--scope-soft\).*transparent/);
    assert.doesNotMatch(declared(edge, 'background'), /--cc-text/);
  }
});

test('scope recents: one line for the name and its detail, clipped visually rather than shortened in the DOM', () => {
  const words = '.cloudcanvas-ui-scope-recent :is(.cloudcanvas-ui-results-label, .cloudcanvas-ui-results-detail)';
  assert.equal(declared('.cloudcanvas-ui-scope-recent .cloudcanvas-ui-results-option', 'display'), 'flex');
  assert.equal(declared(words, 'white-space'), 'nowrap');
  assert.equal(declared(words, 'text-overflow'), 'ellipsis');
});
