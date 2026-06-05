import { VisaEligibility } from '../types/visa';

interface VisaBadgeProps {
  visaEligibility: VisaEligibility;
  size?: 'sm' | 'md';
}

const BADGE_CONFIG: Record<VisaEligibility, { label: string; className: string }> = {
  [VisaEligibility.NZ_CITIZEN_PR]: {
    label: 'NZ Citizen / PR only',
    className: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  },
  [VisaEligibility.WORK_VISA]: {
    label: 'Work Visa accepted',
    className: 'bg-brand-50 text-brand-700 ring-1 ring-brand-200',
  },
  [VisaEligibility.SPONSORSHIP]: {
    label: 'Sponsorship available',
    className: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
  },
  [VisaEligibility.OPEN]: {
    label: 'Open to all',
    className: 'bg-gray-100 text-gray-600 ring-1 ring-gray-200',
  },
};

export function VisaBadge({ visaEligibility, size = 'sm' }: VisaBadgeProps) {
  const config = BADGE_CONFIG[visaEligibility];
  const sizeClass = size === 'sm'
    ? 'text-xs px-2 py-0.5 font-medium'
    : 'text-sm px-2.5 py-1 font-medium';

  return (
    <span className={`inline-flex items-center rounded-md whitespace-nowrap ${sizeClass} ${config.className}`}>
      {config.label}
    </span>
  );
}
