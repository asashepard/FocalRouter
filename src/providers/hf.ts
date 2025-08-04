import { logRoutingEvent, hashPrompt } from '../log';

const getKey = () => {
  try {
    const k = JSON.parse(localStorage.getItem('apiKeys') || '{}');
    return k.hf || '';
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
  if (!apiKey) throw new Error('Missing HF key');

  const t0 = performance.now();
  const r = await fetch(
    `https://api-inference.huggingface.co/models/${opts.modelId}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({ inputs: opts.prompt, parameters: { max_new_tokens: opts.maxTokens } })
    }
  );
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
  return j[0]?.generated_text ?? '';
}
