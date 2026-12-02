import React, { useState, useMemo } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  ArrowLeftRight,
  Building2,
  Wallet,
  Plus,
  Download,
  AlertCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Clock,
  RotateCcw,
  Receipt,
  FileText,
  Phone,
  MapPin,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import {
  CashInTransaction,
  CashOutTransaction,
  ChequeStatus,
} from '../../types';
import { RecordCashInModal } from './RecordCashInModal';
import { RecordCashOutModal } from './RecordCashOutModal';
import { AccountTransferModal } from './AccountTransferModal';
import { AddAccountModal } from './AddAccountModal';
import { ChequeClearingModal } from './ChequeClearingModal';
import { ReverseTransactionModal } from './ReverseTransactionModal';
import {
  PageHeader,
  KpiCard,
  StatusBadge,
  FilterBar,
  EmptyState,
  corpCardClass,
  corpSubtleClass,
  corpSelectClass,
  corpPrimaryBtnClass,
  corpSecondaryBtnClass,
  corpDangerBtnClass,
  corpTableWrapClass,
  corpTableHeadClass,
  corpTableRowClass,
} from '../ui';

type AccountingTab =
  | 'overview'
  | 'cash-in'
  | 'cash-out'
  | 'accounts'
  | 'cheques'
  | 'gst';

type DateFilter = 'all' | 'today' | 'week' | 'month' | 'last_month' | 'fy';

