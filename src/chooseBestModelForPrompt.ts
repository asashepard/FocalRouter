import fs from 'node:fs';
import path from 'node:path';
import { classify } from './classifyTask';
import { modelsByTask, ModelMeta } from './modelRegistry';
import RuleBased from './router/RuleBased';
import Cascade from './router/Cascade';
import BanditStrategy from './router/bandit';
import { RouterCtx } from './router/Strategy';

const envMap: Record<string, string> = {
  openai: 'OPENAI_API_KEY',
  hf: 'HF_API_TOKEN',
  mistral: 'MISTRAL_API_KEY',
  anthropic: 'ANTHROPIC_API_KEY',
  google: 'GOOGLE_API_KEY'
};

const keyAvailable = (p: string) => {
  const k = envMap[p];
  return k ? Boolean(process.env[k]) : true;
};

const loadStrategy = () => {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.resolve('router.config.json'), 'utf-8'));
    switch ((cfg.strategy || '').toLowerCase()) {
      case 'rule':
        return new RuleBased();
      case 'cascade':
        return new Cascade();
      default:
        return new BanditStrategy();
    }
  } catch {
    return new BanditStrategy();
  }
};

export default function chooseBestModelForPrompt(prompt: string): ModelMeta {
  const taskType = classify(prompt);
  const toks = Math.ceil(prompt.length / 4);
  const candidates = modelsByTask(taskType).filter(
    m => m.ctxSize >= toks && keyAvailable(m.provider)
  );
  const ctx: RouterCtx = { prompt, taskType, toks };
  const pick = loadStrategy().select(candidates, ctx);
  console.log('router', { taskType, toks, pick: pick.name });
  return pick;
}
