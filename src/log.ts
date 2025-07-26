import { createHash } from 'node:crypto';

export type RoutingEvent = {
  promptHash: string;
  model: string;
  strategy: string;
  latencyMs: number;
  cost: number;
  outcomeScore: number;
  timestamp: string;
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

export const hashPrompt = (p: string) =>
  createHash('sha1').update(p).digest('hex').slice(0, 12);

export function logRoutingEvent(ev: RoutingEvent) {
  if (process.env.NODE_ENV !== 'production') console.debug('route-event', ev);
  put(ev);
}
