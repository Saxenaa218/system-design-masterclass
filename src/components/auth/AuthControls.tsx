import { LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../../lib/authContextValue';
import { GoogleMark } from './LoginPromptModal';

const userInitials = (name: string) => name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();

export const AuthControls = () => {
  const { user, isReady, isSigningOut, signIn, signOut } = useAuth();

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
        className="btn btn-secondary inline-flex items-center justify-center font-mono text-[11px] font-bold uppercase tracking-wider py-2 px-3.5 border border-border-subtle bg-transparent text-text-primary hover:border-border-active hover:bg-card-hover transition-colors min-w-[36px] max-sm:px-2 cursor-pointer"
        onClick={() => signIn()}
      >
        <GoogleMark className="w-[15px] h-[15px] shrink-0 inline-block mr-1.5" />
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
