import { logRoutingEvent, hashPrompt } from '../log';

export default async function generate(opts: {
  modelId: string;
  prompt: string;
  maxTokens: number;
  strategy?: string;
}): Promise<string> {
  const t0 = Date.now();
  const r = await fetch('https://api.mistral.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.MISTRAL_API_KEY ?? ''}`
    },
    body: JSON.stringify({
      model: opts.modelId,
      messages: [{ role: 'user', content: opts.prompt }],
      max_tokens: opts.maxTokens
    })
  });
  const j: any = await r.json();
  const latency = Date.now() - t0;
  logRoutingEvent({
    promptHash: hashPrompt(opts.prompt),
    model: opts.modelId,
    strategy: opts.strategy ?? 'unknown',
    latencyMs: latency,
    cost: 0,
    outcomeScore: 0,
    timestamp: new Date().toISOString()
  });
  return j.choices[0].message.content;
}
