import { ShieldCheck } from 'lucide-react';
import { MANDATORY_DISCLAIMER } from '../data/knowledgeBase';

interface DisclaimerBannerProps {
  compact?: boolean;
}

export function DisclaimerBanner({ compact = false }: DisclaimerBannerProps) {
  return (
    <div
      className={`rounded-xl border border-[#EAD8DD] bg-[#FDF2F4] text-[#5A1E31] ${
        compact ? 'px-4 py-3 text-xs leading-relaxed' : 'px-5 py-4 text-sm leading-relaxed'
      }`}
      role="note"
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C3C]" aria-hidden="true" />
        <p>
          <span className="font-semibold text-[#3B0A1A]">Informational Notice: </span>
          {MANDATORY_DISCLAIMER}
        </p>
      </div>
    </div>
  );
}
