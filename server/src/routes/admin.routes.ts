import { Router } from 'express';
import {
  createAdmin,
  listAdmins,
  setAdminStatus,
  updateAdmin,
} from '../controllers/user.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { createAccountLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { idParam } from '../validators/common.js';
import {
  createUserBody,
  listAdminsQuery,
  statusBody,
  updateUserBody,
} from '../validators/user.validators.js';

export const adminRouter = Router();

adminRouter.post(
  '/',
  authenticate,
  authorize('superAdmin'),
  createAccountLimiter,
  validate({ body: createUserBody }),
  createAdmin
);

adminRouter.get(
  '/',
  authenticate,
  authorize('superAdmin'),
  validate({ query: listAdminsQuery }),
  listAdmins
);

adminRouter.patch(
  '/:id',
  authenticate,
  authorize('superAdmin'),
  validate({ params: idParam, body: updateUserBody }),
  updateAdmin
);

adminRouter.patch(
  '/:id/status',
  authenticate,
  authorize('superAdmin'),
  validate({ params: idParam, body: statusBody }),
  setAdminStatus
);
