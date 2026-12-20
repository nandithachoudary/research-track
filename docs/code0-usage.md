# Code0-Assisted Development

**Project:** ResearchTrack — Research Internship Application Tracker

**Tool:** Code0 VS Code Extension, connected through OpenRouter.

## Activity 1: Application Architecture and Requirements Analysis

### Objective

Design and evaluate a maintainable MERN architecture for ResearchTrack while keeping the implementation scope manageable.

**Files analysed:** `project_plan.md`

### Code0's Contribution

Code0 analysed the project requirements and recommended:

- Separation of frontend and backend components.
- A single-page React dashboard.
- Express routes, controllers and middleware.
- A Mongoose schema with field-level validation.
- REST API endpoints and appropriate HTTP status codes.
- Centralized error handling.
- Edge-case handling and automated backend testing.

### Independent Evaluation

I reviewed the recommendations against the intended application workflows rather than accepting them without verification.

I identified the following requirements-related improvements:

- Professor names and contact emails should be optional because some research opportunities use centralized application portals.
- Deadlines should be optional to support rolling applications.
- Past deadlines should be permitted to support historical applications and overdue tracking.
- A single PATCH endpoint is sufficient for partial application updates instead of maintaining separate PUT and PATCH endpoints.
- Although client-side searching and filtering would be sufficient for the expected scale of a single-user application, the final implementation uses server-side searching and filtering to centralize query handling.
- Search queries are escaped before constructing regular expressions to prevent user-supplied special characters from unintentionally changing search behaviour.

### Independent Verification

The implemented architecture was evaluated through application startup, API health checks, automated testing and manual application testing.

| Component | Verification result |
|---|---|
| Frontend and backend separation | Implemented |
| React dashboard | Implemented |
| REST API endpoints | Implemented and tested |
| Mongoose schema validation | Implemented and tested |
| Centralized error handling | Implemented and tested |
| Optional fields and application status validation | Implemented and tested |
| Automated backend tests | 24/24 passed |
| MongoDB Atlas connectivity | Successful |
| Live CRUD operations | Passed |

### Outcome

Code0's architecture analysis provided an additional perspective for evaluating the application design alongside the implementation process.

The final architecture incorporates independently evaluated requirements, modular components, centralized validation and structured error handling.

The architecture supports the intended research internship application tracking workflows while maintaining a manageable implementation scope.

### Evidence

- [Code0 architecture analysis](code0_initial_response_evidence1.png)
- [Code0 schema and requirements analysis](code0_initial_response_evidence2.png)

---

## Activity 2: Frontend UI Debugging — Search Input Overlap

### Objective

Identify and resolve a visual defect discovered during manual testing of the ResearchTrack dashboard.

**Files analysed:**

- `client/src/components/FilterBar.jsx`
- `client/src/index.css`

### Defect

The search icon overlapped the placeholder text in the search input, reducing readability and affecting the visual appearance of the dashboard.

### Code0's Contribution

Code0 identified a CSS specificity conflict. The general `.input` selector's padding shorthand was overriding the `padding-left` declaration in `.search-input` because both selectors had equal specificity and the general rule appeared later in the stylesheet.

### Implemented Fix

Code0 changed the selector from `.search-input` to `.input.search-input` and increased the left padding from 2.5rem to 2.75rem.

**Before:**

```css
.search-input {
    padding-left: 2.5rem;
    padding-right: 2.25rem;
}
```

**After:**

```css
.input.search-input {
    padding-left: 2.75rem;
    padding-right: 2.25rem;
}
```

The more specific selector prevents the general input styling from overriding the search-specific padding.

### Independent Evaluation

I reviewed the CSS specificity rules to understand why the original styling failed.

| CSS selector | Specificity |
|---|---|
| `.input` | (0,1,0) |
| `.search-input` | (0,1,0) |
| `.input.search-input` | (0,2,0) |

The combined selector takes precedence over the general input styling regardless of their relative source order, under the same cascade conditions.

This approach is preferable to using `!important` because it resolves the underlying specificity conflict without unnecessarily overriding unrelated styles.

### Independent Verification

I independently verified the implemented fix through manual browser testing on desktop and simulated mobile screen sizes.

