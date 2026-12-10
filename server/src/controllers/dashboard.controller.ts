import type { NextFunction, Request, Response } from 'express';
import { getDashboard } from '../services/dashboard.service.js';

export async function getDashboardHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await getDashboard(req.user!);
    res.json({ data });
  } catch (err) {
    next(err);
  }
}
