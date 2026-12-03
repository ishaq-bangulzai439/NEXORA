# NEXORA project setup

## Requirements
- Node.js 22 LTS/current (Node 22 recommended)
- PostgreSQL 15+ database
- npm

## Frontend
From the project root:
```bash
npm install
npm run lint
npm run build
npm run dev
```

## Backend
```bash
cd backend
npm install
````
Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`, a strong `JWT_SECRET`, and a strong `ANALYTICS_SALT`.

Then run:
```bash
npm run db:generate
npm run db:migrate
npm run dev
```

Backend health: `http://localhost:5000/api/health`
Database health: `http://localhost:5000/api/health/database`

## Create the first administrator
Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env`. Use a unique password of at least 12 characters. Then run from `backend`:
```bash
npm run admin:create
```

Open `http://localhost:5173/admin/login` to sign in. Normal user accounts cannot access the protected admin APIs. The first admin is created by this one-time server-side script; public registration never accepts a role field.

To promote an already registered account instead, set `ADMIN_EMAIL` to its email and run `npm run admin:promote`. Protect this command and environment file.

## API routes
- `/api/auth` register/login
- `/api/users` profile
- `/api/dashboard` overview
- `/api/projects` projects
- `/api/tasks` tasks
- `/api/activity` activity history
- `/api/notifications` notifications
- `/api/analytics/visit` privacy-conscious page visit event
- `/api/cms/:slug` published CMS page
- `/api/admin` protected admin overview, users, CMS and analytics

## Notes
- Database is PostgreSQL + Prisma.
- `backend-mongodb-old` was removed from this delivery because it is obsolete and contained a legacy environment file.
- Do not share or upload your real `.env` file.
- Visitor analytics records page path, platform-provided country when available, browser timezone, timestamp and the authenticated account only when a valid login token is present. Anonymous visitors are not assigned guessed names.
- AI generation, email delivery, payment processing and external API-powered tools remain disabled until their provider credentials and integrations are deliberately configured.
