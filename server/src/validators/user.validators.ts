import { z } from 'zod';
import { objectId, paginationQuery } from './common.js';

export const createUserBody = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    email: z.string().trim().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    department: z.string().trim().max(80).optional(),
    phone: z.string().trim().max(30).optional(),
  })
  .strict();

export const updateUserBody = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80).optional(),
    department: z.string().trim().max(80).optional(),
    phone: z.string().trim().max(30).optional(),
  })
  .strict();

export const statusBody = z
  .object({
    isActive: z.boolean(),
  })
  .strict();

export const listAdminsQuery = paginationQuery.extend({
  search: z.string().trim().max(100).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export const listEmployeesQuery = listAdminsQuery.extend({
  managerId: objectId.optional(),
});

export type CreateUserInput = z.infer<typeof createUserBody>;
export type UpdateUserInput = z.infer<typeof updateUserBody>;
export type StatusInput = z.infer<typeof statusBody>;
export type ListAdminsQuery = z.infer<typeof listAdminsQuery>;
export type ListEmployeesQuery = z.infer<typeof listEmployeesQuery>;
