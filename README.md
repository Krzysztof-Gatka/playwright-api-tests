# Playwright API tests (TypeScript)

![API tests](https://github.com/Krzysztof-Gatka/playwright-api-tests/actions/workflows/api-tests.yml/badge.svg)

An automated REST API test suite for [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html), a public demo hotel-booking API. It is built with **Playwright Test** and **TypeScript** and runs in **CI (GitHub Actions)**, with an example **Jenkins** pipeline.

I built it as a learning project while moving from frontend development into QA. As a frontend developer I tested every endpoint I integrated by hand in Postman and Swagger. This repo is the next step: the same kind of checks, designed as test cases and automated.

## What is in it
- **30 automated tests** covering auth, CRUD, authorization, search and input validation. See the [test case list](docs/test-cases.md).
- **8 documented defects** found in the API, written up as [bug reports](docs/bug-reports.md) with steps, expected and actual result, and severity.
- **Response schema validation** with [zod](https://zod.dev). A strict schema also catches unexpected extra fields.
- **Isolated test data.** Every test creates its own booking with a unique name and deletes it afterwards, so tests run in parallel against a shared public environment.
- **Known bugs stay visible.** A test linked to a defect still asserts the *correct* behaviour and runs as an expected failure. When the bug is fixed, Playwright reports the test as unexpectedly passing.
- **Tags:** `@smoke` and `@regression`.
- **Reports:** HTML, plus JUnit XML that Jenkins can read and Xray can import.

## Project structure
```
src/
  api/          AuthClient, BookingClient: thin API layer, auth headers, automatic cleanup
  data/         bookingFactory: valid test data with unique names, overridable per test
  schemas/      zod response schemas + expectSchema() helper
  fixtures.ts   Playwright fixtures (auth, token, bookings) + knownBug() marker
tests/          *.spec.ts grouped by area
docs/           test-cases.md, bug-reports.md
.github/        GitHub Actions workflow
Jenkinsfile     example Jenkins pipeline (smoke / regression / all)
```

## Running
```bash
npm ci
npm test                 # full suite
npm run test:smoke       # smoke only
npm run report           # open the HTML report
npm run typecheck
```
No browsers are needed: these are API-only tests that use Playwright's `request` context.

Configuration (optional env vars): `BASE_URL`, `API_USERNAME`, `API_PASSWORD`. The defaults are the API's public demo values.

## Example
```ts
test('BKG-05 partial update (PATCH) changes only the given field', async ({ bookings, token }) => {
  const input = buildBooking();
  const id = await bookings.createId(input);

  const res = await bookings.partialUpdate(id, { totalprice: 999 }, { token });

  expect(res.status()).toBe(200);
  expect(await res.json()).toEqual({ ...input, totalprice: 999 });
});
```
