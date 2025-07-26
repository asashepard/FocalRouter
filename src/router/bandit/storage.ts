type Stat = { plays: number; reward: number };
const key = 'banditStats';
const mem: Record<string, string> = {};

const store = () =>
  typeof window !== 'undefined' && window.localStorage
    ? window.localStorage
    : {
        getItem: (k: string) => mem[k] ?? null,
        setItem: (k: string, v: string) => {
          mem[k] = v;
        }
      };

const read = (): Record<string, Stat> => {
  const raw = store().getItem(key);
  return raw ? JSON.parse(raw) : {};
};
const write = (d: Record<string, Stat>) => store().setItem(key, JSON.stringify(d));

export const get = (m: string): Stat => read()[m] ?? { plays: 0, reward: 0 };

export const update = (m: string, delta: number) => {
  const all = read();
  const s = all[m] ?? { plays: 0, reward: 0 };
  s.plays += 1;
  s.reward += delta;
  all[m] = s;
  write(all);
};

export const reset = () => write({});
