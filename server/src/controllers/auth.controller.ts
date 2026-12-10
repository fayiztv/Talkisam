import type { NextFunction, Request, Response } from 'express';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

interface PopulatedManager {
  _id: unknown;
  name: string;
}

export async function getMe(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw ApiError.unauthorized('Authentication required');
    }

    const query = User.findById(req.user.id).select('-firebaseUid -__v');

    if (req.user.role === 'employee') {
      query.populate<{ managerId: PopulatedManager | null }>('managerId', 'name');
    }

    const userDoc = await query.exec();
    if (!userDoc) {
      throw ApiError.unauthorized('Account not provisioned');
    }

    const raw = userDoc.toJSON() as Record<string, unknown>;
    const rawManager = raw.managerId as
      | { id?: string; _id?: unknown; name?: string }
      | string
      | null
      | undefined;

    if (
      req.user.role === 'employee' &&
      rawManager &&
      typeof rawManager === 'object' &&
      'name' in rawManager
    ) {
      const managerId = String(rawManager.id ?? rawManager._id);
      raw.managerId = managerId;
      raw.manager = {
        id: managerId,
        name: rawManager.name,
      };
    } else {
      raw.managerId = rawManager ? String(rawManager) : null;
    }

    res.json({ data: raw });
  } catch (err) {
    next(err);
  }
}
