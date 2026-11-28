import type { Booking } from '../schemas/booking.schema';

let counter = 0;

function dateFromToday(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Builds a valid booking. Every call gets a unique lastname, so tests running
 * in parallel against the shared public API never collide with each other.
 */
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  const unique = `${Date.now().toString(36)}${(counter++).toString(36)}`;
  return {
    firstname: 'Test',
    lastname: `QA${unique}`,
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: dateFromToday(30), checkout: dateFromToday(34) },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
