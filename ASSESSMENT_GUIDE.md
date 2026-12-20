# Manual assessment workflow
## 1. Choose target
Use a personal site you control, a local demo for practice, or a permitted test site. Obtain exact scope and permission; CDN/shared IPs excluded unless explicitly covered.
## 2. DevTools
Open authorized page normally. F12 > Network > select document request > Headers. Record status, HTTPS, response security headers. Application/Storage > Cookies: record flags only, redact values. Security panel or browser certificate viewer: record issuer, validity and verification result. Inspect visible technologies without hidden-path discovery.
## 3. ZAP
Use a dedicated test browser via ZAP manual exploration. Browse only approved public URLs normally. Keep passive scanner enabled; do not use automated scan, spider, AJAX spider, active scan or fuzzing. Wait for passive processing, review alerts and export available JSON/report. Record version and time. Treat alerts as candidates.
## 4. Nmap (conditional)
Nmap is not passive. Get explicit approval for specific host and ports, including infrastructure owner where relevant. If permission is absent, mark not performed and explain in report. For an owned, approved host only, a narrowly scoped basic TCP connect check of approved web ports may be used, e.g. `nmap -sT -p 80,443 -oX exposure.xml YOUR_AUTHORIZED_HOST` (only if both ports are approved). Do not scan third-party CDN IPs, use scripts or broad port ranges. Import sanitized XML. Open port alone is not a vulnerability.
## 5. Evidence
Name artifacts E001, E002 etc.; capture date, URL, source, observation, limitations and redactions. Stop if sensitive data appears. Store private originals securely, publish only redacted copies with permission.
## 6. Review
Verify applicability using RULES.md, assign confidence and severity, link evidence and propose fixes. Do not prove exploitability. State not assessed where appropriate.
