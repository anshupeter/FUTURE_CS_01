# UI design
Dark navy or clean light professional security dashboard; use accessible contrast and textual severity labels. Red/amber/blue for high/medium/low, gray for unverified. No fake live telemetry.
## Screens
1. Overview: target, scope, assessment status, confirmed risk cards, candidate count, severity chart, top remediation priorities.
2. New assessment: authorization reference, allowed origins/paths, offline/live toggle, limits and confirmation.
3. Findings: searchable table with severity, confidence, source, location, review status; detail drawer with evidence and fix.
4. Evidence: timestamped sanitized records, source/version, hash and preview; import ZAP/Nmap.
5. Report: business summary, methodology, scope, reviewed findings, limitations, export.
6. History: assessment list and delete confirmation.
## Layout
Sidebar: Overview / Assessments / Findings / Evidence / Report. Main area: target header, metric cards, risk distribution and findings table. On mobile collapse sidebar and allow table scrolling. Empty state: no findings reviewed; never label site safe. Keyboard navigation and visible focus required.
