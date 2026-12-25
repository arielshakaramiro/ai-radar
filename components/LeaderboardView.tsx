'use client';
import { useState } from 'react';
import { t } from '@/lib/i18n';
import { ARENAS, type Arena, type Lang, type Leaderboard, type Series } from '@/lib/types';
import { LineFigure } from './charts/LineFigure';
import { DataTable } from './DataTable';

// Color follows the lab, never its position.
const SLOT: Record<string, number> = { google: 1, anthropic: 2, openai: 3, xiaomi: 4, meta: 5, alibaba: 6, xai: 7, deepseek: 8 };

export function LeaderboardView({ lang, board }: { lang: Lang; board: Leaderboard }) {
  const [arena, setArena] = useState<Arena>('text');
  const frontier = board.frontier[arena];
  const orgs = [...new Set(frontier.flatMap((p) => Object.keys(p)))].filter((k) => k !== 'date');
  return (
    <>
      <div className="filters">
        <label>{t(lang, 'arena')}
          <select value={arena} onChange={(e) => setArena(e.target.value as Arena)}>
            {ARENAS.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
      </div>
      <LineFigure fit title={t(lang, 'frontier')} data={frontier}
        keys={orgs.map((o) => ({ name: o, label: o, slot: SLOT[o] ?? 0 }))} />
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
