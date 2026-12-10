import { Router, type Request, type Response } from 'express';
import { adminRouter } from './admin.routes.js';
import { authRouter } from './auth.routes.js';
import { dashboardRouter } from './dashboard.routes.js';
import { employeeRouter } from './employee.routes.js';
import { taskRouter } from './task.routes.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req: Request, res: Response) => {
  res.json({ data: { status: 'ok' } });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/admins', adminRouter);
apiRouter.use('/employees', employeeRouter);
apiRouter.use('/tasks', taskRouter);
apiRouter.use('/dashboard', dashboardRouter);
