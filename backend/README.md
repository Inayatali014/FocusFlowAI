# FocusFlow AI — Backend Service

Node.js, Express, and Mongoose backend foundation connected to MongoDB Atlas (`focusflow` database).

## Environment Variables

`src/config/env.js` loads `backend/.env` first and falls back to the workspace root `.env`. Required variables (see `.env.example`):

- `MONGODB_URI`
- `JWT_SECRET`
- `PORT` (defaults to `5000`)
- `NODE_ENV` (defaults to `development`)
- `CLIENT_URL` (defaults to `http://localhost:5173`)

## Commands

```bash
cd backend
npm install
npm run verify:db   # Connects to MongoDB, creates/queries/cleans a test Task document
npm run dev         # Starts the Express server after MongoDB connection succeeds
npm start           # Production start
```

## Endpoints

- `GET /api/health` — Returns service and MongoDB connection status (`focusflow` database).
