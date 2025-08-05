import { providers } from '../providers';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const providerAlias: Record<string, keyof typeof providers> = {
  openai: 'openai',
  hf: 'hf',
  huggingface: 'hf',
  mistral: 'mistral'
};

const keyName: Record<keyof typeof providers, string> = {
  openai: 'openai',
  hf: 'hf',
  mistral: 'mistral'
};

const getKeys = (): Record<string, string> =>
  JSON.parse(localStorage.getItem('apiKeys') || '{}');

export async function callLLM(
  providerId: string,
  modelId: string,
  history: ChatMessage[],
  maxTokens = 512,
  strategy = 'router'
): Promise<string> {
  const prov = providerAlias[providerId] ?? (providerId as keyof typeof providers);
  const fn = providers[prov];
  if (!fn) throw new Error(`Unknown provider "${providerId}"`);

  const keys = getKeys();
  const need = keyName[prov];
  if (!keys[need]) throw new Error(`Missing API key for ${prov}`);

  /* flatten chat -> prompt */
  const prompt =
    history.map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n') +
    '\nAssistant:';

  try {
    return await fn({ modelId, prompt, maxTokens, strategy })
  } catch (e: any) {
    /* if the HF provider hit a 404, remember that model so we skip it next time */
    const isHF = prov === 'hf'
    const is404 =
      (e?.response && e.response.status === 404) ||
      (typeof e?.status === 'number' && e.status === 404) ||
      /404/.test(String(e?.message))

    if (isHF && is404) {
      const bad = new Set<string>(JSON.parse(localStorage.getItem('hf404') || '[]'))
      bad.add(modelId)
      localStorage.setItem('hf404', JSON.stringify([...bad]))
    }

    throw e   // re-throw so upstream UI still shows the error message
  }
}
