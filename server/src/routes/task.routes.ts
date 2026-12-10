import { Router } from 'express';
import {
  addTaskCommentHandler,
  createTaskHandler,
  deleteTaskHandler,
  getTaskActivityHandler,
  getTaskByIdHandler,
  getTaskSummaryHandler,
  listTasksHandler,
  updateTaskHandler,
  updateTaskStatusHandler,
} from '../controllers/task.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { idParam } from '../validators/common.js';
import {
  createCommentBody,
  createTaskBody,
  listTasksQuery,
  updateTaskBody,
  updateTaskStatusBody,
} from '../validators/task.validators.js';

export const taskRouter = Router();

taskRouter.get(
  '/summary',
  authenticate,
  authorize('superAdmin', 'admin', 'employee'),
  getTaskSummaryHandler
);

taskRouter.get(
  '/',
  authenticate,
  authorize('superAdmin', 'admin', 'employee'),
  validate({ query: listTasksQuery }),
  listTasksHandler
);

taskRouter.post(
  '/',
  authenticate,
  authorize('admin'),
  validate({ body: createTaskBody }),
  createTaskHandler
);

taskRouter.get(
  '/:id',
  authenticate,
  authorize('superAdmin', 'admin', 'employee'),
  validate({ params: idParam }),
  getTaskByIdHandler
);

taskRouter.patch(
  '/:id',
  authenticate,
  authorize('admin'),
  validate({ params: idParam, body: updateTaskBody }),
  updateTaskHandler
);

taskRouter.patch(
  '/:id/status',
  authenticate,
  authorize('admin', 'employee'),
  validate({ params: idParam, body: updateTaskStatusBody }),
  updateTaskStatusHandler
);

taskRouter.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  validate({ params: idParam }),
  deleteTaskHandler
);

taskRouter.get(
  '/:id/activity',
  authenticate,
  authorize('superAdmin', 'admin', 'employee'),
  validate({ params: idParam }),
  getTaskActivityHandler
);

taskRouter.post(
  '/:id/comments',
  authenticate,
  authorize('admin', 'employee'),
  validate({ params: idParam, body: createCommentBody }),
  addTaskCommentHandler
);
