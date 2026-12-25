export function filterBy<T>(rows: T[], f: Record<string, string>, get: (r: T, k: string) => string | string[]): T[] {
  const active = Object.entries(f).filter(([, v]) => v);
  return rows.filter((r) => active.every(([k, v]) => {
    const got = get(r, k);
    return Array.isArray(got) ? got.includes(v) : got === v;
  }));
}
