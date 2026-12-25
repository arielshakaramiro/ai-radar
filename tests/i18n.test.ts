import { expect, test } from 'vitest';
import { dict } from '@/lib/i18n';
test('every key has en and id', () => {
  for (const [k, v] of Object.entries(dict)) expect(v.en && v.id, k).toBeTruthy();
});
