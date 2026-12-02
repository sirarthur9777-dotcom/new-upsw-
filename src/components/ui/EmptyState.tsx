import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  compact?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  compact = false,
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        compact ? 'py-8 px-4' : 'py-12 px-6'
      }`}
    >
      {icon && (
        <div className="w-10 h-10 rounded-xl bg-[#E9EAFE] dark:bg-[#929FFF]/15 border border-[#6575D8]/20 dark:border-[#929FFF]/25 text-[#6575D8] dark:text-[#929FFF] flex items-center justify-center mb-3">
          {icon}
        </div>
      )}
      <p className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA]">{title}</p>
      {description && (
        <p className="text-xs text-[#748096] dark:text-[#A2ABC0] mt-1 max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};
