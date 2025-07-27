export type RoutingEvent = {
  promptHash: string;
  model: string;
  strategy: string;
  latencyMs: number;
  cost: number;
  outcomeScore: number;
  timestamp: string;
};

/* fast 32-bit FNV-1a hash → 8-char hex */
export const hashPrompt = (str: string): string => {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return ('0000000' + (h >>> 0).toString(16)).slice(-8);
};

const put = (e: RoutingEvent) => {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return;
  const req = window.indexedDB.open('focalrouter', 1);
  req.onupgradeneeded = () => req.result.createObjectStore('events', { keyPath: 'timestamp' });
  req.onsuccess = () => {
    const db = req.result;
    const tx = db.transaction('events', 'readwrite');
    tx.objectStore('events').put(e);
  };
};

export function logRoutingEvent(ev: Omit<RoutingEvent, 'promptHash' | 'timestamp'> & { prompt: string }) {
  const rec: RoutingEvent = {
    ...ev,
    promptHash: hashPrompt(ev.prompt),
    timestamp: new Date().toISOString()
  };
  if (process.env.NODE_ENV !== 'production') console.debug('route-event', rec);
  put(rec);
}
