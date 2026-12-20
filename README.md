# ResearchTrack

A full-stack MERN web application for managing research internship applications, deadlines, professor contacts, and application statuses in one place.

Developed as a technical assessment for the **Frigga Cloud Software Developer Intern** role.

> **Scope note:** ResearchTrack is a single-user local demonstration. It does not include authentication, authorization, email reminders, or production deployment.

---

## 1. Project Overview and Problem Statement

Students applying for research internships often spread applications, deadlines, lab links, professor emails, and follow-up notes across spreadsheets, bookmarks, and email threads. That fragmentation makes it easy to miss upcoming deadlines or lose track of application progress.

ResearchTrack centralizes these records in a responsive dashboard backed by persistent MongoDB Atlas storage, with matching client- and server-side validation, clear deadline indicators, and structured error handling.

---

## 2. Core Features

- **CRUD Management** — Create, view, edit, and delete research internship applications.
- **Dashboard Statistics** — Four summary cards displaying Total Applications, In Progress (`Applied` + `Interview`), Upcoming Deadlines (within 7 days), and Overdue counts across all stored records.
- **Search** — Case-insensitive partial matching across university, professor, and research area with 250 ms input debouncing and regex special-character escaping on the backend.
- **Filtering and Sorting** — Filter by status (`To Apply`, `Applied`, `Interview`, `Accepted`, `Rejected`) and sort by deadline (soonest or latest, with missing deadlines placed last), recently added, or university name.
- **Inline Status Updates** — Update status directly from the table or card view via `PATCH` without modifying other fields.
- **Deadline Indicators** — Flags upcoming (due today, tomorrow, or within 7 days) and overdue deadlines exclusively for `To Apply` applications, using UTC calendar-date calculations to avoid timezone off-by-one shifts.
- **Validation and Safety** — Matching frontend and backend validation, request-field whitelisting, string-type checks, safe `http://` and `https://` URL checks, and Mongoose validators enabled on updates.
- **UX States and Accessibility** — Confirmation dialog before deletion, loading and empty states (empty database vs. no matching filters), error banner with retry, toast notifications, responsive table/card views, labeled controls, and keyboard-friendly modals (`Escape` to close).

---

## 3. Technology Stack

| Layer | Technology | Version |
| :--- | :--- | :--- |
| Runtime | Node.js | `22.14.0` (`engines.node >=20.19.0`) |
| Database | MongoDB Atlas | Cloud-hosted |
| ODM | Mongoose | `9.13.6` (MongoDB Node.js driver `7.9.1`) |
| Backend Framework | Express.js | `^4.21.2` |
| Backend Utilities | `cors`, `dotenv` | `^2.8.5`, `^16.4.7` |
| Frontend Framework | React | `^18.3.1` |
| Build Tool | Vite | `6.4.6` (`@vitejs/plugin-react ^4.3.4`) |
| UI & Icons | Plain CSS, Lucide React | `^0.469.0` |
| Backend Testing | `node:test`, `node:assert/strict`, Supertest | Built-in, `^7.0.0` |

---

## 4. Application Architecture

```mermaid
flowchart LR
    Client["React + Vite Client\n(localhost:5173)\nDashboard, Forms, Filters"]
    API["Express.js REST API\n(localhost:5000)\nCORS, Routes, Controllers,\nError Handler"]
    ODM["Mongoose 9.13.6\n(Application Schema,\nValidation, Indexes)"]
    DB[("MongoDB Atlas\napplications collection")]

    Client -->|"HTTP / JSON\n(/api/applications, /api/health)"| API
    API -->|"Whitelisted & sanitized queries"| ODM
    ODM -->|"MongoDB Driver 7.9.1"| DB
```

- **Frontend (`client/`):** Uses a single centralized service module (`client/src/services/api.js`) to communicate with the REST API. Form validation runs locally for immediate feedback before submitting requests.
- **Backend (`server/`):** Connects to MongoDB before listening (`server/src/server.js`), separates Express app setup (`server/src/app.js`) from server startup, whitelists incoming fields in `applicationController.js`, enforces schema validation through `Application.js`, and routes all failures through `errorHandler.js`.

