export interface Model { key: string; base: string; model: string }

const str = { type: 'string' };
const object = (properties: Record<string, unknown>) =>
  ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const both = object({ en: str, id: str });
// Length and count limits are enforced by validateDraft; strict mode only needs the shape.
const schema = object({ sections: { type: 'array', items: object({ title: both, body: both, refs: { type: 'array', items: str } }) } });

// Reasoning tokens count toward the reply limit, so keep them few and leave room for eight bilingual bodies.
const options = (model: string) => model.includes('gpt-oss')
  ? { reasoning_effort: 'low', include_reasoning: false, max_completion_tokens: 4000,
      response_format: { type: 'json_schema', json_schema: { name: 'brief', strict: true, schema } } }
  : { response_format: { type: 'json_object' } };

const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

export async function requestDraft(prompt: string, { key, base, model }: Model,
  send: (url: string, init: RequestInit) => Promise<Response> = fetch, wait = pause): Promise<string> {
  const post = () => send(`${base.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, temperature: 0.3, messages: [{ role: 'user', content: prompt }], ...options(model) }),
    signal: AbortSignal.timeout(120_000),
  });
  let res = await post();
  if (res.status === 429) {
    await wait(Math.min(Number(res.headers.get('retry-after')) || 60, 90) * 1000);
    res = await post();
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const [choice] = (await res.json()).choices;
  if (choice.finish_reason !== 'stop') throw new Error(`reply incomplete (finish_reason: ${choice.finish_reason})`);
  return choice.message.content;
}
