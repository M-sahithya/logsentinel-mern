# LogSentinel — SOC Threat Intelligence & Auth Log Analyzer

**LogSentinel** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) Security Operations Center (SOC) web application designed to authenticate security analysts, ingest raw SSH and authentication logs, detect malicious login patterns, enrich suspicious IPs with network/region context, and persist structured investigation reports.

---

## 1. Problem Statement & Core Workflows

System administrators and SOC analysts frequently inspect raw `auth.log` or SSH daemon logs manually to identify intrusion attempts—a slow, repetitive, and error-prone workflow. **LogSentinel** automates end-to-end log triage through a structured SOC pipeline:

1. **Analyst Authentication & Access Control:** Analysts register or sign in via JWT-backed authentication (`bcrypt` password hashing) before accessing protected report endpoints and dashboard workspaces.

2. **Multi-Mode Log Ingestion:** Analysts submit a log source identifier (e.g., `production-edge-01`) via three flexible input modes:
   - **Paste Raw Logs** or load built-in realistic SSH attack samples with one click.
   - **Upload `.log` / `.txt` Files** (up to 1 MB with automatic filename and content population).
   - **Live Attack Stream Simulator** that streams realistic SSH failure lines in real time before analysis.

3. **Automated SSH Log Parsing & Threat Detection:** The backend parser processes both syslog-timestamped and timestamp-free SSH failure records, skips malformed lines safely without crashing, and evaluates three core detection rules:
   - **Brute-Force Attack (`High`):** `>= 3` failed login attempts originating from a single IP address.
   - **Credential Stuffing (`High`):** `>= 2` distinct target usernames attempted from the same IP address.
   - **Privileged Account Targeting (`Medium`):** Any failed login attempt targeting sensitive administrative accounts (`root` or `admin`).

4. **Report Risk Classification & IP Enrichment:**
   - `Low` — No security alerts triggered.
   - `Medium` — Privileged-account targeting only.
   - `High` — Brute-force or credential-stuffing activity detected.
   - `Critical` — Two or more distinct attack types detected within the same log submission.
   - Distinct suspicious IPs are enriched with network classification (`Private LAN` vs. `Public IP`) and deterministic simulated region/ASN context tags.

5. **Interactive SOC Command Center:** Reports persist in MongoDB and render in a sidebar-driven SOC Command Center featuring real-time KPI cards, an **Attack Distribution** chart, a **Top Suspicious IPs** leaderboard, source/IP search, severity filter pills, a detailed alert modal with copy-only `UFW` / `iptables` mitigation rules, and JSON report export.

---

## 2. Features & Functionality

- **JWT Analyst Authentication:** Registration and login (`/api/auth/register`, `/api/auth/login`) with `bcryptjs` password hashing, token persistence, and protected `/api/reports` routes.
- **Executive SOC Command Center UI:** Sidebar navigation (`Command Overview`, `Log Ingestion & Simulator`, `Threat Analytics`, `Incident Reports`), live status indicator, and 4 real-time KPI summary cards (`Total Reports`, `Total Failed Attempts`, `Critical / High Alerts`, `Unique Suspicious IPs`).
- **Triple Log Input Modes:** Direct raw log pasting, validated `.log`/`.txt` file upload (1 MB cap), and a cancellable **Live SOC Stream Simulator**.
- **Visual Threat Analytics:** Attack Distribution chart (Brute-Force vs. Credential Stuffing vs. Privileged Targeting) and ranked Top Offending IPs leaderboard.
- **Enriched Alert Modal & Safe Mitigation Rules:** Displays simulated Geo-IP/ASN badges, per-IP alert breakdowns, one-click clipboard copy for `sudo ufw deny from <IP> to any port 22` and `iptables` rules (never auto-executed), and structured `.json` report export.
- **Search, Filtering & CRUD Persistence:** Filter reports by source name or suspicious IP, toggle severity pills (`All`, `Critical`, `High`, `Medium`, `Low`), and delete outdated reports.

---

## 3. Technologies Used

- **Frontend:** React.js (Vite), Tailwind CSS, JavaScript (ES6+), Fetch API
- **Backend:** Node.js, Express.js, Mongoose ODM, `bcryptjs`, `jsonwebtoken`, CORS, `dotenv`
- **Database:** MongoDB (Local / MongoDB Atlas)
- **Testing:** Node.js built-in test runner (`node --test`)
- **AI Development Assistant:** Code0 VS Code Extension (`frigga.code0`)

---

## 4. Application Architecture

```text
logsentinel-mern/
├── backend/
│   ├── controllers/
│   │   ├── authController.js     # Analyst registration & login with JWT issuance
│   │   └── reportController.js   # Input validation, CRUD controllers, async error forwarding
│   ├── middleware/
│   │   ├── authMiddleware.js     # Bearer JWT verification protecting report routes
│   │   └── errorHandler.js       # Centralized HTTP & Mongoose error handling middleware
│   ├── models/
│   │   ├── User.js               # Mongoose schema for SOC analysts (hashed passwords)
│   │   └── LogReport.js          # Mongoose schema for reports, alerts, and IP context
│   ├── routes/
│   │   ├── authRoutes.js         # Authentication endpoints (/api/auth)
│   │   └── reportRoutes.js       # Protected report endpoints (/api/reports)
│   ├── utils/
│   │   ├── logParser.js          # Regex SSH log parser, detection engine & simulated IP context
│   │   └── logParser.test.js     # Automated unit tests (8/8 passing)
│   ├── .env.example              # Environment variable template
│   ├── package.json
│   └── server.js                 # Express server initialization, CORS, and MongoDB connection
├── frontend/
│   ├── src/
│   │   ├── components/           # AuthPage, Sidebar/Header, KPI Cards, SubmissionForm,
│   │   │                         # ThreatAnalytics, ReportsTable, ReportDetailsModal
│   │   ├── services/
│   │   │   └── api.js            # Authenticated REST API client (Bearer token + CRUD)
│   │   ├── App.jsx               # Main SOC workspace state, filtering, and analytics aggregation
│   │   └── main.jsx              # React entry point
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── screenshots/                  # Dashboard, analytics & modal screenshots
├── .gitignore
└── README.md
```

