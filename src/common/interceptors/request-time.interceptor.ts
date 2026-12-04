import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { finalize } from 'rxjs/operators';
import { performance } from 'node:perf_hooks';
import type { Observable } from 'rxjs';
import type { RequestWithId } from '../middleware/request-id.middleware.js';

@Injectable()
export class RequestTimeInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<RequestWithId>();
    const startedAt = performance.now();
    return next.handle().pipe(
      finalize(() => {
        const elapsedMs = (performance.now() - startedAt).toFixed(2);
        console.log(`[timing] id=${req.requestId ?? 'unknown'} method=${req.method} url=${req.originalUrl} durationMs=${elapsedMs}`);
      }),
    );
  }
}
