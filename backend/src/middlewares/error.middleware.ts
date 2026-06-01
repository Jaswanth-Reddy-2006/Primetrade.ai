import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { env } from '../config/env';

export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  let error = { ...err };
  error.message = err.message;

  // Log the complete error internally
  console.error('💥 Error handler caught:', err);

  // Prisma Error Handling
  if (err.code) {
    switch (err.code) {
      case 'P2002': // Unique constraint violation
        const target = err.meta?.target ? (err.meta.target as string[]).join(', ') : 'fields';
        error = new AppError(`A record with this ${target} already exists.`, 409);
        break;
      case 'P2025': // Record not found
        error = new AppError('Resource not found', 404);
        break;
      default:
        error = new AppError('Database operation failed', 400);
    }
  }

  // Zod Validation Error handling (if done inline or passed to next)
  if (err.name === 'ZodError') {
    const details = err.errors.map((e: any) => ({
      field: e.path.join('.').replace(/^body\./, ''),
      message: e.message,
    }));
    error = new AppError('Validation failed', 400, details);
  }

  const statusCode = error.statusCode || 500;
  const status = error.status || 'error';

  return res.status(statusCode).json({
    success: false,
    status,
    message: error.message || 'Internal Server Error',
    errors: error.details && error.details.length > 0 ? error.details : undefined,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};
