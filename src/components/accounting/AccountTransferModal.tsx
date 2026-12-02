import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AccountingPaymentMethod } from '../../types';
import {
  Modal,
  corpInputClass,
  corpSelectClass,
  corpLabelClass,
  corpPrimaryBtnClass,
  corpSecondaryBtnClass,
  corpSubtleClass,
} from '../ui';

interface AccountTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultFromAccountId?: string;
}

export const AccountTransferModal: React.FC<AccountTransferModalProps> = ({
  isOpen,
  onClose,
  defaultFromAccountId,
}) => {
  const { accounts, addAccountTransfer, getAccountCalculatedBalance, user } =
    useApp();

  const [fromAccountId, setFromAccountId] = useState(
    defaultFromAccountId || accounts[0]?.id || ''
  );
  const [toAccountId, setToAccountId] = useState(
    accounts.find((a) => a.id !== (defaultFromAccountId || accounts[0]?.id))
      ?.id ||
      accounts[1]?.id ||
      ''
  );
  const [amount, setAmount] = useState<number | ''>('');
  const [transferDate, setTransferDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [paymentMethod, setPaymentMethod] =
    useState<AccountingPaymentMethod>('Bank Transfer');
  const [referenceNo, setReferenceNo] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fromAcc = accounts.find((a) => a.id === fromAccountId);
  const toAcc = accounts.find((a) => a.id === toAccountId);
  const fromBalance = getAccountCalculatedBalance(fromAccountId) || 0;
  const toBalance = getAccountCalculatedBalance(toAccountId) || 0;

  const isInsufficient = typeof amount === 'number' && amount > fromBalance;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!amount || Number(amount) <= 0) {
      setErrorMsg('Please enter a valid transfer amount.');
      return;
    }
    if (fromAccountId === toAccountId) {
      setErrorMsg('Source and destination accounts must be different.');
      return;
    }
    if (!fromAcc || !toAcc) {
      setErrorMsg('Please select valid source and destination accounts.');
      return;
    }

    setIsSubmitting(true);
    try {
      const nowTime = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      await addAccountTransfer({
        transferDate,
        time: nowTime,
        fromAccountId,
        fromAccountName: fromAcc.name,
        toAccountId,
        toAccountName: toAcc.name,
        amount: Number(amount),
        paymentMethod,
        referenceNo: referenceNo.trim() || `CONTRA-${Date.now()}`,
        notes: notes.trim(),
        createdBy: user?.displayName || 'Accounts Manager',
      });

      onClose();
    } catch (err) {
      console.error('Error executing account transfer:', err);
      setErrorMsg('Failed to execute account transfer. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Contra / Fund Transfer"
      subtitle="Move funds between Cash in Hand and Company Bank Accounts"
      maxWidthClass="max-w-xl"
      footer={
        <>
          <button type="button" onClick={onClose} className={corpSecondaryBtnClass}>
            Cancel
          </button>
          <button
            type="submit"
            form="contra-transfer-form"
            disabled={isSubmitting}
            className={corpPrimaryBtnClass}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {isSubmitting ? 'Transferring...' : 'Execute Contra Transfer'}
            </span>
          </button>
        </>
      }
    >
      <form id="contra-transfer-form" onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#D14D58]/10 border border-[#D14D58]/25 text-xs text-[#C43E4A] dark:text-[#F07882] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className={`${corpSubtleClass} p-3.5 grid grid-cols-2 gap-3`}>
          <div className="space-y-0.5 min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#C43E4A] dark:text-[#F07882]">
              From Account (Debit)
            </span>
            <p className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
              {fromAcc?.name || 'Select Account'}
            </p>
            <p className="text-xs text-[#748096] dark:text-[#A2ABC0] tabular-nums">
              Bal: ₹{fromBalance.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="space-y-0.5 text-right min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#278269] dark:text-[#70C6B8]">
              To Account (Credit)
            </span>
            <p className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
              {toAcc?.name || 'Select Account'}
            </p>
            <p className="text-xs text-[#748096] dark:text-[#A2ABC0] tabular-nums">
              Bal: ₹{toBalance.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={corpLabelClass}>From Account (Source) *</label>
            <select
              value={fromAccountId}
              onChange={(e) => setFromAccountId(e.target.value)}
              className={corpSelectClass}
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({acc.accountType})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={corpLabelClass}>To Account (Destination) *</label>
            <select
              value={toAccountId}
              onChange={(e) => setToAccountId(e.target.value)}
              className={corpSelectClass}
            >
              {accounts
                .filter((acc) => acc.id !== fromAccountId)
                .map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.accountType})
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className={corpLabelClass}>Transfer Amount (₹) *</label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-[#748096] dark:text-[#A2ABC0] font-semibold text-sm">
                ₹
              </span>
              <input
                type="number"
                min="1"
                step="any"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) =>
                  setAmount(e.target.value ? Number(e.target.value) : '')
                }
                className={`${corpInputClass} pl-7 font-semibold tabular-nums`}
              />
            </div>
            {isInsufficient && (
              <p className="mt-1 text-[11px] text-[#B67312] dark:text-[#E8B054] flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Exceeds source balance (₹{fromBalance.toLocaleString('en-IN')})
              </p>
            )}
          </div>

          <div>
            <label className={corpLabelClass}>Transfer Date *</label>
            <input
              type="date"
              required
              value={transferDate}
              onChange={(e) => setTransferDate(e.target.value)}
              className={corpInputClass}
            />
          </div>

          <div>
            <label className={corpLabelClass}>Method / Mode *</label>
            <select
              value={paymentMethod}
              onChange={(e) =>
                setPaymentMethod(e.target.value as AccountingPaymentMethod)
              }
              className={corpSelectClass}
            >
              <option value="Bank Transfer">Bank Transfer (NEFT/RTGS/IMPS)</option>
              <option value="Cash">Cash Deposit / Withdrawal (ATM)</option>
              <option value="UPI">UPI / Net Banking</option>
              <option value="Cheque">Cheque</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className={corpLabelClass}>Reference / UTR / Cheque #</label>
            <input
              type="text"
              placeholder="e.g. ATM-REC-482, UTR9823412"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              className={corpInputClass}
            />
          </div>
        </div>

        <div>
          <label className={corpLabelClass}>Transfer Narration / Reason</label>
          <input
            type="text"
            placeholder="e.g. Cash withdrawal from HDFC for site expense float"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={corpInputClass}
          />
        </div>
      </form>
    </Modal>
  );
};
