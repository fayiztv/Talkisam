import rateLimit from 'express-rate-limit';

const rateLimitBody = {
  error: {
    code: 'RATE_LIMITED',
    message: 'Too many requests, please try again later.',
  },
};

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: rateLimitBody,
});

export const createAccountLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: rateLimitBody,
});
