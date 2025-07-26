export default async function generate(opts: { modelId: string; prompt: string; maxTokens: number }): Promise<string> {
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
  return j.choices[0].message.content;
}