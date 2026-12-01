import { createContext, useContext } from 'react';

export interface SignedInUser {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

export interface AuthContextValue {
  user: SignedInUser | null;
  isReady: boolean;
  isSigningOut: boolean;
  signIn: (returnToOverride?: string) => void;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
