import axios, { type AxiosError } from 'axios';
import { auth } from './firebase';

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
});

api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function isApiErrorEnvelope(data: unknown): data is ApiErrorEnvelope {
  return (
    typeof data === 'object' &&
    data !== null &&
    'error' in data &&
    typeof (data as { error?: unknown }).error === 'object' &&
    (data as { error?: unknown }).error !== null &&
    typeof (data as { error: { message?: unknown } }).error.message === 'string'
  );
}

export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const axiosErr = err as AxiosError<unknown>;
    const data = axiosErr.response?.data;
    if (isApiErrorEnvelope(data)) {
      return data.error.message;
    }
    if (axiosErr.message) {
      return axiosErr.message;
    }
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'An unexpected error occurred.';
}

export function getFieldErrors(err: unknown): ApiErrorDetail[] | undefined {
  if (!axios.isAxiosError(err)) {
    return undefined;
  }
  const data = (err as AxiosError<unknown>).response?.data;
  if (isApiErrorEnvelope(data) && Array.isArray(data.error.details)) {
    return data.error.details;
  }
  return undefined;
}
