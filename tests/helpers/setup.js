/**
 * CloudCanvas - NeoTec, LLC, Richard Christopher
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Test harness bootstrap.
 *
 * Installs a real DOM (happy-dom) into the Node global scope *before* any test
 * module is imported. Wired through `node --test --import ./tests/helpers/setup.js`,
 * so production sources see the same `document` / `window` / `requestAnimationFrame`
 * contract they see in a browser -- no in-source DOM stubs required.
 *
 * happy-dom is a devDependency only; the runtime library keeps zero dependencies.
 */
import { GlobalRegistrator } from '@happy-dom/global-registrator';

const VIEWPORT_WIDTH = 1024;
const VIEWPORT_HEIGHT = 768;

const REQUIRED_GLOBALS = [
  'window',
  'document',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'getComputedStyle',
  'CustomEvent',
  'Event',
  'EventTarget',
  'Node',
  'HTMLElement'
];

if (!GlobalRegistrator.isRegistered) {
  GlobalRegistrator.register({
    url: 'http://localhost/',
    width: VIEWPORT_WIDTH,
    height: VIEWPORT_HEIGHT
  });
}

const missing = REQUIRED_GLOBALS.filter((name) => typeof globalThis[name] === 'undefined');
if (missing.length > 0) {
  throw new Error(`Test harness: happy-dom did not register required globals: ${missing.join(', ')}`);
}

// happy-dom has no `Document.compatMode`. A page with a doctype is in standards
// mode ('CSS1Compat') in every browser, and Temml (`ui/vendor/temml.js`) will not
// render in any other, so the test document says what a real page says.
if (document.compatMode === undefined) {
  Object.defineProperty(Object.getPrototypeOf(document), 'compatMode', { configurable: true, get: () => 'CSS1Compat' });
}

// Nothing but `cloudcanvas/defaults` registers on import. The suites deep-import
// the add-ons and expect what an application importing the defaults gets - every
// add-on named, the display types defined, the built-in actions registered - so
// the defaults are installed here, after the DOM, exactly as that import does.
await import('../../defaults.js');
