import { expect, test } from 'vitest';
import { latestPerRepo, weeklyCounts } from '@/lib/trends';
const r = { repo: 'o/r', description: '', language: 'Python', stars: 1, starsToday: 1, topics: ['rag'], isAi: true, date: '2026-12-21', rank: 1, url: '' };
test('same repo on three days of a week counts once', () =>
  expect(weeklyCounts([r, { ...r, date: '2026-12-22' }, { ...r, date: '2026-12-23' }], 'topics', 4)).toEqual([{ date: '2026-12-21', rag: 1 }]));
test('non-AI repos are ignored', () => expect(weeklyCounts([{ ...r, isAi: false }], 'language', 4)).toEqual([]));
test('a name absent in one week is 0', () =>
  expect(weeklyCounts([r, { ...r, date: '2026-12-28', topics: ['mcp'] }, { ...r, date: '2027-01-03', topics: ['mcp'] }], 'topics', 4)[0]).toEqual({ date: '2026-12-21', rag: 1, mcp: 0 }));
test('the week still in progress is left out', () =>
  expect(weeklyCounts([r, { ...r, date: '2026-12-27' }, { ...r, date: '2026-12-31', isAi: false }, { ...r, date: '2026-12-29' }], 'topics', 4))
    .toEqual([{ date: '2026-12-21', rag: 1 }]));
test('latestPerRepo keeps the newest row and counts days', () =>
  expect(latestPerRepo([r, { ...r, date: '2026-12-23', stars: 9 }])).toEqual([{ ...r, date: '2026-12-23', stars: 9, days: 2 }]));
