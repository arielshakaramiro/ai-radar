'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { t, type Key } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import { SearchBox } from './SearchBox';

const PAGES: [string, Key][] = [['', 'home'], ['/papers', 'papers'], ['/models', 'models'], ['/leaderboard', 'leaderboard'], ['/trending', 'trending'], ['/briefs', 'briefs']];

export function Nav({ lang }: { lang: Lang }) {
  const path = usePathname();
  const other = lang === 'en' ? 'id' : 'en';
  return (
    <header className="nav">
      <Link className="brand" href={`/${lang}`}>AI Radar</Link>
      <nav>
        {PAGES.map(([p, k]) => (
          <Link key={k} href={`/${lang}${p}`} aria-current={path === `/${lang}${p}` || (p && path.startsWith(`/${lang}${p}/`)) ? 'page' : undefined}>{t(lang, k)}</Link>
        ))}
      </nav>
      <SearchBox lang={lang} />
      <Link className="lang" href={path.replace(/^\/(en|id)/, `/${other}`)} hrefLang={other}>{other.toUpperCase()}</Link>
    </header>
  );
}
