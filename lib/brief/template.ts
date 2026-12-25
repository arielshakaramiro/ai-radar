import { ARENAS } from '../types';
import type { Facts } from './facts';
import type { Brief, Section } from './types';

function leaderboard(facts: Facts, refs: string[]): Section {
  const missing = facts.missingArenas.join(', ');
  const en: string[] = [];
  const id: string[] = [];
  if (facts.missingArenas.length < ARENAS.length) {
    en.push(`${refs.length} changes in the top 5 of the arenas with a new snapshot.`);
    id.push(`${refs.length} perubahan di 5 besar arena yang punya snapshot baru.`);
  }
  if (missing) {
    en.push(`No new ${missing} snapshot this week.`);
    id.push(`Tidak ada snapshot ${missing} baru minggu ini.`);
  }
  return { title: { en: 'Leaderboard', id: 'Leaderboard' }, body: { en: en.join(' '), id: id.join(' ') }, refs };
}

export function templateBrief(facts: Facts): Brief {
  const { papers, models, aiRepos } = facts.counts;
  const refs = (prefix: string) => facts.items.filter((i) => i.ref.startsWith(prefix)).map((i) => i.ref);
  const make = (en: string, id: string, bodyEn: string, bodyId: string, r: string[]): Section =>
    ({ title: { en, id }, body: { en: bodyEn, id: bodyId }, refs: r });
  return {
    week: facts.week, generatedAt: new Date().toISOString(), mode: 'template', counts: facts.counts, items: facts.items,
    sections: [
      make('Papers', 'Paper', `${papers} papers entered the digest this week.`, `${papers} paper masuk digest minggu ini.`, refs('p:')),
      make('Models', 'Model', `${models} new models were added to the catalog.`, `${models} model baru masuk katalog.`, refs('m:')),
      make('Trending repositories', 'Repo trending', `${aiRepos} AI repositories appeared on GitHub trending.`, `${aiRepos} repositori AI muncul di GitHub trending.`, refs('r:')),
      leaderboard(facts, refs('l:')),
    ],
  };
}