---

## 5. Project Folder Structure

```text
research-track/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApplicationCard.jsx
│   │   │   ├── ApplicationFormModal.jsx
│   │   │   ├── ApplicationTable.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── DeadlineBadge.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── StatsCards.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── Toast.jsx
│   │   ├── pages/
│   │   │   └── DashboardPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   ├── dateUtils.js
│   │   │   └── validation.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── docs/
│   ├── add-application.png
│   ├── card-view.png
│   ├── code0-usage.md
│   ├── code0_initial_response_evidence1.png
│   ├── code0_initial_response_evidence2.png
│   ├── frontend-build.png
│   ├── MANUAL_TESTING_CHECKLIST.md
│   ├── mobile_view.png
│   ├── regression-tests-after.png
│   ├── regression-tests.png
│   ├── search-filter.png
│   ├── search-overlap-after.png
│   ├── search-overlap-before.png
│   └── security_audit_after.png
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   └── applicationController.js
│   │   ├── middleware/
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   └── Application.js
│   │   ├── routes/
│   │   │   └── applicationRoutes.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── api.test.js
│   │   └── validation.test.js
│   ├── .env.example
│   └── package.json
├── .gitignore
├── project_plan.md
└── README.md
```

---

## 6. Prerequisites

- **Node.js** `>=20.19.0` (verified on `22.14.0`)
- **npm** `10.x`
- **MongoDB Atlas** cluster with network access (IP allow-list) and a database user configured

---

## 7. Installation and Running Locally

Clone the repository and move into the project root:

```bash
git clone <repository-url>
cd research-track
```

### Step 1: Install Dependencies

Run in both `server` and `client` directories:

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### Step 2: Create Environment Files

Copy the provided `.env.example` templates and update `server/.env` with your MongoDB Atlas connection string.

**Windows (PowerShell):**

```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

**Linux / macOS (Bash or Zsh):**

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### Step 3: Start Backend and Frontend

Open two separate terminals from the project root.

**Terminal 1 — Backend API (`http://localhost:5000`):**

- Windows (PowerShell), Linux, and macOS:
  ```bash
  cd server
  npm run dev
  ```
  Use `npm start` to run without file watching.

**Terminal 2 — Frontend UI (`http://localhost:5173`):**

- Windows (PowerShell), Linux, and macOS:
  ```bash
  cd client
  npm run dev
  ```

Open `http://localhost:5173` in a browser and confirm API health at `http://localhost:5000/api/health`.

### Step 4: Frontend Production Build

```bash
cd client
npm run build
npm run preview
```

---

## 8. Environment Variable Configuration

Never commit real `.env` files to Git. Both `server/.env` and `client/.env` are excluded via `.gitignore`.

### Backend — `server/.env.example`

```env
# Server port
PORT=5000

# MongoDB Atlas connection string (replace with your own credentials in .env)
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/researchtrack?retryWrites=true&w=majority

# Allowed frontend origin(s) for CORS (comma-separated if multiple)
CLIENT_URL=http://localhost:5173
```

`server/src/config/db.js` checks `MONGODB_URI` first and falls back to `MONGO_URI`.

### Frontend — `client/.env.example`

```env
VITE_API_URL=http://localhost:5000/api
```

If `client/.env` is omitted, the API service defaults to `http://localhost:5000/api`.

---

## 9. REST API Documentation

Base URL: `http://localhost:5000/api`

### Endpoints

| Method | Endpoint | Description | Success Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Returns API status, database connection state, and timestamp | `200 OK` |
| `GET` | `/applications` | Lists applications with optional search, status filter, and sorting | `200 OK` |
| `GET` | `/applications/:id` | Retrieves a single application by MongoDB ObjectId | `200 OK` |
| `POST` | `/applications` | Creates a new application (whitelisted fields validated by Mongoose) | `201 Created` |
| `PATCH` | `/applications/:id` | Updates one or more fields with Mongoose `runValidators: true` | `200 OK` |
| `DELETE` | `/applications/:id` | Deletes an application by MongoDB ObjectId | `200 OK` |

