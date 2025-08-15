'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  getSession,
  getCurrentUser,
  signInWithEmail,
  signUpWithEmail,
  signOut as authSignOut,
  isAdmin as checkAdmin,
  updateProfile as updateUserProfile,
  onAuthStateChange,
  type User,
} from '@/lib/auth-utils';

type AuthState = {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
};

type AuthActions = {
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, userData: Partial<User>) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<User | null>;
  refreshUser: () => Promise<void>;
};

type UseAuthReturn = AuthState & AuthActions;

export function useAuth(): UseAuthReturn {
  const router = useRouter();
  const pathname = usePathname();
  
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    isAuthenticated: false,
    isAdmin: false,
  });

  // Initialize auth state
  const initializeAuth = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      
      const session = await getSession();
      if (!session) {
        setState({
          user: null,
          loading: false,
          isAuthenticated: false,
          isAdmin: false,
        });
        return;
      }

      const user = await getCurrentUser();
      if (!user) {
        await authSignOut();
        setState({
          user: null,
          loading: false,
          isAuthenticated: false,
          isAdmin: false,
        });
        return;
      }

      const adminStatus = await checkAdmin(user.id);
      
      setState({
        user,
        loading: false,
        isAuthenticated: true,
        isAdmin: adminStatus,
      });
    } catch (error) {
      console.error('Auth initialization error:', error);
      setState({
        user: null,
        loading: false,
        isAuthenticated: false,
        isAdmin: false,
      });
    }
  }, []);

  // Handle auth state changes
  useEffect(() => {
    initializeAuth();

    const { data: { subscription } } = onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        const user = await getCurrentUser();
        if (user) {
          const adminStatus = await checkAdmin(user.id);
          setState({
            user,
            loading: false,
            isAuthenticated: true,
            isAdmin: adminStatus,
          });
        }
      } else if (event === 'SIGNED_OUT') {
        setState({
          user: null,
          loading: false,
          isAuthenticated: false,
          isAdmin: false,
        });
        // Redirect to home or login if on a protected route
        if (!['/login', '/signup', '/forgot-password', '/'].includes(pathname)) {
          router.push('/login');
        }
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [initializeAuth, pathname, router]);

  // Sign in with email and password
  const signIn = async (email: string, password: string) => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      await signInWithEmail(email, password);
      const user = await getCurrentUser();
      
      if (user) {
        const adminStatus = await checkAdmin(user.id);
        setState({
          user,
          loading: false,
          isAuthenticated: true,
          isAdmin: adminStatus,
        });
        // Redirect to dashboard or intended URL
        const redirectTo = new URLSearchParams(window.location.search).get('redirectTo') || '/dashboard';
        router.push(redirectTo);
      }
    } catch (error) {
      console.error('Sign in error:', error);
      setState(prev => ({ ...prev, loading: false }));
      throw error;
    }
  };

  // Sign up with email and password
  const signUp = async (email: string, password: string, userData: Partial<User>) => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      await signUpWithEmail(email, password, userData);
      // User will be automatically signed in after sign up
      const user = await getCurrentUser();
      
      if (user) {
        setState({
          user,
          loading: false,
          isAuthenticated: true,
          isAdmin: false, // New users are not admins by default
        });
        // Redirect to dashboard after sign up
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Sign up error:', error);
      setState(prev => ({ ...prev, loading: false }));
      throw error;
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      await authSignOut();
      setState({
        user: null,
        loading: false,
        isAuthenticated: false,
        isAdmin: false,
      });
      router.push('/login');
    } catch (error) {
      console.error('Sign out error:', error);
      setState(prev => ({ ...prev, loading: false }));
      throw error;
    }
  };

  // Update user profile
  const updateProfile = async (updates: Partial<User>) => {
    if (!state.user) throw new Error('No user is currently signed in');
    
    try {
      setState(prev => ({ ...prev, loading: true }));
      const updatedUser = await updateUserProfile(state.user.id, updates);
      
      setState(prev => ({
        ...prev,
        user: { ...prev.user, ...updates } as User,
        loading: false,
      }));
      
      return updatedUser;
    } catch (error) {
      console.error('Update profile error:', error);
      setState(prev => ({ ...prev, loading: false }));
      throw error;
    }
  };

  // Refresh user data
  const refreshUser = async () => {
    if (!state.user) return;
    
    try {
      setState(prev => ({ ...prev, loading: true }));
      const user = await getCurrentUser();
      
      if (user) {
        const adminStatus = await checkAdmin(user.id);
        setState({
          user,
          loading: false,
          isAuthenticated: true,
          isAdmin: adminStatus,
        });
      }
    } catch (error) {
      console.error('Refresh user error:', error);
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  return {
    ...state,
    signIn,
    signUp,
    signOut,
    updateProfile,
    refreshUser,
  };
}
