import { safeUrl, type Model, type ModelCategory } from '../types';
import { readCsv, words } from './csv';

const COLS = ['model_id', 'author', 'task', 'library', 'params_b', 'license', 'languages', 'created_at', 'first_seen', 'likes', 'downloads', 'url'];

export function parseModels(csv: string, category: ModelCategory): Model[] {
  return readCsv(csv, COLS).map((r) => ({
    id: r.model_id,
    author: r.author,
    task: r.task,
    library: r.library,
    paramsB: r.params_b ? Number(r.params_b) : null,
    license: r.license,
    category,
    languages: words(r.languages),
    createdAt: r.created_at,
    firstSeen: r.first_seen,
    likes: Number(r.likes) || 0,
    downloads: Number(r.downloads) || 0,
    url: safeUrl(r.url) ?? '',
  }));
}
