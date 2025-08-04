import { logRoutingEvent, hashPrompt } from '../log';

const getKey = () => {
  try {
    const k = JSON.parse(localStorage.getItem('apiKeys') || '{}');
    return k.openai || '';
  } catch {
    return '';
  }
};

export default async function generate(opts: {
  modelId: string;
  prompt: string;
  maxTokens: number;
  strategy?: string;
}) {
  const apiKey = getKey();
  if (!apiKey) throw new Error('Missing OpenAI key');

  const t0 = performance.now();
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: opts.modelId,
      messages: [{ role: 'user', content: opts.prompt }],
      max_tokens: opts.maxTokens
    })
  });
  const j: any = await r.json();
  const latency = performance.now() - t0;

  logRoutingEvent({
    prompt: opts.prompt,
    model: opts.modelId,
    strategy: opts.strategy ?? 'unknown',
    latencyMs: latency,
    cost: 0,
    outcomeScore: 0
  });
  return j.choices[0].message.content as string;
}
