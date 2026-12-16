# LogSentinel backend

LogSentinel is a Node.js/Express API that parses SSH authentication logs, detects suspicious authentication patterns, and stores report summaries in MongoDB. Submitted raw log text is analyzed in memory and is not stored. CORS is enabled for API access from browser clients.

## Setup

Use Node.js 18 or later and MongoDB. From this directory:

```sh
npm install
```

Copy `.env.example` to `.env`, set `MONGODB_URI` to your MongoDB connection string, then start the API:

```sh
npm start
```

The default listener is `http://localhost:3000`. Configure `PORT`, `BRUTE_FORCE_THRESHOLD`, and `BRUTE_FORCE_WINDOW_MINUTES` as needed.

## API

- `GET /health` — reports API and database connection status.
- `POST /api/reports` — analyze `{ "sourceName": "auth.log", "rawLogs": "..." }` and return the persisted report (`201`). Both fields must be non-empty strings; request input is limited to 1 MB.
- `GET /api/reports` — list reports sorted newest first.
- `GET /api/reports/:id` — retrieve one report.
- `DELETE /api/reports/:id` — delete one report (`204`).

Recognized failed-auth records include SSH `Failed password`, SSH `Invalid user`, and PAM `authentication failure` lines with a valid IPv4 or IPv6 source address. Timestamps are optional. Three or more failures from one IP trigger Brute-Force; two or more distinct usernames from one IP trigger Credential Stuffing; attempts against `root` or `admin` trigger Privileged Account Targeting. Privileged alerts are Medium severity and brute-force/credential-stuffing alerts are High. Risk is Low with no alerts, Medium for privileged targeting only, High for one brute-force or credential-stuffing type, and Critical when multiple attack types are present.

## Checks

```sh
npm test
npm run check
```
