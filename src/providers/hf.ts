import { logRoutingEvent, hashPrompt } from '../log';

export default async function generate(opts: {
  modelId: string;
  prompt: string;
  maxTokens: number;
  strategy?: string;
}): Promise<string> {
  const t0 = Date.now();
  const r = await fetch(`https://api-inference.huggingface.co/models/${opts.modelId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.HF_API_TOKEN ?? ''}`
    },
    body: JSON.stringify({ inputs: opts.prompt, parameters: { max_new_tokens: opts.maxTokens } })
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
  return j[0]?.generated_text ?? '';
}
