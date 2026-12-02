import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-2xl',
  children,
  footer,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#141824]/55 backdrop-blur-sm no-print print:hidden"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[92vh] flex flex-col bg-[#FFFFFF] dark:bg-[#242C3E] border border-white/80 dark:border-white/12 rounded-2xl shadow-[0_24px_60px_rgba(20,24,36,0.28)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.6)] overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#20283A]/8 dark:border-white/10 bg-[#F3F5F9]/90 dark:bg-[#1A2030]/90">
          <div className="min-w-0">
            <h3 className="text-base font-bold text-[#20283A] dark:text-[#F2F4FA] truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-[#748096] dark:text-[#A2ABC0] mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-xl text-[#748096] hover:text-[#20283A] dark:text-[#A2ABC0] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-[#242C3E] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">{children}</div>

        {footer && (
          <div className="px-5 py-3.5 border-t border-[#20283A]/8 dark:border-white/10 bg-[#F3F5F9]/90 dark:bg-[#1A2030]/90 flex flex-wrap items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
