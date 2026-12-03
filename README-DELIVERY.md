# NEXORA — Clean Full-Stack Delivery

This package uses **React + Vite** for the frontend and **Express + PostgreSQL + Prisma** for the backend.

## Project structure

- `src/` — React frontend
- `backend/` — active Express + Prisma backend
- `backend/prisma/` — PostgreSQL schema and migrations

The obsolete `backend-mongodb-old/` directory has been removed. There is one active backend: `backend/` (PostgreSQL + Prisma).

## Local setup

### 1. Frontend

```bash
npm ci
npm run dev
```

### 2. Backend

```bash
cd backend
npm ci
```

Copy `backend/.env.example` to `backend/.env` and set real values for `DATABASE_URL`, `JWT_SECRET`, and `ANALYTICS_SALT`. Never commit `.env`.

Then run:

```bash
npx prisma generate
npx prisma migrate deploy
npm start
```

For local development with new migrations, use the project's Prisma config and `npm run db:migrate` as appropriate.

## Admin access

- Open `/admin/login` for the dedicated administrator sign-in page.
- The backend endpoint is `POST /api/auth/admin/login`.
- This endpoint verifies the account's database role is `ADMIN`; a normal `USER` account is rejected.
- The admin dashboard is protected by server-side JWT verification and the `adminOnly` middleware.
- No default admin password is included. Create/promote an administrator using the supplied scripts and secure environment variables, or update the role through a trusted database administration process.

## Security and package hygiene

- `.env` files, `node_modules`, build output, Git metadata, and the obsolete MongoDB backend are excluded from this delivery archive.
- Use a unique JWT secret of at least 32 random characters and a separate random analytics salt.
- Configure `CLIENT_URL` and `VITE_API_URL` for the actual deployment domains.

## Verification note

JavaScript syntax checks are run on the backend source and scripts. A successful live database migration, browser-based frontend build, and production deployment require the target machine's dependencies, PostgreSQL credentials, and hosting configuration; they must not be assumed from a source-only package.
