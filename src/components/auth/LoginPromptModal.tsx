import React from 'react';
import { Award, CheckCircle2, Lock, RotateCcw, X } from 'lucide-react';
import { useAuth } from '../../lib/authContextValue';

interface LoginPromptModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  returnTo?: string;
}

export const GoogleMark: React.FC<{ className?: string }> = ({ className = 'w-[15px] h-[15px] shrink-0 inline-block' }) => (
  <svg className={className} viewBox="0 0 18 18" aria-hidden="true">
    <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" />
    <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" />
    <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" />
    <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" />
  </svg>
);

export const LoginPromptModal: React.FC<LoginPromptModalProps> = ({
  open,
  onClose,
  title = 'Sign in to Practice & Save Quiz Progress',
  description = 'Log in with Google so every question you answer, your accuracy across all 28 chapters, and your quiz history are saved to your account.',
  returnTo
}) => {
  const { signIn } = useAuth();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[120] bg-overlay backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-prompt-title"
    >
      <div className="relative w-full max-w-[480px] bg-card border border-border-active p-6 sm:p-7 shadow-[var(--shadow-lg)]">
        <button
          type="button"
          onClick={onClose}
          className="btn btn-ghost btn-icon btn-sm absolute top-3.5 right-3.5 cursor-pointer"
          aria-label="Close sign in prompt"
          title="Close"
        >
          <X size={16} />
        </button>

        <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-cyan mb-3">
          <Lock size={14} />
          <span>Account Required for Quiz Progress</span>
        </div>

        <h2
          id="login-prompt-title"
          className="font-display text-2xl sm:text-[26px] font-bold text-text-primary leading-tight mb-2.5"
        >
          {title}
        </h2>

        <p className="text-sm text-text-secondary leading-relaxed mb-5">
          {description}
        </p>

        <div className="bg-surface border border-border-glass p-3.5 mb-5 flex flex-col gap-2.5 text-xs text-text-secondary">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={14} className="text-emerald shrink-0" />
            <span>Saves answered questions & mastery across all 28 chapters</span>
          </div>
          <div className="flex items-center gap-2">
            <Award size={14} className="text-cyan shrink-0" />
            <span>Tracks category accuracy, weak spots & recent quiz sessions</span>
          </div>
          <div className="flex items-center gap-2">
            <RotateCcw size={14} className="text-cyan shrink-0" />
            <span>Returns you straight back to this exact page after login</span>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            className="btn btn-secondary cursor-pointer"
            onClick={onClose}
          >
            Not Now
          </button>
          <button
            type="button"
            className="btn btn-primary cursor-pointer"
            onClick={() => signIn(returnTo)}
          >
            <GoogleMark className="w-[15px] h-[15px] shrink-0" />
            <span>Continue to Login</span>
          </button>
        </div>
      </div>
    </div>
  );
};
