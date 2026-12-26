# UniCred Frontend

The web app for UniCred, a platform where universities manage results, timetables, achievements, internships and announcements. Admins, HODs, faculty and students each get their own dashboard.

**Backend:** [unicred-backend](https://github.com/ashcodes404/unicred-backend)

**Stack:** React 19, Vite, React Router, TanStack Query, Zustand, Tailwind CSS, Recharts, Axios

## Features

| Role | Pages |
|---|---|
| Admin | Users and invites, departments, subscription, invoices |
| HOD | Sessions, subjects, assignments, results, reappear exams, students, timetable |
| Faculty | Assignments, marks upload, reappear marks, achievement reviews, timetable |
| Student | Results, CGPA, subjects, achievements, internships, timetable |

Every role also has announcements and **Connect AI**.

### Connect AI

Users can create and revoke personal tokens that let an AI app, such as Claude Code, read their UniCred data through the backend's [MCP server](https://github.com/ashcodes404/unicred-backend#mcp-server). The page builds a ready-to-paste setup command, so a student can ask "What is my CGPA?" from their AI app. Access is read-only and limited by role.

## Setup

Requires a current Node.js LTS release and a running [backend](https://github.com/ashcodes404/unicred-backend#setup).

```bash
npm install
```

```bash
cp .env.example .env
```

```bash
npm run dev
```

The app runs at `http://localhost:3000`. Set `VITE_API_URL` in `.env` to the backend's address; it defaults to `http://localhost:5000`.

| Command | Does |
|---|---|
| `npm run build` | Builds for production |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Runs ESLint |

## Structure

```
src/
  api/         Backend requests, one file per feature
  components/  Shared UI
  config/      Constants and role navigation
  hooks/       Data fetching
  layouts/     Page layouts
  pages/       Pages, grouped by role or feature
  store/       Global state (Zustand)
  utils/       Helpers
```
