# STACKR — CR-2026-01 · Angelo's parts (SCI-03 backend & algorithms, SCI-05 database, checks)

Prepared for the SCM/SCI Revision template (V1.0 → V2.0). All facts below were taken from the
`thesis-3dbpp` repository (branch `master`) and checked by running the code at both baselines:

- **V1.0 baseline:** commit `a57bd59` (2026-09-12, "Migrate client, server, optimizer, and data from old repo")
- **V2.0 baseline:** commit `f044774` (2026-12-03, Merge PR #28), the same HEAD JC used in SCI-03

Text in the "Paste into template" boxes is written to drop straight into the template cells.
The other sections are supporting proof for checkers (JC, Rein) and for Rein's SCI-01 / SCI-02 rows.

---

## 1. SCI-03 Source Code: Backend & Algorithms (Angelo's half; JC wrote frontend/build)

### Paste into template: BEFORE Configuration State (add under JC's text)

> **Backend & Algorithms (V1.0, a57bd59):**
> • **Optimizer (Python):** a single HD-GWO engine (`optimizer/hd_gwo.py`, `wolf.py`, `wolf_3d.py`) with simulated-annealing and UDHC local moves, run through `main_optimizer.py` on OR-Library BR JSON instances read by `instance_reader.py`; supporting scripts `baseline_2d.py`, `metrics.py`, `run_baseline.py`, `run_metrics.py`, `run_phase2.py`, `webapp_metrics.py`, and `geometry_3d.py`.
> • **Multi-bin output:** the result counted bins used (for example, BR3/17 packed into 2 bins). Fragility was reported as "N/A (no LBS attribute in BR data)", and weights were synthesized.
> • **Server (Node.js/Express):** `server/index.js` (REST + WebSocket on port 3002 that spawned `python main_optimizer.py <instance> --stream --max-time`), `server/auth.js` (register/login/me/runs), `server/db.js` (JSON mock database).
> • **Strategy selector not wired:** the UI's Sequential / Embedded / Repair-based choice was never sent to the optimizer, so every run used the same HD-GWO.
> • **No automated tests.** requirements.txt listed numpy, scipy, scikit-posthocs, matplotlib, plotly, pyyaml, memory-profiler, pytest.

### Paste into template: AFTER Configuration State (add under JC's text)

> **Backend & Algorithms (V2.0, f044774):**
> • **Four methods, one shared decoder:** `optimizer/thesis_algorithms.py` implements Standalone DGWO, Standalone MOGWO, Sequential Hybrid (DGWO → MOGWO) and Repair-Based Hybrid (DGWO + MOGWO + repair). All four use `thesis_math.py` (random-key decoding), `thesis_metrics.py` (C3–C6 evaluation, SU, CSR, compliant SU), and a numba-compiled single-container DBLF decoder in `geometry_3d.py` (stop-first, fragile-last loading order).
> • **Repair pipeline:** `repair.py` (R1 load-bearing relocation, R2 fragility, R3 re-insertion of unpacked boxes), `fragile_lift.py` (R5), `edge_fill.py` (R4), `lateral_centering.py`.
> • **Layout & viewer support:** `layout_metrics.py` (gaps M-6, load distribution M-7, edge indicators), `arrangement_view.py` (per-box C3–C6 flags for the 3D problem view).
> • **Preprocessing (new package):** `preprocessing/loader.py`, `fragility.py`, `stop_assignment.py`, `sampling.py`, `pipeline.py`, `custom_load.py` (CSV/typed load validation and conversion, 500-box limit), `load_info.py`.
> • **Experiments:** `experiments/study.py` (detached parallel studies, resume), `stats.py` (repeated-measures statistics, Holm-corrected), `runner.py`, `baselines.py`, `planned.py`, `representative.py`, `run_view.py`, and `calibration.json` (λ = 0.20 each; C4/C5 enforced during placement).
> • **Server (Express 5 + ws):** `index.js` (Quick Test over WebSocket), new `studies.js` and `studyRuns.js` (study jobs → Run History), `customLoads.js`, `accounts.js` (recovery question, demo seed), `reset-password.js` (admin reset), `runSettings.js`, `errors.js`, `python.js`.
> • **Verification tooling:** 26 checks in `tools/` and `preprocessing/test_pipeline.py` (geometry, determinism, reference hashes, auth, statistics, repair operators).
> • **Dependencies:** requirements.txt pins numba==0.68.0 and adds psutil≥5.9.0. matplotlib, plotly, pyyaml and memory-profiler are dropped.
> • **Removed:** `hd_gwo.py`, `wolf.py`, `wolf_3d.py`, `instance_reader.py`, `baseline_2d.py`, `metrics.py`, `run_baseline.py`, `run_metrics.py`, `run_phase2.py`, `webapp_metrics.py` (d772fc5).

### Paste into template: Summary (replaces "[Backend & algorithm changes to be completed by Angelo.]")

> Replaced the single V1.0 HD-GWO engine with four methods (DGWO, MOGWO, Sequential, Repair-Based) on a shared single-container decoder. Added the R1–R5 repair operators, the preprocessing package, the study and statistics scripts, and study, custom-load and account modules on the server. Retired the HD-GWO and BR-JSON code (d772fc5) and added 26 automated checks.

### Proof: changed backend/algorithm files with commit references

`first` = commit that added the file, `last` = last commit that changed it in V1.0→V2.0. A = Added, M = Modified, D = Deleted.

**optimizer/**

| St | File | First | Last | What |
|---|---|---|---|---|
| A | thesis_algorithms.py | bcb3f01 | f73cce6 | DGWO, MOGWO, Sequential, Repair-Based (18 commits) |
| A | thesis_math.py | bcb3f01 | f73cce6 | random-key → sequence/orientation decoding |
| A | thesis_metrics.py | bcb3f01 | 6bf8995 | C3–C6, SU, CSR, compliant SU (M-1b) |
| A | repair.py | 87962dd | 10a4452 | R1–R3; numba `_violators` (c554a37) |
| A | edge_fill.py | 1ccb8f8 | 27c8bd6 | R4 edge fill |
| A | fragile_lift.py | 7e7db3c | 27c8bd6 | R5 fragile lift |
| A | lateral_centering.py | 5d670ee | 5d670ee | lateral centering |
| A | layout_metrics.py | fa46411 | 7e7db3c | M-6 gaps, M-7 distribution, edge indicators |
| A | arrangement_view.py | 7e06ce4 | 7e7db3c | per-box C3–C6 for the 3D problem view |
| M | geometry_3d.py | (V1.0) | d772fc5 | numba DBLF decoder, single container, C4/C5 at placement |
| M | main_optimizer.py | (V1.0) | f73cce6 | CLI for four strategies, calibrated λ, streaming (17 commits) |
| D | hd_gwo.py, wolf.py, wolf_3d.py, instance_reader.py, baseline_2d.py, metrics.py, run_baseline.py, run_metrics.py, run_phase2.py, webapp_metrics.py | (V1.0) | d772fc5 | legacy HD-GWO / BR-JSON path removed |

**preprocessing/** (new package)

| St | File | First | Last |
|---|---|---|---|
| A | loader.py, stop_assignment.py | a1054bf | 66f2fba / a1054bf |
| A | fragility.py, pipeline.py, test_pipeline.py | a1054bf | 5d8a022 |
| A | sampling.py | 200d1ce | edcc4a6 |
| A | custom_load.py | a1005e3 | e39337a |
| A | load_info.py | 816c603 | 816c603 |

**experiments/**

| St | File | First | Last |
|---|---|---|---|
| A | study.py | 8fc42e4 | 6bf8995 (21 commits) |
| A | stats.py | 8fc42e4 | 29181b6 (18 commits) |
| A | runner.py | 87962dd | 7e7db3c |
| A | baselines.py | dc30c83 | bf2d8d5 |
| A | planned.py | fa46411 | fe5b07f |
| A | representative.py | 366058c | d1c0cae |
| A | run_view.py | 2508b54 | bf2d8d5 |
| A | convergence_pop30.py | 0258167 | b7873bf |
| A | summarize_results.py | 1fdeeb3 | 5d8a022 |

**server/**

| St | File | First | Last | What |
|---|---|---|---|---|
| M | index.js | (V1.0) | 5d8a022 | WebSocket Quick Test for four strategies; /api/ready (16 commits) |
| M | auth.js | (V1.0) | b2e9cec | recovery question, forgot password, prefs, password change, delete account, run CRUD |
| M | db.js | (V1.0) | 8263673 | see SCI-05 |
| A | studies.js | 69eea7a | b2e9cec | detached study jobs (/api/studies) |
| A | studyRuns.js | b2e9cec | b2e9cec | study runs recorded in Run History |
| A | customLoads.js | c7f0e0f | 5d8a022 | custom-load upload, templates, samples |
| A | accounts.js, reset-password.js | 8263673 | 8263673 | email normalisation, demo seed, recovery, admin reset |
| A | runSettings.js | 201cafb | 201cafb | calibrated λ + enforcement on every run |
| A | errors.js | 1ae40c9 | 1ae40c9 | JSON error handler |
| A | python.js | 5d8a022 | 5d8a022 | configurable Python executable |

**Key milestone commits (backend/algorithms)**

| Commit | Date | Change |
|---|---|---|
| bcb3f01 | 2026-09-16 | Thesis algorithms (DGWO / MOGWO / hybrids) |
| 87962dd | 2026-09-20 | Reproducibility, axis unification, single-container CLP |
| c57010c | 2026-09-21 | numba decoder, repair scan, evaluator speedups |
| 8fc42e4 / 69eea7a | 2026-09-22 | stats.py + study.py; detached study jobs on the server |
| d772fc5 | 2026-10-03 | Removed legacy HD-GWO / BR-JSON path |
| 8263673 | 2026-10-04 | Accounts: database guard and backup, forgot password, admin reset |
| f33218a | 2026-10-06 | DGWO elitism |
| c41679a | 2026-10-07 | REP re-attempts unpacked boxes after R3 |
| 1ccb8f8 / 7e7db3c | 2026-10-28/30 | R4 edge fill, R5 fragile lift |
| 4efe4a0 | 2026-10-31 | Loading-sequence rule (last stop first, fragile last) |
| 11b0d50 / f73cce6 | 2026-11-02 | REP per Chapter 3 / Appendix 2.4; shared stop-first/fragile-last decoder |
| 6bf8995 | 2026-11-17 | Compliant fill (M-1b) recorded on every run |
| b2e9cec | 2026-11-28 | Run History persistence (studyRuns.js) |

---

## 2. SCI-05 Database (whole row)

### Paste into template: Configuration Item
> Database Schema, Migrations, Stored Procedures & Indexes (`server/db.js` → `server/data/db_mock.json`)

### Paste into template: BEFORE Configuration State

> **Legacy Storage (V1.0, a57bd59):**
> • **Type:** file-based JSON mock database (`server/data/db_mock.json`) behind a small SQL-shaped wrapper in `server/db.js` (`prepare().get/run/all`). No real DBMS, migrations, stored procedures or indexes.
> • **Collections:** 2. `users` {id, email, name, role, pass_hash, created_at} and `runs` {id, user_id, strategy, instance, n_items, space_util, dissipation, runtime_s, bins_used, placements, container, created_at}.
> • **Operations:** 4 user lookups, 2 inserts (users, runs) and 1 list (last 100 runs per user). Runs could not be renamed or deleted.
> • **Integrity:** emails compared exactly as typed (case-sensitive). A file that could not be read was treated as an empty database, so the next write erased every account and run. No backup, and no atomic write.

### Paste into template: AFTER Configuration State

> **V2.0 Storage (f044774):**
> • **Type:** still a file-based JSON database (`server/data/db_mock.json`, not tracked in Git). The file can be changed with `STACKR_DB_FILE` (used by tests). Study results and custom loads are kept as JSON files in `experiments/results/studies/` and `experiments/custom_loads/`, and the database stores their paths.
> • **Collections:** 4. `users`, `runs`, **`studies`** (new), **`custom_loads`** (new).
> • **users:** adds `recovery_question`, `recovery_answer_hash` (bcrypt; the answer is never stored), `password_reset_at`, `howto_hidden`, `howto_auto_shown`, `demo`. `role` is kept internally (default "researcher") but is no longer chosen at registration.
> • **runs:** adds `strategy_code`, `dataset`, `seed`, `csr`, `placed`, `label`, `result` (full result envelope), `convergence`, `status` (ok / failed), `error`, and for study-backed runs `source`, `study_id`, `study_run_index`.
> • **studies:** {id, user_id, name, size, status (running / done / failed / imported), file, progress_file, pid, params, imported, runs, runs_recorded, created_at}.
> • **custom_loads:** {id, user_id, name, source (csv / typed / sample), n_boxes, file, summary, created_at}.
> • **Operations:** run rename (label) and delete, study insert/status/delete, custom-load insert/list/delete, preference update, password change, and account deletion that also removes the user's runs, studies and custom loads.
> • **Integrity & migration:** a file that cannot be read or parsed stops the request with an error (`DbLoadError`) and nothing is written. Every write first copies the file to `db_mock.json.bak`, then writes atomically (temp file + rename). Older files are upgraded on load (missing `studies` / `custom_loads` lists added), and stored emails are trimmed and lower-cased once at startup. A demo account is seeded. Recovery answers lock after 5 wrong tries for 15 minutes.

### Paste into template: Summary of Changes

> **Status:** Revised
>
> **Summary:** Kept the JSON file database and extended it from 2 to 4 collections: new `studies` and `custom_loads`, new recovery and preference fields on `users`, and new result, status and study-link fields on `runs`. Added a corrupt-file guard, a backup before every write, atomic writes, an on-load upgrade for older files, email normalisation, and cascade delete of an account's data. No SQL DDL, stored procedures or indexes, because the database is a JSON file. Key commits: 2943b2e, 69eea7a, c7f0e0f, 8263673, b2e9cec.

**db.js commit references:** 2943b2e (save/reload result pages: result/convergence fields), b93469e (strategy actually spawned), 69eea7a (studies), 201cafb / f1886e7 (How-to-use preferences), c7f0e0f (custom_loads), 8263673 (guard, backup, atomic write, email normalisation, `STACKR_DB_FILE`). Account fields in auth.js/accounts.js: 8263673, b7580a2 (password change, account deletion). Study-run fields: b2e9cec.

---

## 3. Before / After checks (backend, algorithms, database)

Run on 2026-12-15 in a clean checkout (Python 3.13, numba 0.68.0, Node 22).

### Before-change checks (V1.0, a57bd59)

| # | Check | Result |
|---|---|---|
| B1 | `python optimizer/main_optimizer.py data/CLP-Datasets-main/BR/BR3/17.json --max-time 10` | Runs. HD-GWO, 86 items, **2 bins**, SU 49.66%, support compliance 69.77%, fragility "N/A", weights synthesized |
| B2 | Does the strategy picked in the UI reach the optimizer? | **No.** The WebSocket handler spawns only `<instance> --stream --max-time`, so Sequential, Embedded and Repair-based all ran the same HD-GWO |
| B3 | db.js on an empty folder | Creates `db_mock.json` with `{users, runs}` only |
| B4 | Corrupt `db_mock.json`, then register a user | **Data loss:** the broken file was read as empty and overwritten with a database holding only the new user |
| B5 | Automated tests | None in the repository |

### After-change checks (V2.0, f044774)

| # | Check | Result |
|---|---|---|
| A1 | db.js on an empty file | Creates `{users, runs, studies, custom_loads}` ✔ |
| A2 | Corrupt `db_mock.json`, then register a user | Refused with `DbLoadError`; file left untouched ✔ |
| A3 | Test suite (README "Checks" list) | see table below |

**Result: 25 of 26 checks pass.**

| Check | Result |
|---|---|
| tools/test_geometry.py | PASS (101 geometry/constraint checks) |
| tools/test_determinism.py | PASS (same seed, same result) |
| tools/test_reference_hashes.py | PASS (8 of 8: DGWO / MOGWO / SEQ / REP × seeds 1, 42) |
| tools/test_load_order.py | PASS |
| tools/test_rep_leaders.py | PASS |
| tools/test_elitism.py | PASS |
| tools/test_study_provenance.py | PASS |
| tools/test_sample_guard.py | PASS |
| node tools/test_auth.js | PASS (accounts, recovery, admin reset, database guard) |
| node tools/test_server_errors.js | PASS |
| tools/test_representative.py | PASS |
| pytest preprocessing/test_pipeline.py | PASS (31 tests) |
| tools/test_stats.py | PASS |
| tools/compare_validators.py (slide_i350_s1) | PASS (6/6 arrangements agree with the independent validator) |
| tools/test_custom_load.py | PASS |
| tools/test_custom_load_aliases.py | PASS |
| tools/test_run_settings.py | PASS |
| tools/check_cpu_timing.py | PASS |
| tools/check_problem_view.py | PASS |
| tools/test_planned.py | PASS |
| tools/test_layout_view.py | PASS |
| tools/test_edge_fill.py | PASS |
| tools/test_fragile_lift.py | PASS |
| tools/test_c3_tie.py | PASS |
| tools/test_study_resume.py | PASS |
| tools/demo_check.py | **FAIL: stale reference, not a defect** (see note) |

**Note on demo_check.py:** it compares one DGWO run (instance 350, seed 42) against `experiments/results/slide_i350_s*.json`, recorded on 2026-10-06 (b7873bf). It **passes at 11b0d50** and starts failing at **f73cce6** (2026-11-02). That commit deliberately switched all four methods to the shared stop-first/fragile-last decoder, and the slide reference was never regenerated. The authoritative check, `test_reference_hashes.py`, was updated for that change and passes. **Action:** regenerate the slide reference, or record demo_check as superseded.

---

## 4. Review of SCI-01 (Rein) and SCI-02 architecture (Rein), with the technical facts

Rein's rows are still "[Pending]" in the template. These are the facts from the code for Rein to use, plus corrections to the guide's notes.

**SCI-01 System Requirements: confirmed / corrections**
- ✔ V2.0 methods: DGWO, MOGWO, Sequential Hybrid, Repair-Based Hybrid. The Results page now presents Repair-Based as the proposed hybrid (05909b3).
- ✔ V2.0 constraints: C1 boundary, C2 non-overlap, C3 load-bearing (top-load capacity), C4 fragility, C5 static stability (≥ 80% base support), C6 delivery-order accessibility.
- ✔ The guide's note holds: C4 and C5 are enforced during placement (`calibration.json`: enforce_fragility = true, enforce_support = true). C3 and C6 are penalty-scored (λ = 0.20 each), so a result can still break them. That is why "compliant fill" (M-1b) exists.
- ✔ Registration needs a recovery question (5 fixed questions) and answer. There is no role picker in the UI, though `role` is still stored as "researcher".
- ⚠ **Correction to "Before":** V1.0 *labelled* three strategies (Sequential, Embedded SA-GWO, Repair-based), but the code ran a single HD-GWO for all of them (see B2). Suggest writing "HD-GWO (three strategy labels in the UI, one engine)".
- ⚠ V1.0 constraints actually checked in code: weight capacity per bin and base support; fragility was "N/A" on BR data. LIFO/stop order was not evaluated.
- Other V2.0 requirements to list: single container per load (V1.0 was multi-bin), a 500-box limit, cm/kg units, stops 1–3, metrics M-1 SU, M-1b compliant SU, M-2 CSR, M-3 execution time, M-4 peak memory, M-6 gaps, M-7 load distribution.

**SCI-02 Architecture & data flow: what V2.0 uses (the guide asked Angelo to confirm)**
- **Same stack, more layers.** React 19 (Create React App) + Three.js / @react-three/fiber frontend → Node.js Express 5 REST API on port 3001 + `ws` WebSocket on port 3002 → Python engine (numpy, numba, scipy, scikit-posthocs, psutil) started as a child process → JSON file database.
- **Data flow (Quick Test):** browser → WebSocket `{action:"run", strategy, dataset, instanceId | customLoadId}` → server spawns `optimizer/main_optimizer.py` with the calibrated λ → Python streams `instance_info`, `iteration_update`, `instance_complete` JSON lines → client → `POST /api/auth/runs` saves the run.
- **Data flow (Start Analysis / study):** `POST /api/studies` → detached `experiments/study.py` with a process pool, so it survives a browser close or server restart → writes the study and progress JSON files → client polls `GET /api/studies/:id/progress` → when done, `studyRuns.js` records each method's representative run into Run History → `GET /api/studies/:id/runs/:idx/view` rebuilds the 3D arrangement through `arrangement_view.py`.
- **Custom loads:** `POST /api/instances/custom-load` → `preprocessing/custom_load.py convert` validates (HTTP 422 on errors) → saved to `experiments/custom_loads/<id>.json` + `custom_loads` record.
- **Auth:** JWT in an httpOnly cookie (`stackr_token`, 7 days), bcrypt password hashes. The WebSocket checks the same cookie for custom-load ownership.
- **V1.0 for comparison:** React + Three.js → Express (REST + WebSocket 3002) → `python main_optimizer.py` (HD-GWO) → `db_mock.json` with users/runs. There were no detached jobs, studies, preprocessing or statistics.
