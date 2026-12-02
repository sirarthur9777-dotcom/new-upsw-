import React from 'react';
import {
  Download,
  FileSpreadsheet,
  TrendingUp,
  PieChart as PieIcon,
  Sun,
  DollarSign,
  Users,
  FolderKanban,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  PageHeader,
  KpiCard,
  StatusBadge,
  corpCardClass,
  corpSubtleClass,
  corpPrimaryBtnClass,
  corpSecondaryBtnClass,
} from '../ui';

export const ReportsView: React.FC = () => {
  const { invoices, payments, expenses, projects, customers, products, exportToCSV } = useApp();

  const totalBilled = invoices.reduce((acc, i) => acc + (Number(i.grandTotal) || 0), 0);
  const totalTax = invoices.reduce((acc, i) => acc + (Number(i.taxTotal) || 0), 0);
  const totalReceivable = invoices.reduce(
    (acc, i) => acc + (Number(i.remainingBalance) || 0),
    0
  );
  const totalCollected = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
  const totalExpenses = expenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
  const netProfit = totalCollected - totalExpenses;

  const totalKWInstalled = projects
    .filter((p) => p.status === 'Completed' || p.status === 'Running')
    .reduce((acc, p) => acc + (Number(p.capacityKW) || 0), 0);

  const handleExportInvoicesCSV = () => {
    exportToCSV('solarix_invoices_report', invoices);
  };

  const handleExportPaymentsCSV = () => {
    exportToCSV('solarix_payments_report', payments);
  };

  const handleExportExpensesCSV = () => {
    exportToCSV('solarix_expenses_report', expenses);
  };

  const handleExportCustomersCSV = () => {
    exportToCSV('customers');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        section="Finance"
        title="Enterprise Reports & Analytics"
        subtitle="Export GST audit statements, revenue vs expense cash flows, KW capacity reports & CSV ledgers"
        actions={
          <button onClick={handleExportInvoicesCSV} className={corpPrimaryBtnClass}>
            <Download className="w-4 h-4" />
            <span>Export Invoices CSV</span>
          </button>
        }
      />

      {/* Main Financial Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Gross Revenue Billed"
          value={`₹${totalBilled.toLocaleString('en-IN')}`}
          subtext={`Across ${invoices.length} Tax Invoices`}
          icon={<DollarSign className="w-4 h-4" />}
          tone="indigo"
        />
        <KpiCard
          label="Total Cash Collected"
          value={`₹${totalCollected.toLocaleString('en-IN')}`}
          subtext={`${payments.length} payment receipts`}
          icon={<TrendingUp className="w-4 h-4" />}
          tone="success"
          valueClassName="text-[#278269] dark:text-[#70C6B8]"
        />
        <KpiCard
          label="Operational Expenses"
          value={`₹${totalExpenses.toLocaleString('en-IN')}`}
          subtext={`${expenses.length} recorded entries`}
          icon={<PieIcon className="w-4 h-4" />}
          tone="danger"
          valueClassName="text-[#C43E4A] dark:text-[#F07882]"
        />
        <KpiCard
          label="Net Realized Margin"
          value={`₹${netProfit.toLocaleString('en-IN')}`}
          subtext={`${totalKWInstalled.toLocaleString()} kW solar deployed`}
          icon={<Sun className="w-4 h-4" />}
          tone={netProfit >= 0 ? 'success' : 'danger'}
        />
      </div>

      {/* GST & Operational Snapshot */}
      <div className={`${corpCardClass} p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#20283A]/10 dark:border-white/10">
          <h3 className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA]">
            Live Ledger Snapshot
          </h3>
          <StatusBadge variant="indigo">Calculated from Active ERP Records</StatusBadge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className={`${corpSubtleClass} p-3.5`}>
            <p className="text-[#748096] dark:text-[#A2ABC0]">Total Output GST</p>
            <p className="text-base font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums mt-1">
              ₹{totalTax.toLocaleString('en-IN')}
            </p>
          </div>
          <div className={`${corpSubtleClass} p-3.5`}>
            <p className="text-[#748096] dark:text-[#A2ABC0]">Pending Receivables</p>
            <p className="text-base font-semibold text-[#B67312] dark:text-[#E8B054] tabular-nums mt-1">
              ₹{totalReceivable.toLocaleString('en-IN')}
            </p>
          </div>
          <div className={`${corpSubtleClass} p-3.5`}>
            <p className="text-[#748096] dark:text-[#A2ABC0]">Registered Customers</p>
            <p className="text-base font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums mt-1">
              {customers.length}
            </p>
          </div>
          <div className={`${corpSubtleClass} p-3.5`}>
            <p className="text-[#748096] dark:text-[#A2ABC0]">Active SKUs in Stock</p>
            <p className="text-base font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums mt-1">
              {products.length}
            </p>
          </div>
        </div>
      </div>

      {/* Export Modules Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`${corpCardClass} p-5 flex flex-col justify-between gap-4`}>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E9EAFE] dark:bg-[#929FFF]/15 border border-[#6575D8]/15 dark:border-[#929FFF]/20 text-[#6575D8] dark:text-[#929FFF] flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-sm">
                  Invoices Ledger
                </h3>
                <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                  Complete Tax & GST records
                </p>
              </div>
            </div>
            <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
              Full invoice breakdown including customer GSTIN, tax split, subtotal, and remaining balances.
            </p>
          </div>
          <button onClick={handleExportInvoicesCSV} className={`${corpPrimaryBtnClass} w-full`}>
            <Download className="w-4 h-4" />
            <span>Download Invoices CSV</span>
          </button>
        </div>

        <div className={`${corpCardClass} p-5 flex flex-col justify-between gap-4`}>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E3F3F0] dark:bg-[#70C6B8]/15 border border-[#55AFA5]/25 text-[#278269] dark:text-[#70C6B8] flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-sm">
                  Payment Receipts
                </h3>
                <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                  Realized Cash & Bank Logs
                </p>
              </div>
            </div>
            <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
              Export all incoming payment transactions with receipt numbers, transaction references, and modes.
            </p>
          </div>
          <button onClick={handleExportPaymentsCSV} className={`${corpSecondaryBtnClass} w-full`}>
            <Download className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
            <span>Download Payments CSV</span>
          </button>
        </div>

        <div className={`${corpCardClass} p-5 flex flex-col justify-between gap-4`}>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#D14D58]/10 dark:bg-[#F07882]/15 border border-[#D14D58]/20 text-[#C43E4A] dark:text-[#F07882] flex items-center justify-center shrink-0">
                <PieIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-sm">
                  Expense Log Audit
                </h3>
                <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                  Operational Spending
                </p>
              </div>
            </div>
            <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
              Detailed ledger of site expenses, fuel costs, field labour wages, and material purchases.
            </p>
          </div>
          <button onClick={handleExportExpensesCSV} className={`${corpSecondaryBtnClass} w-full`}>
            <Download className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
            <span>Download Expenses CSV</span>
          </button>
        </div>

        <div className={`${corpCardClass} p-5 flex flex-col justify-between gap-4`}>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E9EAFE] dark:bg-[#929FFF]/15 border border-[#6575D8]/15 dark:border-[#929FFF]/20 text-[#6575D8] dark:text-[#929FFF] flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-sm">
                  Customer Directory
                </h3>
                <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                  CRM & KYC Export
                </p>
              </div>
            </div>
            <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
              Download customer master records including phone, village/district address, and GSTIN details.
            </p>
          </div>
          <button onClick={handleExportCustomersCSV} className={`${corpSecondaryBtnClass} w-full`}>
            <FolderKanban className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
            <span>Download Customers CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
};
