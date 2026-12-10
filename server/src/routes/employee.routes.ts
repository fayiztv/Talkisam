import { Router } from 'express';
import {
  createEmployee,
  getEmployeeOptions,
  listEmployees,
  setEmployeeStatus,
  updateEmployee,
} from '../controllers/user.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { createAccountLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { idParam } from '../validators/common.js';
import {
  createUserBody,
  listEmployeesQuery,
  statusBody,
  updateUserBody,
} from '../validators/user.validators.js';

export const employeeRouter = Router();

employeeRouter.get(
  '/options',
  authenticate,
  authorize('admin'),
  getEmployeeOptions
);

employeeRouter.post(
  '/',
  authenticate,
  authorize('admin'),
  createAccountLimiter,
  validate({ body: createUserBody }),
  createEmployee
);

employeeRouter.get(
  '/',
  authenticate,
  authorize('superAdmin', 'admin'),
  validate({ query: listEmployeesQuery }),
  listEmployees
);

employeeRouter.patch(
  '/:id',
  authenticate,
  authorize('admin'),
  validate({ params: idParam, body: updateUserBody }),
  updateEmployee
);

employeeRouter.patch(
  '/:id/status',
  authenticate,
  authorize('admin'),
  validate({ params: idParam, body: statusBody }),
  setEmployeeStatus
);
