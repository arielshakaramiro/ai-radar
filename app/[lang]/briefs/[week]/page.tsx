import { notFound } from 'next/navigation';
import { BriefArticle } from '@/components/BriefArticle';
import { loadBriefs } from '@/lib/data';
import type { Lang } from '@/lib/types';

export const generateStaticParams = () => loadBriefs().map((b) => ({ week: b.week.id }));

export default async function Page({ params }: { params: Promise<{ lang: Lang; week: string }> }) {
  const { lang, week } = await params;
  const brief = loadBriefs().find((b) => b.week.id === week);
  if (!brief) notFound();
  return <BriefArticle lang={lang} brief={brief} heading={brief.week.id} />;
}
