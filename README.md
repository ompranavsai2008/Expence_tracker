# LevelUp Wallet

> **Know where your money went in 10 seconds.**

A mobile-first money tracking and habit-building web app designed for teenage boys (ages 13–19 in India) using cash and UPI.

For the full product vision, non-negotiable rules, calculations, database plan, and roadmap, see [`teen-expense-tracker-guide.md`](./teen-expense-tracker-guide.md).

## Project Status

- **Current Version:** `0.1.0` (Project initialization & CI/CD setup — pre-website build)
- **Next Step:** Finalize tech stack & MVP requirements, link GitHub remote, then build Phase 1 (Level 1 MVP).

## Versioning & CI/CD Format

This repository follows **Semantic Versioning (`MAJOR.MINOR.PATCH`)** and **Conventional Commits** (`feat:`, `fix:`, `docs:`, `chore:`, `ci:`, `test:`):

- `VERSION` holds the single source of truth for the current version (kept in sync with `package.json` once the web app is scaffolded).
- `CHANGELOG.md` tracks changes per release.
- **CI (`.github/workflows/ci.yml`)**: Runs on every push and pull request to `main` to validate `VERSION` / `CHANGELOG.md` consistency and run lint, typecheck, tests, and build checks once the app is initialized.
- **Release CI/CD (`.github/workflows/release.yml`)**:
  - Manually bump `patch` / `minor` / `major` via GitHub Actions (`workflow_dispatch`), or
  - Push a `vX.Y.Z` tag to validate the version and automatically publish a GitHub Release.
