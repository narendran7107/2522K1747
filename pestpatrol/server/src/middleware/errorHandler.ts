import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export class HttpError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: 'API route not found' });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.status).json({
      error: err.message,
      details: err.details,
    });
    return;
  }

  const message = err instanceof Error ? err.message : 'Internal server error';
  if (message.includes('UNIQUE constraint failed')) {
    res.status(409).json({ error: 'A record with that unique value already exists.' });
    return;
  }
  if (message.includes('Only image files')) {
    res.status(400).json({ error: message });
    return;
  }
  if (message.includes('File too large')) {
    res.status(413).json({ error: 'Uploaded image must be 5 MB or smaller.' });
    return;
  }

  console.error('[PestPatrol API Error]', err);
  res.status(500).json({ error: message });
}
