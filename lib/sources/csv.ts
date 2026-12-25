import { parse } from 'csv-parse/sync';

export function readCsv(csv: string, required: string[]): Record<string, string>[] {
  const rows = parse(csv, { skip_empty_lines: true, bom: true }) as string[][];
  const [header = [], ...body] = rows;
  const missing = required.filter((c) => !header.includes(c));
  if (missing.length) throw new Error(`missing column: ${missing.join(', ')}`);
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

export const words = (s: string) => s.split(/\s+/).filter(Boolean);
