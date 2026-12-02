import React from 'react';
import { Sun, Zap } from 'lucide-react';

export const AuthLoadingSplash: React.FC = () => {
  return (
    <div className="fixed inset-0 z-50 glass-atmosphere text-[#20283A] dark:text-[#F2F4FA] flex flex-col items-center justify-center p-6">
      <div className="flex flex-col items-center gap-5 p-8 rounded-2xl bg-white/72 dark:bg-[#262D3F]/76 backdrop-blur-xl border border-white/80 dark:border-white/10 shadow-[0_20px_48px_rgba(32,40,58,0.1)]">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-[#FFFFFF] dark:bg-[#242C3E] border border-[#20283A]/10 dark:border-white/10 shadow-[0_6px_20px_rgba(101,117,216,0.16)] flex items-center justify-center">
            <Sun className="w-8 h-8 text-[#6575D8] dark:text-[#929FFF]" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-gradient-to-br from-[#6575D8] to-[#55AFA5] flex items-center justify-center text-white border-2 border-white dark:border-[#242C3E]">
            <Zap className="w-3 h-3" />
          </div>
        </div>

        <div className="text-center space-y-1">
          <h2 className="text-base font-bold tracking-tight text-[#20283A] dark:text-[#F2F4FA]">
            Upadhyay Brother <span className="text-[#6575D8] dark:text-[#929FFF]">Solar Works</span>
          </h2>
          <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
            Verifying session &amp; cloud synchronization...
          </p>
        </div>

        <div className="w-44 h-1.5 bg-[#E9EDF5] dark:bg-[#1A2030] rounded-full overflow-hidden">
          <div className="w-2/3 h-full bg-gradient-to-r from-[#6575D8] to-[#55AFA5] rounded-full animate-pulse" />
        </div>
      </div>
    </div>
  );
};
