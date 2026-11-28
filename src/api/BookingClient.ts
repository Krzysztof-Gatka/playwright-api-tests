import type { APIRequestContext, APIResponse } from '@playwright/test';
import { AuthClient, credentials } from './AuthClient';

/** How a write request authenticates: cookie token, HTTP Basic, or nothing. */
export type Auth = { token: string } | { basic: true } | undefined;

function authHeaders(auth: Auth): Record<string, string> {
  if (!auth) return {};
  if ('token' in auth) return { Cookie: `token=${auth.token}` };
  const encoded = Buffer.from(`${credentials.username}:${credentials.password}`).toString('base64');
  return { Authorization: `Basic ${encoded}` };
}

export class BookingClient {
  /** Every booking created through this client is deleted after the test. */
  private readonly createdIds = new Set<number>();

  constructor(private readonly request: APIRequestContext) {}

  list(params?: Record<string, string>): Promise<APIResponse> {
    return this.request.get('/booking', { params });
  }

  get(id: number | string): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }

  async create(data: unknown): Promise<APIResponse> {
    const res = await this.request.post('/booking', { data });
    if (res.ok()) {
      const body = await res.json();
      if (typeof body.bookingid === 'number') this.createdIds.add(body.bookingid);
    }
    return res;
  }

  /** Creates a booking for test setup and returns its id; fails loudly if setup breaks. */
  async createId(data: unknown): Promise<number> {
    const res = await this.create(data);
    if (!res.ok()) throw new Error(`Test setup failed: POST /booking returned ${res.status()}`);
    return (await res.json()).bookingid;
  }

  update(id: number, data: unknown, auth?: Auth): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data, headers: authHeaders(auth) });
  }

  partialUpdate(id: number, data: unknown, auth?: Auth): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data, headers: authHeaders(auth) });
  }

  delete(id: number | string, auth?: Auth): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: authHeaders(auth) });
  }

  async cleanup(): Promise<void> {
    if (this.createdIds.size === 0) return;
    const token = await new AuthClient(this.request).getToken();
    // Ids the test already deleted just return an error status, which is fine here.
    await Promise.all([...this.createdIds].map((id) => this.delete(id, { token })));
  }
}
