import { useEffect } from 'react';
import { LogOut, X } from 'lucide-react';

interface SignOutConfirmModalProps {
  open: boolean;
  userEmail?: string;
  onStay: () => void;
  onConfirmSignOut: () => void;
}

export function SignOutConfirmModal({
  open,
  userEmail,
  onStay,
  onConfirmSignOut,
}: SignOutConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onStay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onStay]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B0A1A]/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signout-confirm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onStay();
      }}
    >
      <div className="anim-page-enter shadow-layer-lg w-full max-w-sm rounded-2xl border border-[#EAD8DD] bg-white p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#B91C3C]">
            <LogOut className="h-5 w-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onStay}
            aria-label="Close confirmation dialog and stay"
            className="rounded-lg p-1.5 text-[#6E4A56] transition-colors hover:bg-[#FDF2F4] hover:text-[#3B0A1A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2
          id="signout-confirm-title"
          className="mt-4 font-display text-xl font-semibold text-[#3B0A1A]"
        >
          Sign out &amp; return to main page?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#6E4A56]">
          Do you want to sign out{userEmail ? ` (${userEmail})` : ''} and go back to the home page?
          Your saved history and checklist progress will stay safely stored.
        </p>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onStay}
            className="flex-1 rounded-xl border border-[#DCC2C9] bg-white px-4 py-2.5 text-sm font-semibold text-[#3B0A1A] transition-colors hover:bg-[#FDF2F4] cursor-pointer"
          >
            Stay
          </button>
          <button
            type="button"
            onClick={onConfirmSignOut}
            className="flex-1 rounded-xl bg-[#B91C3C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#961530] cursor-pointer"
          >
            Yes, Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
