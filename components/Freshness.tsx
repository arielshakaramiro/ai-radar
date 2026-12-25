'use client';
import { useEffect, useState } from 'react';
import { isStale } from '@/lib/freshness';
import { t } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

// Staleness is judged at view time: a static page must notice when its builds stop.
export function Freshness({ lang, date, maxDays }: { lang: Lang; date: string; maxDays: number }) {
  const [stale, setStale] = useState(false);
  useEffect(() => setStale(isStale(date, new Date(), maxDays)), [date, maxDays]);
  return (
    <p className={stale ? 'fresh stale' : 'fresh'}>
      {t(lang, 'updated')} <time dateTime={date}>{date}</time>
      {stale && <strong> {t(lang, 'stale')}</strong>}
    </p>
  );
}
