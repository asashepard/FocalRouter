// types/cors.d.ts
declare module "cors" {
  import { IncomingMessage } from "http";
  import { RequestHandler } from "express";

  export interface CorsOptions {
    origin?:
      | boolean
      | string
      | RegExp
      | (string | RegExp)[]
      | ((
          origin: string | undefined,
          callback: (err: Error | null, allow?: boolean) => void
        ) => void);
    methods?: string | string[];
    allowedHeaders?: string | string[];
    exposedHeaders?: string | string[];
    credentials?: boolean;
    maxAge?: number;
    preflightContinue?: boolean;
    optionsSuccessStatus?: number;
  }

  export type CorsOptionsDelegate = (
    req: IncomingMessage,
    callback: (err: Error | null, options?: CorsOptions) => void
  ) => void;

  interface Cors {
    (options?: CorsOptions | CorsOptionsDelegate): RequestHandler;
  }

  const cors: Cors;
  export default cors;
  export { cors, CorsOptions, CorsOptionsDelegate };
}