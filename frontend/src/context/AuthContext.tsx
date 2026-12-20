import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import { authService } from '../services/auth.service';
import { profileService } from '../services/profile.service';
import { demoService } from '../services/demo.service';
import type { WorkerProfile, WorkerProfileInput } from '../types/auth';

const DEMO_META_KEY = 'shramshield_demo_meta';

interface StoredDemoMeta {
  isDemo: boolean;
  expiresAt?: string;
  employmentId?: string;
}

function readDemoMeta(): StoredDemoMeta | null {
  try {
    const raw = sessionStorage.getItem(DEMO_META_KEY);
    return raw ? (JSON.parse(raw) as StoredDemoMeta) : null;
  } catch {
    return null;
  }
}

function writeDemoMeta(meta: StoredDemoMeta | null) {
  try {
    if (!meta) {
      sessionStorage.removeItem(DEMO_META_KEY);
    } else {
      sessionStorage.setItem(DEMO_META_KEY, JSON.stringify(meta));
    }
  } catch {
    // ignore storage errors
  }
}

interface AuthContextValue {
  user: {
    uid: string;
    email: string | null;
    emailVerified: boolean;
  } | null;
  idToken: string | null;
  profile: WorkerProfile | null;
  loading: boolean;
  profileLoading: boolean;
  error: string | null;
  isNewUser: boolean;
  // Isolated Evaluator Demo State
  isDemo: boolean;
  demoLoading: boolean;
  demoExpiresAt: string | null;
  demoEmploymentId: string | null;
  demoRefreshNonce: number;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (data: WorkerProfileInput) => Promise<WorkerProfile>;
  startDemo: () => Promise<void>;
  restartDemo: () => Promise<void>;
  exitDemo: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<{
    uid: string;
    email: string | null;
    emailVerified: boolean;
  } | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<WorkerProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [profileLoading, setProfileLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isNewUser, setIsNewUser] = useState<boolean>(false);

  // Demo sandbox states
  const [isDemo, setIsDemo] = useState<boolean>(false);
  const [demoLoading, setDemoLoading] = useState<boolean>(false);
  const [demoExpiresAt, setDemoExpiresAt] = useState<string | null>(null);
  const [demoEmploymentId, setDemoEmploymentId] = useState<string | null>(null);
  const [demoRefreshNonce, setDemoRefreshNonce] = useState<number>(0);

  const clearError = useCallback(() => setError(null), []);

