import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

type AuthState = {
  session: Session | null;
  user: User | null;
  isAdmin: boolean | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string) => Promise<{ error: Error | null; needsConfirmation?: boolean }>;
  signOut: () => Promise<void>;
  refreshAdmin: () => Promise<void>;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

const adminEmailsEnv = typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADMIN_EMAILS
  ? (import.meta.env.VITE_ADMIN_EMAILS as string).split(',').map((e: string) => e.trim().toLowerCase()).filter(Boolean)
  : [];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAdmin = useCallback(async (uid: string): Promise<boolean> => {
    if (adminEmailsEnv.length > 0) {
      return false;
    }
    const { data, error } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', uid)
      .maybeSingle();
    if (error) return false;
    return !!data;
  }, []);

  const refreshAdmin = useCallback(async () => {
    const u = (await supabase.auth.getUser()).data.user;
    if (!u) {
      setIsAdmin(false);
      return;
    }
    if (adminEmailsEnv.length > 0) {
      const email = u.email?.toLowerCase();
      setIsAdmin(!!email && adminEmailsEnv.includes(email));
      return;
    }
    const admin = await checkAdmin(u.id);
    setIsAdmin(admin);
  }, [checkAdmin]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) {
        if (adminEmailsEnv.length > 0) {
          const email = s.user.email?.toLowerCase();
          setIsAdmin(!!email && adminEmailsEnv.includes(email));
        } else {
          checkAdmin(s.user.id).then(setIsAdmin);
        }
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) {
        if (adminEmailsEnv.length > 0) {
          const email = s.user.email?.toLowerCase();
          setIsAdmin(!!email && adminEmailsEnv.includes(email));
        } else {
          checkAdmin(s.user.id).then(setIsAdmin);
        }
      } else {
        setIsAdmin(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [checkAdmin]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error as Error | null };
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    const needsConfirmation = !!data?.user && !data?.session && !error;
    return { error: error as Error | null, needsConfirmation };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
  }, []);

  const value: AuthState = {
    session,
    user,
    isAdmin,
    loading,
    signIn,
    signUp,
    signOut,
    refreshAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (ctx === undefined) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
