import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import axios from 'axios';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { api, getErrorMessage } from '../services/api';
import { auth } from '../services/firebase';
import type { User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  authError: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapFirebaseLoginError(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const code = String((err as { code?: unknown }).code);
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found' ||
      code === 'auth/invalid-email'
    ) {
      return 'Invalid email or password.';
    }
    if (code === 'auth/too-many-requests') {
      return 'Too many failed attempts. Please wait a moment and try again.';
    }
    if (code === 'auth/user-disabled') {
      return 'Your account has been deactivated. Contact an administrator.';
    }
    if (code === 'auth/network-request-failed') {
      return 'Network error. Check your connection and try again.';
    }
  }
  return getErrorMessage(err);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const fetchMe = useCallback(async (): Promise<User | null> => {
    try {
      const res = await api.get<{ data: User }>('/auth/me');
      setUser(res.data.data);
      setAuthError(null);
      return res.data.data;
    } catch (err) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined;
      const msg =
        status === 403
          ? 'Your account has been deactivated. Contact an administrator.'
          : status === 401
            ? getErrorMessage(err) || 'Your session is invalid or not provisioned.'
            : getErrorMessage(err);

      setAuthError(msg);
      setUser(null);
      if (status === 401 || status === 403) {
        try {
          await signOut(auth);
        } catch {
          // No catch
        }
      }
      return null;
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      await fetchMe();
      setLoading(false);
    });

    return () => unsubscribe();
  }, [fetchMe]);

  const login = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      throw new Error(mapFirebaseLoginError(err));
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthError(null);
    setUser(null);
    await signOut(auth);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    await fetchMe();
  }, [fetchMe]);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      authError,
      login,
      logout,
      refreshProfile,
      clearAuthError,
    }),
    [user, loading, authError, login, logout, refreshProfile, clearAuthError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
