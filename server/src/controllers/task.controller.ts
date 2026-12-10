import type { NextFunction, Request, Response } from 'express';
import {
  addTaskComment,
  createTask,
  deleteTask,
  getTaskActivity,
  getTaskById,
  getTaskSummary,
  listTasks,
  updateTask,
  updateTaskStatus,
} from '../services/task.service.js';
import type {
  CreateCommentInput,
  CreateTaskInput,
  ListTasksQuery,
  UpdateTaskInput,
  UpdateTaskStatusInput,
} from '../validators/task.validators.js';

export async function listTasksHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = req.validated?.query as ListTasksQuery;
    const result = await listTasks(req.user!, query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getTaskSummaryHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const summary = await getTaskSummary(req.user!);
    res.json({ data: summary });
  } catch (err) {
    next(err);
  }
}

export async function createTaskHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const body = req.validated?.body as CreateTaskInput;
    const created = await createTask(req.user!, body);
    res.status(201).json({ data: created });
  } catch (err) {
    next(err);
  }
}

export async function getTaskByIdHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.validated?.params as { id: string };
    const task = await getTaskById(req.user!, id);
    res.json({ data: task });
  } catch (err) {
    next(err);
  }
}

export async function updateTaskHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.validated?.params as { id: string };
    const body = req.validated?.body as UpdateTaskInput;
    const updated = await updateTask(req.user!, id, body);
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
}

export async function updateTaskStatusHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.validated?.params as { id: string };
    const { status } = req.validated?.body as UpdateTaskStatusInput;
    const updated = await updateTaskStatus(req.user!, id, status);
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteTaskHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.validated?.params as { id: string };
    await deleteTask(req.user!, id);
    res.json({ data: { deleted: true } });
  } catch (err) {
    next(err);
  }
}

export async function getTaskActivityHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.validated?.params as { id: string };
    const activity = await getTaskActivity(req.user!, id);
    res.json({ data: activity });
  } catch (err) {
    next(err);
  }
}

export async function addTaskCommentHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.validated?.params as { id: string };
    const { message } = req.validated?.body as CreateCommentInput;
    const comment = await addTaskComment(req.user!, id, message);
    res.status(201).json({ data: comment });
  } catch (err) {
    next(err);
  }
}
