# Changelog

All notable changes to **LevelUp Wallet** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-12-17

### Added
- Complete Next.js (App Router) + TypeScript + Tailwind CSS mobile-first web application configured for Vercel (`vercel.json`).
- All 10 pages from `teen-expense-tracker-guide.md`: Landing (`/`), Sign Up & Guardian Consent (`/auth`), Home (`/home`), 10-Second Add Entry (`/add`), History + Lent/Borrowed + Recurring Bills (`/history`), Reports & Forecast (`/reports`), Goals & 24h Wish List (`/goals`), Earn Safely & 90-Day Challenge (`/earn`), Learn & Rule-Based Money Coach (`/learn`), and Profile & Privacy (`/profile`).
- Level 1–4 features: integer paise arithmetic (Rule 10), under-18 verifiable guardian consent (Rule 6), natural-language quick entry (`"80 samosa"`), forgiving streaks, Rookie → Saver → Builder → Boss progression, 24-hour Wish List cooling timer, CSV/JSON export & full delete (Rule 7), and installable PWA (`manifest.webmanifest`, `sw.js`).
- Supabase PostgreSQL schema and Row-Level Security policies (`supabase/schema.sql`).
- Unit test suite (`vitest`) covering financial calculations, Rule 10 paise arithmetic, forgiving streaks, non-shaming insights, and NLP quick entry.

## [0.1.0] - 2026-12-17

### Added
- Initialized Git repository on `main`.
- Added master product and architecture guide ([teen-expense-tracker-guide.md](./teen-expense-tracker-guide.md)).
- Added Semantic Versioning (`VERSION` + `CHANGELOG.md`) and GitHub Actions CI/CD workflows (`.github/workflows/ci.yml`, `.github/workflows/release.yml`).
- Added `.gitignore` and pull request template.
