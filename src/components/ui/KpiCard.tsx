import React from 'react';

type KpiTone = 'bronze' | 'indigo' | 'teal' | 'success' | 'warning' | 'danger' | 'neutral';

interface KpiCardProps {
  label: string;
  value: string | number;
  subtext?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: KpiTone;
  actionLabel?: string;
  onAction?: () => void;
  valueClassName?: string;
}

const toneClasses: Record<KpiTone, string> = {
  bronze:
    'bg-[#E9EAFE] dark:bg-[#929FFF]/16 text-[#6575D8] dark:text-[#929FFF] border-[#6575D8]/20 dark:border-[#929FFF]/25',
  indigo:
    'bg-[#E9EAFE] dark:bg-[#929FFF]/16 text-[#6575D8] dark:text-[#929FFF] border-[#6575D8]/20 dark:border-[#929FFF]/25',
  teal:
    'bg-[#E3F3F0] dark:bg-[#70C6B8]/16 text-[#398E85] dark:text-[#70C6B8] border-[#55AFA5]/25 dark:border-[#70C6B8]/25',
  success:
    'bg-[#E3F3F0] dark:bg-[#70C6B8]/16 text-[#278269] dark:text-[#70C6B8] border-[#55AFA5]/25 dark:border-[#70C6B8]/25',
  warning:
    'bg-[#FEF5E4] dark:bg-[#E8B054]/16 text-[#B67312] dark:text-[#E8B054] border-[#C98218]/25 dark:border-[#E8B054]/25',
  danger:
    'bg-[#FDECEE] dark:bg-[#F07882]/16 text-[#C43E4A] dark:text-[#F07882] border-[#D14D58]/25 dark:border-[#F07882]/25',
  neutral:
    'bg-[#E9EDF5] dark:bg-[#1A2030] text-[#748096] dark:text-[#A2ABC0] border-[#20283A]/10 dark:border-white/10',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  subtext,
  icon,
  tone = 'indigo',
  actionLabel,
  onAction,
  valueClassName = '',
}) => {
  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white/72 dark:bg-[#262D3F]/76 backdrop-blur-md border border-white/80 dark:border-white/10 shadow-[0_8px_24px_rgba(32,40,58,0.05)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.3)] flex flex-col justify-between gap-3 transition-transform duration-150 hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-[#748096] dark:text-[#A2ABC0] leading-snug">
          {label}
        </span>
        {icon && (
          <div
            className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${toneClasses[tone]}`}
          >
            {icon}
          </div>
        )}
      </div>

      <div>
        <div
          className={`text-xl sm:text-2xl font-bold tracking-tight tabular-nums text-[#20283A] dark:text-[#F2F4FA] ${valueClassName}`}
        >
          {value}
        </div>
        {(subtext || (actionLabel && onAction)) && (
          <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-[#748096] dark:text-[#A2ABC0]">
            <span className="truncate">{subtext}</span>
            {actionLabel && onAction && (
              <button
                type="button"
                onClick={onAction}
                className="text-xs font-semibold text-[#6575D8] dark:text-[#929FFF] hover:underline shrink-0 cursor-pointer whitespace-nowrap"
              >
                {actionLabel} &rarr;
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
