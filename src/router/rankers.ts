import { ModelMeta, blendedCost } from '../modelRegistry';

/* ───────── helpers ───────── */
const iScore = (m: ModelMeta) =>
  (m.scores.reasoning +
    m.scores.knowledge +
    m.scores.math +
    m.scores.truth +
    m.scores.code) /
  5;

/* ───────── Quality-price ratio rank ───────── */
export const scoreRank = (cands: ModelMeta[]): ModelMeta[] =>
  [...cands]
    .map(m => ({ m, val: iScore(m) / (blendedCost(m) + 1e-3) }))
    .sort((a, b) => b.val - a.val)
    .slice(0, Math.max(3, Math.ceil(cands.length / 2)))
    .map(x => x.m);

/* ───────── Pareto knee-point select ───────── */
export const paretoSelect = (cands: ModelMeta[]): ModelMeta => {
  const pMin = Math.min(...cands.map(blendedCost));
  const pMax = Math.max(...cands.map(blendedCost));
  const sMin = Math.min(...cands.map(iScore));
  const sMax = Math.max(...cands.map(iScore));
  const norm = (x: number, a: number, b: number) => (b === a ? 0.5 : (x - a) / (b - a));

  return cands
    .map(m => {
      const priceScore = 1 - norm(blendedCost(m), pMin, pMax); // lower is better
      const intelScore = norm(iScore(m), sMin, sMax);
      return { m, v: 0.6 * intelScore + 0.4 * priceScore };
    })
    .sort((a, b) => b.v - a.v)[0].m;
};

/* ───────── Thompson-sampling bandit rank ───────── */
type Stat = { s: number; f: number };
const mem: Record<string, Record<string, Stat>> = {};

const loadStats = (key: string): Record<string, Stat> =>
  typeof localStorage === 'undefined'
    ? mem[key] || {}
    : JSON.parse(localStorage.getItem(key) || '{}');

const saveStats = (key: string, obj: Record<string, Stat>) => {
  if (typeof localStorage === 'undefined') mem[key] = obj;
  else localStorage.setItem(key, JSON.stringify(obj));
};

export const banditRank = (cands: ModelMeta[], seed: string): ModelMeta[] => {
  const key = `banditStats-${seed}`;
  const stats = loadStats(key);

  const draws = cands
    .map(m => {
      const { s = 1, f = 1 } = stats[m.name] || {};
      const beta = Math.random() ** (1 / (s + f)); // inverse-CDF sampling
      return { m, beta };
    })
    .sort((a, b) => b.beta - a.beta)
    .map(x => x.m);

  return draws.slice(0, 5);
};

export const banditUpdate = (model: string, ok: boolean, seed: string) => {
  const key = `banditStats-${seed}`;
  const stats = loadStats(key);
  stats[model] = stats[model] || { s: 1, f: 1 };
  ok ? stats[model].s++ : stats[model].f++;
  saveStats(key, stats);
};
