import { LogOut, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SignedInUser {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

const userInitials = (name: string) => name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();

const GoogleIcon = () => (
  <svg className="w-[15px] h-[15px] shrink-0 inline-block mr-1.5" viewBox="0 0 18 18" aria-hidden="true">
    <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" />
    <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" />
    <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" />
    <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" />
  </svg>
);

export const AuthControls = () => {
  const [user, setUser] = useState<SignedInUser | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/auth/me', { signal: controller.signal })
      .then(async response => response.ok ? response.json() : null)
      .then(payload => setUser(payload?.user ?? null))
      .catch(error => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setUser(null);
      })
      .finally(() => setIsReady(true));
    return () => controller.abort();
  }, []);

  const signIn = () => {
    const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    window.location.assign(`/api/auth/google?returnTo=${encodeURIComponent(returnTo)}`);
  };

  const signOut = async () => {
    setIsSigningOut(true);
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (response.ok) setUser(null);
    } finally {
      setIsSigningOut(false);
    }
  };

  if (!isReady) {
    return (
      <div
        className="w-[140px] h-[38px] rounded-[6px] border border-border-subtle bg-gradient-to-r from-surface via-card-hover to-surface bg-[length:200%_100%] animate-[auth-loading_1.2s_ease-in-out_infinite]"
        aria-hidden="true"
      />
    );
  }

  if (!user) {
    return (
      <button
        type="button"
        className="btn btn-secondary inline-flex items-center justify-center font-mono text-[11px] font-bold uppercase tracking-wider py-2 px-3.5 border border-border-subtle bg-transparent text-text-primary hover:border-border-active hover:bg-card-hover transition-colors min-w-[36px] max-sm:px-2"
        onClick={signIn}
      >
        <GoogleIcon />
        <span className="max-sm:hidden">Login/Signup</span>
      </button>
    );
  }

  return (
    <div className="inline-flex items-center border border-border-glass bg-card rounded-[6px] overflow-hidden h-[38px]">
      <div className="inline-flex items-center gap-2 px-2.5 max-w-[180px] max-sm:pr-1" title={user.email}>
        {user.picture ? (
          <img
            className="w-[22px] h-[22px] rounded-full border border-border-glass object-cover shrink-0"
            src={user.picture}
            alt=""
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="w-[22px] h-[22px] rounded-full border border-border-glass shrink-0 inline-grid place-items-center bg-surface text-cyan font-mono text-[9px] font-bold">
            <UserRound size={14} />
            <span>{userInitials(user.name)}</span>
          </span>
        )}
        <span className="font-mono text-[11px] font-bold tracking-wider text-text-primary truncate max-sm:hidden">
          {user.name}
        </span>
      </div>
      <button
        type="button"
        className="h-full px-2.5 border-0 border-l border-border-glass bg-transparent text-text-muted cursor-pointer inline-flex items-center justify-center transition-colors duration-150 hover:bg-rose/10 hover:text-rose disabled:cursor-wait"
        onClick={() => void signOut()}
        disabled={isSigningOut}
        aria-label="Sign out"
      >
        {isSigningOut ? (
          <span className="w-2 h-2 bg-cyan rounded-full animate-pulse" />
        ) : (
          <LogOut size={15} />
        )}
      </button>
    </div>
  );
};
