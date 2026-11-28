import { test as base, expect } from '@playwright/test';
import { AuthClient } from './api/AuthClient';
import { BookingClient } from './api/BookingClient';

type Fixtures = {
  auth: AuthClient;
  bookings: BookingClient;
  token: string;
};

export const test = base.extend<Fixtures>({
  auth: async ({ request }, use) => {
    await use(new AuthClient(request));
  },
  token: async ({ auth }, use) => {
    await use(await auth.getToken());
  },
  bookings: async ({ request }, use) => {
    const client = new BookingClient(request);
    await use(client);
    await client.cleanup();
  },
});

/**
 * Marks the current test as hitting a known, documented defect (see docs/bug-reports.md).
 * The test still asserts the *correct* behaviour, so it is reported as "expected to fail".
 * Once the API is fixed, Playwright reports it as unexpectedly passing and the marker can go.
 */
export function knownBug(id: string, summary: string): void {
  test.info().annotations.push({ type: 'known bug', description: `${id}: ${summary}` });
  test.fail();
}

export { expect };
