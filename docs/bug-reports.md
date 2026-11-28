# Bug reports

Defects found in [Restful Booker](https://restful-booker.herokuapp.com) while designing and running this suite. The API is a demo with intentional bugs, but every report below is reproducible and written the way I would file it in Jira.

**Environment:** `https://restful-booker.herokuapp.com`, tested 2026-11-28. Requests sent with `Content-Type: application/json` and `Accept: application/json`.

---

## BUG-01: `POST /auth` returns 200 OK for invalid credentials
**Severity:** Medium · **Test:** AUTH-03

**Steps**
1. `POST /auth` with body `{ "username": "admin", "password": "wrong-password" }`

**Expected:** `401 Unauthorized`.
**Actual:** `200 OK` with body `{ "reason": "Bad credentials" }`.
**Impact:** Clients and monitoring that check only the status code treat a failed login as a success.

---

## BUG-02: Missing required fields cause 500 Internal Server Error
**Severity:** High · **Test:** VAL-01

**Steps**
1. `POST /booking` with body `{ "firstname": "Test" }`

**Expected:** `400 Bad Request` with a message naming the missing fields.
**Actual:** `500 Internal Server Error`, plain-text body `Internal Server Error`.
**Impact:** Client input errors look like server failures. The server does not validate input before processing it.

---

## BUG-03: Negative `totalprice` is accepted
**Severity:** High · **Test:** VAL-02

**Steps**
1. `POST /booking` with a valid booking where `"totalprice": -50`

**Expected:** `400 Bad Request`.
**Actual:** `200 OK`. The booking is saved with `totalprice: -50`.
**Impact:** Invalid financial data is persisted.

---

## BUG-04: Checkout date before checkin date is accepted
**Severity:** High · **Test:** VAL-03

**Steps**
1. `POST /booking` with `"bookingdates": { "checkin": "2026-12-10", "checkout": "2026-12-01" }`

**Expected:** `400 Bad Request`.
**Actual:** `200 OK`. The booking is saved with an impossible date range.
**Impact:** A business rule is not enforced, which breaks availability and invoicing logic downstream.

---

## BUG-05: Non-numeric `totalprice` is silently stored as `null`
**Severity:** Medium · **Test:** VAL-04

**Steps**
1. `POST /booking` with a valid booking where `"totalprice": "abc"`

**Expected:** `400 Bad Request`.
**Actual:** `200 OK`. The response and stored booking contain `"totalprice": null`.
**Impact:** Silent data loss. The client believes the booking was saved correctly.

---

## BUG-06: Invalid date is stored as `"0NaN-aN-aN"`
**Severity:** Medium · **Test:** VAL-05

**Steps**
1. `POST /booking` with `"checkin": "not-a-date"`

**Expected:** `400 Bad Request`.
**Actual:** `200 OK`. The booking is saved with `"checkin": "0NaN-aN-aN"`.
**Impact:** Corrupted data that breaks any consumer parsing dates.

---

## BUG-07: `DELETE /booking/{id}` returns 201 Created
**Severity:** Low · **Test:** BKG-08

**Steps**
1. Create a booking, get a token from `POST /auth`
2. `DELETE /booking/{id}` with header `Cookie: token=<token>`

**Expected:** `200 OK` or `204 No Content`.
**Actual:** `201 Created`. The booking is deleted correctly.
**Impact:** Misleading status code. `201` means a resource was created.

---

## BUG-08: Deleting a non-existent booking returns 405 Method Not Allowed
**Severity:** Low · **Test:** BKG-10

**Steps**
1. `DELETE /booking/999999999` with a valid token

**Expected:** `404 Not Found`.
**Actual:** `405 Method Not Allowed`.
**Impact:** Clients cannot tell "already deleted" apart from "operation not supported".

---

### Observation (not filed as a bug)
Write requests without a token, or with an invalid one, return `403 Forbidden`. Strictly by HTTP semantics, a missing or invalid credential is `401 Unauthorized`. This would be worth confirming with the API owner before filing.
