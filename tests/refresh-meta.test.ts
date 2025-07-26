import { describe, it, expect, beforeEach, vi } from 'vitest';
import nock from 'nock';
import { fetchOpenAI } from '../scripts/refresh-meta';
import { fetchHF } from '../scripts/hf-meta';

/* mock parquetjs-lite so fetchHF runs without a real .parquet */
vi.mock('parquetjs-lite', () => ({
  ParquetReader: {
    openBuffer: async () => ({
      getCursor() {
        let done = false;
        return {
          async next() {
            if (done) return null;
            done = true;
            return {
              Model: 'example/model',
              'Average ⬆️': 88,
              'Chat Template': true
            };
          }
        };
      },
      async close() {}
    })
  }
}));

const openaiHtml =
  '<table><tr><td>GPT-4o</td><td>$5</td><td>$20</td></tr></table>';

describe('meta scrapers', () => {
  beforeEach(() => nock.cleanAll());

  it('parses OpenAI pricing', async () => {
    nock('https://openai.com').get('/api/pricing/').reply(200, openaiHtml);
    const meta = await fetchOpenAI();
    expect(meta.priceIn).toBe(5);
    expect(meta.priceOut).toBe(20);
  });

  it('parses HF leaderboard', async () => {
    nock('https://huggingface.co')
      .get(/contents\/resolve/)
      .reply(200, Buffer.from('stub'));
    const rows = await fetchHF(1);
    expect(rows[0]?.name).toBe('example/model');
    expect(rows[0]?.scores?.reasoning).toBe(88);
  });
});
