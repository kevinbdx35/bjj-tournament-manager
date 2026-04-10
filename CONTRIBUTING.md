# Contributing to BJJ Tournament Manager

Thank you for considering a contribution! This document explains how to get involved, what we expect from contributors, and how to set up your development environment.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How to Contribute](#how-to-contribute)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Coding Standards](#coding-standards)
- [Commit Message Format](#commit-message-format)
- [Pull Request Process](#pull-request-process)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)

---

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating, you agree to uphold it. Report unacceptable behaviour to the maintainers.

---

## How to Contribute

### Good first issues

If this is your first contribution, look for issues labelled [`good first issue`](../../issues?q=label%3A%22good+first+issue%22). They are intentionally small and well-documented.

### What we need most

Right now, the highest-impact contributions are:

1. **Tests** — backend (Jest + Supertest) and frontend (Vitest + Testing Library). Coverage is 0%.
2. **Athlete profile endpoints** — `GET`/`POST`/`PUT` `/api/users/:id/profile`.
3. **i18n** — the UI is in French; an English translation layer would make the project accessible to a much wider audience.
4. **Docker Compose** — a single `docker-compose up` that starts PostgreSQL + backend + frontend.
5. **Double elimination bracket wiring** — the frontend `BracketGenerator` already generates the structure; the backend needs to persist and advance losers correctly.

---

## Development Setup

### Requirements

- Node.js 18+
- PostgreSQL 14+
- npm 9+

### Steps

```bash
# 1. Fork the repo on GitHub, then clone your fork
git clone https://github.com/YOUR_USERNAME/bjj-tournament-manager.git
cd bjj-tournament-manager

# 2. Add the upstream remote so you can pull future changes
git remote add upstream https://github.com/ORIGINAL_OWNER/bjj-tournament-manager.git

# 3. Install backend dependencies
cd backend
npm install
cp .env.example .env
# Edit .env with your PostgreSQL credentials

# 4. Set up the database
psql -U postgres -c "CREATE DATABASE bjj_tournament;"
npm run db:migrate
npm run db:seed   # optional — loads demo data

# 5. Install frontend dependencies
cd ../frontend
npm install

# 6. Start both servers
# Terminal A:
cd backend && npm run dev
# Terminal B:
cd frontend && npm run dev
```

---

## Project Structure

```
backend/src/
├── config/database.js       # PostgreSQL pool + helpers
├── controllers/             # One file per resource
├── db/
│   ├── schema.sql           # Full database schema
│   ├── migrate.js           # Runs schema.sql against the DB
│   └── seed.js              # Demo data
├── middleware/
│   ├── asyncHandler.js      # Wraps async handlers to forward errors
│   ├── auth.js              # JWT protect + role authorize
│   └── errorHandler.js      # Global error formatter
├── models/User.js           # User DB queries
├── routes/                  # Express.Router instances
└── services/
    ├── bracketService.js    # Single elimination generation + winner advancement
    └── socketService.js     # Socket.IO rooms and auth

frontend/src/
├── components/              # Shared UI pieces
├── contexts/                # React Context (Auth, Socket)
├── pages/                   # One component per route
├── services/                # Axios wrappers (api.ts, tournaments.ts, matches.ts)
├── types/index.ts           # All TypeScript interfaces
└── utils/                   # bracketGenerator, pdfExport, validation
```

---

## Coding Standards

### Backend (JavaScript / ES Modules)

- **ES Modules** (`import`/`export`) — the package uses `"type": "module"`.
- **Always wrap async route handlers** with `asyncHandler()` from `middleware/asyncHandler.js`.
- **Validate input** with Joi before touching the database.
- **Never return `password_hash`** in API responses — strip it explicitly.
- Use `getClient()` from `config/database.js` for multi-statement transactions; always `ROLLBACK` on error.
- Follow existing naming conventions: `camelCase` for JS, `snake_case` for SQL columns.

### Frontend (TypeScript / React)

- All new components should be in TypeScript with explicit prop types.
- Use `react-toastify` for user feedback (success / error / info).
- API calls go through `src/services/` — never `fetch` directly in a component.
- Loading states should show a `<Loader2 className="animate-spin" />` from Lucide.
- Error states should be user-friendly (no raw API error objects in the UI).

### General

- No commented-out code in PRs.
- No `console.log` left in production paths (use it in dev/debug only).
- Keep components focused — if a page component exceeds ~300 lines, consider splitting.

---

## Commit Message Format

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short description>

[optional body]

[optional footer]
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

**Examples:**

```
feat(brackets): add double elimination backend wiring
fix(auth): prevent password_hash leaking in /users/:id response
docs(readme): add Docker Compose setup instructions
test(tournaments): add integration tests for POST /tournaments
```

---

## Pull Request Process

1. **One feature / fix per PR.** Large PRs are harder to review and more likely to conflict.
2. **Fill out the PR template** completely — describe *what* changed and *why*.
3. **Reference the related issue** — `Closes #42` in the PR description.
4. **Pass all existing checks** — if CI fails, fix it before requesting review.
5. **Add tests** for any new endpoint or significant logic change (when possible).
6. **Update the README** if you change or add an API endpoint or environment variable.
7. A maintainer will review within a few days. Expect feedback; don't take it personally.

---

## Reporting Bugs

Use the [bug report template](../../issues/new?template=bug_report.md). Please include:

- Steps to reproduce (exact sequence)
- Expected behaviour
- Actual behaviour
- Environment (OS, Node version, browser)
- Relevant logs or screenshots

---

## Suggesting Features

Use the [feature request template](../../issues/new?template=feature_request.md). Please include:

- The problem you're solving (not just the solution)
- Who would benefit from it
- Any relevant prior art or references

---

Thank you for helping make BJJ Tournament Manager better for everyone. 🥋
