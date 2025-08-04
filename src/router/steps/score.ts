import { RouterCtx } from '../Strategy';
import { ModelMeta } from '../../modelRegistry';
import { scoreRank } from '../Rankers';

export default function score(models: ModelMeta[]): ModelMeta[] {
  return scoreRank(models);
}
