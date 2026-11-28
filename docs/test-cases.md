# Test cases

System under test: [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html), a public demo hotel-booking REST API.

**Approach**
- **Risk first.** Creating and changing bookings, and authorization of write operations, are covered first and most deeply.
- **Positive, negative and boundary cases** for every endpoint.
- **Data-driven** where one rule applies to many inputs (authorization × HTTP method, invalid payloads).
- **Each test is independent.** It creates its own data with a unique name and deletes it afterwards, so tests can run in parallel against a shared environment.
- **Known defects stay visible.** A test asserts the *correct* behaviour and is linked to a bug report (see [bug-reports.md](bug-reports.md)). It is reported as an expected failure until the API is fixed.

Tags: `@smoke` is a quick check that the main flows work. `@regression` is the full suite.

| ID | Area | Test case | Expected result | Priority | Tags | Status |
|---|---|---|---|---|---|---|
| HC-01 | Health | `GET /ping` | 201 | High | smoke | ✅ |
| AUTH-01 | Auth | Valid credentials | 200, body `{ token }` | High | smoke, regression | ✅ |
| AUTH-02 | Auth | Wrong password / unknown user / empty body (3 cases) | no token, `reason: "Bad credentials"` | High | regression | ✅ |
| AUTH-03 | Auth | Invalid credentials: status code | 401 Unauthorized | Medium | regression | 🐞 BUG-01 |
| BKG-01 | Create | Create valid booking | 200, response matches schema and echoes input | High | smoke, regression | ✅ |
| BKG-02 | Read | Read created booking by id | 200, same data as created | High | smoke, regression | ✅ |
| BKG-03 | Create | Optional `additionalneeds` omitted | 200, booking created without the field | Medium | regression | ✅ |
| BKG-04 | Update | Full update (PUT) with token | 200, all fields replaced and persisted | High | regression | ✅ |
| BKG-05 | Update | Partial update (PATCH) with token | 200, only the given field changes | High | regression | ✅ |
| BKG-06 | Update | PATCH with HTTP Basic auth | 200, field changed | Medium | regression | ✅ |
| BKG-07 | Delete | Delete with token | success, then `GET` returns 404 | High | smoke, regression | ✅ |
| BKG-08 | Delete | Delete: status code | 200 or 204 | Low | regression | 🐞 BUG-07 |
| BKG-09 | Read | Read non-existent id (`999999999`, `abc`) | 404 | Medium | regression | ✅ |
| BKG-10 | Delete | Delete non-existent id | 404 | Low | regression | 🐞 BUG-08 |
| AUTHZ-01 | Authorization | PUT / PATCH / DELETE × no token / invalid token (6 cases) | 403, booking unchanged | High | regression | ✅ |
| SRCH-01 | Search | List all bookings | 200, list of `{ bookingid }`, includes new booking | Medium | smoke, regression | ✅ |
| SRCH-02 | Search | Filter by first + last name | exactly the one matching id | Medium | regression | ✅ |
| SRCH-03 | Search | Filter with no matches | 200, `[]` | Low | regression | ✅ |
| VAL-01 | Validation | Missing required fields | 400 | High | regression | 🐞 BUG-02 |
| VAL-02 | Validation | Negative `totalprice` | 400 | High | regression | 🐞 BUG-03 |
| VAL-03 | Validation | `checkout` before `checkin` | 400 | High | regression | 🐞 BUG-04 |
| VAL-04 | Validation | `totalprice` as text | 400 | Medium | regression | 🐞 BUG-05 |
| VAL-05 | Validation | Invalid date format | 400 | Medium | regression | 🐞 BUG-06 |

**Result:** 30 automated tests. 22 pass and 8 are expected failures, each linked to a documented defect.

**Not covered yet / ideas:** response time thresholds, XML content negotiation (`Accept: application/xml`), token expiry, concurrent updates of the same booking, and filtering by `checkin` / `checkout` dates.
