import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { LocalUser } from '../types/compliance';

interface AuthModalProps {
  open: boolean;
  notice?: string | null;
  onClose: () => void;
  onSignIn: (user: LocalUser) => void;
}

export function AuthModal({ open, notice, onClose, onSignIn }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    setError('');
    onSignIn({
      id: `local-${Date.now()}`,
      name: mode === 'signup' ? name.trim() : trimmedEmail.split('@')[0],
      email: trimmedEmail,
      isGuestDemo: false,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B0A1A]/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-[#EAD8DD] bg-white p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="auth-modal-title" className="font-display text-2xl font-semibold text-[#3B0A1A]">
              {mode === 'signin' ? 'Sign in to your workspace' : 'Create your workspace'}
            </h2>
            <p className="mt-1 text-sm text-[#6E4A56]">
              Save your compliance assessments, checklists, and draft applications in this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="rounded-lg p-1.5 text-[#6E4A56] transition-colors hover:bg-[#FDF2F4] hover:text-[#3B0A1A] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {notice && (
          <p className="mt-4 rounded-xl border border-[#F2D5DD] bg-[#FDF2F4] px-3.5 py-2.5 text-xs font-medium text-[#B91C3C]">
            {notice}
          </p>
        )}

        <div className="mt-5 flex rounded-lg bg-[#FDF2F4] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
            }}
            className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors cursor-pointer ${
              mode === 'signin' ? 'bg-white text-[#3B0A1A] shadow-xs' : 'text-[#6E4A56]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors cursor-pointer ${
              mode === 'signup' ? 'bg-white text-[#3B0A1A] shadow-xs' : 'text-[#6E4A56]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="block text-sm font-medium text-[#3B0A1A]">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Ananya Chatterjee"
                className="mt-1.5 w-full rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3.5 py-2.5 text-sm text-[#3B0A1A] placeholder:text-[#9A7A84] focus:border-[#B91C3C] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-medium text-[#3B0A1A]">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="founder@yourbusiness.in"
              className="mt-1.5 w-full rounded-lg border border-[#DCC2C9] bg-[#FFFBFA] px-3.5 py-2.5 text-sm text-[#3B0A1A] placeholder:text-[#9A7A84] focus:border-[#B91C3C] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-[#FFF1F2] px-3 py-2 text-xs font-medium text-[#B91C3C]" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-[#B91C3C] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#961530] cursor-pointer"
          >
            {mode === 'signin' ? 'Continue to Workspace' : 'Create Local Workspace'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs leading-relaxed text-[#6E4A56]">
          Local workspace session only. Your details remain inside this browser and are not stored in a remote database.
        </p>
      </div>
    </div>
  );
}
