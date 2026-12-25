'use client';
import { useMemo, useState } from 'react';
import { t } from '@/lib/i18n';
import { search, type Doc } from '@/lib/search';
import type { Lang } from '@/lib/types';
import { useData } from './useData';

export function SearchBox({ lang }: { lang: Lang }) {
  const [q, setQ] = useState('');
  const [wanted, setWanted] = useState(false);
  const { data, error } = useData<Doc[]>(wanted ? 'search' : null);
  const hits = useMemo(() => (data ? search(data, q) : []), [data, q]);
  return (
    <div className="search" onKeyDown={(e) => e.key === 'Escape' && setQ('')}>
      <input type="search" value={q} aria-label={t(lang, 'search')} placeholder={t(lang, 'search')}
        onFocus={() => setWanted(true)} onChange={(e) => setQ(e.target.value)} />
      {q.trim() && (
        <ul className="hits">
          {error && <li>{t(lang, 'loadError')}</li>}
          {!data && !error && <li>{t(lang, 'loading')}</li>}
          {data && !hits.length && <li>{t(lang, 'noResults')}</li>}
          {hits.map((h) => (
            <li key={h.kind + h.url}>
              <a href={h.url} target="_blank" rel="noreferrer">{h.title}</a>
              <span>{t(lang, h.kind === 'paper' ? 'papers' : h.kind === 'model' ? 'models' : 'trending')}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
