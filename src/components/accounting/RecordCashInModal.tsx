import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  AccountingPaymentMethod,
  CashInSourceType,
  CashBankAccount,
} from '../../types';
import {
  Modal,
  corpInputClass,
  corpSelectClass,
  corpLabelClass,
  corpPrimaryBtnClass,
  corpSecondaryBtnClass,
  corpSubtleClass,
} from '../ui';

interface RecordCashInModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const defaultCashAccount: CashBankAccount = {
  id: 'ACC-CASH',
  name: 'Cash in Hand',
  accountType: 'Cash',
  openingBalance: 0,
  currentBalance: 0,
  status: 'Active',
  isDefault: true,
  createdAt: '2026-01-01',
};

export const RecordCashInModal: React.FC<RecordCashInModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { accounts, customers, projects, invoices, addCashIn, user } = useApp();

  const availableAccounts =
    accounts && accounts.length > 0 ? accounts : [defaultCashAccount];

  const [fromWhom, setFromWhom] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [sourceType, setSourceType] = useState<CashInSourceType>(
    'Customer Invoice Payment'
  );
  const [invoiceId, setInvoiceId] = useState('');
  const [referenceNo, setReferenceNo] = useState('');
  const [projectId, setProjectId] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [paymentMethod, setPaymentMethod] =
    useState<AccountingPaymentMethod>('Bank Transfer');
  const [accountId, setAccountId] = useState(accounts[0]?.id || 'ACC-CASH');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [chequeNumber, setChequeNumber] = useState('');
  const [chequeBankName, setChequeBankName] = useState('');
  const [chequeDate, setChequeDate] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (accounts && accounts.length > 0) {
      if (!accountId || !accounts.some((a) => a.id === accountId)) {
        setAccountId(accounts[0].id);
      }
    } else {
      setAccountId('ACC-CASH');
    }
  }, [accounts, accountId]);

  const handleCustomerChange = (cId: string) => {
    setCustomerId(cId);
    const cust = customers.find((c) => c.id === cId);
    if (cust) {
      setFromWhom(cust.name);
      const proj = projects.find((p) => p.customerId === cId);
      if (proj) {
        setProjectId(proj.id);
      }
      const inv = invoices.find(
        (i) => i.customerId === cId && i.remainingBalance > 0
      );
      if (inv) {
        setInvoiceId(inv.id);
        setReferenceNo(inv.invoiceNumber);
        if (!amount) setAmount(inv.remainingBalance);
      }
    }
  };

  const handleInvoiceChange = (invId: string) => {
    setInvoiceId(invId);
    const inv = invoices.find((i) => i.id === invId);
    if (inv) {
      setReferenceNo(inv.invoiceNumber);
      setFromWhom(inv.customerName);
      setCustomerId(inv.customerId);
      if (inv.projectId) setProjectId(inv.projectId);
      setAmount(inv.remainingBalance > 0 ? inv.remainingBalance : inv.grandTotal);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!amount || Number(amount) <= 0) {
      setErrorMsg('Please enter a valid amount greater than 0.');
      return;
    }
    if (!fromWhom.trim()) {
      setErrorMsg('Please enter who the money was received from.');
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedAccount =
        accounts.find((a) => a.id === accountId) ||
        accounts[0] ||
        defaultCashAccount;
      const selectedProject = projects.find((p) => p.id === projectId);
      const nowTime = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

      await addCashIn({
        date,
        time: nowTime,
        fromWhom: fromWhom.trim(),
        sourceType,
        referenceNo: referenceNo.trim() || `REF-${Date.now()}`,
        customerId: customerId || undefined,
        invoiceId: invoiceId || undefined,
        projectId: projectId || undefined,
        projectName: selectedProject?.projectName,
        paymentMethod,
        accountId: selectedAccount.id,
        accountName: selectedAccount.name,
        amount: Number(amount),
        status: paymentMethod === 'Cheque' ? 'Pending' : 'Confirmed',
        chequeNumber: paymentMethod === 'Cheque' ? chequeNumber : undefined,
        chequeBankName: paymentMethod === 'Cheque' ? chequeBankName : undefined,
        chequeDate: paymentMethod === 'Cheque' ? chequeDate : undefined,
        chequeStatus: paymentMethod === 'Cheque' ? 'Pending' : undefined,
        notes: notes.trim(),
        createdBy: user?.displayName || 'Accounts Staff',
        sourceModule: 'manual',
        debitAccount: selectedAccount.name,
        creditAccount: fromWhom.trim(),
      });

      onClose();
    } catch (err) {
      console.error('Error recording Cash In:', err);
      setErrorMsg('Failed to record Cash In entry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Cash In (Money Receipt)"
      subtitle="Log inward funds entering a company bank account or cash register"
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <button type="button" onClick={onClose} className={corpSecondaryBtnClass}>
            Cancel
          </button>
          <button
            type="submit"
            form="cash-in-form"
            disabled={isSubmitting}
            className={corpPrimaryBtnClass}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isSubmitting ? 'Recording...' : 'Confirm Cash In Entry'}</span>
          </button>
        </>
      }
    >
      <form id="cash-in-form" onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#D14D58]/10 border border-[#D14D58]/25 text-xs text-[#C43E4A] dark:text-[#F07882] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={corpLabelClass}>Transaction Date *</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={corpInputClass}
            />
          </div>

          <div>
            <label className={corpLabelClass}>Receipt Category / Source *</label>
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as CashInSourceType)}
              className={corpSelectClass}
            >
              <option value="Customer Invoice Payment">Customer Invoice Payment</option>
              <option value="Advance from Customer">Advance from Customer</option>
              <option value="Direct Sales Receipt">Direct Sales Receipt</option>
              <option value="Government Subsidy Receipt">Government Subsidy Receipt</option>
              <option value="Solar Subsidy Disbursal">Solar Subsidy Disbursal</option>
              <option value="Capital Infusion">Capital Infusion (Director / Partner)</option>
              <option value="Bank Loan Disbursal">Bank Loan Disbursal</option>
              <option value="Scrap Sale / Asset Sale">Scrap Sale / Asset Sale</option>
              <option value="Interest Received">Interest Received</option>
              <option value="Supplier Refund">Supplier Refund</option>
              <option value="Other Receipts">Other Receipts</option>
            </select>
          </div>

          <div>
            <label className={corpLabelClass}>Select Customer (Optional)</label>
            <select
              value={customerId}
              onChange={(e) => handleCustomerChange(e.target.value)}
              className={corpSelectClass}
            >
              <option value="">-- Choose Customer --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.mobile || c.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={corpLabelClass}>Received From (Person / Entity) *</label>
            <input
              type="text"
              required
              placeholder="e.g. Ramesh Patel, MNRE Subsidy"
              value={fromWhom}
              onChange={(e) => setFromWhom(e.target.value)}
              className={corpInputClass}
            />
          </div>

          <div>
            <label className={corpLabelClass}>Link to Invoice (Optional)</label>
            <select
              value={invoiceId}
              onChange={(e) => handleInvoiceChange(e.target.value)}
              className={corpSelectClass}
            >
              <option value="">-- No specific invoice --</option>
              {invoices.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.invoiceNumber} - {inv.customerName} (₹{inv.remainingBalance} due)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={corpLabelClass}>Reference / Receipt / UTR #</label>
            <input
              type="text"
              placeholder="e.g. UTR12345678, RCT-001"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              className={corpInputClass}
            />
          </div>

          <div>
            <label className={corpLabelClass}>Link to Project (Optional)</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className={corpSelectClass}
            >
              <option value="">-- No project link --</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.projectName} ({p.capacityKW}kW - {p.customerName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={corpLabelClass}>Amount Received (₹) *</label>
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
                className={`${corpInputClass} pl-7 font-semibold tabular-nums text-[#278269] dark:text-[#70C6B8]`}
              />
            </div>
          </div>

          <div>
            <label className={corpLabelClass}>Deposit Into Account *</label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className={corpSelectClass}
            >
              {availableAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({acc.accountType}){' '}
                  {acc.accountNumber ? `••••${acc.accountNumber.slice(-4)}` : ''}
                </option>
              ))}
            </select>
            {(!accounts || accounts.length === 0) && (
              <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] mt-1">
                Primary Cash in Hand register. Add bank accounts in Accounting &gt; Accounts.
              </p>
            )}
          </div>

          <div>
            <label className={corpLabelClass}>Payment Method *</label>
            <select
              value={paymentMethod}
              onChange={(e) =>
                setPaymentMethod(e.target.value as AccountingPaymentMethod)
              }
              className={corpSelectClass}
            >
              <option value="Bank Transfer">Bank Transfer (NEFT/RTGS/IMPS)</option>
              <option value="UPI">UPI / QR Code</option>
              <option value="Cash">Cash</option>
              <option value="Cheque">Cheque (Clearing Desk)</option>
              <option value="Credit Card">Credit Card</option>
              <option value="Debit Card">Debit Card</option>
              <option value="Direct Deposit">Direct Deposit</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {paymentMethod === 'Cheque' && (
          <div className={`${corpSubtleClass} p-4 space-y-3`}>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#B67312] dark:text-[#E8B054]">
              <AlertCircle className="w-4 h-4" />
              <span>Cheque Clearing Tracker Information</span>
            </div>
            <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
              Cheques will remain Pending until cleared in the Cheque Desk.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={corpLabelClass}>Cheque Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 000452"
                  value={chequeNumber}
                  onChange={(e) => setChequeNumber(e.target.value)}
                  className={corpInputClass}
                />
              </div>
              <div>
                <label className={corpLabelClass}>Drawee Bank Name</label>
                <input
                  type="text"
                  placeholder="e.g. State Bank of India"
                  value={chequeBankName}
                  onChange={(e) => setChequeBankName(e.target.value)}
                  className={corpInputClass}
                />
              </div>
              <div>
                <label className={corpLabelClass}>Cheque Date</label>
                <input
                  type="date"
                  value={chequeDate}
                  onChange={(e) => setChequeDate(e.target.value)}
                  className={corpInputClass}
                />
              </div>
            </div>
          </div>
        )}

        <div>
          <label className={corpLabelClass}>Remarks / Narration / Notes</label>
          <textarea
            rows={2}
            placeholder="e.g. 2nd Milestone payment for 10kW On-Grid Rooftop project"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={corpInputClass}
          />
        </div>
      </form>
    </Modal>
  );
};
