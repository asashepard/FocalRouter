import fs from 'node:fs'
import path from 'node:path'
import fetch from 'node-fetch'
import { fetchHF, Meta } from './hf-meta'
import Ajv from 'ajv'
import addFormats from 'ajv-formats'

const dataPath   = path.resolve('data/model-meta.json')
const schemaPath = path.resolve('data/model-meta.schema.json')
const DATA_VERSION = '0.1.0'

/* ─────────── OpenAI pricing patch ─────────── */
async function fetchOpenAI(): Promise<Meta> {
  const html = await (await fetch('https://openai.com/api/pricing/')).text()
  const m = html.replace(/\n/g, ' ')
                .match(/GPT-4o[^$]*\$([\d.]+)[^$]*\$([\d.]+)/i)

  return {
    name: 'gpt-4o',
    provider: 'openai',
    scores: { reasoning: 0, knowledge: 0, math: 0, code: 0 },
    ctxSize: 128_000,
    priceIn:  m ? +m[1] : 0,
    priceOut: m ? +m[2] : 0,
    latency:  0,
    lastUpdated: new Date().toISOString(),
    dataVersion: DATA_VERSION,
    paramsBillions: 0,
    source: 'openai-price',
  }
}

/* ─────────── merge helper ─────────── */
function merge(base: Meta[], patch: Meta) {
  const i = base.findIndex(
    m => m.name === patch.name && m.provider === patch.provider
  )
  i >= 0 ? (base[i] = { ...base[i], ...patch }) : base.push(patch)
}

/* ─────────── main refresh ─────────── */
async function main() {
  const base: Meta[] = JSON.parse(fs.readFileSync(dataPath, 'utf-8'))

  merge(base, await fetchOpenAI())

  const hf = await fetchHF(25)
  hf.forEach(p => merge(base, p))

  base.sort(
    (a, b) =>
      a.provider.localeCompare(b.provider) || a.name.localeCompare(b.name)
  )

  const ajv = new Ajv()
  addFormats(ajv)
  const schema   = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'))
  const validate = ajv.compile(schema)
  base.forEach(m => {
    if (!validate(m)) throw new Error(JSON.stringify(validate.errors, null, 2))
  })

  fs.writeFileSync(dataPath, JSON.stringify(base, null, 2) + '\n')
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
