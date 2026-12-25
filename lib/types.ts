export type Lang = 'en' | 'id';
export const LANGS: Lang[] = ['en', 'id'];

export interface Summary { tldr: string; why: string }
export interface Paper {
  id: string; date: string; title: string; authors: string[]; categories: string[];
  published: string; score: number; url: string; summary: Partial<Record<Lang, Summary>>;
}
export type ModelCategory = 'vision' | 'speech' | 'llm-indonesia';
export interface Model {
  id: string; author: string; task: string; library: string; paramsB: number | null; license: string;
  category: ModelCategory; languages: string[]; createdAt: string; firstSeen: string;
  likes: number; downloads: number; url: string;
}
export interface Repo {
  repo: string; description: string; language: string; stars: number; starsToday: number;
  topics: string[]; isAi: boolean; date: string; rank: number; url: string;
}
export type Arena = 'text' | 'vision' | 'webdev';
export const ARENAS: Arena[] = ['text', 'vision', 'webdev'];
export interface Standing {
  date: string; arena: Arena; model: string; org: string; open: boolean;
  rating: number; votes: number; rank: number;
}
export type Series = { date: string; [name: string]: number | string };
export interface GapPoint { date: string; open: number | null; closed: number | null }
export interface Leaderboard {
  latest: Standing[];
  frontier: Record<Arena, Series[]>;
  openVsClosed: Record<Arena, GapPoint[]>;
}
export interface Meta {
  builtAt: string;
  latest: { papers: string; models: string; trending: string; leaderboard: string };
  arenas: Record<Arena, string>;
  categories: Record<ModelCategory, string>;
}

export function safeUrl(u: string): string | null {
  try {
    return new URL(u).protocol === 'https:' ? u : null;
  } catch {
    return null;
  }
}
