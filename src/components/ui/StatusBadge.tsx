import React from 'react';

export type BadgeVariant = 'success' | 'warning' | 'danger' | 'bronze' | 'indigo' | 'teal' | 'neutral';

interface StatusBadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  success:
    'bg-[#E3F3F0] dark:bg-[#70C6B8]/15 text-[#278269] dark:text-[#70C6B8] border-[#55AFA5]/30 dark:border-[#70C6B8]/30',
  teal:
    'bg-[#E3F3F0] dark:bg-[#70C6B8]/15 text-[#278269] dark:text-[#70C6B8] border-[#55AFA5]/30 dark:border-[#70C6B8]/30',
  warning:
    'bg-[#FEF5E4] dark:bg-[#E8B054]/15 text-[#A96A0E] dark:text-[#E8B054] border-[#C98218]/25 dark:border-[#E8B054]/30',
  danger:
    'bg-[#FDECEE] dark:bg-[#F07882]/15 text-[#C43E4A] dark:text-[#F07882] border-[#D14D58]/25 dark:border-[#F07882]/30',
  bronze:
    'bg-[#E9EAFE] dark:bg-[#929FFF]/15 text-[#5262C4] dark:text-[#929FFF] border-[#6575D8]/25 dark:border-[#929FFF]/30',
  indigo:
    'bg-[#E9EAFE] dark:bg-[#929FFF]/15 text-[#5262C4] dark:text-[#929FFF] border-[#6575D8]/25 dark:border-[#929FFF]/30',
  neutral:
    'bg-[#E9EDF5] dark:bg-[#1A2030] text-[#5B677D] dark:text-[#A2ABC0] border-[#20283A]/10 dark:border-white/10',
};

export function inferStatusVariant(status: string): BadgeVariant {
  const s = (status || '').toLowerCase();
  if (
    s.includes('paid') ||
    s.includes('completed') ||
    s.includes('confirmed') ||
    s.includes('cleared') ||
    s.includes('active') ||
    s.includes('approved') ||
    s.includes('accepted') ||
    s.includes('converted') ||
    s.includes('optimal')
  ) {
    if (s.includes('unpaid')) return 'danger';
    return 'success';
  }
  if (
    s.includes('partial') ||
    s.includes('running') ||
    s.includes('pending') ||
    s.includes('low') ||
    s.includes('draft') ||
    s.includes('sent') ||
    s.includes('progress')
  ) {
    return 'warning';
  }
  if (
    s.includes('unpaid') ||
    s.includes('overdue') ||
    s.includes('cancel') ||
    s.includes('bounced') ||
    s.includes('rejected') ||
    s.includes('out of stock') ||
    s.includes('reversed')
  ) {
    return 'danger';
  }
  return 'neutral';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  children,
  variant,
  className = '',
}) => {
  const resolvedVariant =
    variant || (typeof children === 'string' ? inferStatusVariant(children) : 'neutral');

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-md border whitespace-nowrap ${variantStyles[resolvedVariant]} ${className}`}
    >
      {children}
    </span>
  );
};
