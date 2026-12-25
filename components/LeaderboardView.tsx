'use client';
import { useState } from 'react';
import { t } from '@/lib/i18n';
import { ARENAS, type Arena, type Lang, type Leaderboard, type Series } from '@/lib/types';
import { isKnownLab, labSlots } from '@/lib/colors';
import { Freshness } from './Freshness';
import { LineFigure } from './charts/LineFigure';
import { DataTable } from './DataTable';

export function LeaderboardView({ lang, board, dates }: { lang: Lang; board: Leaderboard; dates: Record<Arena, string> }) {
  const [arena, setArena] = useState<Arena>('text');
  const frontier = board.frontier[arena];
  const orgs = [...new Set(frontier.flatMap((p) => Object.keys(p)))].filter((k) => k !== 'date');
  const slots = labSlots(orgs);
  return (
    <>
      <Freshness key={arena} lang={lang} date={dates[arena]} maxDays={10} />
      <div className="filters">
        <label>{t(lang, 'arena')}
          <select value={arena} onChange={(e) => setArena(e.target.value as Arena)}>
            {ARENAS.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
      </div>
      <LineFigure fit title={t(lang, 'frontier')} data={frontier}
        keys={orgs.map((o) => ({ name: o, label: o, slot: slots[o], dash: !isKnownLab(o) }))} />
      <LineFigure fit title={t(lang, 'gap')} data={board.openVsClosed[arena] as unknown as Series[]}
        keys={[{ name: 'closed', label: t(lang, 'closed'), slot: 1 }, { name: 'open', label: t(lang, 'open'), slot: 2 }]} />
      <DataTable key={arena} lang={lang} rows={board.latest.filter((s) => s.arena === arena)} rowKey={(s) => s.model}
        filters={[]} get={() => ''}
        columns={[
          { head: t(lang, 'rank'), num: true, cell: (s) => s.rank },
          { head: t(lang, 'model'), cell: (s) => s.model },
          { head: t(lang, 'lab'), cell: (s) => s.org },
          { head: t(lang, 'license'), cell: (s) => t(lang, s.open ? 'open' : 'closed') },
          { head: t(lang, 'rating'), num: true, cell: (s) => Math.round(s.rating) },
          { head: t(lang, 'votes'), num: true, cell: (s) => s.votes.toLocaleString(lang) },
        ]} />
    </>
  );
}
