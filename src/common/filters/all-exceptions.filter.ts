import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import type { RequestWithId } from '../middleware/request-id.middleware.js';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<RequestWithId>();
    const res = ctx.getResponse<Response>();
    const requestId = req.requestId ?? 'unknown';
    const timestamp = new Date().toISOString();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const payload = exception.getResponse();
      if (statusCode >= 500) {
        message = 'Internal server error';
      } else if (statusCode === HttpStatus.BAD_REQUEST) {
        message = 'Validation failed';
      } else if (typeof payload === 'string') {
        message = payload;
      } else if (payload && typeof payload === 'object' && 'message' in payload) {
        const supplied = (payload as { message?: unknown }).message;
        if (typeof supplied === 'string' || Array.isArray(supplied)) message = supplied as string | string[];
      } else {
        message = exception.message;
      }
    }

    if (statusCode >= 500) {
      console.error(`[exception] id=${requestId} status=${statusCode}`, exception);
    } else {
      console.warn(`[exception] id=${requestId} status=${statusCode} message=${Array.isArray(message) ? message.join(', ') : message}`);
    }

    res.status(statusCode).json({ statusCode, message, requestId, timestamp });
  }
}
