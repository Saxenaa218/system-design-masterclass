import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext, type AuthContextValue, type SignedInUser } from './authContextValue';

export type { SignedInUser } from './authContextValue';

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [user, setUser] = useState<SignedInUser | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/auth/me', { signal: controller.signal })
      .then(async response => (response.ok ? response.json() : null))
      .then(payload => setUser(payload?.user ?? null))
      .catch(error => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setUser(null);
      })
      .finally(() => setIsReady(true));
    return () => controller.abort();
  }, []);

  const signIn = useCallback((returnToOverride?: string) => {
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    const returnTo = returnToOverride && returnToOverride.startsWith('/') ? returnToOverride : currentUrl;
    window.location.assign(`/api/auth/google?returnTo=${encodeURIComponent(returnTo)}`);
  }, []);

  const signOut = useCallback(async () => {
    setIsSigningOut(true);
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (response.ok) setUser(null);
    } finally {
      setIsSigningOut(false);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isReady, isSigningOut, signIn, signOut }),
    [user, isReady, isSigningOut, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
