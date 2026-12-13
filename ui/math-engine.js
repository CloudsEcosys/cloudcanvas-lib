/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * What `./math.js` loads on the first equation, and what nothing else imports:
 * Temml (`./vendor/temml.js`, MIT, `./vendor/TEMML-LICENSE`) and its sheet,
 * the sheet's font inlined as a data URL. Reached by `import()` only, so a page
 * without maths never loads it, and a bundler that splits puts it in a file of
 * its own (`dist/esm/math-engine-*.js`, `dist/cloudcanvas-temml.esm.js`).
 *
 * The font travels inside the module rather than beside it: a sheet injected
 * into a page resolves `url()` against the page, not the module, so a file
 * beside the module would be lost the moment it was bundled or served from
 * elsewhere. A page whose CSP names `font-src` allows `data:` for it, as Temml's
 * own sheet already needs `data:` images for `\cancel` and its kin.
 */
import temml from './vendor/temml.js';
import { TEMML_CSS } from './vendor/temml-css.js';
import { TEMML_FONT } from './vendor/temml-font.js';

export { temml };

/** Temml's sheet as it ships, its `Temml.woff2` (the `\mathscr` capitals) read from the data URL. */
export const TEMML_SHEET = TEMML_CSS.replace("url('Temml.woff2')", `url('${TEMML_FONT}')`);
