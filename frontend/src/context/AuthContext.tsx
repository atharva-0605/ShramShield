import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import { authService } from '../services/auth.service';
import { profileService } from '../services/profile.service';
import type { WorkerProfile, WorkerProfileInput } from '../types/auth';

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
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (data: WorkerProfileInput) => Promise<WorkerProfile>;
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
      // Profile might not exist yet for new registration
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
          const token = await firebaseUser.getIdToken();
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            emailVerified: firebaseUser.emailVerified,
          });
          setIdToken(token);
          setLoading(false);

          // Fetch profile for authenticated user
          await loadProfile();
        } else {
          setUser(null);
          setIdToken(null);
          setProfile(null);
          setIsNewUser(false);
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
      await authService.logout();
      setUser(null);
      setIdToken(null);
      setProfile(null);
      setIsNewUser(false);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to sign out';
      setError(message);
      throw err;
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
      login,
      register,
      logout,
      resetPassword,
      refreshProfile,
      updateProfile,
      clearError,
    }),
    [user, idToken, profile, loading, profileLoading, error, isNewUser, clearError]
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
