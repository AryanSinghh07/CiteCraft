# Timeline

> Knowledge base version 1 · up to pull request #5 (commit `3c5a7ab`)

Each entry covers one period of work. Dates come from the git history and merged pull requests.

## 2025-04-16 → 2025-08-13 · v1.0.0, the original front end

- **Commits:** 7 (initial upload, license, README updates)
- **What it was:** a front-end demo for faculty members. One demo login, sample publications kept in the page, a dashboard, a publication summary with charts, and a profile page. Nothing was saved.
- **Release:** `v1.0.0` (tag on commit `30f275f`)

## 2026-11-26 · v2 built and released

All v2 work happened on the `v2-dev` branch and reached `main` through five pull requests.

| PR | Merged (UTC) | What it brought |
|---|---|---|
| #1 | 2026-11-26 05:52 | Phase 1–1.5: real accounts with Supabase, saved publications, document library, support tickets |
| #2 | 2026-11-26 07:29 | Phase 2: DOI lookup and import, h-index, exports, public profile |
| #3 | 2026-11-26 07:46 | Phase 3: redesigned UI, dark mode, animations, faster loading |
| #4 | 2026-11-26 10:46 | Phases 4–7 and v2.0.0: summaries, student accounts, college tools, security, privacy page, document viewer, Docker image, CI and releases |
| #5 | 2026-11-26 10:42 | Synced `main` back into `v2-dev` before #4 was merged |

- **Commits on that day:** 358
- **Releases:** `v2.0.0` (GitHub Release with the built website and the Docker image `ghcr.io/aryansinghh07/citecraft:2.0.0`)
- **Docs added afterwards:** commit `3c5a7ab` documented the document viewer and the deployment set-up

## 2026-12-02 · planning v2.0.1 onwards

- The roadmap (v2.0.1 → v3.2.0) was loaded into GitHub as milestones, one parent issue per version and one sub-issue per feature, on the "CiteCraft" project board.
- This knowledge base was started (version 1).

## Knowledge-base versions

| Version | Date | Covers |
|---|---|---|
| 1 | 2026-12-02 | Overview, tech stack, timeline, up to PR #5 |
