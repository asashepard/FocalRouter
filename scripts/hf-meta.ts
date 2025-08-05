import fetch from 'node-fetch'

interface EvalEntry { normalized_score?: number }
interface HFModelRaw {
  average?: number
  average_score?: number
  model?: { name: string; average_score?: number; parameter_count?: number }
  evaluations?: Record<string, EvalEntry>
  metadata?: { context_length?: number; params_billions?: number }
  updated_at?: string
}

export interface Meta {
  name: string
  provider: string
  scores: { reasoning: number; knowledge: number; math: number; code: number }
  ctxSize: number
  priceIn: number
  priceOut: number
  latency: number
  lastUpdated: string
  dataVersion: string
  paramsBillions: number
  source: string
}

const API_URL =
  'https://open-llm-leaderboard-open-llm-leaderboard.hf.space/api/leaderboard/formatted'
const DATA_VERSION = '0.1.0'
const PAYGO_TOKEN_PRC = 0.0002          // USD / 1k tokens
const PARAM_LIMIT = 20_000_000_000  // 20B params

/* helper: first matching benchmark score */
function score(r: HFModelRaw, keys: string[]): number {
  for (const k of keys) {
    const v = r.evaluations?.[k]?.normalized_score
    if (typeof v === 'number') return v
  }
  return 0
}

/* helper: extract param count safely */
function paramsOf(r: HFModelRaw): number {
  if (typeof r.metadata?.params_billions === 'number')
    return r.metadata?.params_billions * 1_000_000_000
  if (typeof r.metadata?.params_billions === 'number')
    return r.metadata?.params_billions * 1_000_000_000
  return (
    r.model?.parameter_count ??
    0
  )
}

export async function fetchHF(topN = 25): Promise<Meta[]> {
  const res = await fetch(API_URL)
  if (!res.ok) throw new Error(`HF leaderboard fetch failed: ${res.status}`)
  const root = await res.json()

  const raw: HFModelRaw[] = Array.isArray(root)
    ? root
    : Array.isArray((root as any).models)
      ? (root as any).models
      : []

  console.log(`Fetched ${raw.length} models from HF leaderboard`)

  const toReturn = raw
    .filter(r => {
     const p = paramsOf(r)

     /* size guard */
     if (p !== 0 && p >= PARAM_LIMIT) return false   // 0 = unknown → keep

     /* owner disabled pay-go API */
     if ((r as any).features?.is_not_available_on_hub) return false

     /* runnable pipeline tag — keep if empty, reject only when explicit & wrong */
    const tag =
      (r as any).pipeline_tag ??
      (r.model as any)?.pipeline_tag
    if (tag && tag !== 'text-generation' && tag !== 'llama.cpp') return false

     return true
   })
    .map(r => {
      const avg =
        r.model?.average_score ?? r.average_score ?? r.average ?? 0

      return {
        name: r.model?.name ?? '<unknown>',
        provider: 'huggingface',
        scores: {
          reasoning: score(r, ['bbh', 'arc', 'hellaswag', 'ifeval', 'gqa']),
          knowledge: score(r, ['mmlu_pro', 'mmlu']),
          math: score(r, ['math', 'gsm8k']),
          code: score(r, ['human_eval', 'humaneval', 'code_eval', 'musr']),
        },
        ctxSize: r.metadata?.context_length ?? 8192,
        priceIn: PAYGO_TOKEN_PRC,
        priceOut: PAYGO_TOKEN_PRC,
        latency: 0,
        lastUpdated: r.updated_at ?? new Date().toISOString(),
        dataVersion: DATA_VERSION,
        paramsBillions: paramsOf(r) / 1_000_000_000,
        source: 'hf-api',
        avg,                 // helper for sort
      }
    })
    .filter(m => m.avg > 0)
    .sort((a, b) => b.avg - a.avg)
    .slice(0, topN)
    .map(({ avg, ...keep }) => keep)   // drop helper

  console.log(`Returning ${toReturn.length} models from HF leaderboard`)

  return toReturn
}
