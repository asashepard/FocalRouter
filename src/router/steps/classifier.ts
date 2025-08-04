import { RouterCtx } from '../Strategy';
import { ModelMeta } from '../../modelRegistry';

export default function classifier(
  models: ModelMeta[],
  _ctx: RouterCtx
): ModelMeta[] {
  return models; // placeholder (already filtered earlier)
}
