import { RouterCtx } from '../Strategy';
import { ModelMeta } from '../../modelRegistry';
import { paretoSelect } from '../Rankers';

export default function pareto(
  models: ModelMeta[],
  _ctx: RouterCtx
): ModelMeta {
  return paretoSelect(models);
}
