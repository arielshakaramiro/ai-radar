import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/600.css';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Nav } from '@/components/Nav';
import { LANGS, type Lang } from '@/lib/types';
import '../globals.css';

export const metadata = { title: 'AI Radar', description: 'Papers, models, leaderboards and trending AI repos, updated daily.' };
export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  return (
    <html lang={lang}>
      <body>
        <Nav lang={lang as Lang} />
        <main>{children}</main>
      </body>
    </html>
  );
}
