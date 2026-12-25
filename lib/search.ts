import { latestPerRepo } from './trends';
import type { Model, Paper, Repo } from './types';

export interface Doc { kind: 'paper' | 'model' | 'repo'; title: string; text: string; url: string }

export const uniqueById = <T extends { id: string }>(rows: T[]) => [...new Map(rows.map((r) => [r.id, r])).values()];

export function toDocs(papers: Paper[], models: Model[], repos: Repo[]): Doc[] {
  return [
    ...papers.map((p): Doc => ({ kind: 'paper', title: p.title, text: `${p.categories.join(' ')} ${p.summary.en?.tldr ?? ''} ${p.summary.id?.tldr ?? ''}`, url: p.url })),
    ...uniqueById(models).map((m): Doc => ({ kind: 'model', title: m.id, text: `${m.task} ${m.library} ${m.license}`, url: m.url })),
    ...latestPerRepo(repos).map((r): Doc => ({ kind: 'repo', title: r.repo, text: `${r.description} ${r.topics.join(' ')} ${r.language}`, url: r.url })),
  ].filter((d) => d.url);
}

export function search(docs: Doc[], q: string, limit = 20): Doc[] {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const hits: { d: Doc; score: number }[] = [];
  for (const d of docs) {
    const title = d.title.toLowerCase();
    const all = `${title} ${d.text.toLowerCase()}`;
    if (terms.every((t) => all.includes(t))) hits.push({ d, score: terms.filter((t) => title.includes(t)).length });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit).map((h) => h.d);
}
