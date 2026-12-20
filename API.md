# Local API contract

All write payloads use JSON. Local imports wrap bounded file text in JSON. Return `{error:{code,message}}` on failure. Use UUIDs and ISO UTC timestamps. Validate ownership of related IDs even in single-user mode.

| Method | Endpoint                                    | Purpose                                |
| ------ | ------------------------------------------- | -------------------------------------- |
| POST   | /api/assessments                            | Create target and authorization record |
| GET    | /api/assessments                            | List sessions                          |
| GET    | /api/assessments/:id                        | Session summary                        |
| POST   | /api/assessments/:id/check                  | Disabled in offline MVP, always 403    |
| POST   | /api/assessments/:id/import                 | Import ZAP JSON or Nmap XML            |
| GET    | /api/assessments/:id/findings               | Reviewed and candidate results         |
| PATCH  | /api/findings/:id                           | Set status, severity, rationale        |
| GET    | /api/assessments/:id/export?format=markdown | Redacted export                        |
| DELETE | /api/assessments/:id                        | Delete local session and evidence      |

## Example creation payload

```json
{
  "name": "Demo audit",
  "target": "https://example.com/",
  "allowedOrigins": ["https://example.com"],
  "allowedPaths": ["/"],
  "authorizationRef": "local permission record",
  "authorized": true
}
```

Example URL is illustrative, not authorization. Live checks remain unavailable. No DNS or target connection is made. Reject out-of-scope requests with 403, invalid data with 400, excess size with 413, rate limit with 429. No automatic retries.

## Implemented offline payloads

Creation accepts one exact origin without trailing slash and up to 20 paths. Set `synthetic: true` for a .test hostname. For Nmap evidence, declare `portsAuthorized: true` and a list of approved TCP `ports` limited to 80 and 443. Use non-sensitive plain text for names and references.

Send an import to the session with the following envelope. The example uses a fabricated response and requires a matching practice session.

```json
{
  "source": "DevTools",
  "version": "1.0",
  "url": "https://shop.test/",
  "observedAt": "2026-01-01T00:00:00Z",
  "confirmed": true,
  "content": "{\"status\":200,\"html\":true,\"headers\":{\"X-Frame-Options\":\"DENY\"},\"cookies\":[],\"tls\":{\"verified\":true}}"
}
```

The confirmation attests to authorized evidence provenance. It never confirms risk. Use source `ZAP` or `Nmap` with raw sanitized JSON or XML file text in the content string. Nmap optionally accepts an array of unexpected open port numbers in `unexpected`. See the synthetic examples in [fixtures](backend/tests/fixtures). The API accepts up to 120 requests per minute, a 1 MiB JSON body and 512 KiB of content.

Review PATCH requires `assessmentId`, `status`, `severity` and `rationale`. GET export formats are `markdown`, `json` and `html`. The permission reference stays local. Session GET includes sanitized observations, linked findings and review events. The database stores assessment metadata together in scope_json. The migration version is SQLite user_version 1.
