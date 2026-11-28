import { test, expect, knownBug } from '../src/fixtures';
import { buildBooking } from '../src/data/bookingFactory';
import { bookingSchema, createBookingResponseSchema } from '../src/schemas/booking.schema';
import { expectSchema } from '../src/schemas/expectSchema';

test.describe('Booking CRUD', () => {
  test('BKG-01 create a booking', { tag: ['@smoke', '@regression'] }, async ({ bookings }) => {
    const input = buildBooking();

    const res = await bookings.create(input);

    expect(res.status()).toBe(200);
    const body = expectSchema(createBookingResponseSchema, await res.json());
    expect(body.booking).toEqual(input);
  });

  test('BKG-02 created booking can be read back by id', { tag: ['@smoke', '@regression'] }, async ({ bookings }) => {
    const input = buildBooking();
    const id = await bookings.createId(input);

    const res = await bookings.get(id);

    expect(res.status()).toBe(200);
    expect(expectSchema(bookingSchema, await res.json())).toEqual(input);
  });

  test('BKG-03 booking without the optional additionalneeds field is accepted', { tag: ['@regression'] }, async ({ bookings }) => {
    const { additionalneeds: _omitted, ...input } = buildBooking();

    const res = await bookings.create(input);

    expect(res.status()).toBe(200);
    expect((await res.json()).booking).toEqual(input);
  });

  test('BKG-04 full update (PUT) replaces all fields', { tag: ['@regression'] }, async ({ bookings, token }) => {
    const id = await bookings.createId(buildBooking());
    const changed = buildBooking({ firstname: 'Anna', totalprice: 420, depositpaid: false, additionalneeds: 'Late checkout' });

    const res = await bookings.update(id, changed, { token });

    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual(changed);
    expect(await (await bookings.get(id)).json()).toEqual(changed);
  });

  test('BKG-05 partial update (PATCH) changes only the given field', { tag: ['@regression'] }, async ({ bookings, token }) => {
    const input = buildBooking();
    const id = await bookings.createId(input);

    const res = await bookings.partialUpdate(id, { totalprice: 999 }, { token });

    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ ...input, totalprice: 999 });
  });

  test('BKG-06 partial update works with HTTP Basic auth', { tag: ['@regression'] }, async ({ bookings }) => {
    const input = buildBooking();
    const id = await bookings.createId(input);

    const res = await bookings.partialUpdate(id, { depositpaid: false }, { basic: true });

    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ ...input, depositpaid: false });
  });

  test('BKG-07 deleted booking is no longer available', { tag: ['@smoke', '@regression'] }, async ({ bookings, token }) => {
    const id = await bookings.createId(buildBooking());

    const res = await bookings.delete(id, { token });

    expect(res.ok()).toBe(true);
    expect((await bookings.get(id)).status()).toBe(404);
  });

  test('BKG-08 delete returns 200 OK or 204 No Content', { tag: ['@regression'] }, async ({ bookings, token }) => {
    knownBug('BUG-07', 'DELETE /booking/{id} returns 201 Created');
    const id = await bookings.createId(buildBooking());

    const res = await bookings.delete(id, { token });

    expect([200, 204]).toContain(res.status());
  });

  test('BKG-09 reading a non-existent booking returns 404', { tag: ['@regression'] }, async ({ bookings }) => {
    for (const id of ['999999999', 'abc']) {
      expect((await bookings.get(id)).status(), `GET /booking/${id}`).toBe(404);
    }
  });

  test('BKG-10 deleting a non-existent booking returns 404', { tag: ['@regression'] }, async ({ bookings, token }) => {
    knownBug('BUG-08', 'DELETE of a non-existent booking returns 405 Method Not Allowed');

    const res = await bookings.delete(999999999, { token });

    expect(res.status()).toBe(404);
  });
});
