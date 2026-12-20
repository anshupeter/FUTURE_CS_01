# Architecture
## Stack
React + Vite + TypeScript, Tailwind CSS, Recharts; Node.js + Express + TypeScript; Zod for validation; SQLite for local persistence (choose a supported driver); Vitest and Supertest; native fetch or a controlled HTTPS client. No ML required.
```mermaid
flowchart LR
 A[Analyst] --> U[React dashboard]
 U --> B[Local Express API]
 B --> G[Scope and request guard]
 G --> W[Authorized public URL]
 B --> I[Offline evidence importer]
 I --> R[Rule engine]
 G --> R
 R --> D[(Local SQLite)]
 D --> E[Review and sanitized export]
 E --> C[Canva final PDF]
```
## Repository layout
```text
webguard/
  README.md
  docs/                 # these specifications
  frontend/src/{pages,components,api}/
  backend/src/{routes,services,rules,security,db}/
  backend/tests/fixtures/
  evidence/public/
  report/
  .gitignore
```
Bind API to 127.0.0.1. Use same-origin frontend proxy, strict origin checks and request size limits. Keep raw evidence outside repository; store only allowlisted metadata. No shell execution. Render untrusted text escaped. Use prepared SQL statements and migrations. Imports never initiate network requests.
## Data flow
Validate scope -> obtain one bounded response or offline import -> sanitize -> evaluate -> persist -> human review -> export. Do not automatically follow redirects; require explicit in-scope approval for next URL. Separate observed facts from interpretations.
