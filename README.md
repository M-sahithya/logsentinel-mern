# LogSentinel — SSH & Authentication Threat Log Analyzer

**LogSentinel** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) Security Operations Center (SOC) web application designed to parse raw SSH and authentication logs, detect malicious login patterns, classify threat severity, and persist structured investigation reports.

---

## 1. Problem Statement & Core Workflows

System administrators and SOC analysts frequently inspect raw `auth.log` or SSH daemon logs manually to spot intrusion attempts—a slow, repetitive, and error-prone process. **LogSentinel** automates log ingestion, threat pattern detection, and report management through an end-to-end pipeline:

1. **Flexible Log Ingestion:** Analysts enter a log source identifier (e.g., `production-edge-01`) alongside raw authentication log text, upload `.log` or `.txt` files (up to 1 MB with automatic filename and content population), or load built-in realistic attack samples with one click.

2. **Automated SSH Log Parsing & Threat Detection:** The backend parser processes both syslog-timestamped and timestamp-free SSH failure records, skips malformed lines safely without crashing, and evaluates three security detection rules:
   - **Brute-Force Attack (`High`):** `>= 3` failed login attempts originating from a single IP address.
   - **Credential Stuffing (`High`):** `>= 2` distinct target usernames attempted from the same IP address.
   - **Privileged Account Targeting (`Medium`):** Any failed login attempt targeting sensitive administrative accounts (`root` or `admin`).

3. **Report Risk Classification:**
   - `Low` — No security alerts triggered.
   - `Medium` — Privileged-account targeting only.
   - `High` — Brute-force or credential-stuffing activity detected.
   - `Critical` — Two or more distinct attack types detected within the same log submission.

4. **Interactive SOC Dashboard & Persistence:** Analysis reports are stored in MongoDB and rendered in a dark-theme SOC dashboard featuring real-time KPI cards, source/IP search, risk-level filtering (`All`, `Critical`, `High`, `Medium`, `Low`), a detailed per-IP alert inspection modal, JSON report export, and report deletion.

---

## 2. Features & Functionality

- **Real-Time Security Overview:** Displays aggregate metrics across all stored reports (`Total Reports`, `Total Failed Attempts`, `Critical / High Alerts`, and `Unique Suspicious IPs`).
- **Dual Log Input Modes:** Paste raw SSH logs directly, click **Load sample attack logs** for instant testing, or upload `.log`/`.txt` files (capped at 1 MB).
- **Multi-Pattern Threat Engine:** Detects brute-force bursts, multi-user credential stuffing, and `root`/`admin` targeting simultaneously and computes overall report severity.
- **Search & Risk Filtering:** Filter historical reports by source name or suspicious IP address and toggle severity pills (`All`, `Critical`, `High`, `Medium`, `Low`).
- **Alert Breakdown Modal & JSON Export:** Inspect per-IP attempt counts, targeted usernames, attack categories, and download any report as a structured `.json` file for external incident documentation.
- **Full CRUD Persistence:** Backed by MongoDB with input validation, HTTP status handling, and centralized error middleware.

---

## 3. Technologies Used

- **Frontend:** React.js (Vite), Tailwind CSS, JavaScript (ES6+), Fetch API
- **Backend:** Node.js, Express.js, Mongoose ODM, CORS, `dotenv`
- **Database:** MongoDB (Local / MongoDB Atlas)
- **Testing:** Node.js built-in test runner (`node --test`)
- **AI Development Assistant:** Code0 VS Code Extension (`frigga.code0`)

---

## 4. Application Architecture

```text
logsentinel-mern/
├── backend/
│   ├── controllers/
│   │   └── reportController.js   # Input validation, CRUD controllers, async error forwarding
│   ├── middleware/
│   │   └── errorHandler.js       # Centralized HTTP & Mongoose error handling middleware
│   ├── models/
│   │   └── LogReport.js          # Mongoose schema for reports, suspicious IPs, and alerts
│   ├── routes/
│   │   └── reportRoutes.js       # REST API routes (/api/reports)
│   ├── utils/
│   │   ├── logParser.js          # Regex SSH log parser & multi-rule threat detection engine
│   │   └── logParser.test.js     # Automated unit tests for detection rules & malformed lines
│   ├── .env.example              # Environment variable template
│   ├── package.json
│   └── server.js                 # Express server initialization, CORS, and MongoDB connection
├── frontend/
│   ├── src/
│   │   ├── components/           # SOC Header, Stats Cards, Log Upload/Form, Reports Table, Modal
│   │   ├── services/
│   │   │   └── api.js            # Centralized REST API client (GET, POST, DELETE)
│   │   ├── App.jsx               # Main dashboard state, search/filter logic, and handlers
│   │   └── main.jsx              # React entry point
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── screenshots/                  # Dashboard & report modal screenshots
├── .gitignore
└── README.md
```

### REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/reports` | Validate input, parse raw SSH logs, run threat detection, and store a report |
| GET | `/api/reports` | Fetch all saved security analysis reports sorted newest-first |
| GET | `/api/reports/:id` | Fetch a single detailed report by MongoDB ObjectId |
| DELETE | `/api/reports/:id` | Delete a specific report record from MongoDB |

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
```

Run the backend unit tests to verify the log parser and threat detection rules:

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

Open `http://localhost:5173` in your browser.

---

## 7. Screenshots & Demonstration

---

## 8. AI Development Experience (Code0 VS Code Extension)

During development, I used the Code0 VS Code Extension as a structured planning and implementation assistant while independently inspecting, testing, and verifying every module.

### Activity 1: Backend MVC Scaffolding & SSH Threat Detection Engine

**How Code0 Helped:** Generated a clean separation-of-concerns backend structure (models/, utils/, controllers/, routes/, middleware/) and implemented the regex-based SSH log parser in backend/utils/logParser.js for brute-force, credential-stuffing, and privileged-account detection.

**Independent Verification:** Reviewed the regular expressions against syslog-timestamped and timestamp-free SSH lines, verified the severity escalation rules (Low → Medium → High → Critical), and executed npm test (6/6 unit tests passing).

**Outcome:** Established a modular, well-tested Express API with proper input validation and centralized error handling.

### Activity 2: Schema Refinement & Timestamp-Free Log Support

**How Code0 Helped:** Updated LogReport.js and logParser.js to handle raw timestamp-free SSH failure lines (Failed password for root from 192.168.1.45...), skip malformed lines cleanly, and deduplicate uniqueSuspiciousIPs.

**Independent Verification:** Audited Mongoose schema fields, verified CORS middleware setup in server.js, configured .env on port 5000, and tested report persistence across backend restarts.

**Outcome:** Eliminated parser failures on unformatted log lines and ensured reliable MongoDB storage.

### Activity 3: SOC React Dashboard & REST API Integration

**How Code0 Helped:** Scaffolded the React + Vite + Tailwind CSS dashboard (frontend/src/components/ and frontend/src/services/api.js) with KPI summary cards, built-in sample attack logs, color-coded risk badges, and a detailed alert modal.

**Independent Verification:** Checked API endpoint paths and response payload handling ({ reports }, { report }) in api.js, ran npm run build to confirm zero build warnings, and verified create, inspect, reload persistence, and delete flows in the browser.

**Outcome:** Delivered a responsive dark-theme SOC interface connected cleanly to the Express/MongoDB backend.

### Activity 4: .log / .txt File Upload Integration

**How Code0 Helped:** Extended the log submission form with client-side .log and .txt file upload support, a 1 MB size guard, and automatic population of the source name and log textarea.

**Independent Verification:** Tested valid .log/.txt uploads, verified oversized file rejection (> 1 MB), and confirmed that uploaded log contents parse identically to pasted logs.

**Outcome:** Streamlined analyst workflows by allowing direct upload of exported server log files.

### Activity 5: Report Search, Risk Filtering & JSON Export

**How Code0 Helped:** Added real-time search (matching source name or suspicious IP), risk-level filter pills (All, Critical, High, Medium, Low), and a one-click Export JSON download feature in the report details modal.

**Independent Verification:** Tested multi-report filtering across severity levels and IP queries, inspected downloaded .json files for schema completeness, and verified zero browser console or network errors.

**Outcome:** Added practical SOC triage and incident-reporting capabilities to the dashboard.

---

## 9. Known Limitations & Future Improvements

**Supported Log Formats:** Currently supports OpenSSH Failed password and Invalid user log entries; future updates can add parsers for sudo, sshd public-key failures, and Windows Security Event XML logs.

**Authentication & Access Control:** Designed as a single-analyst local SOC workspace; adding JWT authentication and role-based access control (RBAC) is planned for multi-user deployments.

**Large File Processing:** Log submissions are capped at 1 MB per request for synchronous in-memory parsing; chunked streaming uploads can be added for multi-gigabyte archive files.
