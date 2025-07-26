import meta from '../data/model-meta.json';

export interface ModelMeta {
  name: string;
  provider: string;
  chatOrCode: 'chat' | 'code';
  ctxSize: number;
  priceIn: number;
  priceOut: number;
  scores: { reasoning: number; knowledge: number; math: number; truth: number; code: number };
  latency: number;
  lastUpdated: string;
  dataVersion: string;
  source: string;
}

let cache: ModelMeta[] | null = null;

export function getRegistry(): ModelMeta[] {
  if (cache) return cache;
  let base = meta as unknown as ModelMeta[];
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const overrides = JSON.parse(window.localStorage.getItem('modelOverrides') || '[]') as Partial<ModelMeta>[];
      base = base.map(m => {
        const o = overrides.find(x => x.name === m.name && x.provider === m.provider);
        return o ? { ...m, ...o } : m;
      });
    } catch {}
  }
  cache = base;
  return cache;
}

export function filterByCtx(min: number): ModelMeta[] {
  return getRegistry().filter(m => m.ctxSize >= min);
}

export function modelsByTask(task: 'chat' | 'code'): ModelMeta[] {
  return getRegistry().filter(m => m.chatOrCode === task);
}

export function blendedCost(m: ModelMeta): number {
  return (m.priceIn + m.priceOut) / 2;
}
