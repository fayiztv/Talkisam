import { Router, type Request, type Response } from 'express';
import { authRouter } from './auth.routes.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req: Request, res: Response) => {
  res.json({ data: { status: 'ok' } });
});

apiRouter.use('/auth', authRouter);
