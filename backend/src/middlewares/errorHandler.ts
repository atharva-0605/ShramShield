import { Request, Response, NextFunction } from 'express';

interface HttpError extends Error {
  status?: number;
  statusCode?: number;
  type?: string;
}

export const errorHandler = (
  err: HttpError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const isProd = process.env.NODE_ENV === 'production';

  // Handle CORS rejections cleanly with 403
  if (err.message?.startsWith('CORS policy:')) {
    res.status(403).json({
      success: false,
      error: 'Forbidden',
      message: 'Origin not allowed by CORS policy.',
    });
    return;
  }

  // Handle oversized body payloads cleanly with 413
  if (err.type === 'entity.too.large' || err.status === 413) {
    res.status(413).json({
      success: false,
      error: 'PayloadTooLarge',
      message: 'Request payload exceeds the maximum allowed size.',
    });
    return;
  }

  const derivedStatus =
    err.status || err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);

  // Never leak raw internal server errors or stack traces in production
  const safeMessage =
    isProd && derivedStatus >= 500
      ? 'Internal Server Error'
      : err.message || 'Internal Server Error';

  res.status(derivedStatus).json({
    success: false,
    message: safeMessage,
    ...(!isProd && { stack: err.stack }),
  });
};
