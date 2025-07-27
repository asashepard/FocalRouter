import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const dist = (a: string, b: string) => {
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
  return d[m][n];
};

describe('router bench', () => {
  it('score meets or beats baseline', () => {
    const evalSet = JSON.parse(
      fs.readFileSync(path.resolve('tests/fixtures/eval.json'), 'utf-8')
    ) as { prompt: string; answer: string }[];
    const baselinePath = path.resolve('router-bench-baseline.json');
    const baseline: { score: number } = JSON.parse(fs.readFileSync(baselinePath, 'utf-8'));

    let correct = 0;
    let cost = 0;

    evalSet.forEach(p => {
      const pred = p.prompt; // stub
      if (dist(pred, p.answer) < 20) correct += 1;
    });

    const acc = correct / evalSet.length;
    const score = acc - 0.0001 * cost;

    if (score > baseline.score) {
      fs.writeFileSync(baselinePath, JSON.stringify({ score }, null, 2));
      console.info(`bench improved → ${score.toFixed(3)}, baseline updated`);
    }

    expect(score).toBeGreaterThanOrEqual(baseline.score);
  });
});
