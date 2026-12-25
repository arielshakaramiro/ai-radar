import { describe, expect, test } from 'vitest';
import { requestDraft } from '@/lib/brief/request';

const ok = (content: string, finish_reason = 'stop') => new Response(JSON.stringify({ choices: [{ finish_reason, message: { content } }] }));
const run = (replies: Response[], model = 'openai/gpt-oss-20b') => {
  const bodies: any[] = [], waits: number[] = [];
  const text = requestDraft('PROMPT JSON', { key: 'k', base: 'https://x.test/v1/', model },
    async (url, init) => { expect(url).toBe('https://x.test/v1/chat/completions'); bodies.push(JSON.parse(String(init!.body))); return replies.shift()!; },
    async (ms) => { waits.push(ms); });
  return { text, bodies, waits };
};

describe('requestDraft', () => {
  test('asks gpt-oss for schema-bound JSON with room to finish', async () => {
    const { text, bodies } = run([ok('{}')]);
    expect(await text).toBe('{}');
    expect(bodies[0]).toMatchObject({ reasoning_effort: 'low', include_reasoning: false, max_completion_tokens: 4000,
      response_format: { type: 'json_schema', json_schema: { strict: true } } });
  });
  test('other models only get JSON object mode', async () => {
    const { text, bodies } = run([ok('{}')], 'llama-x');
    await text;
    expect(bodies[0].response_format).toEqual({ type: 'json_object' });
    expect(bodies[0]).not.toHaveProperty('reasoning_effort');
  });
  test('a cut-off reply is reported as such', async () =>
    expect(run([ok('{"sec', 'length')]).text).rejects.toThrow('finish_reason: length'));
  test('waits once for the rate limit window, then retries', async () => {
    const { text, waits } = run([new Response('', { status: 429, headers: { 'retry-after': '7' } }), ok('{}')]);
    expect(await text).toBe('{}');
    expect(waits).toEqual([7000]);
  });
  test('other HTTP errors carry the server message', async () =>
    expect(run([new Response('{"error":{"message":"bad schema"}}', { status: 400 })]).text).rejects.toThrow(/HTTP 400.*bad schema/));
});
