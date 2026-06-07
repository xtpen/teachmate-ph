# TeachMate PH

TeachMate PH is a secure, modular teacher productivity dashboard for managing classes, students, attendance, grades, lesson plans, quizzes, reports, notifications, and audit logs.

## Project Structure

- `client` - React + Tailwind frontend
- `server` - Express + Prisma backend

## First Local Setup

1. Install dependencies: `npm run install:all`
2. Copy `server/.env.example` to `server/.env` and set `DATABASE_URL`.
3. Generate Prisma: `npm run db:generate`
4. Run migrations after PostgreSQL is ready: `npm run db:migrate`
5. Start the app: `npm run dev`
