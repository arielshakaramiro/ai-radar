import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const loadData = <T>(name: string): T =>
  JSON.parse(readFileSync(join(process.cwd(), 'public/data', `${name}.json`), 'utf8')) as T;
