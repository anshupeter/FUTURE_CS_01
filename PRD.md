# Product requirements
## Goal
Help a student turn observed website security configuration into a reproducible, business-friendly audit. This is not a penetration testing platform.
## Users
Single local analyst; business owner reads final report. No public scanning service or accounts in MVP.
## MVP requirements
| ID | Requirement | Acceptance |
|---|---|---|
| F01 | Create assessment with URL, authorization, permitted origins and paths | No network request until scope is recorded |
| F02 | Inspect headers from one explicitly approved public URL | Record status, timestamp, redacted response headers and limitations |
| F03 | Inspect TLS and cookie attributes | No credential/session value persistence; failed TLS verification is recorded, never bypassed |
| F04 | Import ZAP passive JSON and Nmap XML | Strict bounded parsing; no command execution |
| F05 | Evaluate deterministic rules | Every candidate has rule ID, evidence and confidence |
| F06 | Review findings | Analyst can confirm, reject or mark unverified with reason |
| F07 | Dashboard and export | Counts reflect confirmed findings; export sanitized Markdown/JSON and print-ready HTML |
| F08 | History | Save local sessions and support deletion |
## Non-goals
Active crawling, exploit validation, password guessing, fuzzing, automatic CVE assertions, remote multiuser deployment, AI-generated vulnerability claims.
## Quality
Responsive layout, accessible labels, predictable errors, offline fixture mode, no external analytics. No claim of compliance or website safety based on this limited assessment.
