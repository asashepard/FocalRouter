/* scripts/hf-meta.ts */
import { ParquetReader } from 'parquetjs-lite';
import fetch from 'node-fetch';
import { Meta, DeepPartial } from './refresh-meta';

export interface HFRow {
  Model: string;
  "Average ⬆️": number;
  "Chat Template": boolean;
}

export async function fetchHF(topN = 5): Promise<DeepPartial<Meta>[]> {
  const url =
    'https://huggingface.co/datasets/open-llm-leaderboard/contents/resolve/main/data/train-00000-of-00001.parquet';
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());

  const reader = await ParquetReader.openBuffer(buf);
  const cursor = reader.getCursor();
  const rows: HFRow[] = [];
  for (let rec = await cursor.next(); rec; rec = await cursor.next())
    rows.push(rec as unknown as HFRow);
  await reader.close();

  return rows
    .filter(r => r["Average ⬆️"] > 0)
    .sort((a, b) => b["Average ⬆️"] - a["Average ⬆️"])
    .slice(0, topN)
    .map(r => ({
      name: r.Model,
      provider: 'huggingface',
      chatOrCode: r["Chat Template"] ? 'chat' : 'code',
      scores: { reasoning: r["Average ⬆️"] ?? 0 },
      lastUpdated: new Date().toISOString(),
      source: 'hf-contents-v2'
    }));
}
