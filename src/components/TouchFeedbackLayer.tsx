import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { playTouchSound, type TouchSoundKind } from '../utils/feedbackEffects';

interface TouchPopup {
  id: number;
  text: string;
}

interface TouchFeedbackLayerProps {
  soundEnabled: boolean;
  popupMessage?: { id: number; text: string } | null;
}

function getInteractiveLabel(el: HTMLElement): string | null {
  const aria = el.getAttribute('aria-label')?.trim();
  if (aria && aria.length <= 42) return aria;
  const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
  if (!text) return null;
  if (text.length > 36) return `${text.slice(0, 34).trim()}…`;
  return text;
}

function inferSoundKind(el: HTMLElement, label: string | null): TouchSoundKind {
  const lower = (label || '').toLowerCase();
  if (lower.includes('back') || lower.includes('close') || lower.includes('cancel') || lower.includes('previous')) {
    return 'back';
  }
  if (
    el.getAttribute('type') === 'submit' ||
    lower.includes('enter') ||
    lower.includes('start') ||
    lower.includes('sign in') ||
    lower.includes('explore my') ||
    lower.includes('get started') ||
    lower.includes('download')
  ) {
    return 'confirm';
  }
  if (lower.includes('sound') || lower.includes('voice reply') || el.getAttribute('role') === 'tab') {
    return 'toggle';
  }
  return 'tap';
}

export function TouchFeedbackLayer({ soundEnabled, popupMessage }: TouchFeedbackLayerProps) {
  const [popup, setPopup] = useState<TouchPopup | null>(null);
  const rippleHostRef = useRef<HTMLDivElement | null>(null);
  const idRef = useRef(1);
  const popupTimerRef = useRef<number | null>(null);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const showToast = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const nextId = idRef.current++;
    setPopup({ id: nextId, text: clean });
    if (popupTimerRef.current) {
      window.clearTimeout(popupTimerRef.current);
    }
    popupTimerRef.current = window.setTimeout(() => {
      setPopup((curr) => (curr?.id === nextId ? null : curr));
    }, 1450);
  };

  useEffect(() => {
    if (popupMessage && popupMessage.text) {
      showToast(popupMessage.text);
    }
  }, [popupMessage]);

  useEffect(() => {
    const spawnRippleDom = (x: number, y: number) => {
      const host = rippleHostRef.current;
      if (!host) return;
      const el = document.createElement('span');
      el.className =
        'touch-ripple fixed rounded-full border-2 border-[#B91C3C]/50 bg-[#FCE8EC]/30';
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      host.appendChild(el);
      window.setTimeout(() => {
        el.remove();
      }, 620);
    };

    const handlePointerDown = (e: PointerEvent) => {
      // Pure DOM ripple avoids full React re-renders on rapid taps
      spawnRippleDom(e.clientX, e.clientY);

      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest('button, a, [role="tab"], select') as HTMLElement | null;

      if (interactive) {
        const label = getInteractiveLabel(interactive);
        const kind = inferSoundKind(interactive, label);
        playTouchSound(kind, soundEnabledRef.current);
        if (label && interactive.tagName !== 'SELECT') {
          showToast(label);
        }
      } else {
        playTouchSound('tap', soundEnabledRef.current);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      if (popupTimerRef.current) {
        window.clearTimeout(popupTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      <div ref={rippleHostRef} className="fixed inset-0" />
      {popup && (
        <div
          key={popup.id}
          className="touch-popup-in shadow-layer-sm fixed bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#E2C2CB] bg-[#3B0A1A] px-4 py-2 text-xs font-medium text-white"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#F9B4C6] shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">{popup.text}</span>
        </div>
      )}
    </div>
  );
}
