# PulseWorks AI

A full-stack enterprise task workspace built with React, Express, MongoDB, Socket.IO and Google Gemini.

## Setup

1. Install MongoDB or provide `MONGO_URI`.
2. Copy `.env.example` to `backend/.env` and fill secrets.
3. Run `npm install`.
4. Start MongoDB.
5. Run `npm run dev`.

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

Cloudinary and Gemini features activate when their environment variables are configured.

## API tests

Run `npm test` from the project root. Jest and Supertest exercise registration,
login, dashboard, and analytics APIs against an isolated in-memory MongoDB.
The captured Jest run is available at [submission/jest-results.png](submission/jest-results.png).

The authenticated `GET /api/dashboard` endpoint returns task totals, recent
tasks, and activity. `GET /api/analytics` returns task totals grouped by status
and priority.
