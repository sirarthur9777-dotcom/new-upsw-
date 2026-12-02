import React, { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  Modal,
  corpInputClass,
  corpSelectClass,
  corpLabelClass,
  corpPrimaryBtnClass,
  corpSecondaryBtnClass,
} from '../ui';

interface AddAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddAccountModal: React.FC<AddAccountModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { addAccount } = useApp();

  const [name, setName] = useState('');
  const [accountType, setAccountType] = useState<
    'Cash' | 'Bank' | 'Digital Wallet' | 'Petty Cash'
  >('Bank');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [branch, setBranch] = useState('');
  const [upiId, setUpiId] = useState('');
  const [openingBalance, setOpeningBalance] = useState<number | ''>('');
  const [minBalanceAlert, setMinBalanceAlert] = useState<number | ''>(5000);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name.trim()) {
      setErrorMsg('Please enter an account name.');
      return;
    }

    setIsSubmitting(true);
    try {
      await addAccount({
        name: name.trim(),
        accountType,
        bankName: accountType === 'Bank' ? bankName.trim() : undefined,
        accountNumber: accountType === 'Bank' ? accountNumber.trim() : undefined,
        ifscCode:
          accountType === 'Bank' ? ifscCode.trim().toUpperCase() : undefined,
        branch: accountType === 'Bank' ? branch.trim() : undefined,
        upiId: upiId.trim() || undefined,
        openingBalance: Number(openingBalance) || 0,
        currentBalance: Number(openingBalance) || 0,
        minBalanceAlert: Number(minBalanceAlert) || 0,
        isActive: true,
      });
      onClose();
    } catch (err) {
      console.error('Error adding account:', err);
      setErrorMsg('Failed to add account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Company Account"
      subtitle="Register a new Bank Account, Cash Counter, or Petty Cash Ledger"
      maxWidthClass="max-w-xl"
      footer={
        <>
          <button type="button" onClick={onClose} className={corpSecondaryBtnClass}>
            Cancel
          </button>
          <button
            type="submit"
            form="add-account-form"
            disabled={isSubmitting}
            className={corpPrimaryBtnClass}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isSubmitting ? 'Saving...' : 'Create Account'}</span>
          </button>
        </>
      }
    >
      <form id="add-account-form" onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#D14D58]/10 border border-[#D14D58]/25 text-xs text-[#C43E4A] dark:text-[#F07882] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={corpLabelClass}>Account Display Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. HDFC Current A/c, Site Petty Cash"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={corpInputClass}
            />
          </div>

          <div>
            <label className={corpLabelClass}>Account Type *</label>
            <select
              value={accountType}
              onChange={(e) => setAccountType(e.target.value as any)}
              className={corpSelectClass}
            >
              <option value="Bank">Bank Account (Current / Savings / OD)</option>
              <option value="Cash">Cash in Hand / Main Safe</option>
              <option value="Petty Cash">Petty Cash (Site / Field Float)</option>
              <option value="Digital Wallet">
                Digital Wallet / Corporate Gateway
              </option>
            </select>
          </div>

          {accountType === 'Bank' && (
            <>
              <div>
                <label className={corpLabelClass}>Bank Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. HDFC Bank, SBI, ICICI"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className={corpInputClass}
                />
              </div>

              <div>
                <label className={corpLabelClass}>Account Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 50200012345678"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className={corpInputClass}
                />
              </div>

              <div>
                <label className={corpLabelClass}>IFSC Code</label>
                <input
                  type="text"
                  placeholder="e.g. HDFC0000123"
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value)}
                  className={`${corpInputClass} uppercase font-mono`}
                />
              </div>

              <div>
                <label className={corpLabelClass}>Branch Name</label>
                <input
                  type="text"
                  placeholder="e.g. Civil Lines, Jaunpur"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className={corpInputClass}
                />
              </div>
            </>
          )}

          <div>
            <label className={corpLabelClass}>UPI ID (Optional)</label>
            <input
              type="text"
              placeholder="e.g. solarcompany@hdfcbank"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className={corpInputClass}
            />
          </div>

          <div>
            <label className={corpLabelClass}>Opening Balance (₹)</label>
            <input
              type="number"
              step="any"
              placeholder="0.00"
              value={openingBalance}
              onChange={(e) =>
                setOpeningBalance(e.target.value ? Number(e.target.value) : '')
              }
              className={`${corpInputClass} font-semibold tabular-nums`}
            />
          </div>

          <div>
            <label className={corpLabelClass}>Low Balance Warning Alert (₹)</label>
            <input
              type="number"
              step="any"
              placeholder="5000"
              value={minBalanceAlert}
              onChange={(e) =>
                setMinBalanceAlert(e.target.value ? Number(e.target.value) : '')
              }
              className={`${corpInputClass} tabular-nums`}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
