import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * Lightweight scroll progress bar (GPU scaleX transform) + Back-to-Top button.
 * Uses passive scroll listeners throttled via requestAnimationFrame for 60fps smoothness.
 */
export function ScrollUtilities() {
  const barRef = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const updateScrollUi = () => {
      rafId = 0;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }
      setShowTop(scrollTop > 420);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollUi);
      }
    };

    updateScrollUi();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <>
      {/* Ultra-thin GPU tricolour-to-crimson reading progress bar */}
      <div
        className="print:hidden pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-transparent"
        aria-hidden="true"
      >
        <div
          ref={barRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#FF9933] via-[#B91C3C] to-[#138808]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Smooth Back-to-Top button */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          title="Back to top"
          className="print:hidden anim-page-enter shadow-layer-md fixed right-5 bottom-5 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCC2C9] bg-white/95 text-[#3B0A1A] transition-transform hover:-translate-y-0.5 hover:border-[#B91C3C] hover:text-[#B91C3C] cursor-pointer"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </>
  );
}
