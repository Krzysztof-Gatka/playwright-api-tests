import { test, expect, knownBug } from '../src/fixtures';
import { credentials } from '../src/api/AuthClient';
import { tokenResponseSchema } from '../src/schemas/booking.schema';
import { expectSchema } from '../src/schemas/expectSchema';

test.describe('POST /auth', () => {
  test('AUTH-01 valid credentials return a token', { tag: ['@smoke', '@regression'] }, async ({ auth }) => {
    const res = await auth.createToken(credentials);

    expect(res.status()).toBe(200);
    expectSchema(tokenResponseSchema, await res.json());
  });

  const invalidCredentials = [
    { name: 'wrong password', body: { username: credentials.username, password: 'wrong-password' } },
    { name: 'unknown user', body: { username: 'no-such-user', password: credentials.password } },
    { name: 'empty body', body: {} },
  ];

  for (const { name, body } of invalidCredentials) {
    test(`AUTH-02 ${name} does not return a token`, { tag: ['@regression'] }, async ({ auth }) => {
      const res = await auth.createToken(body);
      const json = await res.json();

      expect(json).not.toHaveProperty('token');
      expect(json.reason).toBe('Bad credentials');
    });
  }

  test('AUTH-03 invalid credentials return 401 Unauthorized', { tag: ['@regression'] }, async ({ auth }) => {
    knownBug('BUG-01', 'POST /auth returns 200 OK for bad credentials');

    const res = await auth.createToken({ username: credentials.username, password: 'wrong-password' });

    expect(res.status()).toBe(401);
  });
});
