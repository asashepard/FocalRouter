import BanditStrategy, { recordOutcome } from '../src/router/bandit';
import { reset } from '../src/router/bandit/storage';

const mA: any = {
  name: 'A',
  provider: 'openai',
  chatOrCode: 'chat',
  ctxSize: 1e4,
  priceIn: 0.001,
  priceOut: 0.001,
  scores: { reasoning: 0, knowledge: 0, math: 0, truth: 0, code: 0 },
  latency: 0,
  lastUpdated: '',
  dataVersion: '',
  source: ''
};

const mB = { ...mA, name: 'B' };

describe('UCB-1', () => {
  beforeEach(() => reset());

  it('picks any unseen model', () => {
    const b = new BanditStrategy();
    const chosen = b.select([mA, mB], { prompt: '', taskType: 'chat', toks: 1 });
    expect([mA.name, mB.name]).toContain(chosen.name);
  });

  it('picks better-rewarded model', () => {
    recordOutcome('A', true, 1);
    recordOutcome('A', true, 1);
    recordOutcome('B', false, 1);
    const b = new BanditStrategy();
    const chosen = b.select([mA, mB], { prompt: '', taskType: 'chat', toks: 1 });
    expect(chosen.name).toBe('A');
  });
});
