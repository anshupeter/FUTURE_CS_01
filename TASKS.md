# Task tracker

- [x] Record permission and exact asset scope
- [x] Scaffold frontend/backend and Git ignore
- [x] Define types, migrations and fixtures
- [x] Implement candidate rule evaluator and tests
- [x] Implement local CRUD and review endpoints
- [x] Implement bounded offline imports and redaction
- [x] Build dashboard and evidence views
- [x] Keep live requests disabled and test the 403 response
- [ ] Optional future live integration subject to RULES.md
- [x] Collect real authorized evidence manually
- [x] Review all candidates and assign business risk
- [x] Verify synthetic downloads in Markdown, JSON and HTML
- [x] Export real authorized data
- [x] Render and verify named and redacted A4 PDFs locally
- [x] Create editable Canva design and verify a locally rendered executive PDF from its text
- [ ] Native Canva export unavailable through the connector
- [x] Check local submission files and Git history for common secret patterns and validate local links
- [ ] Verify hosted links after publication
- [ ] Publish GitHub and LinkedIn post

- 2026-12-20 | Offline scaffold and rules complete. TypeScript passed and 3 synthetic unit tests passed. API next.

- 2026-12-20 | SQLite migration, imports, reviews and three report formats complete. 3 API tests passed in process after loopback EACCES and a BOM fix. Live requests disabled. Dashboard next.

- 2026-12-20 | Dashboard, forms, evidence and report preview built. Production build and Chrome smoke passed at 1400 and 375 pixels using intercepted local requests. Print PDF generated for synthetic review. Final hardening and docs next.

- 2026-12-20 | Release verification on Windows with Node 24.18.1. Clean cached npm ci and build passed. Final suite passed 12 tests and Chrome smoke verified all three synthetic download contents, print generation, mobile layout, creation, review, import and deletion. Local Markdown links and basic tracked secret patterns checked. No remote testing or publication. Real permission, evidence and final human report remain outstanding.

- 2026-12-20 | Assessment form now accepts a single homepage slash and reports field-specific errors. 13 tests and production build passed. Chrome verified invalid path rejection and corrected submission with a synthetic URL.

- [x] Prepare a private four-page assessment draft and verify PDF text and layout. Analyst review and final Canva submission remain open.

- 2026-12-20 | Local assessment review and submission preparation complete. Both four-page reports match the three reviewed decisions. Publication remains separate.
