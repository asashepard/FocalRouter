import { RouterStrategy, RouterCtx } from './Strategy';
import { ModelMeta, blendedCost } from '../modelRegistry';

export default class Cascade implements RouterStrategy {
  select(models: ModelMeta[], _ctx: RouterCtx): ModelMeta {
    const fav = models.filter(m => m.provider === 'openai');
    const pool = fav.length ? fav : models;
    return pool.reduce((best, m) =>
      blendedCost(m) < blendedCost(best) ? m : best, pool[0]);
  }
}