import { VisaEligibility } from '../types/visa';

interface VisaBadgeProps {
  visaEligibility: VisaEligibility;
  size?: 'sm' | 'md';
}

const BADGE_CONFIG: Record<VisaEligibility, { label: string; className: string; icon: React.ReactNode }> = {
  [VisaEligibility.NZ_CITIZEN_PR]: {
    label: 'NZ Citizen / PR only',
    className: 'bg-red-50 text-red-700 border-red-200',
    icon: (
      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
      </svg>
    ),
  },
  [VisaEligibility.WORK_VISA]: {
    label: 'Work Visa accepted',
    className: 'bg-green-50 text-green-700 border-green-200',
    icon: (
      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
      </svg>
    ),
  },
  [VisaEligibility.SPONSORSHIP]: {
    label: 'Sponsorship available',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: (
      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
      </svg>
    ),
  },
  [VisaEligibility.OPEN]: {
    label: 'Open to all',
    className: 'bg-gray-50 text-gray-600 border-gray-200',
    icon: (
      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.974 6 7.5 6A1.5 1.5 0 019 7.5V8a2 2 0 004 0 2 2 0 011.523-1.943A5.977 5.977 0 0116 10c0 .34-.028.675-.083 1H15a2 2 0 00-2 2v2.197A5.973 5.973 0 0110 16v-2a2 2 0 00-2-2 2 2 0 01-2-2 2 2 0 00-1.668-1.973z" clipRule="evenodd" />
      </svg>
    ),
  },
};

export function VisaBadge({ visaEligibility, size = 'sm' }: VisaBadgeProps) {
  const config = BADGE_CONFIG[visaEligibility];
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${sizeClass} ${config.className}`}>
      {config.icon}
      {config.label}
    </span>
  );
}
