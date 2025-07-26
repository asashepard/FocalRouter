export default async function generate(opts: { modelId: string; prompt: string; maxTokens: number }): Promise<string> {
  const r = await fetch(`https://api-inference.huggingface.co/models/${opts.modelId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.HF_API_TOKEN ?? ''}`
    },
    body: JSON.stringify({ inputs: opts.prompt, parameters: { max_new_tokens: opts.maxTokens } })
  });
  const j: any = await r.json();
  return j[0]?.generated_text ?? '';
}