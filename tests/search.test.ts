import { expect, test } from 'vitest';
import { search, toDocs, type Doc } from '@/lib/search';
const d = (title: string, text = ''): Doc => ({ kind: 'paper', title, text, url: 'https://a.co/' + title });
const docs = [d('Other', 'agent memory'), d('Agent Memory'), d('Agent only')];
test('every word must match and titles rank first', () =>
  expect(search(docs, 'MEMORY agent').map((x) => x.title)).toEqual(['Agent Memory', 'Other']));
test('empty query returns nothing', () => expect(search(docs, '  ')).toEqual([]));
test('respects limit', () => expect(search(docs, 'agent', 1)).toHaveLength(1));
test('a repo seen on several days appears once, with its latest description', () => {
  const r = { repo: 'o/r', description: 'old', language: '', stars: 1, starsToday: 1, topics: [], isAi: true, date: '2026-01-01', rank: 1, url: 'https://github.com/o/r' };
  const out = toDocs([], [], [r, { ...r, date: '2026-01-03', description: 'new' }, { ...r, date: '2026-01-02' }]);
  expect(out).toHaveLength(1);
  expect(out[0].text).toContain('new');
});
test('a model listed in two categories appears once', () => {
  const m = { id: 'a/x', author: 'a', task: '', library: '', paramsB: null, license: '', category: 'vision' as const, languages: [], createdAt: '', firstSeen: '', likes: 1, downloads: 1, url: 'https://huggingface.co/a/x' };
  expect(toDocs([], [m, { ...m, category: 'llm-indonesia' as const }], [])).toHaveLength(1);
});
