import { classify } from './classifyTask'
import { filterByCtx, getRegistry } from './modelRegistry'
import { runPipeline } from './router/pipeline'
import { RouterCtx } from './router/Strategy'
import { DEFAULT_PIPELINE } from './utils/stepRegistry'

export default function chooseBestModelForPrompt(prompt: string) {
  const taskType = classify(prompt)
  const toks      = Math.ceil(prompt.length / 4)

  const all = filterByCtx(toks)
  if (!all.length) {
    throw new Error(
      `No model supports “${taskType}” with ${toks} context tokens`
    )
  }
  else {
    console.log(`Models supporting ${taskType} with ${toks} context tokens:`, all)
  }

  const apiKeys: Record<string, string> =
    JSON.parse(localStorage.getItem('apiKeys') || '{}')

  const keyFor = (p: string) =>
    apiKeys[p] ?? (p === 'huggingface' ? apiKeys['hf'] : p === 'hf' ? apiKeys['huggingface'] : undefined)

  const hf404 = new Set<string>(JSON.parse(localStorage.getItem('hf404') || '[]'))
  const candidates = all.filter(m => Boolean(apiKeys[m.provider]))
  console.log('candidates', candidates)
  if (!candidates.length) {
    const missing = Array.from(new Set(all.map(m => m.provider)))
      .filter(p => !apiKeys[p])
      .join(', ')
    throw new Error(`Missing API key for: ${missing}`)
  }

  const cfg       = JSON.parse(localStorage.getItem('routingOrder') || 'null')
  const pipeline  =
    Array.isArray(cfg) && cfg.length ? cfg : DEFAULT_PIPELINE

  const ctx: RouterCtx = { prompt, taskType, toks }
  const chosen = runPipeline(candidates, ctx, pipeline as any)

  if (!chosen) throw new Error('Routing pipeline failed to pick a model')
  return chosen
}
