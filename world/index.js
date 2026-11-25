/**
 * CloudCanvas - NeoTec, LLC, Richard Christopher
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * The World widgets and spatial formats (`cloudcanvas-lib/world`):
 *
 *   - `cc-slotted`    : multi-region slotted cards rendered via safe Text nodes
 *   - `section`       : titled nesting container widget
 *   - `table`         : structured data table widget with `totals` (`sum`, `avg`, `count`)
 *   - `diagram`       : all 20 standard diagram kinds + live `of: [id]` board projection
 *   - `formats`       : pure spatial layouts (`stack`, `wall`, `columns`, `board`, `groups`,
 *                       `grid`, `chain`, `tree`, `spiral`, `free`, `dropOf`, `FORMATS`)
 *   - `world-recipe`  : declarative dataset + spatial format view with drag-to-field drops
 *   - `scene3d`       : parametric 3D surfaces, CAD assembly explode, and shader/SVG fallback
 *   - `integration`   : external connector / webhook metadata card with explicit Run signal
 *
 * REGISTRATION IS EXPLICIT. Importing this module registers nothing and bundles
 * to zero bytes when unused. Call individual `register<Name>()` functions or
 * `registerWorldWidgets()` to define the set idempotently.
 */

export { asArray, asObject } from './json.js';
export { WORLD_DEFAULT_CSS, WORLD_STYLE_ID, injectWorldStyles } from './styles.js';
export { SLOTTED_TYPE, registerSlottedType, slottedMarkup } from './slotted.js';
export { SECTION_TYPE, TABLE_TYPE, registerArchetypeWidgets } from './archetype-widgets.js';
export {
  DIAGRAM_KINDS,
  DIAGRAM_PICK_EVENT,
  DIAGRAM_TYPE,
  registerDiagramWidget
} from './diagram-widget.js';
export {
  FORMATS,
  board,
  chain,
  columns,
  dropOf,
  free,
  grid,
  groups,
  spiral,
  stack,
  tree,
  wall
} from '../diagrams/formats.js';
export {
  RECIPE_DROP_EVENT,
  WORLD_RECIPE_TYPE,
  dropRecipeItem,
  registerWorldRecipe
} from './world-recipe.js';
export { SCENE_3D_CLS, SCENE_3D_KINDS, SCENE_3D_TYPE, registerScene3d } from './scene-3d.js';
export {
  INTEGRATION_INVOKE_EVENT,
  INTEGRATION_TYPE,
  registerIntegrationWidget
} from './integration-widget.js';

import { SLOTTED_TYPE, registerSlottedType } from './slotted.js';
import { registerArchetypeWidgets } from './archetype-widgets.js';
import { DIAGRAM_TYPE, registerDiagramWidget } from './diagram-widget.js';
import { WORLD_RECIPE_TYPE, registerWorldRecipe } from './world-recipe.js';
import { SCENE_3D_TYPE, registerScene3d } from './scene-3d.js';
import { INTEGRATION_TYPE, registerIntegrationWidget } from './integration-widget.js';

/**
 * Register every World widget idempotently (`cc-slotted`, `section`, `table`,
 * `diagram`, `world-recipe`, `scene3d`, `integration`).
 * @returns {string[]} the registered widget type names, in registration order
 */
export function registerWorldWidgets() {
  registerSlottedType();
  const archetypes = registerArchetypeWidgets();
  registerDiagramWidget();
  registerWorldRecipe();
  registerScene3d();
  registerIntegrationWidget();
  return [
    SLOTTED_TYPE,
    ...archetypes,
    DIAGRAM_TYPE,
    WORLD_RECIPE_TYPE,
    SCENE_3D_TYPE,
    INTEGRATION_TYPE
  ];
}
