import { RouterCtx } from '../Strategy';
import { ModelMeta } from '../../modelRegistry';

/* ───────── remote call to a small Mistral model that “routes” ───────── */
const queryRouterLLM = async (
  names: string[],
  prompt: string,
  mistralKey: string,
): Promise<string> => {
  const system =
    'You are a routing assistant. Choose the cheapest model that still reaches 95% of GPT-4o performance. Reply only with the model name.';
  const user = `User prompt: ${prompt}

Candidate models: ${names.join(', ')}

Which model is best? Return a name from the list and nothing else.`;
  const r = await fetch('https://api.mistral.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${mistralKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'mistral-small-latest',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ],
      max_tokens: 16,
      temperature: 0
    })
  });
  if (!r.ok) throw new Error(`Router LLM HTTP ${r.status}`);
  const json = await r.json();
  return json.choices?.[0]?.message?.content?.trim() ?? '';
};

/* ───────── step handler ───────── */
export default async function llm(
  models: ModelMeta[],
  ctx: RouterCtx
): Promise<ModelMeta> {
  /* grab Mistral key from localStorage */
  let mistralKey = '';
  try {
    const k = JSON.parse(localStorage.getItem('apiKeys') || '{}');
    mistralKey = k.mistral || '';
  } catch {
    /* ignore */
  }

  if (!mistralKey) return models[0];

  try {
    const pick = await queryRouterLLM(
      models.map(m => m.name),
      ctx.prompt,
      mistralKey
    );
    const found = models.find(m => m.name === pick);
    return found || models[0];
  } catch {
    return models[0];
  }
}
