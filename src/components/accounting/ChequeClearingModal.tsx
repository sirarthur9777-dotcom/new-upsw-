import React, { useState } from 'react';
import { CheckCircle2, Ban, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ChequeStatus } from '../../types';
import {
  Modal,
  corpInputClass,
  corpLabelClass,
  corpPrimaryBtnClass,
  corpSecondaryBtnClass,
  corpSubtleClass,
} from '../ui';

interface ChequeClearingModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactionType: 'Cash In' | 'Cash Out';
  transactionId: string;
  chequeNumber?: string;
  chequeBankName?: string;
  currentStatus?: ChequeStatus;
  amount: number;
  partyName: string;
}

export const ChequeClearingModal: React.FC<ChequeClearingModalProps> = ({
  isOpen,
  onClose,
  transactionType,
  transactionId,
  chequeNumber,
  chequeBankName,
  currentStatus,
  amount,
  partyName,
}) => {
  const { updateChequeStatus } = useApp();

  const [status, setStatus] = useState<ChequeStatus>(currentStatus || 'Cleared');
  const [clearedDate, setClearedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await updateChequeStatus(
        transactionType === 'Cash In' ? 'cash_in' : 'cash_out',
        transactionId,
        status,
        status === 'Cleared' ? clearedDate : undefined
      );
      onClose();
    } catch (err) {
      console.error('Error updating cheque status:', err);
      setErrorMsg('Failed to update cheque status.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Cheque Clearing Status"
      subtitle={
        transactionType === 'Cash In' ? 'Cheque Received' : 'Cheque Issued'
      }
      maxWidthClass="max-w-md"
      footer={
        <>
          <button type="button" onClick={onClose} className={corpSecondaryBtnClass}>
            Cancel
          </button>
          <button
            type="submit"
            form="cheque-clearing-form"
            disabled={isSubmitting}
            className={corpPrimaryBtnClass}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isSubmitting ? 'Updating...' : 'Update Status'}</span>
          </button>
        </>
      }
    >
      <form id="cheque-clearing-form" onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#D14D58]/10 border border-[#D14D58]/25 text-xs text-[#C43E4A] dark:text-[#F07882] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className={`${corpSubtleClass} p-3.5 space-y-1.5 text-xs`}>
          <div className="flex justify-between">
            <span className="text-[#748096] dark:text-[#A2ABC0]">Party / Contact:</span>
            <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
              {partyName}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#748096] dark:text-[#A2ABC0]">Cheque Amount:</span>
            <span className="font-semibold text-[#278269] dark:text-[#70C6B8] tabular-nums">
              ₹{Number(amount || 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#748096] dark:text-[#A2ABC0]">Cheque Number:</span>
            <span className="font-mono font-semibold text-[#20283A] dark:text-[#F2F4FA]">{chequeNumber || 'N/A'}</span>
          </div>
          {chequeBankName && (
            <div className="flex justify-between">
              <span className="text-[#748096] dark:text-[#A2ABC0]">Bank:</span>
              <span className="font-medium text-[#20283A] dark:text-[#F2F4FA]">{chequeBankName}</span>
            </div>
          )}
        </div>

        <div>
          <label className={corpLabelClass}>New Cheque Status *</label>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                'Pending',
                'Deposited',
                'Cleared',
                'Bounced',
                'Cancelled',
              ] as ChequeStatus[]
            ).map((st) => {
              const active = status === st;
              return (
                <button
                  type="button"
                  key={st}
                  onClick={() => setStatus(st)}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                    active
                      ? st === 'Cleared'
                        ? 'bg-[#278269] text-white border-[#278269]'
                        : st === 'Bounced'
                        ? 'bg-[#D14D58] text-white border-[#D14D58]'
                        : 'bg-[#6575D8] dark:bg-[#929FFF] text-white dark:text-[#141824] border-[#6575D8] dark:border-[#929FFF]'
                      : 'bg-[#FFFFFF] dark:bg-[#1A2030] border-[#20283A]/12 dark:border-white/12 text-[#20283A] dark:text-[#F2F4FA] hover:bg-[#E9EAFE]/50 dark:hover:bg-[#2E3850]'
                  }`}
                >
                  {st === 'Cleared' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {st === 'Bounced' && <Ban className="w-3.5 h-3.5" />}
                  <span>{st}</span>
                </button>
              );
            })}
          </div>
        </div>

        {status === 'Cleared' && (
          <div>
            <label className={corpLabelClass}>
              Bank Realization / Cleared Date *
            </label>
            <input
              type="date"
              required
              value={clearedDate}
              onChange={(e) => setClearedDate(e.target.value)}
              className={corpInputClass}
            />
            <p className="text-[11px] text-[#278269] dark:text-[#70C6B8] mt-1 font-medium">
              Marking as Cleared immediately updates the available account balance.
            </p>
          </div>
        )}

        <div>
          <label className={corpLabelClass}>Remarks / Clearing Notes</label>
          <input
            type="text"
            placeholder="e.g. Cleared via clearing house cycle 2"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={corpInputClass}
          />
        </div>
      </form>
    </Modal>
  );
};
