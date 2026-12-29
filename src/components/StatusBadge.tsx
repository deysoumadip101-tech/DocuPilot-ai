import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  MinusCircle,
  ShieldAlert,
} from 'lucide-react';
import type { ApplicabilityStatus } from '../types/compliance';

interface StatusBadgeProps {
  status: ApplicabilityStatus;
  compact?: boolean;
}

const CONFIG: Record<
  ApplicabilityStatus,
  {
    bg: string;
    border: string;
    text: string;
    icon: typeof CheckCircle2;
  }
> = {
  Applicable: {
    bg: 'bg-[#F0FDF4]',
    border: 'border-[#BBF7D0]',
    text: 'text-[#166534]',
    icon: CheckCircle2,
  },
  'Potentially applicable': {
    bg: 'bg-[#FFFBEB]',
    border: 'border-[#FDE68A]',
    text: 'text-[#92400E]',
    icon: AlertCircle,
  },
  'Additional information required': {
    bg: 'bg-[#EEF2FF]',
    border: 'border-[#C7D2FE]',
    text: 'text-[#3730A3]',
    icon: HelpCircle,
  },
  'Verification required': {
    bg: 'bg-[#FFF1F2]',
    border: 'border-[#FECDD3]',
    text: 'text-[#881337]',
    icon: ShieldAlert,
  },
  'Not applicable': {
    bg: 'bg-[#F8FAFC]',
    border: 'border-[#E2E8F0]',
    text: 'text-[#475569]',
    icon: MinusCircle,
  },
};

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const { bg, border, text, icon: Icon } = CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium whitespace-nowrap shrink-0 ${bg} ${border} ${text} ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
