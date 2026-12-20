# WebGuard – Website Vulnerability Assessment Toolkit

**FUTURE_CS_01 · Future Interns Cyber Security Task 1 (2026)**

WebGuard helps one analyst review authorized website configuration evidence on their own workstation. The React dashboard and Express REST API run on the same loopback origin. SQLite stores local sessions, observations, review events and evidence links. I used WebGuard to review a single authorized homepage response after development with synthetic fixtures.

**[Read the redacted PDF](report/Vulnerability-Assessment.pdf)** · [Executive PDF](report/WebGuard-Executive.pdf) · [Evidence register](evidence/public/README.md) · [Submission notes](SUBMISSION.md)

## Assessment summary

| Scope                       | Confirmed low | Medium | High | Awaiting review |
| --------------------------- | ------------: | -----: | ---: | --------------: |
| One HTTPS homepage response |             3 |      0 |    0 |               0 |

The review identified three missing response controls covering HTTPS enforcement, content policy and page embedding. The report documents the evidence, limitations and proposed fixes. No exploitation or service scanning was performed.

## Dashboard preview

![WebGuard desktop dashboard showing the synthetic practice assessment](docs/images/practice-dashboard.png)

[View the mobile layout](docs/images/practice-mobile.png). Both screenshots show synthetic training data. The actual assessment is documented separately in the redacted report.

## Quick start

Use Node.js 24.15 or newer in the 24.x series, npm and a modern browser. Run these commands once from the repository root.

```sh
npm ci --ignore-scripts
npm run build
npm start
```

Open [WebGuard on 127.0.0.1](http://127.0.0.1:3001). Use that numeric hostname because the server checks the Host and Origin headers. Stop with Ctrl+C. The first launch creates and migrates `data/webguard.sqlite`. Installation needs registry access or a populated npm cache. Runtime works offline.

- No environment file is required. To change ports, copy `.env.example` to `.env` in the root and edit `PORT=3001`. Use the printed URL.
- `npm run dev` rebuilds both layers and starts the same server. Restart it after source changes. The root package and lockfile cover both layers.
- **Live checks are disabled.** The check route always returns 403. No setting enables network assessment. WebGuard never launches ZAP or Nmap, resolves targets, crawls pages or bypasses certificate verification.

## First review

1. Choose **Load practice assessment**. This creates a labeled synthetic shop.test session and evaluates fabricated observations. No findings are preconfirmed.
2. Open **Findings**, select a row, expand the evidence, and review the recommendation. Choose a disposition and severity and enter a plain-text rationale. High severity requires at least 30 characters explaining serious impact. Confirm only supported issues.
3. Open **Report**. Only confirmed issues contribute to risk totals. Download Markdown, JSON or standalone HTML, or use **Print / PDF**. The appendix includes sanitized observations for all dispositions. Check every field before sharing.
4. **Assessments** lets you reopen or permanently delete a session and its related records. Deletion cannot remove previously exported files or backups.

## Authorized evidence

Read [scope and safety rules](RULES.md) and the [manual workflow](ASSESSMENT_GUIDE.md) first. For a new assessment record a non-sensitive authorization reference, one exact lowercase HTTP(S) origin and up to 20 explicit paths. Use a separate session for each origin. The first path defines the primary target. Use only simple public paths without credentials, ports, queries, fragments, encoded components or secrets. The .test suffix marks practice sessions.

Choose **Import evidence** and enter the actual tool version and observation time. The UI converts local dates to UTC. Keep originals outside the repo and sanitize copies before import.

| Source   | Accepted evidence                                                                                                                                                                                                                                                                            |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DevTools | Transcribe one response status, HTML context, listed headers and cookie flags without names or values. Missing entries count as absent. Record certificate verification, issuer and validity dates if known. For a failed handshake select Failed and leave response fields blank.           |
| ZAP      | One passive JSON site with numeric plugin IDs and risk codes and at most 100 scoped instances. Only IDs and reported risk are retained as facts. Check the original alert privately for context.                                                                                             |
| Nmap     | Separately approved TCP 80 or 443 only. Supply a sanitized single-host XML excerpt with the exact hostname and explicit port states. Remove DTD, comments, scripts, unrelated hosts and private information. An open port alone creates no issue. Flag unexpected exposure for owner review. |

Imports accept up to 512 KiB per file and a 1 MiB JSON request. See [API](API.md) and the [synthetic fixtures](backend/tests/fixtures). The fixtures deliberately contain redaction test strings. Use them only with the matching practice scope. Tool provenance and legal permission depend on the analyst. The app cannot verify either automatically.

## Data and limitations

The app stores normalized header facts, cookie attributes, certificate metadata, tool identifiers and SHA-256 hashes of sanitized facts. It omits raw HTTP data, tool messages and permission references from reports. A hash cannot establish authenticity. Repeated evidence links to the existing finding for the same rule and URL. Review decisions persist across imports, so reassess any changed evidence. Related alerts from different tools can have distinct rule IDs. Resolve overlaps before confirmation.

Use a trusted, private workstation. SQLite is unencrypted and the service has no multiuser authentication. Local processes can access it. Never expose it through a reverse proxy. Free-text fields, URLs, issuer metadata and exported reports require human privacy review. No result establishes website safety or compliance.

## Verification

```sh
npm test
npm run test:integration
npm run build
npm run smoke
```

Vitest runs the full rule and API suite. The integration command runs just the API tests. The Playwright smoke test needs installed Google Chrome. It routes requests through Express in process with an in-memory database, exercises desktop and mobile workflows, and saves synthetic screenshots and a print sample under ignored `dist/`. No external target is contacted.

## Repository

| Path                 | Contents                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| `backend/src/`       | Express API, Zod schemas, SQLite migration, deterministic rules, importers and report generation |
| `backend/tests/`     | Synthetic fixtures, unit, integration and browser checks                                         |
| `frontend/src/`      | React, TypeScript, Tailwind CSS and Recharts dashboard                                           |
| `.github/workflows/` | Windows build and test workflow                                                                  |
| `evidence/public/`   | Only manually reviewed, approved redacted artifacts                                              |
| `report/`            | Final authorized submission after human review                                                   |

The root Markdown specifications describe the design and internship requirements. This README gives the implemented run commands. See [project log](MEMORY.md), [remaining tasks](TASKS.md), [Canva guide](CANVA_GUIDE.md) and [submission checklist](SUBMISSION.md). The PDF was rendered locally from the [printable HTML](report/Vulnerability-Assessment.html). Private working files remain excluded from Git.
