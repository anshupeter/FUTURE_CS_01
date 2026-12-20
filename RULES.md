# Scope and safety rules
Only assets you own or have explicit permission to assess. Public accessibility is not permission. Personal site recommended if you control the origin; shared hosting and CDN infrastructure are not automatically in scope. Provider terms apply.
- Only explicitly listed HTTP(S) URLs; normal GET/HEAD requests, no payload injection, guessing paths, forms, authentication, crawling or active scan.
- Default offline fixture/import mode. Live checks opt-in after permission. One request at a time, conservative cap (e.g. 1 request per 5 seconds, max 10 per session), 10-second timeout, 1 MiB response cap. Stop on 429, unexpected sensitive content or service distress.
- Reject credentials in URL, non-HTTP schemes, private/reserved/link-local/loopback IPs, unsafe DNS resolutions and unexpected ports. Validate all A/AAAA addresses and pin the approved address for connection while preserving host/SNI; reject redirects by default. Local lab uses separate offline fixtures, not a bypass switch.
- Do not automate Nmap or ZAP commands. Import evidence only. Nmap sends active probes: omit unless separately authorized. If allowed, only specifically approved host/ports; no scripts, OS detection or broad scans. ZAP passive analysis of normal browsing only; disable active scan/spider/fuzzer.
## Risk rules
| ID | Observation | Default disposition | Remediation |
|---|---|---|---|
| WG01 | HTTPS page missing HSTS | Low candidate, context-dependent | Enable HSTS after validating HTTPS coverage |
| WG02 | HTML lacks enforced CSP | Low candidate; not proof of XSS | Deploy tested restrictive CSP |
| WG03 | HTML has neither frame-ancestors nor effective X-Frame-Options | Low candidate; assess clickjacking relevance | Set frame-ancestors or suitable XFO |
| WG04 | Missing X-Content-Type-Options | Low candidate | Set nosniff and correct MIME types |
| WG05 | Session-like cookie missing Secure on HTTPS | Medium candidate if session role confirmed | Set Secure, require HTTPS |
| WG06 | Session-like cookie missing HttpOnly | Medium candidate if JS access unnecessary | Set HttpOnly |
| WG07 | Cookie lacks explicit SameSite | Low candidate; browser defaults and workflow matter | Set appropriate Lax/Strict or None+Secure |
| WG08 | Certificate invalid/expired | Medium candidate, potentially high with evidenced critical business impact | Renew/fix chain; maintain validation |
| WG09 | Version disclosed | Informational; candidate only if verified applicable risk | Minimize disclosure; verify patch status |
| WG10 | Unexpected public service | Unverified until owner confirms need and exposure | Restrict unnecessary exposure |
| WG11 | Referrer-Policy absent | Informational; modern defaults may suffice | Explicit appropriate policy |
## Severity
Low: defense-in-depth or limited demonstrated impact. Medium: credible exposure with meaningful business impact. High: strong evidence of serious exposure or critical impact without exploitation; require analyst justification. Confidence (low/medium/high) is separate. Never equate missing headers, open ports or version strings with proven compromise. No forced high findings. Note false positives and scope limitations.
