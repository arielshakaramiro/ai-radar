import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Brief } from './brief/types';

export const loadData = <T>(name: string): T =>
  JSON.parse(readFileSync(join(process.cwd(), 'public/data', `${name}.json`), 'utf8')) as T;

export function loadBriefs(): Brief[] {
  const dir = join(process.cwd(), 'briefs');
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.json')).sort().reverse()
    .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')) as Brief);
}
