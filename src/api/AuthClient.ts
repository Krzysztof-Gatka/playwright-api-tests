import type { APIRequestContext, APIResponse } from '@playwright/test';

/** Public demo credentials documented by Restful Booker; can be overridden via env. */
export const credentials = {
  username: process.env.API_USERNAME ?? 'admin',
  password: process.env.API_PASSWORD ?? 'password123',
};

export class AuthClient {
  constructor(private readonly request: APIRequestContext) {}

  createToken(body: Record<string, unknown>): Promise<APIResponse> {
    return this.request.post('/auth', { data: body });
  }

  async getToken(): Promise<string> {
    const res = await this.createToken(credentials);
    const body = await res.json();
    if (!res.ok() || typeof body.token !== 'string') {
      throw new Error(`Could not get auth token: ${res.status()} ${JSON.stringify(body)}`);
    }
    return body.token;
  }
}
