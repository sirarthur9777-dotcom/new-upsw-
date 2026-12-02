import React, { useState, useEffect } from 'react';
import {
  RotateCcw,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CashInTransaction, CashOutTransaction } from '../../types';
import {
  Modal,
  StatusBadge,
  corpInputClass,
  corpLabelClass,
  corpDangerBtnClass,
  corpSecondaryBtnClass,
  corpSubtleClass,
} from '../ui';

interface ReverseTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactionType: 'cash_in' | 'cash_out';
  transaction: CashInTransaction | CashOutTransaction | null;
  onSuccess?: () => void;
}

const COMMON_REASONS = [
  'Accidental duplicate entry',
  'Incorrect amount entered',
  'Wrong bank/cash account selected',
  'Customer cheque dishonoured/bounced',
  'Customer cancelled order/booking',
  'Payment entry correction',
];

export const ReverseTransactionModal: React.FC<
  ReverseTransactionModalProps
> = ({ isOpen, onClose, transactionType, transaction, onSuccess }) => {
  const { reverseTransaction, invoices, purchases } = useApp();

  const [reason, setReason] = useState('Accidental duplicate entry');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setReason('Accidental duplicate entry');
      setErrorMsg(null);
    }
  }, [isOpen]);

  if (!transaction) return null;

  const isCashIn = transactionType === 'cash_in';
  const partyName = isCashIn
    ? (transaction as CashInTransaction).fromWhom || 'Customer'
    : (transaction as CashOutTransaction).paidTo || 'Vendor / Payee';

  const linkedInvoice = isCashIn
    ? invoices.find(
        (i) =>
          i.id === (transaction as CashInTransaction).invoiceId ||
          (transaction.referenceNo && i.invoiceNumber === transaction.referenceNo)
      )
    : null;

  const linkedPurchase = !isCashIn
    ? purchases.find(
        (p) =>
          p.id === (transaction as CashOutTransaction).purchaseId ||
          (transaction.referenceNo && p.billNumber === transaction.referenceNo)
      )
    : null;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setErrorMsg('Please specify a reason for reversing this transaction.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await reverseTransaction(transactionType, transaction.id, reason.trim());
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Failed to reverse transaction:', err);
      setErrorMsg(
        err?.message || 'Failed to reverse transaction. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reverse Transaction"
      subtitle={
        isCashIn
          ? 'Reverse Customer Collection (Cash In)'
          : 'Reverse Payment Outflow (Cash Out)'
      }
      maxWidthClass="max-w-lg"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className={corpSecondaryBtnClass}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="reverse-tx-form"
            disabled={isSubmitting || !reason.trim()}
            className={corpDangerBtnClass}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isSubmitting ? 'Reversing...' : 'Confirm & Reverse'}</span>
          </button>
        </>
      }
    >
      <form id="reverse-tx-form" onSubmit={handleConfirm} className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#D14D58]/10 border border-[#D14D58]/25 flex items-start gap-2 text-xs text-[#C43E4A] dark:text-[#F07882]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className={`${corpSubtleClass} p-4 space-y-3`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <StatusBadge variant={isCashIn ? 'success' : 'danger'}>
                {isCashIn ? (
                  <ArrowDownRight className="w-3 h-3" />
                ) : (
                  <ArrowUpRight className="w-3 h-3" />
                )}
                {isCashIn ? 'Cash In' : 'Cash Out'}
              </StatusBadge>
              <span className="font-mono text-xs font-semibold text-[#748096] dark:text-[#A2ABC0]">
                {transaction.referenceNo || transaction.id}
              </span>
            </div>
            <span className="text-xs text-[#748096] dark:text-[#A2ABC0]">
              {transaction.date}
            </span>
          </div>

          <div className="flex items-baseline justify-between border-t border-[#20283A]/10 dark:border-white/10 pt-3">
            <div>
              <p className="text-[11px] font-semibold text-[#748096] dark:text-[#A2ABC0] uppercase tracking-wider">
                {isCashIn ? 'Received From' : 'Paid To'}
              </p>
              <p className="font-semibold text-sm text-[#20283A] dark:text-[#F2F4FA]">
                {partyName}
              </p>
              <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                {transaction.accountName} • {transaction.paymentMethod}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold text-[#748096] dark:text-[#A2ABC0] uppercase tracking-wider">
                Amount
              </p>
              <p
                className={`text-xl font-semibold tabular-nums ${
                  isCashIn
                    ? 'text-[#278269] dark:text-[#70C6B8]'
                    : 'text-[#C43E4A] dark:text-[#F07882]'
                }`}
              >
                ₹{Number(transaction.amount).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#FEF5E4]/85 dark:bg-[#E8B054]/12 border border-[#C98218]/25 dark:border-[#E8B054]/25 space-y-2">
          <div className="flex items-center gap-2 text-[#A96A0E] dark:text-[#E8B054] font-semibold text-xs">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Accounting & Ledger Audit Impact</span>
          </div>
          <ul className="text-[11px] text-[#20283A] dark:text-[#F2F4FA] space-y-1 list-disc list-inside">
            <li>
              <strong>{transaction.accountName}</strong> ledger balance will
              immediately adjust by ₹
              {Number(transaction.amount).toLocaleString('en-IN')}.
            </li>
            {isCashIn && linkedInvoice && (
              <li>
                Invoice <strong>{linkedInvoice.invoiceNumber}</strong> paid
                amount will be reduced by ₹
                {Number(transaction.amount).toLocaleString('en-IN')} and unlocked
                for editing.
              </li>
            )}
            {!isCashIn && linkedPurchase && (
              <li>
                Purchase Bill{' '}
                <strong>
                  {linkedPurchase.billNumber || linkedPurchase.invoiceNumber}
                </strong>{' '}
                outstanding balance will be restored.
              </li>
            )}
            <li>
              A reversal audit entry with your reason and timestamp will be
              permanently logged.
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <label className={corpLabelClass}>Reason for Reversal *</label>
          <div className="flex flex-wrap gap-1.5">
            {COMMON_REASONS.map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => setReason(r)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors cursor-pointer ${
                  reason === r
                    ? 'bg-[#D14D58] text-white border-[#D14D58]'
                    : 'bg-[#FFFFFF] dark:bg-[#1A2030] text-[#748096] dark:text-[#A2ABC0] border-[#20283A]/12 dark:border-white/12 hover:bg-[#E9EDF5] dark:hover:bg-[#2E3850]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            required
            placeholder="Provide a reason for auditing and compliance..."
            className={`${corpInputClass} resize-none`}
          />
        </div>
      </form>
    </Modal>
  );
};
