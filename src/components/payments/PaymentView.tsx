import React, { useState, useMemo } from 'react';
import { CreditCard, Plus, Printer, CheckCircle2, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PaymentMode } from '../../types';
import {
  PageHeader,
  KpiCard,
  StatusBadge,
  FilterBar,
  Modal,
  EmptyState,
  corpCardClass,
  corpInputClass,
  corpSelectClass,
  corpLabelClass,
  corpPrimaryBtnClass,
  corpSecondaryBtnClass,
  corpTableWrapClass,
  corpTableHeadClass,
  corpTableRowClass,
} from '../ui';

export const PaymentView: React.FC = () => {
  const { payments, invoices, addPayment, triggerPrint } = useApp();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const pendingInvoices = invoices.filter((i) => i.remainingBalance > 0);

  const [selectedInvoiceId, setSelectedInvoiceId] = useState(pendingInvoices[0]?.id || '');
  const [paymentAmount, setPaymentAmount] = useState<number>(50000);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [transactionRef, setTransactionRef] = useState('UPI/2026/889900');
  const [notes, setNotes] = useState('Part payment received');

  const handleOpenModal = () => {
    const firstPending = pendingInvoices[0];
    if (firstPending && !selectedInvoiceId) {
      setSelectedInvoiceId(firstPending.id);
      setPaymentAmount(firstPending.remainingBalance);
    }
    setModalOpen(true);
  };

  const handleReceivePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const inv = invoices.find((i) => i.id === selectedInvoiceId);
    if (!inv) return;

    addPayment({
      invoiceId: inv.id,
      invoiceNumber: inv.invoiceNumber,
      customerId: inv.customerId,
      customerName: inv.customerName,
      amount: paymentAmount,
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMode,
      transactionRef,
      notes,
    });

    setModalOpen(false);
  };

  const filteredPayments = useMemo(
    () =>
      payments.filter(
        (p) =>
          p.receiptNo.toLowerCase().includes(search.toLowerCase()) ||
          p.customerName.toLowerCase().includes(search.toLowerCase()) ||
          p.invoiceNumber.toLowerCase().includes(search.toLowerCase())
      ),
    [payments, search]
  );

  const totalCollected = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const totalOutstanding = pendingInvoices.reduce(
    (sum, inv) => sum + (Number(inv.remainingBalance) || 0),
    0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        section="Sales"
        title="Payment Collections & Receipts"
        subtitle="Record customer payment transactions and print verified payment receipts"
        actions={
          <button onClick={handleOpenModal} className={corpPrimaryBtnClass}>
            <Plus className="w-4 h-4" />
            <span>Receive Payment</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          label="Total Collected"
          value={`₹${totalCollected.toLocaleString('en-IN')}`}
          subtext={`${payments.length} payment receipts`}
          icon={<CheckCircle2 className="w-4 h-4" />}
          tone="success"
        />
        <KpiCard
          label="Pending Receivables"
          value={`₹${totalOutstanding.toLocaleString('en-IN')}`}
          subtext={`${pendingInvoices.length} unpaid/partial invoices`}
          icon={<Clock className="w-4 h-4" />}
          tone="warning"
        />
        <KpiCard
          label="UPI & Bank Share"
          value={payments.filter((p) => p.paymentMode !== 'Cash').length}
          subtext="Digital & cheque collections"
          icon={<CreditCard className="w-4 h-4" />}
          tone="indigo"
        />
      </div>

      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search receipt #, customer name, invoice #..."
      />

      {/* Desktop Table */}
      <div className={`hidden md:block ${corpTableWrapClass}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className={corpTableHeadClass}>
                <th className="px-4 py-3">Receipt #</th>
                <th className="px-4 py-3">Customer Name</th>
                <th className="px-4 py-3">Against Invoice</th>
                <th className="px-4 py-3">Amount Paid</th>
                <th className="px-4 py-3">Mode & Reference</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="text-[#20283A] dark:text-[#F2F4FA]">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon={<CreditCard className="w-5 h-5" />}
                      title="No payment collections found"
                      description='Click "Receive Payment" to record customer collections.'
                    />
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className={corpTableRowClass}>
                    <td className="px-4 py-3.5 font-mono font-semibold text-[#6575D8] dark:text-[#929FFF]">
                      {p.receiptNo}
                    </td>
                    <td className="px-4 py-3.5 font-semibold">{p.customerName}</td>
                    <td className="px-4 py-3.5 font-mono text-[#748096] dark:text-[#A2ABC0]">
                      {p.invoiceNumber}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#278269] dark:text-[#70C6B8] tabular-nums">
                      ₹{p.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge variant="neutral">{p.paymentMode}</StatusBadge>
                      <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] font-mono mt-1">
                        {p.transactionRef || '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-[#748096] dark:text-[#A2ABC0] tabular-nums">
                      {p.paymentDate}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => triggerPrint('receipt', p)}
                        className={`${corpSecondaryBtnClass} px-3 py-1.5 text-xs`}
                      >
                        <Printer className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />
                        <span>Print Receipt</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filteredPayments.length === 0 ? (
          <div className={corpCardClass}>
            <EmptyState
              icon={<CreditCard className="w-5 h-5" />}
              title="No payment collections found"
              compact
            />
          </div>
        ) : (
          filteredPayments.map((p) => (
            <div key={p.id} className={`${corpCardClass} p-4 space-y-2.5`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-semibold text-[#6575D8] dark:text-[#929FFF]">
                    {p.receiptNo}
                  </p>
                  <p className="font-semibold text-sm text-[#20283A] dark:text-[#F2F4FA] mt-0.5">
                    {p.customerName}
                  </p>
                </div>
                <span className="text-sm font-semibold text-[#278269] dark:text-[#70C6B8] tabular-nums">
                  ₹{p.amount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#748096] dark:text-[#A2ABC0]">
                <span className="font-mono">{p.invoiceNumber}</span>
                <span>{p.paymentDate}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#20283A]/10 dark:border-white/10">
                <StatusBadge variant="neutral">{p.paymentMode}</StatusBadge>
                <button
                  type="button"
                  onClick={() => triggerPrint('receipt', p)}
                  className={`${corpSecondaryBtnClass} px-3 py-1.5 text-xs`}
                >
                  <Printer className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />
                  <span>Print Receipt</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* RECEIVE PAYMENT MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Receive Payment"
        subtitle="Record collection against an open customer invoice"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleReceivePaymentSubmit} className="space-y-4">
          <div>
            <label className={corpLabelClass}>Select Pending Invoice</label>
            <select
              value={selectedInvoiceId}
              onChange={(e) => {
                setSelectedInvoiceId(e.target.value);
                const inv = invoices.find((i) => i.id === e.target.value);
                if (inv) setPaymentAmount(inv.remainingBalance);
              }}
              className={corpSelectClass}
            >
              {pendingInvoices.length === 0 ? (
                <option value="">No pending invoices</option>
              ) : (
                pendingInvoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.invoiceNumber} - {inv.customerName} (Bal: ₹
                    {inv.remainingBalance.toLocaleString('en-IN')})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className={corpLabelClass}>Payment Amount (₹)</label>
            <input
              type="number"
              required
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(Number(e.target.value))}
              className={`${corpInputClass} font-semibold text-[#278269] dark:text-[#70C6B8] tabular-nums`}
            />
          </div>

          <div>
            <label className={corpLabelClass}>Payment Mode</label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
              className={corpSelectClass}
            >
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cash">Cash</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>

          <div>
            <label className={corpLabelClass}>Transaction / Cheque Ref #</label>
            <input
              type="text"
              value={transactionRef}
              onChange={(e) => setTransactionRef(e.target.value)}
              className={`${corpInputClass} font-mono`}
            />
          </div>

          <div>
            <label className={corpLabelClass}>Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={corpInputClass}
            />
          </div>

          <div className="pt-4 border-t border-[#20283A]/10 dark:border-white/10 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className={corpSecondaryBtnClass}
            >
              Cancel
            </button>
            <button type="submit" className={corpPrimaryBtnClass}>
              Submit Payment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
