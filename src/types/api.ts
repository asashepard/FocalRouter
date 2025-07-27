// src/types/api.ts
import { z } from "zod";

export const routeRequestSchema = z.object({
  prompt: z.string(),
  keys: z.record(z.string()).optional()
});

export type RouteRequest = z.infer<typeof routeRequestSchema>;

export const routeResponseSchema = z.object({
  model: z.string(),
  response: z.string()
});

export type RouteResponse = z.infer<typeof routeResponseSchema>;
