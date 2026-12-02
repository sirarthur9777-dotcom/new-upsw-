import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  section?: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  section,
  actions,
  badge,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#20283A]/8 dark:border-white/10">
      <div className="min-w-0">
        {section && (
          <p className="text-xs font-semibold text-[#6575D8] dark:text-[#929FFF] mb-0.5">
            {section}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-lg sm:text-xl font-bold text-[#20283A] dark:text-[#F2F4FA] tracking-tight">
            {title}
          </h2>
          {badge}
        </div>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[#748096] dark:text-[#A2ABC0] mt-0.5 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
};
