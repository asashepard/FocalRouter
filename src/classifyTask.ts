export type TaskType = 'chat' | 'code';

const codeHint =
  /```|^\s*(import|from)\s+\S+|public\s+class|class\s+\w+|#include|using\s+namespace|def\s+\w+/im;

export function classify(prompt: string): TaskType {
  return codeHint.test(prompt) ? 'code' : 'chat';
}
