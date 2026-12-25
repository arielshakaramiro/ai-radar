import type { Series } from './types';

export function latestValues(data: Series[], names: string[]): Record<string, number | null> {
  return Object.fromEntries(names.map((name) => {
    const row = [...data].reverse().find((r) => typeof r[name] === 'number');
    return [name, row ? (row[name] as number) : null];
  }));
}
