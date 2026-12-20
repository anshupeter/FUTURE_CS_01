# SQLite design
Use migrations and foreign keys ON. Store in ignored local data folder.
| Table | Fields |
|---|---|
| assessments | id PK, name, target, scope_json, authorization_ref, created_at, status |
| observations | id PK, assessment_id FK, source, url, observed_at, sanitized_json, sha256 |
| findings | id PK, assessment_id FK, rule_id, title, severity, confidence, status, rationale, impact, remediation |
| finding_evidence | finding_id FK, observation_id FK, composite PK |
| review_events | id PK, finding_id FK, old_status, new_status, reason, created_at |
Use ON DELETE CASCADE; transaction for import and linked findings. Deduplicate by assessment, rule and affected URL/asset; retain distinct observations. Status: candidate, confirmed, rejected, unverified. Severity: low, medium, high; informational observations are not vulnerabilities. Never store cookie values, auth headers, tokens or raw response bodies. Hash sanitized artifacts for integrity, not as proof of authenticity.