### Query Parameters (`GET /api/applications`)

| Parameter | Default | Allowed Values / Behavior |
| :--- | :--- | :--- |
| `search` | `""` | Case-insensitive partial match on `university`, `professor`, and `researchArea` (regex metacharacters escaped) |
| `status` | `All` | `All`, `To Apply`, `Applied`, `Interview`, `Accepted`, `Rejected` |
| `sortBy` | `deadline` | `deadline`, `createdAt`, `updatedAt`, `university` |
| `order` | `asc` | `asc`, `desc` (`null` deadlines always sort last for `deadline`) |

### Application Schema

| Field | Type | Required | Constraints / Default |
| :--- | :--- | :--- | :--- |
| `university` | String | Yes | Trimmed, max 150 chars |
| `professor` | String | No | Trimmed, max 120 chars, default `""` |
| `researchArea` | String | Yes | Trimmed, max 150 chars |
| `country` | String | No | Trimmed, max 100 chars, default `""` |
| `contactEmail` | String | No | Trimmed, lowercased, valid email if non-empty, max 254 chars |
| `deadline` | Date | No | Calendar date stored in UTC (or `null`) |
| `status` | String | Yes | Enum: `To Apply`, `Applied`, `Interview`, `Accepted`, `Rejected` (default `To Apply`) |
| `opportunityLink` | String | No | Valid `http://` or `https://` URL if non-empty, max 2048 chars |
| `notes` | String | No | Trimmed, max 2000 chars, default `""` |
| `createdAt` / `updatedAt` | Date | Auto | Managed by Mongoose `timestamps: true` |

### Error Status Codes and Format

| Status Code | Cause |
| :--- | :--- |
| `400 Bad Request` | Validation failure, invalid ObjectId, malformed JSON, invalid query parameters, non-string operator input, empty `PATCH` body, or invalid calendar date |
| `404 Not Found` | Application ID does not exist or unknown route |
| `409 Conflict` | MongoDB duplicate key error |
| `413 Payload Too Large` | Request body exceeds `100kb` JSON limit |
| `500 Internal Server Error` | Unexpected server or database failure (generic message returned; internal stack traces and credentials are never exposed) |

```json
{
  "error": {
    "message": "Invalid application ID format.",
    "details": []
  }
}
```

---

## 10. Application Screenshots

### Populated Dashboard (Table View)
![ResearchTrack populated dashboard table view](docs/search-overlap-after.png)

### Add / Edit Application Form
![Add application modal form](docs/add-application.png)

### Search and Filtering
![Search and status filtering view](docs/search-filter.png)

### Card Layout
![Application card layout view](docs/card-view.png)

### Mobile Responsiveness
![Mobile responsive layout](docs/mobile_view.png)

### Verification Screenshots

| Frontend Production Build | Security Audit (`npm audit`) | Final Regression Tests |
| :---: | :---: | :---: |
| ![Frontend production build output](docs/frontend-build.png) | ![Backend security audit showing zero vulnerabilities](docs/security_audit_after.png) | ![Backend regression tests passing with no deprecation warnings](docs/regression-tests-after.png) |

---

## 11. Automated and Manual Testing

> **Important distinction:** Automated backend API tests **mock Mongoose model operations** so they run fast and never touch MongoDB Atlas. **Live MongoDB Atlas connectivity and CRUD operations were verified manually** through the running application.

### Running Automated Backend Tests

```bash
cd server
npm test
```

Test suites:
- `server/tests/validation.test.js` — Mongoose schema validation (using async `validate()`), required and whitespace-only checks, status enum, email normalization, safe HTTP/HTTPS URL checks, field/notes length limits, payload whitelisting, operator-injection rejection, and strict `YYYY-MM-DD` deadline parsing.
- `server/tests/api.test.js` — REST endpoint behavior, regex escaping, query-parameter validation, `null`-last deadline sorting, invalid ObjectIds, missing records, malformed JSON, unknown routes, and sanitized `500` responses against mocked database methods.

