'use client';
import { useEffect, useState } from 'react';

export function useData<T>(name: string | null): { data: T | null; error: boolean } {
  const [state, set] = useState<{ data: T | null; error: boolean }>({ data: null, error: false });
  useEffect(() => {
    if (!name) return;
    let live = true;
    fetch(`/data/${name}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: T) => live && set({ data, error: false }))
      .catch(() => live && set({ data: null, error: true }));
    return () => { live = false; };
  }, [name]);
  return state;
}
