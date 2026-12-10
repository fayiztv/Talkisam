import { Router } from 'express';
import { getDashboardHandler } from '../controllers/dashboard.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

export const dashboardRouter = Router();

dashboardRouter.get(
  '/',
  authenticate,
  authorize('superAdmin', 'admin'),
  getDashboardHandler
);
