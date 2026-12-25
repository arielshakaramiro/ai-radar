import { t, type Key } from './i18n';
import type { Lang } from './types';

export const pageTitle = (key: Key) => async ({ params }: { params: Promise<{ lang: Lang }> }) =>
  ({ title: t((await params).lang, key) });
