import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { parseDigest, parsePapers } from '@/lib/sources/papers';
import { safeUrl } from '@/lib/types';

const fx = (n: string) => readFileSync(new URL(`./fixtures/${n}`, import.meta.url), 'utf8');
const head = 'date,arxiv_id,title,authors,categories,published,score,url\n';

describe('parsePapers', () => {
  test('parses quoted commas and lists', () => {
    const [p] = parsePapers(head + '2026-12-24,2612.1,"A, ""B"" <i>",X Y; Z,cs.AI cs.CL,2026-12-23,12,https://arxiv.org/abs/2612.1\n');
    expect(p.title).toBe('A, "B" <i>');
    expect(p.authors).toEqual(['X Y', 'Z']);
    expect(p.categories).toEqual(['cs.AI', 'cs.CL']);
    expect(p.score).toBe(12);
    expect(p.summary).toEqual({});
  });
  test('drops non-https url', () => {
    expect(parsePapers(head + '2026-12-24,1,T,A,cs.AI,2026-12-23,1,javascript:alert(1)\n')[0].url).toBe('');
  });
  test('throws on missing column', () => {
    expect(() => parsePapers('date,arxiv_id,title\n2026-01-01,1,T\n')).toThrow(/authors/);
  });
});

describe('parseDigest', () => {
  test.each(['en', 'id'] as const)('maps %s summary by arxiv id', (lang) => {
    const s = parseDigest(fx(`digest.${lang}.md`), lang).get('2612.39625')!;
    expect(s.tldr).toMatch(/Agent.Venus/);
    expect(s.why.length).toBeGreaterThan(20);
    expect(s.why).not.toMatch(/Abstra|\]\(/);
  });
});

describe('safeUrl', () => {
  test('rejects javascript:', () => expect(safeUrl('javascript:alert(1)')).toBeNull());
  test('accepts https', () => expect(safeUrl('https://a.co/x')).toBe('https://a.co/x'));
});
