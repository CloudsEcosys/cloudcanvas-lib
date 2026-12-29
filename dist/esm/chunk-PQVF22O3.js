/*!
 * CloudCanvas lib v0.9.0 - CloudCanvas plugins: every add-on, the UI kit and the widgets, one entry each
 * Written by Richard Christopher, Copyright 2026 NeoTec, LLC
 * MIT License. https://github.com/CloudsEcosys/cloudcanvas-lib#readme
 */
var c="cloudcanvas-archetype-styles",a=`
.cloudcanvas-section {
  display: flex;
  flex-direction: column;
  gap: var(--cc-space-2, 8px);
  min-width: 280px;
}
.cloudcanvas-section-title {
  margin: 0;
  padding-bottom: var(--cc-space-1, 4px);
  border-bottom: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  color: var(--cc-text, #e2e8f0);
  font-size: var(--cc-type-lg, 15px);
  font-weight: var(--cc-weight-semibold, 600);
}
.cloudcanvas-section-body {
  position: relative;
  min-height: var(--cc-scope-min-height, 40px);
}
.cloudcanvas-table {
  border-collapse: collapse;
  color: var(--cc-text, #e2e8f0);
  font-size: var(--cc-type-sm, 12px);
}
.cloudcanvas-table-caption {
  padding-bottom: var(--cc-space-1, 4px);
  color: var(--cc-text-muted, #94a3b8);
  text-align: left;
}
.cloudcanvas-table th,
.cloudcanvas-table td {
  padding: var(--cc-space-1, 4px) var(--cc-space-2, 8px);
  border-bottom: 1px solid var(--cc-card-border, rgba(255, 255, 255, 0.1));
  text-align: left;
}
.cloudcanvas-table th {
  font-weight: var(--cc-weight-semibold, 600);
}
`;function o(){if(typeof document>"u")return null;let t=document.getElementById(c);if(t)return t;let e=document.createElement("style");return e.id=c,e.textContent=a,document.head.appendChild(e),e}export{c as a,a as b,o as c};