### REST API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new SOC analyst account and return a JWT |
| POST | `/api/auth/login` | Public | Authenticate an existing analyst and return a JWT |
| POST | `/api/reports` | Bearer JWT | Parse raw SSH logs, enrich suspicious IPs, and store report |
| GET | `/api/reports` | Bearer JWT | Fetch all saved security analysis reports sorted newest-first |
| GET | `/api/reports/:id` | Bearer JWT | Fetch a single detailed report by MongoDB ObjectId |
| DELETE | `/api/reports/:id` | Bearer JWT | Delete a specific report record from MongoDB |

---

## 5. Setup & Installation Instructions

### Prerequisites

- Node.js (v18 or higher)
- MongoDB running locally (`mongodb://127.0.0.1:27017/logsentinel`) or a MongoDB Atlas connection string

### 5.1. Clone the Repository

```bash
git clone https://github.com/M-sahithya/logsentinel-mern.git
cd logsentinel-mern
```

### 5.2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` (refer to `backend/.env.example`):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/logsentinel
JWT_SECRET=logsentinel_super_secret_key_2026
```

Run the backend unit tests to verify the log parser, detection rules, and IP enrichment:

```bash
npm test
```

### 5.3. Frontend Setup

Open a second terminal window:

```bash
cd frontend
npm install
```

---

## 6. Running the Application

### Start the Backend API Server (inside backend/)

```bash
npm start
```

The Express server runs at `http://localhost:5000`.

### Start the React Frontend (inside frontend/)

```bash
npm run dev
```

Open `http://localhost:5173` in your browser, register an analyst account, and access the SOC Command Center.

---

## 7. Screenshots & Demonstration

---

## 8. AI Development Experience (Code0 VS Code Extension)

During development, I used the Code0 VS Code Extension across iterative planning and execution cycles while independently auditing, testing, and verifying every module.

### Activity 1: Backend MVC Scaffolding & SSH Threat Detection Engine

**How Code0 Helped:** Generated a modular backend architecture (models/, utils/, controllers/, routes/, middleware/) and built the regex-based SSH log parser in backend/utils/logParser.js for brute-force, credential-stuffing, and privileged-account detection.

**Independent Verification:** Audited regex matching against syslog-timestamped and timestamp-free SSH lines, verified severity escalation (Low → Medium → High → Critical), and executed npm test.

**Outcome:** Established a clean, testable REST API with input validation and centralized error handling.

### Activity 2: Schema Refinement & Timestamp-Free Log Support

**How Code0 Helped:** Updated LogReport.js and logParser.js to handle raw timestamp-free SSH failure lines, skip malformed lines safely, and deduplicate uniqueSuspiciousIPs.

**Independent Verification:** Verified Mongoose schema constraints, CORS configuration, .env setup on port 5000, and MongoDB persistence across server restarts.

**Outcome:** Eliminated parser failures on unformatted log lines and ensured reliable database persistence.

### Activity 3: SOC React Dashboard & Analyst Triage Tools (.log/.txt Upload, Search, Filters & JSON Export)

**How Code0 Helped:** Scaffolded the React + Vite + Tailwind CSS dashboard and added validated .log/.txt file uploads (1 MB limit), source/IP search, risk-level filter pills, and one-click JSON report export.

**Independent Verification:** Tested file size/type validation, verified search/filter accuracy across severity levels, inspected exported .json files, and confirmed clean production builds (npm run check).

**Outcome:** Delivered fast, analyst-friendly log ingestion, filtering, and reporting workflows.

### Activity 4: Threat Analytics, Simulated IP Enrichment, Safe Firewall Rules & Live Stream Simulator

**How Code0 Helped:** Added an Attack Distribution chart, Top Suspicious IPs leaderboard, deterministic simulated region/ASN context tags (ipContext), copy-only UFW/iptables mitigation commands, and a cancellable live SSH attack stream simulator.

**Independent Verification:** Expanded unit tests to 8/8 passing (covering private LAN, public IP, and IPv6 classification), verified that firewall commands only copy to the clipboard without executing, and tested live streaming in the browser.

**Outcome:** Transformed the dashboard into an interactive SOC Threat Intelligence Console.

### Activity 5: JWT Analyst Authentication & Executive SOC UI Redesign

**How Code0 Helped:** Implemented /api/auth/register and /api/auth/login (bcryptjs + jsonwebtoken), protected /api/reports with Bearer token middleware, and redesigned the frontend into a sidebar-driven executive SOC Command Center.

**Independent Verification:** Synced backend/frontend worktree files, verified user registration/login persistence in MongoDB, confirmed unauthorized requests are rejected without a valid token, and validated the responsive layout in the browser.

**Outcome:** Secured the platform with analyst authentication and delivered a cohesive, executive-ready user interface.

---

## 9. Known Limitations & Future Improvements

**Simulated Threat Intelligence:** Geo-IP/ASN tags are deterministically simulated for offline demonstration; production deployments can integrate MaxMind GeoLite2 or AbuseIPDB APIs.

**Supported Log Formats:** Currently optimized for OpenSSH Failed password and Invalid user entries; future updates can add parsers for sudo, sshd public-key failures, and Windows Security Event XML logs.

**Large File Processing:** Synchronous uploads are capped at 1 MB per request; chunked streaming ingestion can be added for multi-gigabyte archive logs.
