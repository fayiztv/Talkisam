import type { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { ApiError, type ErrorDetail } from '../utils/ApiError.js';

interface MongoDuplicateError {
  code: number;
  keyPattern?: Record<string, unknown>;
}

interface FirebaseAuthError {
  code: string;
  message?: string;
}

function isMongoDuplicateError(err: unknown): err is MongoDuplicateError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 11000
  );
}

function isFirebaseAuthError(err: unknown): err is FirebaseAuthError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as { code?: unknown }).code === 'string' &&
    (err as { code: string }).code.startsWith('auth/')
  );
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
    return;
  }

  if (err instanceof ZodError) {
    const details: ErrorDetail[] = err.issues.map((issue) => ({
      field: issue.path.join('.') || undefined,
      message: issue.message,
    }));
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details,
      },
    });
    return;
  }

  if (isMongoDuplicateError(err)) {
    const fields = err.keyPattern ? Object.keys(err.keyPattern) : [];
    const details: ErrorDetail[] | undefined =
      fields.length > 0
        ? fields.map((field) => ({ field, message: `${field} already exists` }))
        : undefined;
    res.status(409).json({
      error: {
        code: 'CONFLICT',
        message: 'Duplicate value for unique field',
        ...(details ? { details } : {}),
      },
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: `Invalid ${err.path}`,
        details: [{ field: err.path, message: 'Invalid identifier format' }],
      },
    });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details: ErrorDetail[] = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details,
      },
    });
    return;
  }

  if (isFirebaseAuthError(err)) {
    if (err.code === 'auth/email-already-exists') {
      res.status(409).json({
        error: {
          code: 'CONFLICT',
          message: 'Email already exists',
          details: [{ field: 'email', message: 'Email is already registered' }],
        },
      });
      return;
    }

    if (
      err.code === 'auth/id-token-expired' ||
      err.code === 'auth/argument-error'
    ) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid or expired authentication token',
        },
      });
      return;
    }
  }

  if (env.NODE_ENV === 'production') {
    console.error(err instanceof Error ? err.message : 'Internal server error');
  } else {
    console.error(err);
  }

  res.status(500).json({
    error: {
      code: 'INTERNAL',
      message: 'Internal server error',
    },
  });
};
