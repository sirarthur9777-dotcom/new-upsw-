import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  AccountingPaymentMethod,
  CashOutCategory,
  CashBankAccount,
} from '../../types';
import {
  Modal,
  corpInputClass,
  corpSelectClass,
  corpLabelClass,
  corpDangerBtnClass,
  corpSecondaryBtnClass,
  corpSubtleClass,
} from '../ui';

interface RecordCashOutModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCategory?: CashOutCategory;
  defaultPaidTo?: string;
  defaultAmount?: number;
  defaultReferenceNo?: string;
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

export const RecordCashOutModal: React.FC<RecordCashOutModalProps> = ({
  isOpen,
  onClose,
  defaultCategory,
  defaultPaidTo,
  defaultAmount,
  defaultReferenceNo,
}) => {
  const {
    accounts,
    distributors,
    purchases,
    employees,
    projects,
    addCashOut,
    getAccountCalculatedBalance,
    user,
  } = useApp();

  const availableAccounts =
    accounts && accounts.length > 0 ? accounts : [defaultCashAccount];

  const [paidTo, setPaidTo] = useState(defaultPaidTo || '');
  const [category, setCategory] = useState<CashOutCategory>(
    defaultCategory || 'Purchase Bill Payment'
  );
  const [reason, setReason] = useState('');
  const [referenceNo, setReferenceNo] = useState(defaultReferenceNo || '');
  const [distributorId, setDistributorId] = useState('');
  const [purchaseId, setPurchaseId] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [amount, setAmount] = useState<number | ''>(defaultAmount || '');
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
    if (isOpen) {
      if (defaultCategory) setCategory(defaultCategory);
      if (defaultPaidTo) setPaidTo(defaultPaidTo);
      if (defaultAmount !== undefined) setAmount(defaultAmount);
      if (defaultReferenceNo) setReferenceNo(defaultReferenceNo);
      setErrorMsg(null);
    }
  }, [isOpen, defaultCategory, defaultPaidTo, defaultAmount, defaultReferenceNo]);

  useEffect(() => {
    if (accounts && accounts.length > 0) {
      if (!accountId || !accounts.some((a) => a.id === accountId)) {
        setAccountId(accounts[0].id);
      }
    } else {
      setAccountId('ACC-CASH');
    }
  }, [accounts, accountId]);

  const currentAccBalance = getAccountCalculatedBalance(accountId) || 0;
  const isBalanceLow = typeof amount === 'number' && amount > currentAccBalance;

  const handleDistributorChange = (dId: string) => {
    setDistributorId(dId);
    const dist = distributors.find((d) => d.id === dId);
    if (dist) {
      setPaidTo(dist.companyName);
      setCategory('Purchase Bill Payment');
      const unpaidPur = purchases.find(
        (p) => p.distributorId === dId && p.dueAmount > 0
      );
      if (unpaidPur) {
        setPurchaseId(unpaidPur.id);
        setReferenceNo(unpaidPur.invoiceNumber || unpaidPur.id);
        if (!amount) setAmount(unpaidPur.dueAmount);
      }
    }
  };

  const handleEmployeeChange = (eId: string) => {
    setEmployeeId(eId);
    const emp = employees.find((e) => e.id === eId);
    if (emp) {
      setPaidTo(emp.name);
      setCategory('Salary & Wages');
      setReason(`Salary disbarment for ${emp.name} (${emp.designation})`);
      setReferenceNo(`SAL-${emp.code}-${new Date().toISOString().slice(0, 7)}`);
      if (!amount) setAmount(emp.salary);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!amount || Number(amount) <= 0) {
      setErrorMsg('Please enter a valid payment amount.');
      return;
    }
    if (!paidTo.trim()) {
      setErrorMsg('Please specify who the payment was made to.');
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

      await addCashOut({
        date,
        time: nowTime,
        paidTo: paidTo.trim(),
        category,
        reason: reason.trim() || category,
        referenceNo: referenceNo.trim() || `VOUCH-${Date.now()}`,
        distributorId: distributorId || undefined,
        purchaseId: purchaseId || undefined,
        employeeId: employeeId || undefined,
        projectId: projectId || undefined,
        projectName: selectedProject?.projectName,
        paymentMethod,
        accountId: selectedAccount.id,
        accountName: selectedAccount.name,
        amount: Number(amount),
        status: paymentMethod === 'Cheque' ? 'Pending' : 'Paid',
        chequeNumber: paymentMethod === 'Cheque' ? chequeNumber : undefined,
        chequeBankName: paymentMethod === 'Cheque' ? chequeBankName : undefined,
        chequeDate: paymentMethod === 'Cheque' ? chequeDate : undefined,
        chequeStatus: paymentMethod === 'Cheque' ? 'Pending' : undefined,
        notes: notes.trim(),
        createdBy: user?.displayName || 'Accounts Staff',
        sourceModule: 'manual',
        debitAccount: `${category} / ${paidTo.trim()}`,
        creditAccount: selectedAccount.name,
      });

      onClose();
    } catch (err) {
      console.error('Error recording Cash Out:', err);
      setErrorMsg('Failed to record Cash Out entry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Cash Out (Expense / Payment)"
      subtitle="Log outward funds departing a company bank account or cash register"
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <button type="button" onClick={onClose} className={corpSecondaryBtnClass}>
            Cancel
          </button>
          <button
            type="submit"
            form="cash-out-form"
            disabled={isSubmitting}
            className={corpDangerBtnClass}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isSubmitting ? 'Recording...' : 'Confirm Cash Out Entry'}</span>
          </button>
        </>
      }
    >
      <form id="cash-out-form" onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#D14D58]/10 border border-[#D14D58]/25 text-xs text-[#C43E4A] dark:text-[#F07882] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={corpLabelClass}>Payment Date *</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={corpInputClass}
            />
          </div>

          <div>
            <label className={corpLabelClass}>Payment Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CashOutCategory)}
              className={corpSelectClass}
            >
              <option value="Purchase Bill Payment">
                Purchase Bill Payment (Material Procurement)
              </option>
              <option value="Supplier Advance">Supplier Advance Payment</option>
              <option value="Salary & Wages">Salary & Employee Wages</option>
              <option value="Labour Payment">
                Labour / Site Installation Contractors
              </option>
              <option value="Transport Payment">Freight & Transport Charges</option>
              <option value="GST Payment">GST Challan Settlement (Tax Dept)</option>
              <option value="Tax Payment">TDS / Income Tax Payment</option>
              <option value="Office Rent">Office & Godown Rent</option>
              <option value="Electricity Bill">Electricity & Utility Bills</option>
              <option value="Equipment Rental">
                Equipment Rental / Crane / Machinery
              </option>
              <option value="Fuel Expense">Fuel & Travel Expenses</option>
              <option value="Tea & Refreshments">Tea, Snacks & Staff Welfare</option>
              <option value="Printing & Stationery">Printing & Stationery</option>
              <option value="Advertising / Marketing">
                Advertising / Marketing / Leads
              </option>
              <option value="Loan Repayment">Bank Loan / EMI Repayment</option>
              <option value="Bank Charges">
                Bank Processing & Transaction Charges
              </option>
              <option value="Refund to Customer">Customer Refund</option>
              <option value="Other Payments">Other Payments</option>
            </select>
          </div>

          {(category.includes('Purchase') || category.includes('Supplier')) && (
            <div>
              <label className={corpLabelClass}>Select Supplier / Distributor</label>
              <select
                value={distributorId}
                onChange={(e) => handleDistributorChange(e.target.value)}
                className={corpSelectClass}
              >
                <option value="">-- Choose Supplier --</option>
                {distributors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.companyName} (Due: ₹{d.outstandingAmount || 0})
                  </option>
                ))}
              </select>
            </div>
          )}

          {category.includes('Salary') && (
            <div>
              <label className={corpLabelClass}>Select Employee</label>
              <select
                value={employeeId}
                onChange={(e) => handleEmployeeChange(e.target.value)}
                className={corpSelectClass}
              >
                <option value="">-- Choose Employee --</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.code} - ₹{emp.salary}/mo)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className={corpLabelClass}>
              Paid To (Vendor / Person / Authority) *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Adani Solar, Driver Rajesh, GST Portal"
              value={paidTo}
              onChange={(e) => setPaidTo(e.target.value)}
              className={corpInputClass}
            />
          </div>

          <div>
            <label className={corpLabelClass}>Bill / Voucher / Invoice Ref #</label>
            <input
              type="text"
              placeholder="e.g. PUR-2026-0012, BILL-9821"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              className={corpInputClass}
            />
          </div>

          <div>
            <label className={corpLabelClass}>
              Allocate to Project / Site (Optional)
            </label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className={corpSelectClass}
            >
              <option value="">-- No project allocation --</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.projectName} ({p.capacityKW}kW - {p.customerName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-[#748096] dark:text-[#A2ABC0]">
                Deduct From Account *
              </label>
              <span className="text-[11px] font-semibold text-[#748096] dark:text-[#A2ABC0] tabular-nums">
                Avail: ₹{currentAccBalance.toLocaleString('en-IN')}
              </span>
            </div>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className={corpSelectClass}
            >
              {availableAccounts.map((acc) => {
                const bal = getAccountCalculatedBalance(acc.id);
                return (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.accountType}) — Bal: ₹
                    {bal.toLocaleString('en-IN')}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className={corpLabelClass}>Amount Paid (₹) *</label>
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
                className={`${corpInputClass} pl-7 font-semibold tabular-nums text-[#C43E4A] dark:text-[#F07882]`}
              />
            </div>
            {isBalanceLow && (
              <p className="mt-1 text-[11px] text-[#B67312] dark:text-[#E8B054] flex items-center gap-1 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                Exceeds available balance (₹
                {currentAccBalance.toLocaleString('en-IN')})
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
              <option value="Cheque">Cheque Issued</option>
              <option value="Credit Card">Corporate Credit Card</option>
              <option value="Debit Card">Debit Card</option>
              <option value="Net Banking">Net Banking</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        {paymentMethod === 'Cheque' && (
          <div className={`${corpSubtleClass} p-4 space-y-3`}>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#B67312] dark:text-[#E8B054]">
              <AlertCircle className="w-4 h-4" />
              <span>Cheque Issued Tracking Details</span>
            </div>
            <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
              The cheque will remain Pending in the Cheque Desk until cleared by the bank.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={corpLabelClass}>Cheque Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 001924"
                  value={chequeNumber}
                  onChange={(e) => setChequeNumber(e.target.value)}
                  className={corpInputClass}
                />
              </div>
              <div>
                <label className={corpLabelClass}>Issuing Bank</label>
                <input
                  type="text"
                  placeholder="e.g. HDFC Bank"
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

        <div className="space-y-3">
          <div>
            <label className={corpLabelClass}>Purpose / Particulars</label>
            <input
              type="text"
              placeholder="e.g. Payment for 20kW Solar Inverter shipment or site labour"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={corpInputClass}
            />
          </div>
          <div>
            <label className={corpLabelClass}>Internal Remarks / Narration</label>
            <textarea
              rows={2}
              placeholder="Additional details for audit trail..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={corpInputClass}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
