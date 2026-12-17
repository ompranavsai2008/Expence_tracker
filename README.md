# LevelUp Wallet

> **Know where your money went in 10 seconds.**

A mobile-first money tracking, savings, and habit-building PWA built with **Next.js + Tailwind CSS + TypeScript** and configured for **Vercel** deployment.

For the full product vision, base rules, calculations, and roadmap, see [`teen-expense-tracker-guide.md`](./teen-expense-tracker-guide.md).

## Project Status

- **Current Version:** `1.0.0`
- **Repository:** `https://github.com/ompranavsai2008/Expence_tracker.git`
- **Deploy Target:** Vercel (`vercel.json`)

## Features Implemented

- **10 Complete Pages:** Landing (`/`), Sign Up with Guardian Consent (`/auth`), Home (`/home`), 10-Second Entry (`/add`), History + Friends Debts + Recurring Bills (`/history`), Reports & Forecast (`/reports`), Goals & 24h Wish List (`/goals`), Earn Safely & 90-Day Challenge (`/earn`), Learn & Money Coach (`/learn`), and Profile & Privacy (`/profile`).
- **Base Rules Enforced:** Whole-paise integer storage, zero shaming copy, no betting/crypto/loan ads, no bank/UPI PIN/OTP/Aadhaar fields, verifiable under-18 guardian consent, and 1-click CSV/JSON export or full data deletion.
- **PWA & Offline-First:** Works immediately in the browser with `localStorage`, plus [`supabase/schema.sql`](./supabase/schema.sql) with Row-Level Security ready for Supabase sync.

## Local Development

```bash
npm install
npm run dev
```

Run checks locally:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Versioning & CI/CD Format

This repository follows **Semantic Versioning (`MAJOR.MINOR.PATCH`)** and **Conventional Commits** (`feat:`, `fix:`, `docs:`, `chore:`, `ci:`, `test:`):

- `VERSION` and `package.json` stay in sync as the single source of truth.
- `CHANGELOG.md` tracks every release.
- **CI (`.github/workflows/ci.yml`)**: Runs on every push and PR to `main` to validate `VERSION`/`CHANGELOG.md`/`package.json` sync, plus `npm ci`, lint, typecheck, tests, and production build.
- **Release CI/CD (`.github/workflows/release.yml`)**: Automatically creates a GitHub Release on every `vX.Y.Z` tag push, or bumps and tags versions via `workflow_dispatch`.
