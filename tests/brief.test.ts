import { describe, expect, test } from 'vitest';
import { buildFacts, type BriefData } from '@/lib/brief/facts';
import { templateBrief } from '@/lib/brief/template';
import { validateDraft } from '@/lib/brief/validate';
import { previousIsoWeek } from '@/lib/brief/week';

const paper = (id: string, date: string, score: number) => ({ id, date, title: `Paper ${id}`, authors: [], categories: [], published: date, score, url: `https://arxiv.org/abs/${id}`, summary: { en: { tldr: 'About agents.', why: '' } } });
const repo = (name: string, date: string, starsToday: number) => ({ repo: name, description: 'd', language: 'Py', stars: 1, starsToday, topics: [], isAi: true, date, rank: 1, url: `https://github.com/${name}` });
const standing = (date: string, model: string, rank: number) => ({ date, arena: 'text' as const, model, org: 'o', open: false, rating: 1500 - rank, votes: 1, rank });
const week = { id: '2026-W52', from: '2026-12-21', to: '2026-12-27' };
const data: BriefData = {
  papers: [paper('1', '2026-12-22', 5), paper('2', '2026-12-10', 99)],
  models: [],
  repos: [repo('o/r', '2026-12-21', 10), repo('o/r', '2026-12-22', 20)],
  standings: [standing('2026-12-18', 'old', 1), standing('2026-12-24', 'new', 1), standing('2026-12-24', 'old', 2)],
};
const facts = buildFacts(data, week);
const section = (over = {}) => ({ title: { en: 'Agents', id: 'Agent' }, body: { en: 'Agent work led the week.', id: 'Riset agent memimpin minggu ini.' }, refs: ['p:1'], ...over });
const draft = (...s: object[]) => JSON.stringify({ sections: s });

describe('week', () => {
  test('previous ISO week across years', () =>
    expect(previousIsoWeek(new Date('2027-01-04T04:00:00Z'))).toEqual({ id: '2026-W53', from: '2026-12-28', to: '2027-01-03' }));
  test('uses the Jakarta date', () =>
    expect(previousIsoWeek(new Date('2026-12-27T20:00:00Z')).id).toBe('2026-W52'));
});

describe('facts', () => {
  test('counts only the week, repos once, stars summed', () => {
    expect(facts.counts).toEqual({ papers: 1, models: 0, aiRepos: 1 });
    expect(facts.items.find((i) => i.ref === 'r:o/r')!.note).toContain('30');
  });
  test('leaderboard changes compare with the snapshot before the week', () =>
    expect(facts.items.filter((i) => i.ref.startsWith('l:')).map((i) => i.note)).toEqual(['text #1, new in top 5', 'text #2, was #1']));
  test('week without papers still works', () =>
    expect(buildFacts({ ...data, papers: [] }, week).counts.papers).toBe(0));
});

describe('validateDraft', () => {
  test('accepts a grounded draft', () => expect(validateDraft(draft(section(), section()), facts)).toHaveLength(2));
  test.each([
    ['broken JSON', '{"sections":['],
    ['unknown ref', draft(section(), section({ refs: ['p:999'] }))],
    ['section without refs', draft(section(), section({ refs: [] }))],
    ['URL in body', draft(section(), section({ body: { en: 'See https://evil.example', id: 'x' } }))],
    ['bare domain in body', draft(section(), section({ body: { en: 'See evil.com now', id: 'x' } }))],
    ['number not in facts', draft(section(), section({ body: { en: '42 papers about agents.', id: 'x' } }))],
    ['missing language', draft(section(), section({ body: { en: 'x', id: '' } }))],
    ['only one section', draft(section())],
  ])('rejects %s', (_, raw) => expect(() => validateDraft(raw, facts)).toThrow());
  test('allows numbers that appear in facts, and code fences', () =>
    expect(validateDraft('```json\n' + draft(section({ body: { en: 'It gained 30 stars.', id: 'Naik 30 bintang.' }, refs: ['r:o/r'] }), section()) + '\n```', facts)).toHaveLength(2));
});

test('template brief is labelled and fully referenced', () => {
  const b = templateBrief(facts);
  expect(b.mode).toBe('template');
  const known = new Set(b.items.map((i) => i.ref));
  for (const s of b.sections) {
    expect(s.body.en && s.body.id).toBeTruthy();
    for (const r of s.refs) expect(known.has(r)).toBe(true);
  }
});

describe('after review', () => {
  test('records arenas without a snapshot that week and says so', () => {
    expect(facts.missingArenas).toEqual(['vision', 'webdev']);
    const s = templateBrief(facts).sections.at(-1)!;
    expect(s.body.en).toContain('No new vision, webdev snapshot');
    expect(templateBrief(buildFacts({ ...data, standings: [] }, week)).sections.at(-1)!.body.en).not.toContain('0 changes');
  });
  const body = (en: string) => draft(section({ body: { en, id: 'x' } }), section());
  test.each([
    ['decimal read as a whole number', 'It gained 3.0 stars.'],
    ['number from an item the section does not cite', 'It gained 30 stars.'],
    ['a count of the week', '0 new models appeared.'],
  ])('rejects %s', (_, en) => expect(() => validateDraft(draft(section({ body: { en, id: 'x' }, refs: ['p:1'] }), section()), facts)).toThrow());
  test('allows the week dates and year', () =>
    expect(validateDraft(body('From December 21 to 27, 2026 (week 52), agents led.'), facts)).toHaveLength(2));
});
