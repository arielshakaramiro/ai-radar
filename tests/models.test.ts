import { expect, test } from 'vitest';
import { parseModels } from '@/lib/sources/models';
const head = 'model_id,author,task,library,params_b,license,base_model,languages,created_at,first_seen,likes,downloads,url\n';
test('empty params becomes null', () => {
  const [a, b] = parseModels(head + 'a/x,a,tts,pt,,mit,,en id,2026-12-01,2026-12-02,3,4,https://huggingface.co/a/x\nb/y,b,tts,pt,1.5,mit,,,2026-12-01,2026-12-02,0,0,http://x\n', 'speech');
  expect(a.paramsB).toBeNull();
  expect(a.languages).toEqual(['en', 'id']);
  expect(a.category).toBe('speech');
  expect(b.paramsB).toBe(1.5);
  expect(b.url).toBe('');
});
