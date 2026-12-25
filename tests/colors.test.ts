import { expect, test } from 'vitest';
import { labSlots } from '@/lib/colors';
test('every lab in a chart gets its own color, known labs keep theirs', () => {
  const s = labSlots(['minimax', 'google', 'microsoft-ai', 'anthropic']);
  expect(s.google).toBe(1);
  expect(s.anthropic).toBe(2);
  expect(new Set(Object.values(s)).size).toBe(4);
  expect(labSlots(['google', 'microsoft-ai', 'minimax', 'anthropic'])).toEqual(s);
});
