import { test, expect } from '../src/fixtures';
import { buildBooking } from '../src/data/bookingFactory';
import { bookingIdListSchema } from '../src/schemas/booking.schema';
import { expectSchema } from '../src/schemas/expectSchema';

test.describe('GET /booking (search)', () => {
  test('SRCH-01 list returns booking ids including a new booking', { tag: ['@smoke', '@regression'] }, async ({ bookings }) => {
    const id = await bookings.createId(buildBooking());

    const res = await bookings.list();

    expect(res.status()).toBe(200);
    const list = expectSchema(bookingIdListSchema, await res.json());
    expect(list.map((b) => b.bookingid)).toContain(id);
  });

  test('SRCH-02 filter by first and last name returns exactly the matching booking', { tag: ['@regression'] }, async ({ bookings }) => {
    const input = buildBooking();
    const id = await bookings.createId(input);

    const res = await bookings.list({ firstname: input.firstname, lastname: input.lastname });

    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual([{ bookingid: id }]);
  });

  test('SRCH-03 filter with no matches returns an empty list', { tag: ['@regression'] }, async ({ bookings }) => {
    const res = await bookings.list({ firstname: 'Nobody', lastname: `NoMatch${Date.now()}` });

    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual([]);
  });
});
