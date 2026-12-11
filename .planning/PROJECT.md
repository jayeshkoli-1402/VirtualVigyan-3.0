# VirtualVigyan (VirtualVigyan 2.0 / 3.0)

## What This Is
VirtualVigyan is an interactive virtual chemistry laboratory platform built for Indian secondary schools (**CBSE / NCERT Classes 9–12**) and engineering universities (**Dr. Babasaheb Ambedkar Technological University — DBATU F.Y. B.Tech**). It enables students to perform authentic chemistry practicals in the browser (2D interactive SVG lab bench) and in immersive 3D/VR (Three.js + WebXR + Google Cardboard).

- **Live Deployment:** `https://virtualvigyan.jayeshkoli106.workers.dev/` (Cloudflare Workers static assets via `wrangler.jsonc`, also configured for Render via `render.yaml` and `serve.json`)
- **Repository:** `virtualvigyan-2-0` (React 19 + TypeScript + Vite 8 + Tailwind CSS v4)

## Core Architecture
1. **Unified Generic Experiment Engine (`src/engine/`, `src/components/GenericLab/`):**
   - Declarative `ExperimentConfig` schema (`src/engine/experimentConfig.ts`) driving apparatus, drop zones, step state machines, interactions, chemistry/stoichiometry, calculations, viva questions, validation rules, and scoring rubrics.
   - Pure TypeScript deterministic runner (`src/engine/experimentRunner.ts`), validation engine (`src/engine/validationEngine.ts`), and scoring engine (`src/engine/scoringEngine.ts`).
   - Universal Chemical Database (`src/engine/chemicalDatabase.ts`), Stoichiometry Solver (`src/engine/stoichiometrySolver.ts`), Reaction Matrix (`src/engine/reactionMatrix.ts`), and Chemistry Library (`src/engine/chemistryLib.ts`).
2. **Legacy / Specialized Labs:**
   - **Acid-Base Volumetric Titration** (`id: 'titration'`, `type: 'legacy-titration'`) — dedicated titration reducer (`src/engine/titrationState.ts`), `LabBench`, `Burette`, `Flask`, `Pipette`, `StopcockControl`.
   - **Conservation of Mass 2D + 3D/WebXR** (`src/components/conservation/` & `src/components/conservation/vr/`) — includes Three.js + WebXR + Google Cardboard VR mode (`conservation-vr`).
3. **Platform & Classroom Features:**
   - **Auth & Roles (`src/auth/`, `src/components/auth/`):** Firebase Authentication with `student`, `teacher`, and `admin` roles.
   - **Private Classroom Labs (`src/components/teacher/`, `src/components/student/`, `src/services/privateLabService.ts`):** Cohort codes, deadlines, attempt caps, submission review, and lab leaderboards (`src/services/labLeaderboardService.ts`).
   - **PDF Reports & Student History (`src/services/reportService.ts`, `src/services/studentHistoryService.ts`):** Formal A4 PDF export via `jsPDF` + `html2canvas`.
   - **Trilingual i18n (`src/i18n/`):** English (`en`), Hindi (`hi`), and Marathi (`mr`).
   - **Security (`firestore.rules`, `public/_headers`, `public/serve.json`, `serve.json`):** Strict CSP, HSTS, RBAC Firestore rules.

## Tech Stack
- **Frontend:** React `^19.2.8`, TypeScript `~6.0.2`, Vite `^8.2.2`, Tailwind CSS `^4.3.3`
- **DnD & Math:** `@dnd-kit/core` `^6.3.1`, `katex` `^0.18.7`
- **3D / VR:** `three` `^0.185.1` + WebXR
- **Backend:** `firebase` `^12.19.0` (Auth + Cloud Firestore)
- **Export:** `jspdf` `^4.2.1`, `html2canvas` `^1.4.1`
- **Lint & Test:** `oxlint` `^1.79.0`, `tsx` test scripts (`scripts/test_engine.ts`, `scripts/test_stoichiometry.mjs`, `scripts/test_class10.ts`, `scripts/check_ids.ts`)

## Key Constraints
- All generic experiment IDs in `src/components/ExperimentSelector.tsx` (`ALL_EXPERIMENTS`) must match `getExperimentById()` in `src/experiments/index.ts` (verified by `scripts/check_ids.ts`).
- `ExperimentConfig` files must remain pure declarative data with no React/DOM code.
- Firebase security rules (`firestore.rules`) enforce strict student/teacher/admin isolation.
