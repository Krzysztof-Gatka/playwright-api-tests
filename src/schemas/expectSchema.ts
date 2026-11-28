import { expect } from '@playwright/test';
import { z } from 'zod';

/** Asserts that `data` matches `schema`; on failure the message lists the wrong fields. */
export function expectSchema<T extends z.ZodType>(schema: T, data: unknown): z.infer<T> {
  const result = schema.safeParse(data);
  expect(result.success, result.success ? '' : z.prettifyError(result.error)).toBe(true);
  return result.data as z.infer<T>;
}
