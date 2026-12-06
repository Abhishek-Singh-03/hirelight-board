# CodeVerse – Development Log & Architecture (Stage 0)

## Stage 0: Workspace Inspection Summary

### Existing Stack Identified
- **Frontend**: React `18.3.1`, Vite `5.4.19`, TypeScript `5.8.3`, React Router `6.30.1`, Tailwind CSS `3.4.17`, shadcn/ui (Radix primitives), Framer Motion, Lucide React.
- **Backend**: Java 17, Dropwizard `4.0.7` (Jersey REST, Jetty), JDBI v3, MySQL Connector `8.3.0` (TiDB/MySQL compatible), jBCrypt `0.4`, jjwt `0.12.5`.
- **Database Migrations**: Liquibase (`backend/src/main/resources/migrations.xml`) + SQL scripts under `backend/src/main/resources/migrations/`.
- **Authentication**: JWT Bearer tokens issued by `AuthResource` (`/auth/login`, `/auth/register`) and validated by `JwtAuthenticator`. Frontend stores `hl_auth` in `localStorage` via `AuthContext`.
- **Deployment**:
  - Frontend: Netlify / static Vite build (`dist/`), SPA redirect in `netlify.toml`.
  - Backend: Maven Shade fat JAR built via `backend/Dockerfile` (`java -jar app.jar server config.yml`).

### Architecture Plan for CodeVerse
1. **Isolated Route Namespace (`/codeverse/*`)**: Preserves 100% of existing GoJobWise job board routes, AI Job Agent, Blog, Salaries, Community, and database tables (`users`, `jobs`, etc.).
2. **Custom 2D Cartoon Adventure Theme**: Scoped `.codeverse-theme` styling with warm cream parchment (`#FBF5E6`), forest green (`#1F5E3B`), deep forest (`#123524`), gold (`#EAB308`), sky blue (`#38BDF8`), and coral (`#F97316`), overriding the host app's `forcedTheme="dark"` on `/codeverse` screens.
3. **Phaser 3 Integration Layer**: Typed event bridge (`src/lib/codeverse/phaserBridge.ts`) separating Phaser scenes (`PythonForestScene`, `LogicMazeScene`) from React UI panels/HUD, with deterministic cleanup on unmount to prevent WebGL/Canvas memory leaks.
4. **Backend Persistence (`/api/codeverse/*`)**: `CodeVerseResource`, `CodeVerseDao`, and Liquibase/SQL migration `V6__codeverse.sql` + safe startup table initializer. Server validates completion payloads deterministically, computes rewards from backend mission catalog, and enforces idempotency (`UNIQUE KEY (user_id, mission_id)`) so duplicate XP/coin exploits are impossible.

### Risks & Mitigations
- **Risk 1 (Docker startup doesn't run `db migrate`)**: `Dockerfile` runs `server config.yml` directly. *Mitigation*: Add both Liquibase changeset in `migrations.xml` AND idempotent `CREATE TABLE IF NOT EXISTS` DDL initialization in `CodeVerseDao`/`HireLightApplication` startup.
- **Risk 2 (`forcedTheme="dark"` in `App.tsx`)**: Global `<ThemeProvider forcedTheme="dark">` affects body styles. *Mitigation*: Scope CodeVerse routes inside a self-contained `.codeverse-root` wrapper with explicit CSS tokens and typography.
- **Risk 3 (User requested vertical slice first)**: Implement Stage 0 + Foundation screens (Landing, Auth, Character Creation, Hub, World Map, Profile/Rewards) + **Phaser 3 Python Forest Exploration** + **Complete Playable Game 5: Logic Maze (Levels 21–25 including Guardian Boss)** first for full verification before expanding Chapters 1–4.

---

## Acceptance Criteria Tracker
- [x] Stage 0: Workspace inspected & architecture documented
- [x] Stage 1: CodeVerse design system, Landing, Auth, Character Creation, Hub, World Map, Profile/Rewards (`#1F5E3B` / `#123524` / `#FBF5E6` / `#EAB308`)
- [x] Stage 2: Phaser 3 Python Forest exploration with animated hero (`idle`, `walk`, `celebrate`, `hurt`), collision, NPCs (Elder Oak, Pip, Byte), mobile touch D-pad controls
- [x] Stage 3 (Vertical Slice): Game 5 – Logic Maze (Levels 21–25: First Steps, The Key Hunt, Trap Escape, Endless Corridor, Guardian's Challenge Boss) with block programming + deterministic interpreter (`mazeInterpreter.ts`)
- [x] Stage 4: Backend API + MySQL/TiDB persistence (`codeverse_profiles`, `codeverse_mission_progress`, `codeverse_xp_transactions`, `codeverse_coin_transactions`, `codeverse_player_achievements`, `codeverse_daily_activity`)
- [x] Stage 5: Remaining 4 game types & Chapters 1–4 (`Output Oracle` Levels 1–5, `Debug the Machine` Levels 6–10, `Code Builder` Levels 11–15, `Missing Code` Levels 16–20) + Guest Mode (no compulsory login) + GoJobWise header link (`Header.tsx` -> `/codeverse`) + full backend validators for Levels 1–25.
- [x] Stage 6: **SQL City — Citadel of Queries & Tables** (25 playable SQL missions across 5 chapters: `Table Seeker`, `Clause Filter`, `Ledger Sorter`, `Vault Aggregator`, `Citadel Joins` + deterministic SQL interpreter `sqlEngine.ts` + Phaser 3 Citadel Courtyard `SqlCityScene.ts` + backend validators for Levels 26–50).

---

## Verification Summary (Python Forest + SQL City = 50 Playable Levels)
- **TypeScript (`npx tsc --noEmit`)**: 0 errors.
- **ESLint (`npx eslint src/lib/codeverse src/phaser/codeverse src/components/codeverse src/pages/codeverse src/components/Header.tsx src/App.tsx`)**: 0 errors (`4` hook/fast-refresh warnings).
- **Backend Java Build (`mvn clean test-compile -f backend/pom.xml`)**: `BUILD SUCCESS` (43 Java files compiled).
- **Deterministic SQL Engine Unit Tests (`verify_sql_engine.mjs`)**: Passed all 25 SQL City levels (`26..50`) plus syntax/filter/sort failure checks.
- **Production Bundle (`npm run build`)**: Built cleanly (`dist/` with lazy chunks for Python Forest, SQL City Courtyard, and SQL Query Arena).
- **Playwright E2E (`verify_sql_city_e2e.mjs` & `verify_all_games_e2e.mjs`)**: Passed on Desktop (`1280×800`) and Mobile (`360×780`) covering World Map (`Python Forest` + `SQL City` unlocked, 3 future realms locked), Phaser SQL City Courtyard, solving `SELECT * FROM citizens` (Lv.1 -> Lv.2) & `INNER JOIN` (Lv.21), GoJobWise integration, all 5 Python Forest games, zero page errors, and zero mobile horizontal overflow.
