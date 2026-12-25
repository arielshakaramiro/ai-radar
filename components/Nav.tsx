'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { t, type Key } from '@/lib/i18n';
import { LANGS, type Lang } from '@/lib/types';
import { SearchBox } from './SearchBox';

const PAGES: [string, Key][] = [['', 'home'], ['/papers', 'papers'], ['/models', 'models'], ['/leaderboard', 'leaderboard'], ['/trending', 'trending'], ['/briefs', 'briefs']];

export function Nav({ lang }: { lang: Lang }) {
  const path = usePathname();
  return (
    <header className="nav">
      <div className="nav__inner">
        <Link className="brand" href={`/${lang}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="4.5" /><path d="M12 12 19 5" /></svg>
          AI Radar
        </Link>
        <nav>
          {PAGES.map(([p, k]) => (
            <Link key={k} href={`/${lang}${p}`} aria-current={path === `/${lang}${p}` || (p && path.startsWith(`/${lang}${p}/`)) ? 'page' : undefined}>{t(lang, k)}</Link>
          ))}
        </nav>
        <SearchBox lang={lang} />
        <div className="lang">
          {LANGS.map((l) => (
            <Link key={l} href={path.replace(/^\/(en|id)/, `/${l}`)} hrefLang={l} aria-current={l === lang ? 'true' : undefined}>{l.toUpperCase()}</Link>
          ))}
        </div>
      </div>
    </header>
  );
}
