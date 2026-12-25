import { ImageResponse } from 'next/og';
import { t } from '@/lib/i18n';
import { LANGS, type Lang } from '@/lib/types';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'AI Radar';
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export default async function Image({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 80, background: '#06141a', color: '#eaf4f6', position: 'relative' }}>
        {[560, 420, 280, 140].map((d) => (
          <div key={d} style={{ position: 'absolute', left: 1010 - d / 2, top: 200 - d / 2, width: d, height: d, borderRadius: d, border: '2px solid rgba(255,106,61,0.45)', display: 'flex' }} />
        ))}
        <div style={{ fontSize: 112 }}>AI Radar</div>
        <div style={{ fontSize: 48, lineHeight: 1.3, maxWidth: 960 }}>{t(lang, 'tagline')}</div>
        <div style={{ display: 'flex', gap: 40, fontSize: 32, color: '#a9c3c9' }}>
          {(['papers', 'models', 'leaderboard', 'trending'] as const).map((k) => <div key={k}>{t(lang, k)}</div>)}
        </div>
      </div>
    ),
    size,
  );
}
