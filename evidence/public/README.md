# Redacted evidence register

**20 December 2026 · One owner-authorized HTTPS homepage**

| ID  | Source                           | Observation                                                                                                                                                                   | Limits                                                                                        |
| --- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| E01 | Chrome DevTools 159.1.101.97     | HTTP 200 HTML. The supplied response included nosniff and a strict-origin-when-cross-origin referrer policy. The HSTS, enforced CSP and frame protection headers were absent. | WG01, WG02 and WG03 each concern this response only.                                          |
| E02 | Owner’s certificate viewer notes | Google Trust Services, WE1. Displayed validity from 3 December 2026 to 3 March 2027.                                                                                          | Assessment day falls inside the interval. The dates alone cannot establish certificate trust. |
| E03 | Owner’s browser storage notes    | No cookies visible in the inspected view.                                                                                                                                     | No cookie flags assessed. Other interactions were outside scope.                              |

E01 has two time records. The HTTP Date was 12:44:39 GMT, equivalent to 18:14:39 IST. WebGuard stored 07:14 UTC, equivalent to 12:44 IST. Entering the GMT hour and minute in the local input reproduces the stored UTC timestamp. The original browser capture time remains uncertain.

The verified SHA-256 digest in the [assessment report](../../report/Vulnerability-Assessment.pdf) covers WebGuard’s sanitized E01 facts. The original hostname, permission reference, response identifiers and raw headers are excluded here. The screenshots in the project README use synthetic examples and are separate from this evidence.
