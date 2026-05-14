# Security Test Report

Date: 2026-05-14

## Scope

This report covers the security regression tests added after fixing the `403` responses on dashboard data endpoints:

- `GET /api/projects`
- `GET /api/materials`
- `GET /api/materials/low-stock`
- `GET /api/budgets`
- `GET /api/expenses`
- selected protected write endpoints for projects, materials, and budgets
- CORS preflight handling for the configured frontend origin

The tests are implemented in:

- `backend/src/test/java/com/auca/backend/config/SecurityConfigTests.java`

## What Was Tested

| Area | Scenario | Expected Result | Status |
| --- | --- | --- | --- |
| Authentication | Anonymous users request dashboard read endpoints | `401 Unauthorized` | Passed |
| Dashboard reads | Authenticated `ENGINEER` reads projects, materials, low-stock materials, budgets, and expenses | `200 OK` | Passed |
| Project authorization | `ENGINEER` attempts to create a project | `403 Forbidden` | Passed |
| Project authorization | `LEADER` creates a project | `201 Created` | Passed |
| Material authorization | `ACCOUNTANT` attempts to create a material | `403 Forbidden` | Passed |
| Material authorization | `ENGINEER` creates a material | `201 Created` | Passed |
| Budget authorization | `ENGINEER` reads budgets | `200 OK` | Passed |
| Budget authorization | `ENGINEER` attempts to update a budget allocation | `403 Forbidden` | Passed |
| Budget authorization | `ACCOUNTANT` updates a budget allocation | `200 OK` | Passed |
| CORS | Frontend origin sends preflight request to API | `200 OK` with allowed origin header | Passed |
| Application startup | Full Spring context loads with test database | Context loads | Passed |

## Implementation Notes

The new tests use `MockMvc` with the real Spring Security filter chain. Business services are mocked so the tests focus on HTTP security behavior rather than database state.

The test context uses an in-memory H2 database and disables Flyway migrations, matching the existing test style in `BackendApplicationTests`.

## Commands Run

Backend:

```bash
mvn clean test
```

Result:

```text
Tests run: 10, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

Frontend:

```bash
npm.cmd run build
```

Result:

```text
vite build completed successfully
```

The frontend currently has no test runner configured in `package.json`, so no frontend unit tests were added in this pass.

## Failures Found And Fixed

No test failures occurred after the security test suite was added.

Earlier security behavior was already corrected before these tests were added:

- Authenticated dashboard reads are allowed across projects, materials, budgets, and expenses.
- Write endpoints remain role-protected.
- Missing authentication now returns `401`.
- Forbidden role access returns `403`.
- Invalid JWTs return `401`.
- CORS preflight requests are explicitly permitted.

## Residual Risks And Recommendations

The current suite protects the main regression that caused the browser `403` errors. Recommended next steps:

- Add integration tests for real login and JWT-based requests using demo users.
- Add service-layer tests for project, material, budget, and expense business rules.
- Add frontend tests after introducing a test runner such as Vitest and React Testing Library.
- Consider returning JSON API error bodies for security failures instead of servlet default error responses, so frontend error handling can be more consistent.
- Add CI automation to run `mvn clean test` and `npm.cmd run build` on every pull request.