  const loadProfile = useCallback(async () => {
    try {
      setProfileLoading(true);
      const res = await profileService.getProfile();
      if (res.profile) {
        setProfile(res.profile);
        setIsNewUser(false);
      } else {
        setProfile(null);
        setIsNewUser(true);
      }
    } catch (err: unknown) {
      console.warn('[AuthContext] Failed to load worker profile:', err);
      setIsNewUser(true);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  // Set up Firebase Auth state listener for persistent sessions
  useEffect(() => {
    let isMounted = true;

    try {
      const unsubscribe = authService.onAuthStateChanged(async (firebaseUser) => {
        if (!isMounted) return;

        if (firebaseUser) {
          const tokenResult = await firebaseUser.getIdTokenResult();
          const token = tokenResult.token;
          const isDemoAccount =
            Boolean(tokenResult.claims?.isDemo) ||
            Boolean(firebaseUser.email?.endsWith('@demo.shramshield.invalid')) ||
            firebaseUser.uid.startsWith('demo_');

          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            emailVerified: firebaseUser.emailVerified,
          });
          setIdToken(token);

          if (isDemoAccount) {
            const stored = readDemoMeta();
            setIsDemo(true);
            setDemoExpiresAt(stored?.expiresAt || null);
            setDemoEmploymentId(stored?.employmentId || null);
          } else {
            setIsDemo(false);
            setDemoExpiresAt(null);
            setDemoEmploymentId(null);
            writeDemoMeta(null);
          }

          setLoading(false);
          await loadProfile();
        } else {
          setUser(null);
          setIdToken(null);
          setProfile(null);
          setIsNewUser(false);
          setIsDemo(false);
          setDemoExpiresAt(null);
          setDemoEmploymentId(null);
          writeDemoMeta(null);
          setLoading(false);
        }
      });

      return () => {
        isMounted = false;
        unsubscribe();
      };
    } catch (err: unknown) {
      if (isMounted) {
        const message = err instanceof Error ? err.message : 'Failed to initialize authentication listener';
        setError(message);
        setLoading(false);
      }
    }
  }, [loadProfile]);

  const login = async (email: string, password: string): Promise<void> => {
    setError(null);
    try {
      await authService.login(email, password);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to sign in';
      setError(message);
      throw err;
    }
  };

  const register = async (email: string, password: string): Promise<void> => {
    setError(null);
    try {
      await authService.register(email, password);
      setIsNewUser(true);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to register account';
      setError(message);
      throw err;
    }
  };

  const logout = async (): Promise<void> => {
    setError(null);
    try {
      if (isDemo) {
        await demoService.exitDemo();
      }
      await authService.logout();
      writeDemoMeta(null);
      setUser(null);
      setIdToken(null);
      setProfile(null);
      setIsNewUser(false);
      setIsDemo(false);
      setDemoExpiresAt(null);
      setDemoEmploymentId(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to sign out';
      setError(message);
      throw err;
    }
  };

  const startDemo = async (): Promise<void> => {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await demoService.startDemo();
      writeDemoMeta({
        isDemo: true,
        expiresAt: res.expiresAt,
        employmentId: res.employmentId,
      });
      setIsDemo(true);
      setDemoExpiresAt(res.expiresAt);
      setDemoEmploymentId(res.employmentId);
      await authService.loginWithCustomToken(res.customToken);
      setDemoRefreshNonce((n) => n + 1);
    } catch (err: unknown) {
      writeDemoMeta(null);
      setIsDemo(false);
      const message = err instanceof Error ? err.message : 'Failed to launch interactive demo';
      setError(message);
      throw err;
    } finally {
      setDemoLoading(false);
    }
  };

  const restartDemo = async (): Promise<void> => {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await demoService.restartDemo();
      writeDemoMeta({
        isDemo: true,
        expiresAt: res.expiresAt,
        employmentId: res.employmentId,
      });
      setDemoExpiresAt(res.expiresAt);
      setDemoEmploymentId(res.employmentId);
      await loadProfile();
      setDemoRefreshNonce((n) => n + 1);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to reset demo sandbox';
      setError(message);
      throw err;
    } finally {
      setDemoLoading(false);
    }
  };

  const exitDemo = async (): Promise<void> => {
    setError(null);
    setDemoLoading(true);
    try {
      try {
        sessionStorage.setItem('shramshield_exiting_demo', '1');
      } catch {
        // ignore
      }
      await demoService.exitDemo();
      await authService.logout();
      writeDemoMeta(null);
      setUser(null);
      setIdToken(null);
      setProfile(null);
      setIsNewUser(false);
      setIsDemo(false);
      setDemoExpiresAt(null);
      setDemoEmploymentId(null);
      window.location.hash = '#/landing';
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to exit demo session';
      setError(message);
      throw err;
    } finally {
      setDemoLoading(false);
    }
  };

  const resetPassword = async (email: string): Promise<void> => {
    setError(null);
    try {
      await authService.resetPassword(email);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to send password reset email';
      setError(message);
      throw err;
    }
  };

  const refreshProfile = async (): Promise<void> => {
    await loadProfile();
  };

  const updateProfile = async (data: WorkerProfileInput): Promise<WorkerProfile> => {
    setError(null);
    try {
      setProfileLoading(true);
      const res = await profileService.saveProfile(data);
      if (!res.profile) {
        throw new Error('Profile response did not contain updated profile');
      }
      setProfile(res.profile);
      setIsNewUser(false);
      return res.profile;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save profile';
      setError(message);
      throw err;
    } finally {
      setProfileLoading(false);
    }
  };

  const value = useMemo(
    () => ({
      user,
      idToken,
      profile,
      loading,
      profileLoading,
      error,
      isNewUser,
      isDemo,
      demoLoading,
      demoExpiresAt,
      demoEmploymentId,
      demoRefreshNonce,
      login,
      register,
      logout,
      resetPassword,
      refreshProfile,
      updateProfile,
      startDemo,
      restartDemo,
      exitDemo,
      clearError,
    }),
    [
      user,
      idToken,
      profile,
      loading,
      profileLoading,
      error,
      isNewUser,
      isDemo,
      demoLoading,
      demoExpiresAt,
      demoEmploymentId,
      demoRefreshNonce,
      clearError,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