| Test scenario | Result |
|---|---|
| CSS root cause analysis | Verified |
| Selector specificity improvement | Verified |
| Desktop search icon and placeholder alignment | Passed |
| Typed search text alignment | Passed |
| Mobile responsiveness | Passed |
| Search functionality through the UI | Passed |
| Other form inputs unaffected | Passed |

### Outcome

The search icon overlap was successfully resolved through a targeted CSS specificity fix.

Manual testing confirmed that the search icon, placeholder and typed text were correctly aligned on desktop and mobile layouts.

Search functionality remained operational, and other form inputs were unaffected.

The defect was resolved without modifying unrelated components or introducing observed regressions in the tested functionality.

### Evidence

- [Before the fix](search-overlap-before.png)
- [After the fix](search-overlap-after.png)
- [Mobile responsiveness verification](mobile_view.png)
---

## Activity 3: Dependency Security Analysis and Remediation

### Objective

Investigate and remediate critical dependency vulnerabilities reported by npm audit in the backend.

### Initial Findings

The backend dependency tree contained:

- Mongoose 8.24.15
- MongoDB Node.js driver 6.20.0
- Two critical severity vulnerability findings

The audit identified the following security advisories:

- [GHSA-qmhq-mh7j-xr7c](https://github.com/advisories/GHSA-qmhq-mh7j-xr7c)
- [GHSA-77w5-j825-v4qm](https://github.com/advisories/GHSA-77w5-j825-v4qm)
- [GHSA-c5cf-gf4q-92vj](https://github.com/advisories/GHSA-c5cf-gf4q-92vj)

npm recommended a major-version upgrade through `npm audit fix --force`.

### Code0's Contribution

Code0 reviewed the backend dependency configuration, database connection, Mongoose schema and controller operations for potential compatibility issues when upgrading to Mongoose 9.

It examined the existing database operations, schema validation features and query handling.

Code0 recommended upgrading Mongoose and performing regression testing to verify compatibility.

### Independent Evaluation

I independently verified the installed dependency versions using:

```bash
npm ls mongoose mongodb
```

I checked the Node.js engine requirements and dependencies of the proposed Mongoose version using:

```bash
npm view mongoose@9.13.6 engines dependencies
```

During this review, I identified limitations in Code0's recommendations:

- Code0 initially identified Mongoose 8.9.5 as the installed version. However, this was the minimum version declared in package.json, whereas the actual installed version was 8.24.15.
- Code0 recommended explicitly installing the MongoDB driver. This was unnecessary because Mongoose manages the driver as a transitive dependency.
- Code0's assumptions regarding strict query behaviour and the availability of patched Mongoose 8 releases were not treated as independently established facts.
- Compatibility could not be guaranteed through source analysis alone and required regression testing.

Rather than executing `npm audit fix --force`, I performed a controlled upgrade targeting only Mongoose.

### Implementation

Before upgrading, I executed the existing automated test suite to establish a baseline.

```bash
npm test
```

All 24 tests passed before the dependency upgrade.

The dependency upgrade was performed using:

```bash
npm install mongoose@9.13.6 --save-exact
```

The backend's minimum Node.js engine requirement was updated using:

```bash
npm pkg set "engines.node=>=20.19.0"
```

The installed Node.js version, 22.14.0, satisfies the updated requirement.

After the upgrade, I independently verified the dependency tree, security audit results and automated test results using:

```bash
npm ls mongoose mongodb
npm audit
npm test
```

### Verification Results

| Metric | Before upgrade | After upgrade |
|---|---|---|
| Mongoose version | 8.24.15 | 9.13.6 |
| MongoDB driver version | 6.20.0 | 7.9.1 |
| Critical vulnerabilities reported by npm | 2 | 0 |
| Automated tests passed | 24/24 | 24/24 |
| Automated test failures | 0 | 0 |

Additional verification:

- Dependency installation: Successful.
- Node.js compatibility: Verified.
- Backend npm audit: 0 vulnerabilities reported.
- Post-upgrade automated regression tests: 24/24 passed.
- MongoDB Atlas connectivity after upgrade: Successful.
- Live Create operation: Passed.
- Live Read operation: Passed.
- Live Update operation: Passed.
- Live Delete operation: Passed.

The regression tests also revealed deprecation warnings associated with the synchronous Mongoose validation API. These warnings were addressed separately in Activity 4.

### Outcome

The targeted dependency upgrade eliminated all vulnerabilities reported by the backend npm audit at the time of testing.

All 24 automated tests continued to pass after the major-version upgrade.

MongoDB Atlas connectivity and live CRUD operations were independently verified, confirming that the application continued to function correctly with the upgraded Mongoose and MongoDB driver versions.

No regressions were observed in the tested application functionality.

### Evidence

- [Post-upgrade security audit](security_audit_after.png)
- [Post-upgrade regression tests](regression-tests.png)

---

## Activity 4: Automated Test Modernization

### Objective

Eliminate deprecated Mongoose validation API usage identified during post-upgrade regression testing and improve the maintainability of the test suite.

**File modified:** `server/tests/validation.test.js`

### Problem Identified

Although all 24 automated tests passed after upgrading to Mongoose 9.13.6, repeated deprecation warnings indicated that `Document.prototype.validateSync()` would be removed in Mongoose 10.

The warnings did not cause immediate test failures but represented a future compatibility and maintainability concern.

### Code0's Contribution

Code0 analysed the backend and identified deprecated validation calls in `server/tests/validation.test.js`.

It implemented the following changes:

- Replaced synchronous validation calls with asynchronous `validate()` calls.
- Converted affected test callbacks to asynchronous functions.
- Used async/await and try/catch to handle validation errors.
- Preserved field-specific validation assertions and existing test scenarios.
- Restricted modifications to the affected test file.

### Independent Evaluation

I reviewed the distinction between synchronous validation errors and asynchronous promise rejections.

The original `validateSync()` method returns a validation error object when validation fails.

The asynchronous `validate()` method instead rejects its promise when validation fails.

| Behaviour | validateSync() | validate() |
|---|---|---|
| Execution | Synchronous | Asynchronous |
| Successful validation | Returns undefined | Promise resolves successfully |
| Failed validation | Returns a validation error object | Promise rejects with a validation error |
| Deprecation status in Mongoose 9 | Deprecated | Recommended |

Code0 initially treated asynchronous validation similarly to synchronous validation but subsequently corrected its implementation by explicitly handling rejected promises.

For example, the original validation pattern was:

```javascript
const err = doc.validateSync();
assert.ok(err?.errors.contactEmail);
```

The updated pattern is:

```javascript
let err = null;

try {
    await doc.validate();
} catch (e) {
    err = e;
}

assert.ok(err?.errors.contactEmail);
```

This preserves the field-specific validation assertion while using the recommended asynchronous API.

I also identified that Code0's claim that successful asynchronous validation resolves to true should not be relied upon. The important behaviour is whether validation resolves successfully or rejects with a validation error.

### Independent Verification

I independently executed the complete test suite using:

```bash
npm test
```

I also searched the backend source and test files for remaining deprecated method usages using PowerShell:

```powershell
Get-ChildItem -Path src,tests -Recurse -Filter *.js |
Select-String -Pattern 'validateSync'
```

The search returned no matches.

### Verification Results

| Metric | Before modernization | After modernization |
|---|---|---|
| Automated tests passed | 24/24 | 24/24 |
| Test suites | 3 | 3 |
| Failed tests | 0 | 0 |
| Skipped tests | 0 | 0 |
| Cancelled tests | 0 | 0 |
| validateSync() deprecation warnings | Present | None |
| Deprecated usages in searched JavaScript files | Present | None |

Existing validation scenarios retained:

- Required field validation.
- Whitespace-only input rejection.
- Application status validation.
- Email format validation and normalization.
- HTTP/HTTPS URL validation.
- Notes length constraints.
- Text field length constraints.
- Payload sanitization.
- Deadline parsing and calendar date validation.

### Outcome

The test suite was successfully modernized to use the recommended Mongoose validation API.

All 24 automated tests passed without deprecation warnings, and no remaining `validateSync()` usages were found in the searched backend JavaScript source and test files.

The modernization reduced future compatibility risks without requiring changes to application functionality or removing existing validation scenarios.

### Evidence

- [Before test modernization](regression-tests.png)
- [After test modernization](regression-tests-after.png)

---

## Summary of Code0-Assisted Development

| Activity | Development area | Verified outcome |
|---|---|---|
| Activity 1 | Architecture and requirements analysis | Modular MERN architecture with independently evaluated design decisions |
| Activity 2 | Frontend debugging | CSS overlap resolved; desktop and mobile verification passed |
| Activity 3 | Dependency security | Reported critical vulnerabilities reduced from 2 to 0; automated tests and live CRUD operations passed |
| Activity 4 | Automated test modernization | Deprecated validation API replaced; 24/24 tests passed without warnings |

All four Code0-assisted development activities were independently evaluated and verified through source code analysis, terminal commands, automated testing or manual application testing, as appropriate.

## Final Verification Summary

| Verification area | Result |
|---|---|
| Code0-assisted development activities | 4 completed |
| Automated backend tests | 24/24 passed |
| Automated test suites | 3 |
| Automated test failures | 0 |
| Backend dependency vulnerabilities reported by npm | 0 |
| Deprecated validateSync() usages in searched source and test files | 0 |
| Mongoose deprecation warnings in final test execution | 0 |
| MongoDB Atlas connectivity | Passed |
| Live Create operation | Passed |
| Live Read operation | Passed |
| Live Update operation | Passed |
| Live Delete operation | Passed |
| Desktop search input alignment | Passed |
| Mobile responsiveness | Passed |
| Search functionality through the UI | Passed |
| Other form inputs unaffected by CSS fix | Passed |

## Responsible AI-Assisted Development

Code0 was used as a development assistant rather than an unquestioned source of technical decisions.

Its recommendations were evaluated against application requirements, actual dependency versions, source code behaviour and independently executed tests.

Where recommendations were inaccurate, unnecessary or incomplete, they were corrected or refined before being incorporated into the project.

Examples of independent decision-making include:

- Refining the proposed application schema to support optional professor names, contact emails and deadlines.
- Permitting historical deadlines to support overdue application tracking.
- Understanding the CSS specificity conflict rather than applying an arbitrary styling override.
- Verifying installed dependency versions independently instead of relying on the version range declared in package.json.
- Avoiding unnecessary direct installation of the MongoDB driver.
- Performing a targeted Mongoose upgrade instead of executing a forced dependency upgrade.
- Independently identifying deprecation warnings during regression testing.
- Reviewing asynchronous validation behaviour and verifying that existing validation scenarios remained operational.

This approach ensured that AI-assisted development supported software quality, maintainability, security and technical understanding while preserving developer responsibility for the final implementation.

## Testing Limitations

The automated backend test suite uses a mocked database layer for API testing and does not constitute a comprehensive automated integration test suite against MongoDB Atlas.

To supplement automated testing, live database connectivity and CRUD operations were manually verified against MongoDB Atlas.

Frontend search functionality, input alignment and responsive layouts were also manually tested.

The application is designed as a single-user research internship tracker and does not currently implement authentication or multi-user access control.

A clean npm audit indicates that no known vulnerabilities were reported for the audited dependency tree at the time of execution. It does not guarantee that the entire application is free of security vulnerabilities.

The testing performed establishes confidence in the tested functionality but does not constitute exhaustive security, performance or cross-browser testing.

## Evidence Files

The following screenshots document the development and verification activities:

| File | Description |
|---|---|
| `search-overlap-before.png` | Search icon overlap before the CSS fix |
| `search-overlap-after.png` | Search input appearance after the CSS fix |
| `security-audit-after.png` | Updated dependency versions and zero reported vulnerabilities |
| `regression-tests.png` | Successful regression tests after the dependency upgrade, before test modernization |
| `regression-tests-after.png` | Final successful regression tests without deprecated validation API warnings |

## Conclusion

Code0 contributed to four distinct areas of ResearchTrack's development lifecycle: architecture analysis, frontend debugging, dependency security remediation and automated test modernization.

Each activity involved independent evaluation of AI-generated recommendations and verification of the resulting changes.

The final backend test suite contains 24 passing tests, the audited backend dependency tree reports zero known vulnerabilities, the deprecated validation API usage has been eliminated from the searched source and test files, and live database operations have been successfully verified.

These activities demonstrate the practical use of AI-assisted development while maintaining technical understanding, independent judgment and responsibility for software quality.