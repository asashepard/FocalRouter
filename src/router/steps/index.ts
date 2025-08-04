import classifier from './classifier';
import complexity from './complexity';
import bandit from './bandit';
import score from './score';
import pareto from './pareto';
import cheapest from './cheapest';
import llm from './llm';

export const STEP_HANDLERS = {
  classifier,
  complexity,
  bandit,
  score,
  pareto,
  cheapest,
  thrift: cheapest,
  llm
} as const;

export type StepId = keyof typeof STEP_HANDLERS;
export type StepHandler = (typeof STEP_HANDLERS)[StepId];
