import { expect, test } from 'vitest';
import { isStale } from '@/lib/freshness';
test('3 days is fresh, 4 days is stale', () => {
  expect(isStale('2026-12-22', new Date('2026-12-25T23:00:00Z'), 3)).toBe(false);
  expect(isStale('2026-12-21', new Date('2026-12-25T01:00:00Z'), 3)).toBe(true);
});
