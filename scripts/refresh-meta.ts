import fs from 'node:fs';
import path from 'node:path';
import { fetchHF } from './hf-meta';
import Ajv from 'ajv';

export type Meta = typeof import('../data/model-meta.json')[number];
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

const dataPath = path.resolve('data/model-meta.json');
const schemaPath = path.resolve('data/model-meta.schema.json');

export async function fetchOpenAI(): Promise<DeepPartial<Meta>> {
  const html = await (await fetch('https://openai.com/api/pricing/')).text();
  const m = html.replace(/\n/g, ' ').match(/GPT-4o[^$]*\$([\d.]+)[^$]*\$([\d.]+)/i);
  if (!m) return {};
  return {
    name: 'gpt-4o',
    provider: 'openai',
    priceIn: +m[1],
    priceOut: +m[2],
    lastUpdated: new Date().toISOString(),
    source: 'openai-price'
  };
}

function merge(base: Meta[], patch: DeepPartial<Meta>): Meta[] {
  const idx = base.findIndex(m => m.name === patch.name && m.provider === patch.provider);
  if (idx >= 0) base[idx] = { ...base[idx], ...patch } as Meta;
  else base.push(patch as Meta);
  return base;
}

async function main() {
  const base: Meta[] = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  const openaiPatch = await fetchOpenAI();
  merge(base, openaiPatch);
  const hfPatches = await fetchHF();
  hfPatches.forEach(p => merge(base, p));
  base.sort((a, b) => a.provider.localeCompare(b.provider) || a.name.localeCompare(b.name));
  const ajv = new Ajv();
  const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
  const validate = ajv.compile(schema);
  base.forEach(m => {
    if (!validate(m)) throw new Error(JSON.stringify(validate.errors, null, 2));
  });
  fs.writeFileSync(dataPath, JSON.stringify(base, null, 2) + '\n');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});