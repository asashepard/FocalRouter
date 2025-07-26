import { ModelMeta } from '../modelRegistry';

export interface RouterCtx {
  prompt: string;
  taskType: 'chat' | 'code';
  toks: number;
}

export interface RouterStrategy {
  select(models: ModelMeta[], ctx: RouterCtx): ModelMeta;
}