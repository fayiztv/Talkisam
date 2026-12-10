import { Router, type Request, type Response } from 'express';

export const apiRouter = Router();

apiRouter.get('/health', (_req: Request, res: Response) => {
  res.json({ data: { status: 'ok' } });
});
