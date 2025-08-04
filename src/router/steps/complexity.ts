import { RouterCtx } from '../Strategy';
import { ModelMeta } from '../../modelRegistry';

export default function complexity(
  models: ModelMeta[],
  ctx: RouterCtx
): ModelMeta[] {
  return models.filter(m => m.ctxSize >= ctx.toks * 2);
}
