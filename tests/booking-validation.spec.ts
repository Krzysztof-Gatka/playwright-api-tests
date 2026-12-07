import { test, expect, knownBug } from '../src/fixtures';
import { buildBooking } from '../src/data/bookingFactory';

/**
 * Negative tests: the API should reject invalid input with 400 Bad Request.
 * Each case documents what a correct API should do; the ones the demo API
 * currently gets wrong are linked to a bug report in docs/bug-reports.md.
 */
const invalidBookings: { id: string; name: string; data: () => unknown; bug: [string, string]; bugStatus: number }[] = [
  {
    id: 'VAL-01',
    name: 'missing required fields',
    data: () => ({ firstname: 'Test' }),
    bug: ['BUG-02', 'missing required fields cause 500 Internal Server Error'],
    bugStatus: 500,
  },
  {
    id: 'VAL-02',
    name: 'negative total price',
    data: () => buildBooking({ totalprice: -50 }),
    bug: ['BUG-03', 'negative totalprice is accepted'],
    bugStatus: 200,
  },
  {
    id: 'VAL-03',
    name: 'checkout date before checkin date',
    data: () => {
      const b = buildBooking();
      return { ...b, bookingdates: { checkin: b.bookingdates.checkout, checkout: b.bookingdates.checkin } };
    },
    bug: ['BUG-04', 'checkout before checkin is accepted'],
    bugStatus: 200,
  },
  {
    id: 'VAL-04',
    name: 'total price as text',
    data: () => ({ ...buildBooking(), totalprice: 'abc' }),
    bug: ['BUG-05', 'non-numeric totalprice is accepted and stored as null'],
    bugStatus: 200,
  },
  {
    id: 'VAL-05',
    name: 'invalid date format',
    data: () => {
      const b = buildBooking();
      return { ...b, bookingdates: { ...b.bookingdates, checkin: 'not-a-date' } };
    },
    bug: ['BUG-06', 'invalid date is accepted and stored as "0NaN-aN-aN"'],
    bugStatus: 200,
  },
];

test.describe('POST /booking input validation', () => {
  const expectedErrorStatus = 400;
  for (const c of invalidBookings) {
    test(`${c.id} ${c.name} is rejected with ${expectedErrorStatus}`, { tag: ['@regression'] }, async ({ bookings }) => {
      const res = await bookings.create(c.data());
      if (res.status() === c.bugStatus || res.status() === expectedErrorStatus) {
        knownBug(...c.bug);
      }
      expect(res.status()).toBe(expectedErrorStatus);
    });
  }
});
