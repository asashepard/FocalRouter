import { classify } from './classifyTask';
import { modelsByTask } from './modelRegistry';
import { runPipeline } from './router/pipeline';
import { RouterCtx } from './router/Strategy';
import { DEFAULT_PIPELINE } from './utils/stepRegistry';

export default function chooseBestModelForPrompt(prompt: string) {
  const taskType = classify(prompt);
  const toks = Math.ceil(prompt.length / 4);
  const candidates = modelsByTask(taskType).filter(m => m.ctxSize >= toks);

  const cfg = JSON.parse(localStorage.getItem('routingOrder') || 'null');
  const pipeline: string[] = Array.isArray(cfg) && cfg.length ? cfg : DEFAULT_PIPELINE;

  const ctx: RouterCtx = { prompt, taskType, toks };
  return runPipeline(candidates, ctx, pipeline as any);
}
