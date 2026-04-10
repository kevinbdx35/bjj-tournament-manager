<div align="center">

# 🥋 BJJ Tournament Manager

**A full-stack, open-source tournament management system for Brazilian Jiu-Jitsu, Grappling, and Luta Livre.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green)](https://nodejs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-blue)](https://www.postgresql.org)
[![React](https://img.shields.io/badge/React-18-61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)](https://www.typescriptlang.org)

[Features](#-features) · [Quick Start](#-quick-start) · [Architecture](#-architecture) · [API Reference](#-api-reference) · [Contributing](#-contributing) · [Roadmap](#-roadmap)

</div>

---

## Why BJJ Tournament Manager?

Running a martial arts tournament is hard. Spreadsheets break, bracket software is expensive, and nothing is built with the specifics of BJJ in mind — IBJJF scoring rules, multi-division brackets, real-time scoreboards for spectators, and weight-in check-in workflows.

**BJJ Tournament Manager** is a free, open-source alternative built by practitioners, for practitioners. It handles the full lifecycle of a tournament:

- Organizers **create and publish** tournaments with custom divisions
- Athletes **register online** and check in on the day
- Referees **score matches in real-time** from any device
- Spectators **watch live** scoreboards and bracket updates via WebSocket

---

## ✨ Features

### For Organizers
- 🏆 Create tournaments (BJJ Gi, No-Gi, Grappling, Luta Livre)
- 📂 Manage divisions by age, weight, belt rank, and gender
- 🌳 Auto-generate single elimination brackets from confirmed registrations
- ✅ Check-in management with live presence tracking and PDF export

### For Athletes
- 📝 Register for tournaments and divisions online
- 👤 View personal registration history and status

### For Referees
- ⏱️ Real-time match scoring interface (points, advantages, penalties)
- 🥊 One-tap submission, disqualification, and walkover recording
- 📋 Full event history with undo support
- 🏅 Automatic winner determination by IBJJF tiebreak rules (points → advantages → penalties)

### For Spectators
- 📡 Live bracket updates via WebSocket
- 🎯 Match scores displayed in real-time

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Node.js 18+, Express.js, PostgreSQL 14+, Socket.IO |
| **Auth** | JWT + bcrypt, Joi validation, express-rate-limit |
| **Frontend** | React 18, TypeScript, Vite, React Router v6 |
| **UI** | Tailwind CSS, Radix UI, Lucide Icons, Framer Motion |
| **Real-time** | Socket.IO (bidirectional, auth-gated write events) |
| **Forms** | React Hook Form + Zod |
| **PDF Export** | html2canvas + jsPDF |

---

## 🏗 Architecture

```
bjj-tournament-manager/
├── backend/                  # Express.js REST API
│   └── src/
│       ├── config/           # Database pool (pg)
│       ├── controllers/      # Route handlers (auth, tournaments, matches…)
│       ├── db/               # schema.sql · seed.js · migrate.js
│       ├── middleware/       # asyncHandler · auth · errorHandler · notFound
│       ├── models/           # User model
│       ├── routes/           # Express routers
│       └── services/         # bracketService · socketService
│
└── frontend/                 # React + TypeScript SPA
    └── src/
        ├── components/       # Reusable UI (bracket, scoring, check-in, skeletons)
        ├── contexts/         # AuthContext · SocketContext
        ├── pages/            # Route-level page components
        ├── services/         # Axios API clients
        ├── types/            # TypeScript interfaces
        └── utils/            # bracketGenerator · pdfExport · validation
```

### Data Model

```
users ──< registrations >── divisions ──< brackets ──< matches
  │                              │                       │
  └── athlete_profiles      tournaments            match_scores
                                                   match_events
```

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org) 18+
- [PostgreSQL](https://www.postgresql.org/download/) 14+

### 1. Clone

```bash
git clone https://github.com/YOUR_USERNAME/bjj-tournament-manager.git
cd bjj-tournament-manager
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env — set your DB credentials and a strong JWT_SECRET
```

**Key `.env` variables:**

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bjj_tournament
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=replace_with_a_long_random_string
PORT=5000
CORS_ORIGIN=http://localhost:5173
```

### 3. Database setup

```bash
# Create the database
psql -U postgres -c "CREATE DATABASE bjj_tournament;"

# Run migrations (creates all tables and indexes)
npm run db:migrate

# (Optional) Load demo data
npm run db:seed
```

Demo accounts created by the seed:

| Email | Password | Role |
|---|---|---|
| `admin@bjj.com` | `password123` | Admin |
| `organizer@bjj.com` | `password123` | Organizer |
| `referee@bjj.com` | `password123` | Referee |
| `athlete@bjj.com` | `password123` | Athlete |

### 4. Frontend setup

```bash
cd ../frontend
npm install
# .env is pre-configured for local dev: VITE_API_URL=http://localhost:5000/api
```

### 5. Start

Open two terminals:

```bash
# Terminal 1 — API server
cd backend && npm run dev

# Terminal 2 — UI dev server
cd frontend && npm run dev
```

Open **http://localhost:5173** 🎉

---

## 🌐 API Reference

Base URL: `http://localhost:5000/api`

Protected routes require `Authorization: Bearer <token>`.

### Authentication
> Rate limited: 20 requests / 15 min

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/register` | — | Create account |
| `POST` | `/auth/login` | — | Login, returns JWT |
| `GET` | `/auth/me` | ✅ | Current user |

### Tournaments

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/tournaments` | — | List (filter: `status`, `sport_type`) |
| `GET` | `/tournaments/:id` | — | Tournament details |
| `POST` | `/tournaments` | organizer | Create |
| `PUT` | `/tournaments/:id` | organizer | Update |
| `DELETE` | `/tournaments/:id` | organizer | Delete |
| `GET` | `/tournaments/:id/divisions` | — | Divisions list |

### Divisions

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/divisions/:id` | — | Division details |
| `POST` | `/divisions` | organizer | Create |
| `PUT` | `/divisions/:id` | organizer | Update |
| `DELETE` | `/divisions/:id` | organizer | Delete |

### Brackets

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/brackets/:divisionId` | — | Bracket with all matches |
| `POST` | `/brackets/:divisionId/generate` | organizer | Generate from confirmed registrations |

### Matches

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/matches/:id` | — | Match + scores + events |
| `POST` | `/matches/:id/start` | referee | Start match |
| `POST` | `/matches/:id/events` | referee | Record scoring event |
| `POST` | `/matches/:id/finish` | referee | Finish and advance winner |
| `PUT` | `/matches/:id/assign` | organizer | Assign referee / mat number |

### Registrations

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/registrations` | organizer | List (filter: `tournament_id`, `division_id`, `status`) |
| `GET` | `/registrations/my` | athlete | Own registrations |
| `POST` | `/registrations` | athlete | Register for a division |
| `PUT` | `/registrations/:id` | athlete / organizer | Update |
| `DELETE` | `/registrations/:id` | athlete | Cancel |
| `POST` | `/registrations/:id/checkin` | organizer | Check in athlete |

### WebSocket Events

Connect to `ws://localhost:5000` with `{ auth: { token } }` (token is optional for read-only).

**Client → Server:**

| Event | Payload | Description |
|---|---|---|
| `match:join` | `matchId: string` | Subscribe to match room |
| `match:leave` | `matchId: string` | Unsubscribe |
| `tournament:join` | `tournamentId: string` | Subscribe to bracket updates |
| `tournament:leave` | `tournamentId: string` | Unsubscribe |

**Server → Client:**

| Event | Description |
|---|---|
| `match:started` | Match has started |
| `match:event` | New scoring event recorded |
| `match:finished` | Match finished with result |
| `match:refresh` | Client should refetch match data |

---

## 🤝 Contributing

Contributions are what make open source amazing — **all skill levels are welcome!**

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the full guide. Short version:

```bash
# 1. Fork + clone
git clone https://github.com/YOUR_USERNAME/bjj-tournament-manager.git

# 2. Create a branch
git checkout -b feat/your-feature-name

# 3. Commit (we follow Conventional Commits)
git commit -m "feat: add athlete profile page"

# 4. Open a Pull Request
git push origin feat/your-feature-name
```

### Good first issues

Look for [`good first issue`](../../issues?q=label%3A%22good+first+issue%22) labels — these are small, well-scoped, and fully documented.

### Other ways to help

- 🐛 **Report a bug** — [bug report template](../../issues/new?template=bug_report.md)
- 💡 **Request a feature** — [feature request template](../../issues/new?template=feature_request.md)
- 📖 **Improve docs** — typos, missing examples, unclear wording
- 🌍 **Translate the UI** — currently in French; English i18n is a priority
- 🧪 **Write tests** — coverage is 0%, every test helps

---

## 📋 Roadmap

### v1.1 — Core completeness
- [ ] Athlete profile endpoints (`GET`/`POST`/`PUT` `/users/:id/profile`)
- [ ] Double elimination bracket backend wiring
- [ ] Round-robin bracket type
- [ ] Auto-DQ on 3rd penalty (full IBJJF rules)
- [ ] Email confirmation on registration

### v1.2 — Event day tools
- [ ] QR code check-in (mobile scanner)
- [ ] Mat assignment drag-and-drop board
- [ ] Public spectator scoreboard (no login required)
- [ ] CSV / PDF results export

### v1.3 — Platform
- [ ] Stripe payment integration
- [ ] Athlete statistics and match history
- [ ] Multi-language support (EN / FR / PT-BR)
- [ ] Docker Compose for one-command local setup

### v2.0
- [ ] Mobile app (React Native)
- [ ] IBJJF official ruleset plugin
- [ ] Multi-organization / federation support

> 💡 Want to work on a roadmap item? Comment on the relevant issue — or open one to claim it before you start.

---

## 📄 License

[MIT](LICENSE) — free to use, modify, and distribute.

---

<div align="center">

Built with ❤️ for the grappling community.

**[⭐ Star this repo](../../stargazers) if you find it useful!**

</div>
