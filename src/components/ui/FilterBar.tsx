import React from 'react';
import { Search, X } from 'lucide-react';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  children?: React.ReactNode;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  children,
}) => {
  return (
    <div className="p-3 sm:p-3.5 rounded-2xl bg-white/72 dark:bg-[#262D3F]/76 backdrop-blur-md border border-white/80 dark:border-white/10 shadow-[0_6px_20px_rgba(32,40,58,0.04)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.28)] flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div className="relative flex-1 min-w-0">
        <Search className="w-4 h-4 text-[#748096] dark:text-[#A2ABC0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full pl-9 pr-8 py-2 text-sm bg-[#FFFFFF] dark:bg-[#1A2030] border border-[#20283A]/10 dark:border-white/10 rounded-xl text-[#20283A] dark:text-[#F2F4FA] placeholder-[#748096]/75 dark:placeholder-[#A2ABC0]/60 focus:outline-none focus:border-[#6575D8] dark:focus:border-[#929FFF] focus:ring-2 focus:ring-[#6575D8]/20 transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#748096] hover:text-[#20283A] dark:hover:text-[#F2F4FA] p-0.5 rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {children && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {children}
        </div>
      )}
    </div>
  );
};
