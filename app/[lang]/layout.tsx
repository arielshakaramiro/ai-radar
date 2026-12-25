import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/600.css';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Backdrop } from '@/components/Backdrop';
import { Nav } from '@/components/Nav';
import { t } from '@/lib/i18n';
import { LANGS, type Lang } from '@/lib/types';
import '../globals.css';

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    title: { default: 'AI Radar', template: '%s · AI Radar' },
    description: t(lang, 'tagline'),
    openGraph: { siteName: 'AI Radar', type: 'website', locale: lang === 'id' ? 'id_ID' : 'en_US' },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!LANGS.includes(lang as Lang)) notFound();
  return (
    <html lang={lang}>
      <body>
        <Backdrop />
        <Nav lang={lang as Lang} />
        <main>{children}</main>
      </body>
    </html>
  );
}
