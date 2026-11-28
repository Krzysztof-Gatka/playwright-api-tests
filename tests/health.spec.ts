import { test, expect } from '../src/fixtures';

test('HC-01 API health check responds', { tag: ['@smoke'] }, async ({ request }) => {
  const res = await request.get('/ping');

  // Restful Booker documents 201 as the health-check status.
  expect(res.status()).toBe(201);
});