export const AccountingView: React.FC = () => {
  const {
    accounts,
    cashInTransactions,
    cashOutTransactions,
    accountTransfers,
    invoices,
    purchases,
    customers,
    getAccountCalculatedBalance,
    totalAvailableCash,
    isDarkMode,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AccountingTab>('overview');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');
  const [selectedProjectId] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [cashInSourceFilter, setCashInSourceFilter] = useState<
    'all' | 'billing-advances' | 'direct'
  >('all');

  const [cashInModalOpen, setCashInModalOpen] = useState(false);
  const [cashOutModalOpen, setCashOutModalOpen] = useState(false);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [addAccountModalOpen, setAddAccountModalOpen] = useState(false);
  const [chequeModalData, setChequeModalData] = useState<{
    isOpen: boolean;
    type: 'Cash In' | 'Cash Out';
    id: string;
    chequeNumber?: string;
    bankName?: string;
    status?: ChequeStatus;
    amount: number;
    party: string;
  } | null>(null);
  const [reverseModalData, setReverseModalData] = useState<{
    isOpen: boolean;
    type: 'cash_in' | 'cash_out';
    transaction: CashInTransaction | CashOutTransaction | null;
  } | null>(null);

  const [defaultCashOutCat, setDefaultCashOutCat] = useState<any>(undefined);
  const [defaultCashOutPaidTo, setDefaultCashOutPaidTo] = useState<string | undefined>(undefined);
  const [defaultCashOutAmount, setDefaultCashOutAmount] = useState<number | undefined>(undefined);

  const isWithinDateFilter = (dateStr: string) => {
    if (!dateStr || dateFilter === 'all') return true;
    const itemDate = new Date(dateStr);
    const now = new Date();

    if (dateFilter === 'today') {
      return itemDate.toDateString() === now.toDateString();
    }
    if (dateFilter === 'week') {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      return itemDate >= startOfWeek;
    }
    if (dateFilter === 'month') {
      return (
        itemDate.getMonth() === now.getMonth() &&
        itemDate.getFullYear() === now.getFullYear()
      );
    }
    if (dateFilter === 'last_month') {
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return (
        itemDate.getMonth() === lastMonth.getMonth() &&
        itemDate.getFullYear() === lastMonth.getFullYear()
      );
    }
    if (dateFilter === 'fy') {
      const currentYear = now.getFullYear();
      const fyStart =
        now.getMonth() >= 3
          ? new Date(currentYear, 3, 1)
          : new Date(currentYear - 1, 3, 1);
      return itemDate >= fyStart;
    }
    return true;
  };

  const filteredCashIn = useMemo(() => {
    return cashInTransactions.filter((tx) => {
      if (!isWithinDateFilter(tx.date)) return false;
      if (selectedAccountId !== 'all' && tx.accountId !== selectedAccountId) return false;
      if (selectedProjectId !== 'all' && tx.projectId !== selectedProjectId) return false;

      const isBillingAdvance =
        tx.sourceModule === 'billing' ||
        tx.sourceType === 'Advance from Customer' ||
        Boolean(tx.invoiceId) ||
        (tx.referenceNo && tx.referenceNo.startsWith('INV-'));

      if (cashInSourceFilter === 'billing-advances' && !isBillingAdvance) return false;
      if (cashInSourceFilter === 'direct' && isBillingAdvance) return false;

      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matches =
          (tx.fromWhom && tx.fromWhom.toLowerCase().includes(query)) ||
          (tx.referenceNo && tx.referenceNo.toLowerCase().includes(query)) ||
          (tx.sourceType && tx.sourceType.toLowerCase().includes(query)) ||
          (tx.projectName && tx.projectName.toLowerCase().includes(query)) ||
          (tx.invoiceId && tx.invoiceId.toLowerCase().includes(query)) ||
          (tx.accountName && tx.accountName.toLowerCase().includes(query)) ||
          (tx.paymentMethod && tx.paymentMethod.toLowerCase().includes(query)) ||
          (tx.notes && tx.notes.toLowerCase().includes(query));
        if (!matches) return false;
      }
      return true;
    });
  }, [
    cashInTransactions,
    dateFilter,
    selectedAccountId,
    selectedProjectId,
    searchTerm,
    cashInSourceFilter,
  ]);

  const totalBillingAdvances = useMemo(() => {
    return cashInTransactions
      .filter(
        (tx) =>
          (tx.sourceModule === 'billing' ||
            tx.sourceType === 'Advance from Customer' ||
            Boolean(tx.invoiceId) ||
            (tx.referenceNo && tx.referenceNo.startsWith('INV-'))) &&
          tx.status === 'Confirmed'
      )
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
  }, [cashInTransactions]);

  const billingAdvancesCount = useMemo(() => {
    return cashInTransactions.filter(
      (tx) =>
        tx.sourceModule === 'billing' ||
        tx.sourceType === 'Advance from Customer' ||
        Boolean(tx.invoiceId) ||
        (tx.referenceNo && tx.referenceNo.startsWith('INV-'))
    ).length;
  }, [cashInTransactions]);

  const filteredCashOut = useMemo(() => {
    return cashOutTransactions.filter((tx) => {
      if (!isWithinDateFilter(tx.date)) return false;
      if (selectedAccountId !== 'all' && tx.accountId !== selectedAccountId) return false;
      if (selectedProjectId !== 'all' && tx.projectId !== selectedProjectId) return false;
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matches =
          tx.paidTo.toLowerCase().includes(query) ||
          tx.referenceNo.toLowerCase().includes(query) ||
          tx.category.toLowerCase().includes(query) ||
          (tx.projectName && tx.projectName.toLowerCase().includes(query)) ||
          tx.paymentMethod.toLowerCase().includes(query);
        if (!matches) return false;
      }
      return true;
    });
  }, [cashOutTransactions, dateFilter, selectedAccountId, selectedProjectId, searchTerm]);

  const totalCashInAmount = useMemo(() => {
    return filteredCashIn
      .filter((tx) => tx.status === 'Confirmed')
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
  }, [filteredCashIn]);

  const pendingCashInAmount = useMemo(() => {
    return filteredCashIn
      .filter((tx) => tx.status === 'Pending')
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
  }, [filteredCashIn]);

  const totalCashOutAmount = useMemo(() => {
    return filteredCashOut
      .filter((tx) => tx.status === 'Paid')
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
  }, [filteredCashOut]);

  const pendingCashOutAmount = useMemo(() => {
    return filteredCashOut
      .filter((tx) => tx.status === 'Pending')
      .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
  }, [filteredCashOut]);

  const netCashFlow = totalCashInAmount - totalCashOutAmount;

  const lowBalanceAccounts = useMemo(() => {
    return accounts.filter((acc) => {
      const bal = getAccountCalculatedBalance(acc.id);
      return bal <= acc.minBalanceAlert;
    });
  }, [accounts, getAccountCalculatedBalance]);

  const chartData = useMemo(() => {
    const monthsMap: Record<
      string,
      { month: string; cashIn: number; cashOut: number; net: number }
    > = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toISOString().slice(0, 7);
      const label = d.toLocaleDateString('default', { month: 'short', year: '2-digit' });
      monthsMap[key] = { month: label, cashIn: 0, cashOut: 0, net: 0 };
    }

    cashInTransactions.forEach((tx) => {
      if (tx.status === 'Confirmed') {
        const key = tx.date.slice(0, 7);
        if (monthsMap[key]) {
          monthsMap[key].cashIn += Number(tx.amount);
          monthsMap[key].net += Number(tx.amount);
        }
      }
    });

    cashOutTransactions.forEach((tx) => {
      if (tx.status === 'Paid') {
        const key = tx.date.slice(0, 7);
        if (monthsMap[key]) {
          monthsMap[key].cashOut += Number(tx.amount);
          monthsMap[key].net -= Number(tx.amount);
        }
      }
    });

    return Object.values(monthsMap);
  }, [cashInTransactions, cashOutTransactions]);

  const pendingChequesIn = cashInTransactions.filter(
    (tx) => tx.paymentMethod === 'Cheque' && tx.chequeStatus === 'Pending'
  );
  const pendingChequesOut = cashOutTransactions.filter(
    (tx) => tx.paymentMethod === 'Cheque' && tx.chequeStatus === 'Pending'
  );

  const gstMetrics = useMemo(() => {
    const outputGst = invoices.reduce((acc, inv) => acc + (Number(inv.taxTotal) || 0), 0);
    const inputGst = purchases.reduce(
      (acc, pur) => acc + (Number(pur.totalGst || pur.totalTax) || 0),
      0
    );
    const gstPaid = cashOutTransactions
      .filter((tx) => tx.category === 'GST Payment' && tx.status === 'Paid')
      .reduce((acc, tx) => acc + Number(tx.amount), 0);
    const netPayable = Math.max(0, outputGst - inputGst - gstPaid);
    return { outputGst, inputGst, gstPaid, netPayable };
  }, [invoices, purchases, cashOutTransactions]);

  const handleExportCSV = (type: 'cash-in' | 'cash-out') => {
    let headers: string[] = [];
    let rows: string[][] = [];
    let filename = '';

    if (type === 'cash-in') {
      headers = [
        'Date',
        'Time',
        'From Whom',
        'Category',
        'Ref No',
        'Project',
        'Account',
        'Method',
        'Amount',
        'Status',
      ];
      rows = filteredCashIn.map((tx) => [
        tx.date,
        tx.time || '',
        `"${tx.fromWhom}"`,
        `"${tx.sourceType}"`,
        tx.referenceNo,
        `"${tx.projectName || ''}"`,
        `"${tx.accountName}"`,
        tx.paymentMethod,
        tx.amount.toString(),
        tx.status,
      ]);
      filename = `Cash_In_Ledger_${new Date().toISOString().slice(0, 10)}.csv`;
    } else {
      headers = [
        'Date',
        'Time',
        'Paid To',
        'Category',
        'Ref No',
        'Project',
        'Account',
        'Method',
        'Amount',
        'Status',
      ];
      rows = filteredCashOut.map((tx) => [
        tx.date,
        tx.time || '',
        `"${tx.paidTo}"`,
        `"${tx.category}"`,
        tx.referenceNo,
        `"${tx.projectName || ''}"`,
        `"${tx.accountName}"`,
        tx.paymentMethod,
        tx.amount.toString(),
        tx.status,
      ]);
      filename = `Cash_Out_Ledger_${new Date().toISOString().slice(0, 10)}.csv`;
    }

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOpenGstPayment = () => {
    setDefaultCashOutCat('GST Payment');
    setDefaultCashOutPaidTo('GST Portal / Government of India');
    setDefaultCashOutAmount(gstMetrics.netPayable > 0 ? gstMetrics.netPayable : undefined);
    setCashOutModalOpen(true);
  };

  const tabItems: { id: AccountingTab; label: string; badge?: number }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'cash-in', label: 'Cash In Ledger', badge: filteredCashIn.length },
    { id: 'cash-out', label: 'Cash Out Ledger', badge: filteredCashOut.length },
    { id: 'accounts', label: 'Bank & Cash Accounts', badge: accounts.length },
    {
      id: 'cheques',
      label: 'Cheque Desk',
      badge: pendingChequesIn.length + pendingChequesOut.length,
    },
    { id: 'gst', label: 'GST Settlement' },
  ];

  const recentFeed = useMemo(() => {
    return [
      ...cashInTransactions.map((tx) => ({ ...tx, kind: 'in' as const })),
      ...cashOutTransactions.map((tx) => ({ ...tx, kind: 'out' as const })),
    ]
      .sort(
        (a, b) =>
          new Date(b.createdAt || b.date).getTime() -
          new Date(a.createdAt || a.date).getTime()
      )
      .slice(0, 8);
  }, [cashInTransactions, cashOutTransactions]);

  return (
    <div className="space-y-5">
      <PageHeader
        section="Finance & Ledger"
        title="Accounting & GST Management"
        subtitle="Connected Cash In / Cash Out ledger with real-time bank balances, cheque tracking, and GST reconciliation."
        actions={
          <>
            <button
              type="button"
              onClick={() => setTransferModalOpen(true)}
              className={corpSecondaryBtnClass}
            >
              <ArrowLeftRight className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
              <span>Contra Transfer</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDefaultCashOutCat(undefined);
                setDefaultCashOutPaidTo(undefined);
                setDefaultCashOutAmount(undefined);
                setCashOutModalOpen(true);
              }}
              className={corpDangerBtnClass}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Record Cash Out</span>
            </button>
            <button
              type="button"
              onClick={() => setCashInModalOpen(true)}
              className={corpPrimaryBtnClass}
            >
              <ArrowDownRight className="w-4 h-4" />
              <span>Record Cash In</span>
            </button>
          </>
        }
      />

      {lowBalanceAccounts.length > 0 && (
        <div className="px-4 py-3 rounded-2xl bg-[#FEF5E4]/85 dark:bg-[#E8B054]/12 border border-[#C98218]/25 dark:border-[#E8B054]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2.5 text-[#20283A] dark:text-[#F2F4FA]">
            <AlertTriangle className="w-4 h-4 text-[#B67312] dark:text-[#E8B054] shrink-0" />
            <span>
              <strong className="font-semibold">Low Balance Warning:</strong>{' '}
              {lowBalanceAccounts
                .map(
                  (a) =>
                    `${a.name} (₹${(getAccountCalculatedBalance(a.id) || 0).toLocaleString('en-IN')})`
                )
                .join(', ')}{' '}
              is below the configured minimum threshold.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('accounts')}
            className="text-xs font-semibold text-[#5262C4] dark:text-[#929FFF] hover:underline shrink-0 text-left cursor-pointer"
          >
            Review Accounts &rarr;
          </button>
        </div>
      )}

      {/* Top KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <KpiCard
          label="Confirmed Cash In"
          value={`₹${totalCashInAmount.toLocaleString('en-IN')}`}
          tone="success"
          icon={<ArrowDownRight className="w-4 h-4" />}
          subtext={
            pendingCashInAmount > 0
              ? `₹${pendingCashInAmount.toLocaleString('en-IN')} pending clearance`
              : `${filteredCashIn.length} inward entries`
          }
          actionLabel="Ledger"
          onAction={() => setActiveTab('cash-in')}
        />
        <KpiCard
          label="Confirmed Cash Out"
          value={`₹${totalCashOutAmount.toLocaleString('en-IN')}`}
          tone="danger"
          icon={<ArrowUpRight className="w-4 h-4" />}
          subtext={
            pendingCashOutAmount > 0
              ? `₹${pendingCashOutAmount.toLocaleString('en-IN')} uncleared cheques`
              : `${filteredCashOut.length} outward entries`
          }
          actionLabel="Ledger"
          onAction={() => setActiveTab('cash-out')}
        />
        <KpiCard
          label="Net Cash Flow"
          value={`₹${netCashFlow.toLocaleString('en-IN')}`}
          tone={netCashFlow >= 0 ? 'success' : 'warning'}
          icon={
            netCashFlow >= 0 ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )
          }
          valueClassName={
            netCashFlow >= 0
              ? 'text-[#278269] dark:text-[#70C6B8]'
              : 'text-[#B67312] dark:text-[#E8B054]'
          }
          subtext={`In/Out Ratio: ${
            totalCashOutAmount > 0
              ? `${((totalCashInAmount / totalCashOutAmount) * 100).toFixed(0)}%`
              : '100%'
          }`}
        />
        <KpiCard
          label="Available Funds"
          value={`₹${(totalAvailableCash || 0).toLocaleString('en-IN')}`}
          tone="indigo"
          icon={<Wallet className="w-4 h-4" />}
          subtext={`Across ${accounts.length} active accounts`}
          actionLabel="Manage"
          onAction={() => setActiveTab('accounts')}
        />
      </div>

      {/* Navigation Tabs + Filters */}
      <div className="space-y-3">
        <div className="flex items-center gap-1 overflow-x-auto border-b border-[#20283A]/10 dark:border-white/10 pb-px">
          {tabItems.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#6575D8] dark:border-[#929FFF] text-[#20283A] dark:text-[#F2F4FA]'
                    : 'border-transparent text-[#748096] dark:text-[#A2ABC0] hover:text-[#20283A] dark:hover:text-[#F2F4FA]'
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.2 text-[10px] font-semibold rounded tabular-nums ${
                      active
                        ? 'bg-[#E9EAFE] dark:bg-[#929FFF]/18 text-[#5262C4] dark:text-[#929FFF]'
                        : 'bg-[#E9EDF5] dark:bg-[#1A2030] text-[#748096] dark:text-[#A2ABC0]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <FilterBar
          searchQuery={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search by party, reference, category, account..."
        >
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as DateFilter)}
            className={`${corpSelectClass} !w-auto text-xs py-2`}
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="last_month">Last Month</option>
            <option value="fy">This FY</option>
          </select>

          <select
            value={selectedAccountId}
            onChange={(e) => setSelectedAccountId(e.target.value)}
            className={`${corpSelectClass} !w-auto max-w-[160px] text-xs py-2`}
          >
            <option value="all">All Accounts</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name}
              </option>
            ))}
          </select>

          {(activeTab === 'cash-in' || activeTab === 'cash-out') && (
            <button
              type="button"
              onClick={() => handleExportCSV(activeTab)}
              className={corpSecondaryBtnClass}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}
        </FilterBar>
      </div>

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Monthly Cash Flow Bar Chart */}
            <div className={`${corpCardClass} lg:col-span-2 p-5 space-y-4`}>
              <div>
                <h3 className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                  Cash In vs Cash Out Trends (Last 6 Months)
                </h3>
                <p className="text-xs text-[#748096] dark:text-[#A2ABC0] mt-0.5">
                  Monthly comparison of confirmed inflows and paid outflows
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke={isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(32,40,58,0.08)'}
                    />
                    <XAxis
                      dataKey="month"
                      stroke={isDarkMode ? '#A2ABC0' : '#748096'}
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke={isDarkMode ? '#A2ABC0' : '#748096'}
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                      contentStyle={{
                        backgroundColor: isDarkMode ? 'rgba(36,44,62,0.96)' : 'rgba(255,255,255,0.96)',
                        borderRadius: '12px',
                        border: isDarkMode ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(32,40,58,0.1)',
                        boxShadow: '0 10px 28px rgba(32,40,58,0.14)',
                        fontSize: '12px',
                        color: isDarkMode ? '#F2F4FA' : '#20283A',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                    <Bar
                      dataKey="cashIn"
                      name="Cash In"
                      fill={isDarkMode ? '#70C6B8' : '#55AFA5'}
                      radius={[5, 5, 0, 0]}
                    />
                    <Bar
                      dataKey="cashOut"
                      name="Cash Out"
                      fill={isDarkMode ? '#F07882' : '#D14D58'}
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Account Balances Summary */}
            <div className={`${corpCardClass} p-5 flex flex-col justify-between gap-4`}>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                    Account Balances
                  </h3>
                  <button
                    type="button"
                    onClick={() => setAddAccountModalOpen(true)}
                    className="text-xs font-semibold text-[#6575D8] dark:text-[#929FFF] hover:underline cursor-pointer"
                  >
                    + Add Account
                  </button>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {accounts.length === 0 ? (
                    <EmptyState
                      compact
                      icon={<Building2 className="w-4 h-4" />}
                      title="No accounts yet"
                      description="Add a bank or cash account to track live balances."
                    />
                  ) : (
                    accounts.map((acc) => {
                      const bal = getAccountCalculatedBalance(acc.id) || 0;
                      const isLow = bal <= acc.minBalanceAlert;
                      return (
                        <div
                          key={acc.id}
                          className={`${corpSubtleClass} p-3 flex items-center justify-between gap-3`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                                {acc.name}
                              </span>
                              {isLow && <StatusBadge variant="danger">Low</StatusBadge>}
                            </div>
                            <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                              {acc.accountType}{' '}
                              {acc.accountNumber ? `••••${acc.accountNumber.slice(-4)}` : ''}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <div
                              className={`text-xs font-semibold tabular-nums ${
                                isLow
                                  ? 'text-[#C43E4A] dark:text-[#F07882]'
                                  : 'text-[#20283A] dark:text-[#F2F4FA]'
                              }`}
                            >
                              ₹{bal.toLocaleString('en-IN')}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedAccountId(acc.id);
                                setActiveTab('cash-in');
                              }}
                              className="text-[11px] font-medium text-[#6575D8] dark:text-[#929FFF] hover:underline cursor-pointer"
                            >
                              Ledger &rarr;
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setTransferModalOpen(true)}
                className={`${corpSecondaryBtnClass} w-full`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />
                <span>Execute Contra Fund Transfer</span>
              </button>
            </div>
          </div>

          {/* Combined Money Movement Feed */}
          <div className={`${corpCardClass} p-5 space-y-4`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                  Recent Money Movement Feed
                </h3>
                <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                  Latest synchronized entries across Invoices, Purchases, and Expenses
                </p>
              </div>
              <StatusBadge variant="indigo">Synchronized Ledger</StatusBadge>
            </div>

            {recentFeed.length === 0 ? (
              <EmptyState
                compact
                icon={<Wallet className="w-5 h-5" />}
                title="No transactions recorded yet"
                description="Record a Cash In or Cash Out entry to populate the movement feed."
              />
            ) : (
              <div className="divide-y divide-[#20283A]/8 dark:divide-white/8">
                {recentFeed.map((item) => {
                  const isIn = item.kind === 'in';
                  return (
                    <div
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-[#E9EAFE]/35 dark:hover:bg-[#929FFF]/8 transition-colors px-2 rounded-xl"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${
                            isIn
                              ? 'bg-[#E3F3F0] dark:bg-[#70C6B8]/15 text-[#278269] dark:text-[#70C6B8] border-[#55AFA5]/30 dark:border-[#70C6B8]/25'
                              : 'bg-[#FDECEE] dark:bg-[#F07882]/15 text-[#C43E4A] dark:text-[#F07882] border-[#D14D58]/25 dark:border-[#F07882]/25'
                          }`}
                        >
                          {isIn ? (
                            <ArrowDownRight className="w-4 h-4" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                              {isIn
                                ? (item as CashInTransaction).fromWhom
                                : (item as CashOutTransaction).paidTo}
                            </span>
                            <StatusBadge variant={isIn ? 'success' : 'danger'}>
                              {isIn
                                ? (item as CashInTransaction).sourceType
                                : (item as CashOutTransaction).category}
                            </StatusBadge>
                            {item.sourceModule && item.sourceModule !== 'manual' && (
                              <span className="text-[10px] text-[#748096] dark:text-[#A2ABC0] uppercase tracking-wider font-medium">
                                via {item.sourceModule}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#748096] dark:text-[#A2ABC0] flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                            <span>{item.date}</span>
                            <span>•</span>
                            <span>{item.paymentMethod}</span>
                            <span>•</span>
                            <span className="font-mono">Ref: {item.referenceNo}</span>
                            <span>•</span>
                            <span>{item.accountName}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div
                          className={`text-sm font-semibold tabular-nums ${
                            isIn
                              ? 'text-[#278269] dark:text-[#70C6B8]'
                              : 'text-[#C43E4A] dark:text-[#F07882]'
                          }`}
                        >
                          {isIn ? '+' : '-'}₹{Number(item.amount).toLocaleString('en-IN')}
                        </div>
                        <StatusBadge>{item.status}</StatusBadge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. CASH IN LEDGER TAB */}
      {activeTab === 'cash-in' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                Cash In Transaction Ledger
              </h3>
              <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                All inward funds from billing advances, customer payments, subsidies, and direct receipts
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCashInModalOpen(true)}
              className={corpPrimaryBtnClass}
            >
              <Plus className="w-4 h-4" />
              <span>Record New Inflow</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <KpiCard
              label="Total Confirmed Inflow"
              value={`₹${totalCashInAmount.toLocaleString('en-IN')}`}
              tone="success"
              icon={<ArrowDownRight className="w-4 h-4" />}
              subtext={`Across ${filteredCashIn.length} transactions`}
            />
            <KpiCard
              label="Billing & Invoice Advances"
              value={`₹${totalBillingAdvances.toLocaleString('en-IN')}`}
              tone="warning"
              icon={<FileText className="w-4 h-4" />}
              subtext={`${billingAdvancesCount} auto-synced customer advances`}
            />
            <KpiCard
              label="Direct / Other Inflows"
              value={`₹${Math.max(0, totalCashInAmount - totalBillingAdvances).toLocaleString('en-IN')}`}
              tone="neutral"
              icon={<Wallet className="w-4 h-4" />}
              subtext="Manual receipts, subsidies & capital"
            />
          </div>

          {/* Source Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#748096] dark:text-[#A2ABC0] mr-1">
              Source:
            </span>
            <button
              type="button"
              onClick={() => setCashInSourceFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                cashInSourceFilter === 'all'
                  ? 'bg-[#20283A] dark:bg-[#F2F4FA] text-white dark:text-[#141824] border-transparent'
                  : 'bg-[#FFFFFF] dark:bg-[#242C3E] text-[#748096] dark:text-[#A2ABC0] border-[#20283A]/10 dark:border-white/10 hover:bg-[#E9EAFE]/50 dark:hover:bg-[#2E3850]'
              }`}
            >
              All Cash In ({cashInTransactions.length})
            </button>
            <button
              type="button"
              onClick={() => setCashInSourceFilter('billing-advances')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                cashInSourceFilter === 'billing-advances'
                  ? 'bg-[#6575D8] dark:bg-[#929FFF] text-white dark:text-[#141824] border-transparent'
                  : 'bg-[#FFFFFF] dark:bg-[#242C3E] text-[#5262C4] dark:text-[#929FFF] border-[#20283A]/10 dark:border-white/10 hover:bg-[#E9EAFE]/50 dark:hover:bg-[#2E3850]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Advance from Billing ({billingAdvancesCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setCashInSourceFilter('direct')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                cashInSourceFilter === 'direct'
                  ? 'bg-[#20283A] dark:bg-[#F2F4FA] text-white dark:text-[#141824] border-transparent'
                  : 'bg-[#FFFFFF] dark:bg-[#242C3E] text-[#748096] dark:text-[#A2ABC0] border-[#20283A]/10 dark:border-white/10 hover:bg-[#E9EAFE]/50 dark:hover:bg-[#2E3850]'
              }`}
            >
              Direct Receipts (
              {Math.max(0, cashInTransactions.length - billingAdvancesCount)})
            </button>
          </div>

          {filteredCashIn.length === 0 ? (
            <div className={corpCardClass}>
              <EmptyState
                icon={<ArrowDownRight className="w-5 h-5" />}
                title="No Cash In transactions found"
                description="Try adjusting your date, account, or source filters."
              />
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className={`hidden md:block ${corpTableWrapClass}`}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className={corpTableHeadClass}>
                      <tr>
                        <th className="py-3 px-4">Date / Time</th>
                        <th className="py-3 px-4">Customer / From Whom</th>
                        <th className="py-3 px-4">Origin / Reference</th>
                        <th className="py-3 px-4">Project</th>
                        <th className="py-3 px-4">Credited Account</th>
                        <th className="py-3 px-4">Method</th>
                        <th className="py-3 px-4 text-right">Amount</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCashIn.map((tx) => {
                        const isBillingAdvance =
                          tx.sourceModule === 'billing' ||
                          tx.sourceType === 'Advance from Customer' ||
                          Boolean(tx.invoiceId) ||
                          (tx.referenceNo && tx.referenceNo.startsWith('INV-'));

                        const matchedCustomer = customers?.find(
                          (c) =>
                            c.name.toLowerCase() === tx.fromWhom.toLowerCase() ||
                            (tx.customerId && c.id === tx.customerId)
                        );
                        const matchedInvoice = invoices?.find(
                          (i) => i.id === tx.invoiceId || i.invoiceNumber === tx.referenceNo
                        );

                        return (
                          <tr key={tx.id} className={corpTableRowClass}>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                                {tx.date}
                              </div>
                              <div className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                                {tx.time || '12:00'}
                              </div>
                            </td>

                            <td className="py-3 px-4">
                              <div className="font-semibold text-[#20283A] dark:text-[#F2F4FA] flex items-center gap-1.5">
                                <span>{tx.fromWhom}</span>
                                {isBillingAdvance && (
                                  <StatusBadge variant="warning">Client</StatusBadge>
                                )}
                              </div>
                              {matchedCustomer && (
                                <div className="text-[11px] text-[#748096] dark:text-[#A2ABC0] mt-0.5 flex items-center gap-2">
                                  {matchedCustomer.mobile && (
                                    <span className="inline-flex items-center gap-1">
                                      <Phone className="w-3 h-3" />
                                      {matchedCustomer.mobile}
                                    </span>
                                  )}
                                  {matchedCustomer.district && (
                                    <span className="inline-flex items-center gap-1">
                                      <MapPin className="w-3 h-3" />
                                      {matchedCustomer.district}
                                    </span>
                                  )}
                                </div>
                              )}
                            </td>

                            <td className="py-3 px-4">
                              {isBillingAdvance ? (
                                <div className="space-y-1">
                                  <StatusBadge variant="indigo">
                                    Advance: {tx.referenceNo}
                                  </StatusBadge>
                                  {matchedInvoice ? (
                                    <div className="text-[11px] text-[#748096] dark:text-[#A2ABC0] tabular-nums">
                                      Inv Total: ₹
                                      {Number(matchedInvoice.grandTotal).toLocaleString('en-IN')}
                                      {Number(matchedInvoice.remainingBalance) > 0 && (
                                        <span className="text-[#B67312] dark:text-[#E8B054] font-medium ml-1">
                                          (Bal: ₹
                                          {Number(matchedInvoice.remainingBalance).toLocaleString(
                                            'en-IN'
                                          )}
                                          )
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                                      Billing Advance Payment
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="space-y-0.5">
                                  <StatusBadge variant="success">{tx.sourceType}</StatusBadge>
                                  <div className="font-mono text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                                    Ref: {tx.referenceNo}
                                  </div>
                                </div>
                              )}
                            </td>

                            <td className="py-3 px-4 text-[#748096] dark:text-[#A2ABC0] max-w-[140px] truncate">
                              {tx.projectName || '—'}
                            </td>

                            <td className="py-3 px-4 font-medium text-[#20283A] dark:text-[#F2F4FA]">
                              {tx.accountName}
                            </td>

                            <td className="py-3 px-4">
                              <span className="font-medium text-[#20283A] dark:text-[#F2F4FA]">
                                {tx.paymentMethod}
                              </span>
                              {tx.paymentMethod === 'Cheque' && tx.chequeNumber && (
                                <span className="block text-[11px] font-mono text-[#748096] dark:text-[#A2ABC0]">
                                  #{tx.chequeNumber}
                                </span>
                              )}
                            </td>

                            <td className="py-3 px-4 text-right font-semibold text-[#278269] dark:text-[#70C6B8] text-sm whitespace-nowrap tabular-nums">
                              +₹{Number(tx.amount).toLocaleString('en-IN')}
                            </td>

                            <td className="py-3 px-4 text-center">
                              {tx.isReversed || tx.status === 'Cancelled' ? (
                                <StatusBadge variant="danger">Reversed</StatusBadge>
                              ) : (
                                <StatusBadge>{tx.status}</StatusBadge>
                              )}
                            </td>

                            <td className="py-3 px-4 text-center whitespace-nowrap">
                              <div className="flex items-center justify-center gap-1.5">
                                {tx.paymentMethod === 'Cheque' &&
                                  tx.chequeStatus !== 'Cleared' &&
                                  tx.status !== 'Cancelled' &&
                                  !tx.isReversed && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setChequeModalData({
                                          isOpen: true,
                                          type: 'Cash In',
                                          id: tx.id,
                                          chequeNumber: tx.chequeNumber,
                                          bankName: tx.chequeBankName,
                                          status: tx.chequeStatus,
                                          amount: tx.amount,
                                          party: tx.fromWhom,
                                        })
                                      }
                                      className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#FEF5E4] dark:bg-[#E8B054]/15 text-[#A96A0E] dark:text-[#E8B054] border border-[#C98218]/25 hover:bg-[#FEF5E4]/80 transition-colors cursor-pointer"
                                    >
                                      Clear
                                    </button>
                                  )}
                                {tx.status !== 'Cancelled' && !tx.isReversed && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setReverseModalData({
                                        isOpen: true,
                                        type: 'cash_in',
                                        transaction: tx,
                                      })
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#D14D58]/10 hover:bg-[#D14D58]/20 text-[#C43E4A] dark:text-[#F07882] border border-[#D14D58]/25 transition-colors cursor-pointer"
                                    title="Reverse Transaction (Adjusts Ledger & Unlocks Invoice)"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    <span>Reverse</span>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Card List */}
              <div className="md:hidden space-y-2.5">
                {filteredCashIn.map((tx) => (
                  <div key={tx.id} className={`${corpCardClass} p-4 space-y-2.5`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                          {tx.fromWhom}
                        </p>
                        <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                          {tx.date} • {tx.paymentMethod} • {tx.accountName}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold text-[#278269] dark:text-[#70C6B8] tabular-nums">
                          +₹{Number(tx.amount).toLocaleString('en-IN')}
                        </p>
                        {tx.isReversed || tx.status === 'Cancelled' ? (
                          <StatusBadge variant="danger">Reversed</StatusBadge>
                        ) : (
                          <StatusBadge>{tx.status}</StatusBadge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#20283A]/8 dark:border-white/10 text-xs">
                      <span className="font-mono text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                        Ref: {tx.referenceNo}
                      </span>
                      <div className="flex items-center gap-2">
                        {tx.paymentMethod === 'Cheque' &&
                          tx.chequeStatus !== 'Cleared' &&
                          tx.status !== 'Cancelled' &&
                          !tx.isReversed && (
                            <button
                              type="button"
                              onClick={() =>
                                setChequeModalData({
                                  isOpen: true,
                                  type: 'Cash In',
                                  id: tx.id,
                                  chequeNumber: tx.chequeNumber,
                                  bankName: tx.chequeBankName,
                                  status: tx.chequeStatus,
                                  amount: tx.amount,
                                  party: tx.fromWhom,
                                })
                              }
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#FEF5E4] dark:bg-[#E8B054]/15 text-[#A96A0E] dark:text-[#E8B054] border border-[#C98218]/25 cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        {tx.status !== 'Cancelled' && !tx.isReversed && (
                          <button
                            type="button"
                            onClick={() =>
                              setReverseModalData({
                                isOpen: true,
                                type: 'cash_in',
                                transaction: tx,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#D14D58]/10 text-[#C43E4A] dark:text-[#F07882] border border-[#D14D58]/25 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reverse</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Bottom Summary Bar */}
          <div className={`${corpSubtleClass} px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs`}>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                Filtered Inflow ({filteredCashIn.length} entries)
              </span>
              <StatusBadge variant="indigo">
                Billing Advances: ₹{totalBillingAdvances.toLocaleString('en-IN')}
              </StatusBadge>
            </div>
            <div className="flex flex-wrap items-center gap-4 tabular-nums">
              <span className="text-[#748096] dark:text-[#A2ABC0]">
                Confirmed:{' '}
                <strong className="text-[#278269] dark:text-[#70C6B8]">
                  ₹{totalCashInAmount.toLocaleString('en-IN')}
                </strong>
              </span>
              {pendingCashInAmount > 0 && (
                <span className="text-[#748096] dark:text-[#A2ABC0]">
                  Pending Clearance:{' '}
                  <strong className="text-[#B67312] dark:text-[#E8B054]">
                    ₹{pendingCashInAmount.toLocaleString('en-IN')}
                  </strong>
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. CASH OUT LEDGER TAB */}
      {activeTab === 'cash-out' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                Cash Out Transaction Ledger
              </h3>
              <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                All outward funds for supplier bills, salaries, GST challans, site expenses, and transport
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setDefaultCashOutCat(undefined);
                setDefaultCashOutPaidTo(undefined);
                setDefaultCashOutAmount(undefined);
                setCashOutModalOpen(true);
              }}
              className={corpDangerBtnClass}
            >
              <Plus className="w-4 h-4" />
              <span>Record New Outflow</span>
            </button>
          </div>

          {filteredCashOut.length === 0 ? (
            <div className={corpCardClass}>
              <EmptyState
                icon={<ArrowUpRight className="w-5 h-5" />}
                title="No Cash Out transactions found"
                description="Try adjusting your date or account filters, or record a new expense entry."
              />
            </div>
          ) : (
            <>
              <div className={`hidden md:block ${corpTableWrapClass}`}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className={corpTableHeadClass}>
                      <tr>
                        <th className="py-3 px-4">Date / Time</th>
                        <th className="py-3 px-4">Paid To</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Bill / Ref No</th>
                        <th className="py-3 px-4">Project</th>
                        <th className="py-3 px-4">Deducted From</th>
                        <th className="py-3 px-4">Method</th>
                        <th className="py-3 px-4 text-right">Amount</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCashOut.map((tx) => (
                        <tr key={tx.id} className={corpTableRowClass}>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                              {tx.date}
                            </div>
                            <div className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                              {tx.time || '12:00'}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                            {tx.paidTo}
                          </td>
                          <td className="py-3 px-4">
                            <StatusBadge variant="neutral">{tx.category}</StatusBadge>
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                            {tx.referenceNo}
                          </td>
                          <td className="py-3 px-4 text-[#748096] dark:text-[#A2ABC0] max-w-[140px] truncate">
                            {tx.projectName || '—'}
                          </td>
                          <td className="py-3 px-4 font-medium text-[#20283A] dark:text-[#F2F4FA]">
                            {tx.accountName}
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-medium text-[#20283A] dark:text-[#F2F4FA]">
                              {tx.paymentMethod}
                            </span>
                            {tx.paymentMethod === 'Cheque' && tx.chequeNumber && (
                              <span className="block text-[11px] font-mono text-[#748096] dark:text-[#A2ABC0]">
                                #{tx.chequeNumber}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right font-semibold text-[#C43E4A] dark:text-[#F07882] text-sm whitespace-nowrap tabular-nums">
                            -₹{Number(tx.amount).toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {tx.isReversed || tx.status === 'Cancelled' ? (
                              <StatusBadge variant="danger">Reversed</StatusBadge>
                            ) : (
                              <StatusBadge>{tx.status}</StatusBadge>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1.5">
                              {tx.paymentMethod === 'Cheque' &&
                                tx.chequeStatus !== 'Cleared' &&
                                tx.status !== 'Cancelled' &&
                                !tx.isReversed && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setChequeModalData({
                                        isOpen: true,
                                        type: 'Cash Out',
                                        id: tx.id,
                                        chequeNumber: tx.chequeNumber,
                                        bankName: tx.chequeBankName,
                                        status: tx.chequeStatus,
                                        amount: tx.amount,
                                        party: tx.paidTo,
                                      })
                                    }
                                    className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#FEF5E4] dark:bg-[#E8B054]/15 text-[#A96A0E] dark:text-[#E8B054] border border-[#C98218]/25 hover:bg-[#FEF5E4]/80 transition-colors cursor-pointer"
                                  >
                                    Clear
                                  </button>
                                )}
                              {tx.status !== 'Cancelled' && !tx.isReversed && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setReverseModalData({
                                      isOpen: true,
                                      type: 'cash_out',
                                      transaction: tx,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#D14D58]/10 hover:bg-[#D14D58]/20 text-[#C43E4A] dark:text-[#F07882] border border-[#D14D58]/25 transition-colors cursor-pointer"
                                  title="Reverse Payment Transaction"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  <span>Reverse</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="md:hidden space-y-2.5">
                {filteredCashOut.map((tx) => (
                  <div key={tx.id} className={`${corpCardClass} p-4 space-y-2.5`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                          {tx.paidTo}
                        </p>
                        <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                          {tx.date} • {tx.category} • {tx.accountName}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-semibold text-[#C43E4A] dark:text-[#F07882] tabular-nums">
                          -₹{Number(tx.amount).toLocaleString('en-IN')}
                        </p>
                        {tx.isReversed || tx.status === 'Cancelled' ? (
                          <StatusBadge variant="danger">Reversed</StatusBadge>
                        ) : (
                          <StatusBadge>{tx.status}</StatusBadge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#20283A]/8 dark:border-white/10 text-xs">
                      <span className="font-mono text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                        Ref: {tx.referenceNo}
                      </span>
                      <div className="flex items-center gap-2">
                        {tx.paymentMethod === 'Cheque' &&
                          tx.chequeStatus !== 'Cleared' &&
                          tx.status !== 'Cancelled' &&
                          !tx.isReversed && (
                            <button
                              type="button"
                              onClick={() =>
                                setChequeModalData({
                                  isOpen: true,
                                  type: 'Cash Out',
                                  id: tx.id,
                                  chequeNumber: tx.chequeNumber,
                                  bankName: tx.chequeBankName,
                                  status: tx.chequeStatus,
                                  amount: tx.amount,
                                  party: tx.paidTo,
                                })
                              }
                              className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#FEF5E4] dark:bg-[#E8B054]/15 text-[#A96A0E] dark:text-[#E8B054] border border-[#C98218]/25 cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        {tx.status !== 'Cancelled' && !tx.isReversed && (
                          <button
                            type="button"
                            onClick={() =>
                              setReverseModalData({
                                isOpen: true,
                                type: 'cash_out',
                                transaction: tx,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#D14D58]/10 text-[#C43E4A] dark:text-[#F07882] border border-[#D14D58]/25 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Reverse</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className={`${corpSubtleClass} px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs`}>
            <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
              Total Recorded Outflow ({filteredCashOut.length} transactions)
            </span>
            <div className="flex flex-wrap items-center gap-4 tabular-nums">
              <span className="text-[#748096] dark:text-[#A2ABC0]">
                Paid Out:{' '}
                <strong className="text-[#C43E4A] dark:text-[#F07882]">
                  ₹{totalCashOutAmount.toLocaleString('en-IN')}
                </strong>
              </span>
              {pendingCashOutAmount > 0 && (
                <span className="text-[#748096] dark:text-[#A2ABC0]">
                  Pending Clearance:{' '}
                  <strong className="text-[#B67312] dark:text-[#E8B054]">
                    ₹{pendingCashOutAmount.toLocaleString('en-IN')}
                  </strong>
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. BANK & CASH ACCOUNTS TAB */}
      {activeTab === 'accounts' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                Company Cash Registers & Bank Accounts
              </h3>
              <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                Live calculated balances, opening balances, and low-balance warning triggers
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setTransferModalOpen(true)}
                className={corpSecondaryBtnClass}
              >
                <ArrowLeftRight className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
                <span>Transfer Funds</span>
              </button>
              <button
                type="button"
                onClick={() => setAddAccountModalOpen(true)}
                className={corpPrimaryBtnClass}
              >
                <Plus className="w-4 h-4" />
                <span>Add Account</span>
              </button>
            </div>
          </div>

          {accounts.length === 0 ? (
            <div className={corpCardClass}>
              <EmptyState
                icon={<Building2 className="w-5 h-5" />}
                title="No Bank or Cash Accounts Configured"
                description="Register your business bank accounts or petty cash registers to start tracking inflows and balances."
                action={
                  <button
                    type="button"
                    onClick={() => setAddAccountModalOpen(true)}
                    className={corpPrimaryBtnClass}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add First Account</span>
                  </button>
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {accounts.map((acc) => {
                const currentBal = getAccountCalculatedBalance(acc.id) || 0;
                const isLow = currentBal <= acc.minBalanceAlert;

                const accIn = cashInTransactions
                  .filter((tx) => tx.accountId === acc.id && tx.status === 'Confirmed')
                  .reduce((s, tx) => s + Number(tx.amount || 0), 0);
                const accOut = cashOutTransactions
                  .filter((tx) => tx.accountId === acc.id && tx.status === 'Paid')
                  .reduce((s, tx) => s + Number(tx.amount || 0), 0);

                return (
                  <div
                    key={acc.id}
                    className={`${corpCardClass} p-5 space-y-4 ${
                      isLow ? 'border-[#D14D58]/45 dark:border-[#F07882]/40' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#E9EAFE] dark:bg-[#929FFF]/16 border border-[#6575D8]/20 dark:border-[#929FFF]/25 text-[#6575D8] dark:text-[#929FFF] flex items-center justify-center shrink-0">
                          {acc.accountType === 'Cash' ? (
                            <Wallet className="w-4 h-4" />
                          ) : (
                            <Building2 className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                            {acc.name}
                          </h4>
                          <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                            {acc.accountType}
                          </p>
                        </div>
                      </div>
                      {isLow && <StatusBadge variant="danger">Low Balance</StatusBadge>}
                    </div>

                    <div>
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-[#748096] dark:text-[#A2ABC0]">
                        Live Available Balance
                      </span>
                      <div
                        className={`text-2xl font-semibold tabular-nums mt-0.5 ${
                          isLow
                            ? 'text-[#C43E4A] dark:text-[#F07882]'
                            : 'text-[#20283A] dark:text-[#F2F4FA]'
                        }`}
                      >
                        ₹{currentBal.toLocaleString('en-IN')}
                      </div>
                    </div>

                    {acc.accountNumber && (
                      <div className="text-[11px] text-[#748096] dark:text-[#A2ABC0] space-y-1 pt-3 border-t border-[#20283A]/8 dark:border-white/10">
                        <div className="flex justify-between">
                          <span>A/c Number:</span>
                          <span className="font-mono font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                            {acc.accountNumber}
                          </span>
                        </div>
                        {acc.ifscCode && (
                          <div className="flex justify-between">
                            <span>IFSC Code:</span>
                            <span className="font-mono">{acc.ifscCode}</span>
                          </div>
                        )}
                        {acc.upiId && (
                          <div className="flex justify-between">
                            <span>UPI ID:</span>
                            <span className="truncate max-w-[160px]">{acc.upiId}</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#20283A]/8 dark:border-white/10 text-xs tabular-nums">
                      <div>
                        <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                          Total In
                        </span>
                        <p className="font-semibold text-[#278269] dark:text-[#70C6B8]">
                          +₹{accIn.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                          Total Out
                        </span>
                        <p className="font-semibold text-[#C43E4A] dark:text-[#F07882]">
                          -₹{accOut.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#20283A]/8 dark:border-white/10 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAccountId(acc.id);
                          setActiveTab('cash-in');
                        }}
                        className="font-semibold text-[#6575D8] dark:text-[#929FFF] hover:underline cursor-pointer"
                      >
                        View Transactions
                      </button>
                      <button
                        type="button"
                        onClick={() => setTransferModalOpen(true)}
                        className="text-[#748096] dark:text-[#A2ABC0] hover:text-[#20283A] dark:hover:text-[#F2F4FA] font-medium cursor-pointer"
                      >
                        Transfer &rarr;
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Contra Transfers History */}
          <div className={`${corpCardClass} p-5 space-y-3`}>
            <h4 className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA] flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
              <span>Recent Contra Fund Transfers</span>
            </h4>
            {accountTransfers.length === 0 ? (
              <EmptyState
                compact
                icon={<ArrowLeftRight className="w-4 h-4" />}
                title="No contra transfers recorded yet"
              />
            ) : (
              <div className={corpTableWrapClass}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className={corpTableHeadClass}>
                      <tr>
                        <th className="py-2.5 px-4">Date</th>
                        <th className="py-2.5 px-4">From (Source)</th>
                        <th className="py-2.5 px-4">To (Destination)</th>
                        <th className="py-2.5 px-4">Ref / UTR</th>
                        <th className="py-2.5 px-4">Notes</th>
                        <th className="py-2.5 px-4 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {accountTransfers.map((tr) => (
                        <tr key={tr.id} className={corpTableRowClass}>
                          <td className="py-2.5 px-4 font-medium">{tr.transferDate}</td>
                          <td className="py-2.5 px-4 font-semibold text-[#C43E4A] dark:text-[#F07882]">
                            {tr.fromAccountName}
                          </td>
                          <td className="py-2.5 px-4 font-semibold text-[#278269] dark:text-[#70C6B8]">
                            {tr.toAccountName}
                          </td>
                          <td className="py-2.5 px-4 font-mono text-[11px]">{tr.referenceNo}</td>
                          <td className="py-2.5 px-4 text-[#748096] dark:text-[#A2ABC0]">
                            {tr.notes || '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right font-semibold tabular-nums">
                            ₹{tr.amount.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. CHEQUE CLEARING DESK TAB */}
      {activeTab === 'cheques' && (
        <div className="space-y-5">
          <div className={`${corpCardClass} p-5 space-y-5`}>
            <div>
              <h3 className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#B67312] dark:text-[#E8B054]" />
                <span>Cheque Clearing & Realization Desk</span>
              </h3>
              <p className="text-xs text-[#748096] dark:text-[#A2ABC0] mt-0.5">
                Cheques remain Pending until cleared by the bank; clearing immediately updates available account balances.
              </p>
            </div>

            {/* Inward Cheques */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#278269] dark:text-[#70C6B8] flex items-center gap-1.5">
                <ArrowDownRight className="w-4 h-4" />
                <span>Customer Cheques Received (Inward)</span>
              </h4>
              <div className={corpTableWrapClass}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className={corpTableHeadClass}>
                      <tr>
                        <th className="py-2.5 px-4">Date</th>
                        <th className="py-2.5 px-4">Received From</th>
                        <th className="py-2.5 px-4">Cheque #</th>
                        <th className="py-2.5 px-4">Drawee Bank</th>
                        <th className="py-2.5 px-4">Deposit Account</th>
                        <th className="py-2.5 px-4 text-right">Amount</th>
                        <th className="py-2.5 px-4 text-center">Status</th>
                        <th className="py-2.5 px-4 text-center">Update</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cashInTransactions.filter((tx) => tx.paymentMethod === 'Cheque').length ===
                      0 ? (
                        <tr>
                          <td
                            colSpan={8}
                            className="py-6 text-center text-[#748096] dark:text-[#A2ABC0]"
                          >
                            No customer cheques recorded.
                          </td>
                        </tr>
                      ) : (
                        cashInTransactions
                          .filter((tx) => tx.paymentMethod === 'Cheque')
                          .map((tx) => (
                            <tr key={tx.id} className={corpTableRowClass}>
                              <td className="py-2.5 px-4">{tx.date}</td>
                              <td className="py-2.5 px-4 font-semibold">{tx.fromWhom}</td>
                              <td className="py-2.5 px-4 font-mono font-semibold">
                                {tx.chequeNumber || 'N/A'}
                              </td>
                              <td className="py-2.5 px-4 text-[#748096] dark:text-[#A2ABC0]">
                                {tx.chequeBankName || '—'}
                              </td>
                              <td className="py-2.5 px-4">{tx.accountName}</td>
                              <td className="py-2.5 px-4 text-right font-semibold text-[#278269] dark:text-[#70C6B8] tabular-nums">
                                ₹{tx.amount.toLocaleString('en-IN')}
                              </td>
                              <td className="py-2.5 px-4 text-center">
                                <StatusBadge>{tx.chequeStatus || tx.status}</StatusBadge>
                              </td>
                              <td className="py-2.5 px-4 text-center">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setChequeModalData({
                                      isOpen: true,
                                      type: 'Cash In',
                                      id: tx.id,
                                      chequeNumber: tx.chequeNumber,
                                      bankName: tx.chequeBankName,
                                      status: tx.chequeStatus,
                                      amount: tx.amount,
                                      party: tx.fromWhom,
                                    })
                                  }
                                  className="text-xs font-semibold text-[#6575D8] dark:text-[#929FFF] hover:underline cursor-pointer"
                                >
                                  Update &rarr;
                                </button>
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Outward Cheques */}
            <div className="space-y-2.5 pt-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#C43E4A] dark:text-[#F07882] flex items-center gap-1.5">
                <ArrowUpRight className="w-4 h-4" />
                <span>Company Cheques Issued (Outward)</span>
              </h4>
              <div className={corpTableWrapClass}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className={corpTableHeadClass}>
                      <tr>
                        <th className="py-2.5 px-4">Date</th>
                        <th className="py-2.5 px-4">Paid To</th>
                        <th className="py-2.5 px-4">Cheque #</th>
                        <th className="py-2.5 px-4">Category</th>
                        <th className="py-2.5 px-4">Bank Account</th>
                        <th className="py-2.5 px-4 text-right">Amount</th>
                        <th className="py-2.5 px-4 text-center">Status</th>
                        <th className="py-2.5 px-4 text-center">Update</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cashOutTransactions.filter((tx) => tx.paymentMethod === 'Cheque').length ===
                      0 ? (
                        <tr>
                          <td
                            colSpan={8}
                            className="py-6 text-center text-[#748096] dark:text-[#A2ABC0]"
                          >
                            No company cheques issued.
                          </td>
                        </tr>
                      ) : (
                        cashOutTransactions
                          .filter((tx) => tx.paymentMethod === 'Cheque')
                          .map((tx) => (
                            <tr key={tx.id} className={corpTableRowClass}>
                              <td className="py-2.5 px-4">{tx.date}</td>
                              <td className="py-2.5 px-4 font-semibold">{tx.paidTo}</td>
                              <td className="py-2.5 px-4 font-mono font-semibold">
                                {tx.chequeNumber || 'N/A'}
                              </td>
                              <td className="py-2.5 px-4 text-[#748096] dark:text-[#A2ABC0]">
                                {tx.category}
                              </td>
                              <td className="py-2.5 px-4">{tx.accountName}</td>
                              <td className="py-2.5 px-4 text-right font-semibold text-[#C43E4A] dark:text-[#F07882] tabular-nums">
                                ₹{tx.amount.toLocaleString('en-IN')}
                              </td>
                              <td className="py-2.5 px-4 text-center">
                                <StatusBadge>{tx.chequeStatus || tx.status}</StatusBadge>
                              </td>
                              <td className="py-2.5 px-4 text-center">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setChequeModalData({
                                      isOpen: true,
                                      type: 'Cash Out',
                                      id: tx.id,
                                      chequeNumber: tx.chequeNumber,
                                      bankName: tx.chequeBankName,
                                      status: tx.chequeStatus,
                                      amount: tx.amount,
                                      party: tx.paidTo,
                                    })
                                  }
                                  className="text-xs font-semibold text-[#6575D8] dark:text-[#929FFF] hover:underline cursor-pointer"
                                >
                                  Update &rarr;
                                </button>
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. GST SETTLEMENT TAB */}
      {activeTab === 'gst' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <KpiCard
              label="Output GST (Sales)"
              value={`₹${gstMetrics.outputGst.toLocaleString('en-IN')}`}
              tone="indigo"
              icon={<Receipt className="w-4 h-4" />}
              subtext="Collected from customer invoices"
            />
            <KpiCard
              label="Input Tax Credit (ITC)"
              value={`₹${gstMetrics.inputGst.toLocaleString('en-IN')}`}
              tone="success"
              icon={<ArrowDownRight className="w-4 h-4" />}
              subtext="Claimable from material purchases"
            />
            <KpiCard
              label="Challans Paid"
              value={`₹${gstMetrics.gstPaid.toLocaleString('en-IN')}`}
              tone="neutral"
              icon={<Clock className="w-4 h-4" />}
              subtext="Settled via Cash Out ledger"
            />
            <KpiCard
              label="Net GST Liability"
              value={`₹${gstMetrics.netPayable.toLocaleString('en-IN')}`}
              tone={gstMetrics.netPayable > 0 ? 'warning' : 'success'}
              icon={<Receipt className="w-4 h-4" />}
              subtext="Output GST - ITC - Paid"
            />
          </div>

          <div
            className={`${corpCardClass} p-5 flex flex-col md:flex-row md:items-center justify-between gap-4`}
          >
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                Pay GST Challan (PMT-06 / GSTR-3B)
              </h4>
              <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                Record a GST challan payment directly into Cash Out to update bank balances and reconcile tax liability.
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenGstPayment}
              className={corpPrimaryBtnClass}
            >
              <Receipt className="w-4 h-4" />
              <span>Record GST Challan Payment</span>
            </button>
          </div>
        </div>
      )}

      {/* MODALS */}
      <RecordCashInModal
        isOpen={cashInModalOpen}
        onClose={() => setCashInModalOpen(false)}
      />

      <RecordCashOutModal
        isOpen={cashOutModalOpen}
        onClose={() => setCashOutModalOpen(false)}
        defaultCategory={defaultCashOutCat}
        defaultPaidTo={defaultCashOutPaidTo}
        defaultAmount={defaultCashOutAmount}
      />

      <AccountTransferModal
        isOpen={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
      />

      <AddAccountModal
        isOpen={addAccountModalOpen}
        onClose={() => setAddAccountModalOpen(false)}
      />

      {chequeModalData && (
        <ChequeClearingModal
          isOpen={chequeModalData.isOpen}
          onClose={() => setChequeModalData(null)}
          transactionType={chequeModalData.type}
          transactionId={chequeModalData.id}
          chequeNumber={chequeModalData.chequeNumber}
          chequeBankName={chequeModalData.bankName}
          currentStatus={chequeModalData.status}
          amount={chequeModalData.amount}
          partyName={chequeModalData.party}
        />
      )}

      {reverseModalData && (
        <ReverseTransactionModal
          isOpen={reverseModalData.isOpen}
          onClose={() => setReverseModalData(null)}
          transactionType={reverseModalData.type}
          transaction={reverseModalData.transaction}
        />
      )}
    </div>
  );
};
