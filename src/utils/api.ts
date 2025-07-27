// src/utils/api.ts
import type { RouteRequest, RouteResponse } from "../types/api";

const base = import.meta.env.VITE_API_BASE || "";

export async function route(prompt: string, keys?: Record<string, string>): Promise<RouteResponse> {
  const body: RouteRequest = { prompt, keys };
  const res = await fetch(`${base}/api/route`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json() as Promise<RouteResponse>;
}
