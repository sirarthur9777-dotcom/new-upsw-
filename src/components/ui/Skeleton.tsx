import React from 'react';

export const SkeletonBox: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => (
  <div
    className={`animate-pulse rounded-lg bg-[#E9EDF5] dark:bg-[#1A2030] ${className}`}
  />
);

export const DashboardSkeleton: React.FC = () => (
  <div className="space-y-6">
    <div className="p-5 rounded-2xl bg-white/72 dark:bg-[#262D3F]/76 backdrop-blur-md border border-white/80 dark:border-white/10 flex flex-col sm:flex-row justify-between gap-4">
      <div className="space-y-2 flex-1">
        <SkeletonBox className="h-5 w-48" />
        <SkeletonBox className="h-3.5 w-72" />
      </div>
      <div className="flex gap-2">
        <SkeletonBox className="h-9 w-28" />
        <SkeletonBox className="h-9 w-28" />
      </div>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div
          key={idx}
          className="p-4 rounded-2xl bg-white/72 dark:bg-[#262D3F]/76 backdrop-blur-md border border-white/80 dark:border-white/10 space-y-3"
        >
          <div className="flex justify-between">
            <SkeletonBox className="h-3 w-24" />
            <SkeletonBox className="h-8 w-8 rounded-xl" />
          </div>
          <SkeletonBox className="h-7 w-32" />
          <SkeletonBox className="h-3 w-40" />
        </div>
      ))}
    </div>
  </div>
);
