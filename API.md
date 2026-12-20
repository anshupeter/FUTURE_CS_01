# Local API contract
All requests JSON except bounded multipart imports. Return `{error:{code,message}}` on failure. Use UUIDs and ISO UTC timestamps. Validate ownership of related IDs even in single-user mode.
| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/assessments | Create target and authorization record |
| GET | /api/assessments | List sessions |
| GET | /api/assessments/:id | Session summary |
| POST | /api/assessments/:id/check | Run a single approved URL check |
| POST | /api/assessments/:id/import | Import ZAP JSON or Nmap XML |
| GET | /api/assessments/:id/findings | Reviewed and candidate results |
| PATCH | /api/findings/:id | Set status, severity, rationale |
| GET | /api/assessments/:id/export?format=markdown | Redacted export |
| DELETE | /api/assessments/:id | Delete local session and evidence |
## Example creation payload
```json
{"name":"Demo audit","target":"https://example.com/","allowedOrigins":["https://example.com"],"allowedPaths":["/"],"authorizationRef":"local permission record","authorized":true}
```
Example URL is illustrative, not authorization. Check endpoint accepts a single URL; enforce exact origin/path, verified TLS, DNS/IP restrictions, timeout and response byte cap. Reject out-of-scope requests with 403, invalid data with 400, excess size with 413, rate limit with 429. No automatic retries.
