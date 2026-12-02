import React, { useEffect } from 'react';
import { Shield, X, Clock, User, Activity } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AuditLogModal: React.FC = () => {
  const { auditLogOpen, setAuditLogOpen, auditLogs } = useApp();

  useEffect(() => {
    if (!auditLogOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAuditLogOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [auditLogOpen, setAuditLogOpen]);

  if (!auditLogOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141824]/55 backdrop-blur-sm"
      onClick={() => setAuditLogOpen(false)}
    >
      <div
        className="w-full max-w-3xl bg-[#FFFFFF] dark:bg-[#242C3E] rounded-2xl shadow-[0_24px_60px_rgba(20,24,36,0.28)] border border-white/80 dark:border-white/12 overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#20283A]/8 dark:border-white/10 bg-[#F3F5F9] dark:bg-[#1A2030]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E9EAFE] dark:bg-[#929FFF]/16 border border-[#6575D8]/20 text-[#6575D8] dark:text-[#929FFF] flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#20283A] dark:text-[#F2F4FA] tracking-tight">
                System Audit Trail
              </h2>
              <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                Security and operational log records
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAuditLogOpen(false)}
            aria-label="Close audit trail"
            className="p-1.5 rounded-xl text-[#748096] hover:text-[#20283A] dark:text-[#A2ABC0] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-[#242C3E] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-2.5">
          {auditLogs.length === 0 ? (
            <p className="text-xs text-[#748096] dark:text-[#A2ABC0] text-center py-10">
              No audit logs recorded yet.
            </p>
          ) : (
            auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 rounded-xl bg-[#F3F5F9] dark:bg-[#1A2030] border border-[#20283A]/8 dark:border-white/8 flex items-start gap-3"
              >
                <div className="p-2 rounded-lg bg-[#E9EAFE] dark:bg-[#929FFF]/16 text-[#6575D8] dark:text-[#929FFF] shrink-0 mt-0.5">
                  <Activity className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                        {log.action}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] bg-[#E9EAFE] dark:bg-[#929FFF]/16 text-[#5262C4] dark:text-[#929FFF] border border-[#6575D8]/20 rounded-md font-mono font-semibold">
                        {log.module}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#748096] dark:text-[#A2ABC0] flex items-center gap-1 font-mono tabular-nums">
                      <Clock className="w-3 h-3" />
                      {log.timestamp}
                    </span>
                  </div>
                  <p className="text-xs text-[#748096] dark:text-[#A2ABC0] mt-1">{log.details}</p>
                  <div className="mt-1 flex items-center gap-1 text-[10px] text-[#748096] dark:text-[#A2ABC0]">
                    <User className="w-3 h-3" />
                    <span>
                      Role: <strong className="text-[#20283A] dark:text-[#F2F4FA]">{log.userRole}</strong>
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
