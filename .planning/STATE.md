# Project State

**Initialized:** 2026-12-03
**Current Milestone:** Milestone 3 — CBSE Class 9 & Class 10 Curriculum Rollout
**Current Phase:** Phase 3.2 / 3.3 (Class 10 Stage 2 QA & Release)

## Recent Git History
- `cad63fa` — `fix(chemistry): fix chemical data, pH calculations, and stock volumes across all experiments`
- `b1d330a` — `fix(dashboard): enable scrolling on dashboards and portal private lab modal`
- `9ede521` — `fix(build): resolve TypeScript compilation errors in GenericBench and ph-metric-titration`
- `c9cf994` — `fix(bench): hide drop zone indicators on placement, compact burette zone, and show tags on hover`
- `7bf3b6d` — `fix: finalize physical and chemical changes experiment`

## Inventory Summary
- **Total Registered Experiments in `ALL_EXPERIMENTS`:** 22
  - **F.Y. B.Tech (DBATU):** 9 (live)
  - **CBSE Class 11:** 1 (`titration`, legacy-titration, live)
  - **CBSE Class 10:** 7 (1 live: `zinc-acid-reaction`; 6 staged with `underDevelopment: true, adminOnly: true`)
  - **CBSE Class 9:** 5 (live)
- **Test & Verification Commands:**
  - `npm test` (`test_engine.ts`, `test_stoichiometry.mjs`, `test_class10.ts`, `check_ids.ts`)
  - `npm run lint` (`oxlint`)
  - `npm run build` (`tsc -b && vite build`)

## Next Action
- Run `npm test` and `npm run build` before starting Phase 3.3 (Class 10 QA & release) or selecting the next task.
