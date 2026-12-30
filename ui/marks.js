/**
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 *
 * Search and drag feedback shared by trees and graphs.
 */

/** Whether `label` holds `query`, case aside; an empty query matches everything. */
export function matchesQuery(label, query) {
  const wanted = String(query ?? '').trim().toLowerCase();
  return wanted === '' || String(label).toLowerCase().includes(wanted);
}

/** Light `target` as the drop target of `drag` (`{target}`), and only it; null lights none. */
export function setDropTarget(drag, target) {
  if (target === drag.target) return;
  drag.target?.classList.remove('is-drop-target');
  target?.classList.add('is-drop-target');
  drag.target = target;
}
