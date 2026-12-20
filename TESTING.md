# Test plan
| Test | Expected |
|---|---|
| No authorization or path outside scope | Reject before network |
| Private IP, mixed DNS answers, DNS rebinding | Reject or pinned approved connection only |
| Redirect outside scope | No follow |
| Timeout, 429, oversize response | Stop with clear error |
| Invalid TLS | Report failure, do not bypass |
| CSP report-only versus enforced | Distinguish |
| CSP frame-ancestors present, XFO absent | No missing frame protection finding |
| Multiple Set-Cookie headers | Parse independently, never export values |
| Malformed/oversized XML or JSON, DTD | Reject safely |
| Imported XSS-like strings | Escape in UI/export |
| Duplicate observations | Deduplicate findings |
| Rejected/candidate finding | Excluded from confirmed counts |
| Delete assessment | Related records deleted |
| Export with secret fixture | No secret in output |
Use mocked network and synthetic fixtures for automated tests; never target a third-party site in CI. Manually verify keyboard navigation, mobile layout, PDF legibility and GitHub redaction. Record actual results, not assumed passes.
