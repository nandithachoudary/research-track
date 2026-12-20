# ResearchTrack — Manual Testing Checklist

This checklist tracks end-to-end manual verification of ResearchTrack against MongoDB Atlas. Only explicitly verified outcomes are marked complete (`[x]`); unchecked items (`[ ]`) remain available for additional manual testing.

> **Important:** Automated backend API tests (`npm test` in `server/`) mock database operations so they never touch MongoDB Atlas. Live MongoDB CRUD operations were verified manually in the running application.

## Verified Results Summary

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
| MongoDB Atlas connectivity | Verified |
| Live Create, Read, Update, Delete operations | Passed |
| Desktop and mobile search input alignment | Verified |
| Search functionality through the UI | Verified |
| Mobile responsiveness | Verified |

---

## 1. Environment & Startup

- [x] MongoDB Atlas connectivity manually verified.
- [x] Frontend production build (`npm run build` in `client/`) succeeded in `2.97` seconds (see `docs/frontend-build.png`).
- [x] Backend and frontend `npm audit` both reported `0` vulnerabilities (see `docs/security_audit_after.png`).
- [x] Backend automated tests passed `24/24` across `3` suites with no `validateSync()` deprecation warnings (see `docs/regression-tests-after.png`).
- [ ] Verify `GET http://localhost:5000/api/health` returns HTTP `200` with `"status": "ok"` and `"database": "connected"` after fresh clone setup.

## 2. Empty & Loading States

- [ ] With an empty database, the dashboard displays `0` in all four stat cards and shows the **"No applications tracked yet"** empty state.
- [ ] Refreshing the page briefly displays the loading indicator before data renders.

## 3. Create Application & Validation

- [x] Live **Create** operation against MongoDB Atlas passed.
- [ ] Clicking **Add Application** opens the modal and focuses the **University** field.
- [ ] Submitting an empty form shows inline validation errors for **University** and **Research Area** without sending a request.
- [ ] Entering whitespace-only values (e.g., `"   "`) for **University** or **Research Area** fails validation.
- [ ] Entering an invalid **Contact Email** (e.g., `prof@domain`) shows an inline error.
- [ ] Entering an unsafe or invalid **Opportunity Link** (e.g., `javascript:alert(1)` or `not-a-url`) shows an inline error.
- [ ] Typing in **Notes** updates the `0 / 2000` character counter and prevents exceeding 2000 characters.

## 4. Read, Search, Filter & Sort

- [x] Live **Read** operation against MongoDB Atlas passed.
- [x] Search functionality through the UI verified.
- [x] Desktop search icon, placeholder, and typed text alignment verified (see `docs/search-overlap-after.png`).
- [x] Other form inputs remained unaffected after the `.input.search-input` CSS fix.
- [ ] Searching with special characters (e.g., `C++`, `(AI)`) manually in the browser works without errors *(covered in automated backend API tests)*.
- [ ] Clearing the search input restores the full list.
- [ ] Filtering by each status (`To Apply`, `Applied`, `Interview`, `Accepted`, `Rejected`) shows only matching records while stat cards keep global counts.
- [ ] When search/filter matches nothing, the **"No matching applications"** empty state appears with a **Clear filters** button.
- [ ] Sorting by **Deadline: Soonest first** and **Deadline: Latest first** places applications with **No deadline** at the bottom *(covered in automated backend API tests)*.
- [ ] Sorting by **Recently added** and **University: A–Z** orders records accurately.

## 5. Deadline Indicators

- [ ] A **`To Apply`** application with a past deadline shows a red **`Overdue · Xd ago`** badge and increments the **Overdue** card.
- [ ] A **`To Apply`** application due today shows **`Due today`**, due tomorrow shows **`Due tomorrow`**, and due within 7 days shows **`In X days`** (amber badge), incrementing **Upcoming Deadlines**.
- [ ] An **`Applied`**, **`Interview`**, **`Accepted`**, or **`Rejected`** application with a past deadline does **not** show an Overdue warning.
- [ ] A deadline saved as `YYYY-MM-DD` displays the exact same calendar date after reloading (no timezone off-by-one shift).

## 6. Update & Quick Status Change

- [x] Live **Update** operation against MongoDB Atlas passed.
- [ ] Changing status using the inline dropdown in a row or card updates the status immediately, refreshes the stat cards, and does **not** clear notes/email/link.
- [ ] Clicking an opportunity link opens in a new tab safely (`rel="noopener noreferrer"`).
- [ ] Clicking a contact email opens a `mailto:` link.

## 7. Delete Confirmation

- [x] Live **Delete** operation against MongoDB Atlas passed.
- [ ] Pressing `Escape` or clicking **Cancel** closes the confirmation modal without deleting.

## 8. Error Handling & Responsiveness

- [x] Mobile responsiveness verified (see `docs/mobile_view.png`).
- [x] Mobile search input alignment verified.
- [ ] Stopping the backend server and retrying a fetch displays a clear error banner with a working **Retry** button.
- [ ] Keyboard navigation (`Tab`, `Enter`, `Escape`) works across header controls, table actions, and modals with visible focus indicators.

## 9. Direct API Error Checks (Optional via curl / Postman)

- [ ] `GET /api/applications/invalid-id` returns HTTP `400` *(covered in mocked API tests)*.
- [ ] `GET /api/applications/507f1f77bcf86cd799439011` (unused valid ObjectId) returns HTTP `404` *(covered in mocked API tests)*.
- [ ] `POST /api/applications` with malformed JSON returns HTTP `400` (`Malformed JSON in request body.`) *(covered in mocked API tests)*.
- [ ] `GET /api/unknown-route` returns HTTP `404` *(covered in mocked API tests)*.
