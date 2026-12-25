import { safeUrl, type Lang, type Paper, type Summary } from '../types';
import { readCsv, words } from './csv';

const COLS = ['date', 'arxiv_id', 'title', 'authors', 'categories', 'published', 'score', 'url'];

export function parsePapers(csv: string): Paper[] {
  return readCsv(csv, COLS).map((r) => ({
    id: r.arxiv_id,
    date: r.date,
    title: r.title,
    authors: r.authors.split(';').map((a) => a.trim()).filter(Boolean),
    categories: words(r.categories),
    published: r.published,
    score: Number(r.score) || 0,
    url: safeUrl(r.url) ?? '',
    summary: {},
  }));
}

const WHY: Record<Lang, string> = { en: 'Why it matters:', id: 'Kenapa penting:' };

export function parseDigest(md: string, lang: Lang): Map<string, Summary> {
  const out = new Map<string, Summary>();
  for (const block of md.split(/^## \d+\. /m).slice(1)) {
    const id = block.match(/arxiv\.org\/abs\/([\w.]+?)(?:v\d+)?\)/)?.[1];
    const tldr = block.match(/^TL;DR:\s*(.+)$/m)?.[1].trim();
    const why = block.match(new RegExp(`^${WHY[lang]}\\s*(.+)$`, 'm'))?.[1].trim();
    if (id && tldr) out.set(id, { tldr, why: why ?? '' });
  }
  return out;
}
