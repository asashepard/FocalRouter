import React, { useState } from 'react';
import { loadCsv, CsvQ } from '../utils/loadCsv';
import { sampleWithSeed } from '../utils/seedTools';
import chooseBestModelForPrompt from '../chooseBestModelForPrompt';
import { callLLM } from '../utils/callLLM';
import { getRegistry, ModelMeta } from '../modelRegistry';

type RunState = 'idle' | 'running' | 'done' | 'fail';

function blended(m: ModelMeta) {
  return (m.priceIn + m.priceOut) / 2;
}

type RunnerProps = {
  dataset: string;
  title: string;
};

function BenchmarkRunner({ dataset, title }: RunnerProps) {
  const [csv, setCsv] = useState<CsvQ[] | null>(null);
  const [state, setState] = useState<RunState>('idle');
  const [log, setLog] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [seed, setSeed] = useState<number>(() => Math.floor(Math.random() * 9_999_999));
  const [n, setN] = useState(10);

  const append = (l: string) => setLog(p => [...p.slice(-199), l]);

  const run = async () => {
    try {
      setState('running');
      setLog([]);
      setIdx(0);
      setCorrect(0);

      append('Loading CSV…');
      const all = csv ?? (await loadCsv(dataset));
      setCsv(all);
      if (n < 1 || n > all.length) throw new Error('Invalid N');

      const sample = sampleWithSeed(all, n, seed);
      const g4o = getRegistry().find(m => m.name === 'gpt-4o')!;

      let okCnt = 0;
      let costActual = 0;
      let cost4o = 0;

      for (let i = 0; i < sample.length; i++) {
        setIdx(i);
        const q = sample[i];
        const prompt =
          q.prompt +
          '\n\n' +
          ['A', 'B', 'C', 'D']
            .map(k => `${k}. ${q[k as keyof CsvQ]}`)
            .join('\n') +
          '\n\nRespond **only** with one of the letters A, B, C, or D. No explanation.';

        const modelInfo = chooseBestModelForPrompt(prompt);
        const resp = await callLLM(
          modelInfo.provider,
          modelInfo.name,
          [{ role: 'user', content: prompt }]
        );

        const pickLetter = (r: string): string | null => {
          const c = r.trim().toUpperCase();
          if (/^[ABCD]$/.test(c[0])) return c[0];
          const m = c.match(/\b([ABCD])[\).]/);
          if (m) return m[1];
          for (const L of ['A', 'B', 'C', 'D'] as const) {
            const t = q[L].toUpperCase().replace(/[^A-Z0-9]/g, ' ');
            if (t && c.includes(t)) return L;
          }
          return null;
        };

        const letter = pickLetter(resp);
        const ok = letter === q.answer;
        if (ok) okCnt++;

        const tok = Math.round((prompt.length + resp.length) / 4);
        costActual += (tok * blended(modelInfo)) / 1_000_000;
        cost4o += (tok * blended(g4o)) / 1_000_000;

        setCorrect(okCnt);
        append(`${i + 1}/${n} ${ok ? '✓' : '✗'} (${letter ?? '?'}) via ${modelInfo.name}`);
      }

      const pct = Math.round((100 * okCnt) / n);
      const savings = cost4o - costActual;
      const savePct = cost4o ? Math.round((100 * savings) / cost4o) : 0;

      append(
        `Done – score ${okCnt}/${n} (${pct}%)\n` +
          `Cost $${costActual.toFixed(4)} | GPT-4o $${cost4o.toFixed(
            4
          )} | Saved $${savings.toFixed(4)} (${savePct}%)`
      );

      setState('done');
    } catch (e: any) {
      append('ERROR ' + e.message);
      setState('fail');
    }
  };

  return (
    <section>
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      <div style={{ fontSize: 13, marginBottom: 6 }}>
        <label>
          Seed&nbsp;
          <input
            type="number"
            value={seed}
            onChange={e => setSeed(+e.target.value || 0)}
            style={{ width: 90 }}
          />
        </label>
        &nbsp;&nbsp;
        <label>
          N&nbsp;
          <input
            type="number"
            value={n}
            onChange={e => setN(+e.target.value || 1)}
            style={{ width: 60 }}
          />
        </label>
      </div>
      {state !== 'running' && (
        <>
          <button onClick={run} style={{ marginBottom: 8 }}>
            Run&nbsp;({n}Q)
          </button>
          <div>Costs will be incurred based on the models used.</div>
        </>
      )}
      {state === 'running' && (
        <div style={{ marginBottom: 8 }}>
          <div>
            Q {idx + 1}/{n}
          </div>
          <progress value={idx + 1} max={n} style={{ width: '100%' }} />
        </div>
      )}
      <pre
        style={{
          maxHeight: 260,
          overflowY: 'auto',
          background: '#f6f6f6',
          padding: 6,
          borderRadius: 4,
          fontSize: 12
        }}
      >
        {log.join('\n')}
      </pre>
    </section>
  );
}

export default function MMLURunner() {
  return <BenchmarkRunner dataset="mmlu" title="MMLU CSV" />;
}