### Verified Results Summary

| Check | Result |
| :--- | :--- |
| Node.js version | `22.14.0` |
| Mongoose / MongoDB driver | `9.13.6` / `7.9.1` |
| Vite version | `6.4.6` |
| Backend automated tests | `24/24` passed across `3` suites (`0` failed, `0` skipped, `0` cancelled) |
| `validateSync()` deprecation warnings | None in final test execution |
| Backend `npm audit` | `0` vulnerabilities reported |
| Frontend `npm audit` | `0` vulnerabilities reported |
| Frontend production build | Successful in `2.97` seconds |
| MongoDB Atlas connectivity | Manually verified |
| Live CRUD operations (Create, Read, Update, Delete) | Passed |
| Desktop and mobile search input alignment | Verified |
| Search functionality through the UI | Verified |
| Mobile responsiveness | Verified |

### Manual Testing Checklist

See [docs/MANUAL_TESTING_CHECKLIST.md](docs/MANUAL_TESTING_CHECKLIST.md) for the checklist separating verified items from remaining manual checks.

---

## 12. Code0-Assisted Development Experience

Code0 (VS Code extension connected through OpenRouter) was used across four distinct activities, with every recommendation independently evaluated and verified before being kept:

1. **Application architecture and requirements analysis** — Evaluated the proposed MERN architecture from `project_plan.md` and refined schema requirements (making professor names, contact emails, and deadlines optional, allowing past deadlines for overdue tracking, and using a single `PATCH` endpoint for partial updates).
2. **Frontend debugging (search icon overlap)** — Diagnosed a CSS specificity conflict where `.input` overrode `.search-input` padding, resolved cleanly by raising selector specificity to `.input.search-input` (`padding-left: 2.75rem`) rather than using `!important`. Verified on desktop and mobile views ([before](docs/search-overlap-before.png) / [after](docs/search-overlap-after.png)).
3. **Dependency security analysis** — Investigated two critical severity findings in the backend dependency tree. Rather than running `npm audit fix --force`, verified the actual installed versions and performed a targeted upgrade to `mongoose@9.13.6` (updating the MongoDB driver transitively to `7.9.1`), reducing reported vulnerabilities from 2 critical findings to 0 while keeping all 24 tests and live CRUD operations passing.
4. **Automated test modernization** — Replaced deprecated `Document.prototype.validateSync()` calls in `server/tests/validation.test.js` with asynchronous `validate()` calls and promise rejection handling, eliminating all deprecation warnings while preserving all 24 passing tests ([before](docs/regression-tests.png) / [after](docs/regression-tests-after.png)).

Full details, independent evaluations, and supporting evidence screenshots ([evidence 1](docs/code0_initial_response_evidence1.png), [evidence 2](docs/code0_initial_response_evidence2.png)) are documented in [docs/code0-usage.md](docs/code0-usage.md).

---

## 13. Known Limitations and Future Improvements

### Known Limitations

- Single-user local demonstration without user authentication, authorization, or multi-user data isolation.
- No email reminders, calendar sync, or production deployment configuration.
- Automated API tests mock database operations rather than running against an isolated MongoDB integration database.
- No automated frontend component or end-to-end tests yet.
- No server-side pagination (suitable for personal application counts; would need pagination for very large lists).
- A clean `npm audit` reflects zero known advisories in the audited dependency tree at the time of testing, not a guarantee of complete application security.

### Future Improvements

- User authentication and per-user data ownership (`userId` references and indexes).
- Automated email reminders and calendar export (`.ics` / Google Calendar integration).
- CSV import/export for migrating existing spreadsheets.
- Automated frontend and end-to-end tests (Vitest, React Testing Library, Playwright).
- Server-side pagination and a dedicated `/api/applications/stats` aggregation endpoint.
- Production deployment setup with CI/CD checks.

---

## 14. Developer

**Nanditha Doddapuneni**  
Integrated M.Tech Computer Science and Engineering  
University of Hyderabad
