import type { Request, Response, NextFunction } from 'express';

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
    res.status(400).json({ error: 'Malformed JSON request body.' });
    return;
  }

  const errCode = (err as { code?: string; errcode?: number } | null)?.code;
  const errMsg = err instanceof Error ? err.message : '';
  if (errCode === 'ERR_SQLITE_ERROR' || errMsg.includes('UNIQUE constraint failed')) {
    if (errMsg.includes('UNIQUE constraint failed')) {
      res.status(409).json({ error: 'A record with that unique value (SKU, email, or slug) already exists.' });
      return;
    }
    if (errMsg.includes('FOREIGN KEY constraint failed')) {
      res.status(400).json({ error: 'Referenced category or record does not exist.' });
      return;
    }
  }

  console.error('[API Error]', err);
  res.status(500).json({
    error: err instanceof Error ? err.message : 'Internal server error',
  });
}
