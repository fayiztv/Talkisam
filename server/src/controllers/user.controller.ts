import type { NextFunction, Request, Response } from 'express';
import {
  createUser,
  listEmployeeOptions,
  listUsers,
  setUserStatus,
  updateUser,
} from '../services/user.service.js';
import type {
  CreateUserInput,
  ListEmployeesQuery,
  StatusInput,
  UpdateUserInput,
} from '../validators/user.validators.js';

function makeCreateHandler(role: 'admin' | 'employee') {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const body = req.validated?.body as CreateUserInput;
      const created = await createUser(req.user!, body, role);
      res.status(201).json({ data: created });
    } catch (err) {
      next(err);
    }
  };
}

function makeListHandler(role: 'admin' | 'employee') {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.validated?.query as ListEmployeesQuery;
      const result = await listUsers(req.user!, role, query);
      res.json(result);
    } catch (err) {
      next(err);
    }
  };
}

function makeUpdateHandler(role: 'admin' | 'employee') {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validated?.params as { id: string };
      const body = req.validated?.body as UpdateUserInput;
      const updated = await updateUser(req.user!, id, role, body);
      res.json({ data: updated });
    } catch (err) {
      next(err);
    }
  };
}

function makeStatusHandler(role: 'admin' | 'employee') {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.validated?.params as { id: string };
      const { isActive } = req.validated?.body as StatusInput;
      const updated = await setUserStatus(req.user!, id, role, isActive);
      res.json({ data: updated });
    } catch (err) {
      next(err);
    }
  };
}

export const createAdmin = makeCreateHandler('admin');
export const listAdmins = makeListHandler('admin');
export const updateAdmin = makeUpdateHandler('admin');
export const setAdminStatus = makeStatusHandler('admin');

export const createEmployee = makeCreateHandler('employee');
export const listEmployees = makeListHandler('employee');
export const updateEmployee = makeUpdateHandler('employee');
export const setEmployeeStatus = makeStatusHandler('employee');

export async function getEmployeeOptions(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const options = await listEmployeeOptions(req.user!);
    res.json({ data: options });
  } catch (err) {
    next(err);
  }
}
