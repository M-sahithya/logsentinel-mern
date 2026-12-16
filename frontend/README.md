# LogSentinel frontend

React, Vite, and Tailwind CSS dashboard for the LogSentinel authentication-log analyzer.

## Setup

From `frontend/`:

```sh
npm install
```

By default, the dashboard calls `http://localhost:5000/api/reports`. Copy `.env.example` to `.env` to configure another API URL with `VITE_API_BASE_URL`. Start the development server with:

```sh
npm run dev
```

The backend must be running with CORS enabled. Its default port is 3000; set the backend `PORT=5000` or change the frontend API URL to match.

## Build check

```sh
npm run check
```
