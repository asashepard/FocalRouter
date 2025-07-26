import { RouterStrategy, RouterCtx } from '../Strategy';
import { ModelMeta, blendedCost } from '../../modelRegistry';
import { get, update } from './storage';

const λ = 0.2;

export function recordOutcome(model: string, success: boolean, cost: number) {
  const r = (success ? 1 : 0) - λ * (cost / 1000);
  update(model, r);
}

export default class BanditStrategy implements RouterStrategy {
  select(models: ModelMeta[], _ctx: RouterCtx): ModelMeta {
    const totals = models.map(m => ({ m, stat: get(m.name) }));
    const n = totals.reduce((a, b) => a + b.stat.plays, 0) || 1;

    const pick = totals
      .map(t => {
        if (!t.stat.plays) return { m: t.m, val: Infinity };
        const avg = t.stat.reward / t.stat.plays;
        const ucb = avg + Math.sqrt((2 * Math.log(n)) / t.stat.plays);
        return { m: t.m, val: ucb };
      })
      .sort((a, b) => b.val - a.val)[0].m;

    return pick;
  }
}
