import { RouterStrategy, RouterCtx } from './Strategy';
import { ModelMeta, blendedCost } from '../modelRegistry';

export default class RuleBased implements RouterStrategy {
  select(models: ModelMeta[], _ctx: RouterCtx): ModelMeta {
    return models.reduce((best, m) =>
      blendedCost(m) < blendedCost(best) ? m : best, models[0]);
  }
}