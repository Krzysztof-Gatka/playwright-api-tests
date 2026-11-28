import { test, expect } from '../src/fixtures';
import type { Auth, BookingClient } from '../src/api/BookingClient';
import { buildBooking } from '../src/data/bookingFactory';

type WriteCall = (bookings: BookingClient, id: number, auth: Auth) => ReturnType<BookingClient['delete']>;

const writeOperations: { name: string; call: WriteCall }[] = [
  { name: 'PUT', call: (b, id, auth) => b.update(id, buildBooking({ firstname: 'Hacker' }), auth) },
  { name: 'PATCH', call: (b, id, auth) => b.partialUpdate(id, { firstname: 'Hacker' }, auth) },
  { name: 'DELETE', call: (b, id, auth) => b.delete(id, auth) },
];

const missingOrBadAuth: { name: string; auth: Auth }[] = [
  { name: 'no token', auth: undefined },
  { name: 'invalid token', auth: { token: 'not-a-real-token' } },
];

test.describe('Write operations require authorization', () => {
  for (const op of writeOperations) {
    for (const variant of missingOrBadAuth) {
      test(`AUTHZ-01 ${op.name} with ${variant.name} is rejected and data is unchanged`, { tag: ['@regression'] }, async ({ bookings }) => {
        const input = buildBooking();
        const id = await bookings.createId(input);

        const res = await op.call(bookings, id, variant.auth);

        expect(res.status()).toBe(403);
        const after = await bookings.get(id);
        expect(after.status()).toBe(200);
        expect(await after.json()).toEqual(input);
      });
    }
  }
});
