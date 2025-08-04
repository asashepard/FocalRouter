import { RouterCtx } from '../Strategy';
import { ModelMeta, blendedCost } from '../../modelRegistry';

export default function cheapest(
  models: ModelMeta[],
  _ctx: RouterCtx
): ModelMeta {
  return models.reduce((b, m) => (blendedCost(m) < blendedCost(b) ? m : b), models[0]);
}
