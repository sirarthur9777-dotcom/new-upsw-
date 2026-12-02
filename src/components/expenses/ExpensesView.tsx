import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Receipt, Truck, Users as UsersIcon, TrendingDown } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ExpenseCategory, PaymentMode } from '../../types';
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
  corpDangerBtnClass,
  corpTableWrapClass,
  corpTableHeadClass,
  corpTableRowClass,
} from '../ui';

export const ExpensesView: React.FC = () => {
  const { expenses, addExpense, deleteExpense } = useApp();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTargetExpense, setDeleteTargetExpense] = useState<{ id: string; title: string } | null>(null);

  const [title, setTitle] = useState('Diesel Fuel for Site Pickup Van');
  const [category, setCategory] = useState<ExpenseCategory>('Fuel');
  const [amount, setAmount] = useState<number>(2400);
  const [paidTo, setPaidTo] = useState('Indian Oil Station');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMode>('UPI');
  const [notes, setNotes] = useState('Trip to installation site PRJ-2026-001');

  const categories: ExpenseCategory[] = [
    'Fuel',
    'Transport',
    'Labour',
    'Material Purchase',
    'Office Expense',
    'Electricity',
    'Salary',
    'Miscellaneous',
  ];

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addExpense({
      title,
      category,
      amount,
      date: new Date().toISOString().split('T')[0],
      paidTo,
      paymentMethod,
      notes,
    });
    setModalOpen(false);
  };

  const totalExpense = expenses.reduce((acc, e) => acc + e.amount, 0);
  const fuelAndTransport = expenses
    .filter((e) => e.category === 'Fuel' || e.category === 'Transport')
    .reduce((a, b) => a + b.amount, 0);
  const labourCost = expenses
    .filter((e) => e.category === 'Labour')
    .reduce((a, b) => a + b.amount, 0);

  const filteredExpenses = useMemo(
    () =>
      expenses.filter(
        (e) =>
          e.title.toLowerCase().includes(search.toLowerCase()) ||
          e.paidTo.toLowerCase().includes(search.toLowerCase()) ||
          e.category.toLowerCase().includes(search.toLowerCase())
      ),
    [expenses, search]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        section="Finance"
        title="Business Expense Tracker"
        subtitle="Record fuel, site transport, daily wages, material purchases & operational overheads"
        actions={
          <button onClick={() => setModalOpen(true)} className={corpPrimaryBtnClass}>
            <Plus className="w-4 h-4" />
            <span>Log Expense</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          label="Total Logged Expense"
          value={`₹${totalExpense.toLocaleString('en-IN')}`}
          subtext={`${expenses.length} recorded entries`}
          icon={<TrendingDown className="w-4 h-4" />}
          tone="danger"
          valueClassName="text-[#C43E4A] dark:text-[#F07882]"
        />
        <KpiCard
          label="Fuel & Transport"
          value={`₹${fuelAndTransport.toLocaleString('en-IN')}`}
          subtext="Site logistics & fleet costs"
          icon={<Truck className="w-4 h-4" />}
          tone="indigo"
        />
        <KpiCard
          label="Site Labour & Wages"
          value={`₹${labourCost.toLocaleString('en-IN')}`}
          subtext="Field installation wages"
          icon={<UsersIcon className="w-4 h-4" />}
          tone="neutral"
        />
      </div>

      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search expense title, category, recipient..."
      />

      {/* Desktop Table */}
      <div className={`hidden md:block ${corpTableWrapClass}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className={corpTableHeadClass}>
                <th className="px-4 py-3">Expense Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Paid To</th>
                <th className="px-4 py-3">Payment Method</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-[#20283A] dark:text-[#F2F4FA]">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon={<Receipt className="w-5 h-5" />}
                      title="No expenses logged"
                      description='Click "Log Expense" to add operational costs.'
                    />
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp) => (
                  <tr key={exp.id} className={corpTableRowClass}>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                        {exp.title}
                      </p>
                      <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">{exp.notes}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge variant="indigo">{exp.category}</StatusBadge>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#C43E4A] dark:text-[#F07882] text-sm tabular-nums">
                      ₹{exp.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3.5 font-medium">{exp.paidTo}</td>
                    <td className="px-4 py-3.5 text-[#748096] dark:text-[#A2ABC0]">
                      {exp.paymentMethod}
                    </td>
                    <td className="px-4 py-3.5 text-[#748096] dark:text-[#A2ABC0] tabular-nums">
                      {exp.date}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTargetExpense({ id: exp.id, title: exp.title })}
                        className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#D14D58] dark:hover:text-[#F07882] hover:bg-[#D14D58]/10 border border-transparent hover:border-[#D14D58]/20 transition-colors cursor-pointer"
                        title="Delete Expense"
                      >
                        <Trash2 className="w-4 h-4" />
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
        {filteredExpenses.length === 0 ? (
          <div className={corpCardClass}>
            <EmptyState
              icon={<Receipt className="w-5 h-5" />}
              title="No expenses logged"
              compact
            />
          </div>
        ) : (
          filteredExpenses.map((exp) => (
            <div key={exp.id} className={`${corpCardClass} p-4 space-y-2.5`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#20283A] dark:text-[#F2F4FA] truncate">
                    {exp.title}
                  </p>
                  <p className="text-xs text-[#748096] dark:text-[#A2ABC0] truncate">
                    {exp.paidTo}
                  </p>
                </div>
                <span className="text-sm font-semibold text-[#C43E4A] dark:text-[#F07882] tabular-nums shrink-0">
                  ₹{exp.amount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#20283A]/10 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <StatusBadge variant="indigo">{exp.category}</StatusBadge>
                  <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] tabular-nums">
                    {exp.date}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTargetExpense({ id: exp.id, title: exp.title })}
                  className="p-1.5 rounded-lg border border-[#D14D58]/25 text-[#D14D58] dark:text-[#F07882] hover:bg-[#D14D58]/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* LOG EXPENSE MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Log Business Expense"
        subtitle="Record operational overhead, fuel, wages, or site logistics"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label className={corpLabelClass}>Expense Description *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={corpInputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={corpLabelClass}>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className={corpSelectClass}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={corpLabelClass}>Amount (₹)</label>
              <input
                type="number"
                required
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className={`${corpInputClass} font-semibold text-[#C43E4A] dark:text-[#F07882] tabular-nums`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={corpLabelClass}>Paid To (Vendor/Person)</label>
              <input
                type="text"
                value={paidTo}
                onChange={(e) => setPaidTo(e.target.value)}
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMode)}
                className={corpSelectClass}
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>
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
              Save Expense
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTargetExpense)}
        onClose={() => setDeleteTargetExpense(null)}
        title="Delete Expense?"
        maxWidthClass="max-w-sm"
        footer={
          deleteTargetExpense && (
            <>
              <button
                type="button"
                onClick={() => setDeleteTargetExpense(null)}
                className={corpSecondaryBtnClass}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteExpense(deleteTargetExpense.id);
                  setDeleteTargetExpense(null);
                }}
                className={corpDangerBtnClass}
              >
                Delete Expense
              </button>
            </>
          )
        }
      >
        <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
          Are you sure you want to delete expense{' '}
          <strong className="text-[#20283A] dark:text-[#F2F4FA]">
            "{deleteTargetExpense?.title}"
          </strong>
          ? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
};
