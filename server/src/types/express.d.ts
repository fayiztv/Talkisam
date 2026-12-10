import type { Role } from '../models/User.js';

export interface AuthUser {
  id: string;
  firebaseUid: string;
  role: Role;
  managerId: string | null;
  name: string;
  email: string;
}

export interface ValidatedRequestData {
  body?: unknown;
  query?: unknown;
  params?: unknown;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      validated?: ValidatedRequestData;
    }
  }
}

export {};
