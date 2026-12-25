import type { Repo } from '../types';
import { readCsv, words } from './csv';

const COLS = ['date', 'rank', 'repo', 'description', 'language', 'stars', 'stars_today', 'topics', 'is_ai'];

// The upstream scraper keeps the "Star owner / name" button text in front of descriptions.
function cleanDescription(text: string, repo: string): string {
  const [owner, name] = repo.split('/');
  const prefix = new RegExp(`^(Sponsor\\s+)?Star\\s+${escape(owner)}\\s*/\\s*${escape(name ?? '')}\\s*`, 'i');
  return text.replace(prefix, '').trim();
}
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function parseTrending(csv: string): Repo[] {
  return readCsv(csv, COLS).map((r) => ({
    repo: r.repo,
    description: cleanDescription(r.description, r.repo),
    language: r.language,
    stars: Number(r.stars) || 0,
    starsToday: Number(r.stars_today) || 0,
    topics: words(r.topics),
    isAi: r.is_ai === '1',
    date: r.date,
    rank: Number(r.rank) || 0,
    url: `https://github.com/${r.repo.split('/').map(encodeURIComponent).join('/')}`,
  }));
}
