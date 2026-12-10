import { z } from 'zod';
import { objectId, paginationQuery } from './common.js';

const isoDateString = z
  .string()
  .datetime({ offset: true, message: 'dueDate must be a valid ISO datetime string' });

export const createTaskBody = z
  .object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
    description: z.string().trim().max(2000).optional(),
    assignedTo: objectId,
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    dueDate: isoDateString,
  })
  .strict();

export const updateTaskBody = z
  .object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120).optional(),
    description: z.string().trim().max(2000).optional(),
    assignedTo: objectId.optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    status: z.enum(['pending', 'in_progress', 'completed']).optional(),
    dueDate: isoDateString.optional(),
  })
  .strict();

export const updateTaskStatusBody = z
  .object({
    status: z.enum(['pending', 'in_progress', 'completed']),
  })
  .strict();

export const createCommentBody = z
  .object({
    message: z.string().trim().min(1, 'Comment cannot be empty').max(1000),
  })
  .strict();

export const listTasksQuery = paginationQuery.extend({
  search: z.string().trim().max(100).optional(),
  status: z.enum(['pending', 'in_progress', 'completed']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  assignedTo: objectId.optional(),
  overdue: z.enum(['true', 'false']).optional(),
  sort: z.enum(['-createdAt', 'dueDate', '-dueDate']).default('-createdAt'),
});

export type CreateTaskInput = z.infer<typeof createTaskBody>;
export type UpdateTaskInput = z.infer<typeof updateTaskBody>;
export type UpdateTaskStatusInput = z.infer<typeof updateTaskStatusBody>;
export type CreateCommentInput = z.infer<typeof createCommentBody>;
export type ListTasksQuery = z.infer<typeof listTasksQuery>;
