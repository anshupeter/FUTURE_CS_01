# Original implementation plan

The scaffold notes below are historical. Use the root package and commands in [README.md](README.md) for this implementation. The offline fallback is active.
## Phase 1: scaffold
```bash
mkdir webguard
cd webguard
npm create vite@latest frontend -- --template react-ts
mkdir backend
cd backend
npm init -y
npm install express zod helmet express-rate-limit
npm install -D typescript tsx @types/node @types/express vitest supertest @types/supertest
npx tsc --init
```
Choose a supported SQLite driver and bounded XML parser; disable DTD/external entities, or reject such input before parsing. Add backend package scripts: `dev: tsx watch src/index.ts`, `test: vitest run`, `build: tsc`. Configure TypeScript for Node and frontend Vite proxy to localhost:3001. In frontend install `recharts` and optionally Tailwind using its current official Vite setup. Commit lockfiles. These commands scaffold only; implementation is still required.
## Phase 2: offline core
Build database migrations, Zod models, scope validator, mock fixture importer, deterministic rules and review API. Use fabricated fixtures labeled synthetic. Test before live network functionality.
## Phase 3: dashboard
Implement screens from DESIGN.md; use API types, loading/error/empty states and reviewed-count calculations. Add charts only from stored results.
## Phase 4: controlled assessment
Implement guarded single-URL check with address pinning and bounds; if robust guard is not implemented, keep live mode disabled and manually import DevTools evidence. Add ZAP JSON and Nmap XML import with size/schema validation. No shell invocations.
## Phase 5: reporting
Create Markdown/JSON/HTML export, sanitize again, review findings. Use Canva template and export final PDF. Run test suite, complete checklist and publish redacted repo.
## Run after implementation
Use `npm run dev` in each folder, `npm test` where configured, and `npm run build` for both. Open Vite URL printed in terminal. Keep backend local.
