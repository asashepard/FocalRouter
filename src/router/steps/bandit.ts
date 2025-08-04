import { RouterCtx } from '../Strategy';
import { ModelMeta } from '../../modelRegistry';
import { banditRank } from '../Rankers';

export default function bandit(
  models: ModelMeta[],
  ctx: RouterCtx
): ModelMeta[] {
  return banditRank(models, 'global-' + ctx.taskType);
}
