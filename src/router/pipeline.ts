import { RouterCtx } from './Strategy';
import { ModelMeta, blendedCost } from '../modelRegistry';
import { STEP_HANDLERS, StepId } from './steps';

export function runPipeline(
  models: ModelMeta[],
  ctx: RouterCtx,
  pipeline: StepId[]
): ModelMeta {
  let list: ModelMeta[] = models;

  for (const id of pipeline) {
    const fn = STEP_HANDLERS[id];
    if (!fn) continue;
    const out = fn(list, ctx) as ModelMeta[] | ModelMeta;
    if (Array.isArray(out)) list = out;
    else return out;
  }

  return list.reduce((b, m) => (blendedCost(m) < blendedCost(b) ? m : b), list[0]);
}
