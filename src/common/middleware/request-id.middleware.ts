import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

export interface RequestWithId extends Request { requestId?: string }

export class RequestIdMiddleware {
  use(req: RequestWithId, res: Response, next: NextFunction): void {
    const requestId = randomUUID();
    req.requestId = requestId;
    res.setHeader('X-Request-ID', requestId);
    console.log(`[request] id=${requestId} method=${req.method} url=${req.originalUrl}`);
    next();
  }
}
