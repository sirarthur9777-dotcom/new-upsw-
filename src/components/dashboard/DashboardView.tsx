import React, { useMemo } from 'react';
import {
  Sun,
  IndianRupee,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Calendar,
  Landmark,
  ArrowDownRight,
  FileText,
  Receipt,
  CreditCard,
  TrendingUp,
  Search,
  Plus,
  BarChart3,
  Package,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import {
  KpiCard,
  StatusBadge,
  EmptyState,
  DashboardSkeleton,
  glassCardClass,
  corpPrimaryBtnClass,
  corpSecondaryBtnClass,
} from '../ui';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatMonthKey(ym: string): string {
  const parts = ym.split('-');
  if (parts.length !== 2) return ym;
  const year = parts[0].slice(2);
  const monthIdx = Number(parts[1]) - 1;
  return `${MONTH_NAMES[monthIdx] || parts[1]} '${year}`;
}

function getTimeGreeting(name?: string | null): string {
  const hour = new Date().getHours();
  const prefix = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  return name ? `${prefix}, ${name.split(' ')[0]}` : prefix;
}

export const DashboardView: React.FC = () => {
  const {
    user,
    customers,
    projects,
    invoices,
    payments,
    expenses,
    inventory,
    setActiveTab,
    setGlobalSearchOpen,
    companySettings,
    totalAvailableCash,
    cashInTransactions,
    cashOutTransactions,
    syncStatus,
    isDarkMode,
  } = useApp();

  const isInitialSyncing =
    syncStatus === 'syncing' &&
    invoices.length === 0 &&
    projects.length === 0 &&
    customers.length === 0 &&
    expenses.length === 0;

  // Real Cash In / Cash Out Totals
  const totalCashIn = (cashInTransactions || [])
    .filter((t) => t.status === 'Confirmed')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const totalCashOut = (cashOutTransactions || [])
    .filter((t) => t.status === 'Paid')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  // Real Financial Metrics from Firestore
  const totalRevenue = (invoices || []).reduce((acc, inv) => acc + (Number(inv.grandTotal) || 0), 0);
  const totalReceived = (invoices || []).reduce((acc, inv) => acc + (Number(inv.advancePaid) || 0), 0);
  const totalPending = (invoices || []).reduce((acc, inv) => acc + (Number(inv.remainingBalance) || 0), 0);
  const totalExpenses = (expenses || []).reduce((acc, exp) => acc + (Number(exp.amount) || 0), 0);
  const estimatedProfit = totalRevenue - totalExpenses;
  const collectionRate = totalRevenue > 0 ? Math.round((totalReceived / totalRevenue) * 100) : 0;

  // Operational Counts
  const outstandingInvoices = (invoices || []).filter((inv) => inv.paymentStatus !== 'Paid');
  const activeProjects = (projects || []).filter((p) => p.status === 'Running' || p.status === 'Pending');
  const completedProjects = (projects || []).filter((p) => p.status === 'Completed');
  const totalCapacityKW = (projects || []).reduce((a, b) => a + Number(b.capacityKW || 0), 0);
  const lowStockItems = (inventory || []).filter((i) => i.currentStock <= i.minStockAlert);
  const optimalStockCount = (inventory || []).length - lowStockItems.length;

  // Real Monthly Revenue, Expense, Profit & Collection Series grouped from actual Firestore records
  const monthlySeries = useMemo(() => {
    const map = new Map<string, { ym: string; revenue: number; expense: number; collected: number }>();

    for (const inv of invoices || []) {
      const dateStr = (inv.date || '').trim();
      const ym = /^\d{4}-\d{2}/.test(dateStr) ? dateStr.slice(0, 7) : '';
      if (!ym) continue;
      const entry = map.get(ym) || { ym, revenue: 0, expense: 0, collected: 0 };
      entry.revenue += Number(inv.grandTotal || 0);
      map.set(ym, entry);
    }

    for (const exp of expenses || []) {
      const dateStr = (exp.date || '').trim();
      const ym = /^\d{4}-\d{2}/.test(dateStr) ? dateStr.slice(0, 7) : '';
      if (!ym) continue;
      const entry = map.get(ym) || { ym, revenue: 0, expense: 0, collected: 0 };
      entry.expense += Number(exp.amount || 0);
      map.set(ym, entry);
    }

    for (const pay of payments || []) {
      const dateStr = (pay.paymentDate || '').trim();
      const ym = /^\d{4}-\d{2}/.test(dateStr) ? dateStr.slice(0, 7) : '';
      if (!ym) continue;
      const entry = map.get(ym) || { ym, revenue: 0, expense: 0, collected: 0 };
      entry.collected += Number(pay.amount || 0);
      map.set(ym, entry);
    }

    return Array.from(map.values())
      .sort((a, b) => a.ym.localeCompare(b.ym))
      .slice(-12)
      .map((item) => ({
        month: formatMonthKey(item.ym),
        revenue: Math.round(item.revenue),
        expense: Math.round(item.expense),
        profit: Math.round(item.revenue - item.expense),
        collected: Math.round(item.collected),
      }));
  }, [invoices, expenses, payments]);

  // Project Status & System Breakdown (100% real records)
  const projectStatusDist = useMemo(() => {
    const running = projects.filter((p) => p.status === 'Running').length;
    const pending = projects.filter((p) => p.status === 'Pending').length;
    const completed = projects.filter((p) => p.status === 'Completed').length;
    return [
      { name: 'Running', value: running },
      { name: 'Pending', value: pending },
      { name: 'Completed', value: completed },
    ];
  }, [projects]);

  const PIE_COLORS = isDarkMode
    ? ['#929FFF', '#E8B054', '#70C6B8']
    : ['#6575D8', '#C98218', '#55AFA5'];

  const recentInvoices = useMemo(() => [...(invoices || [])].slice(0, 5), [invoices]);
  const recentPayments = useMemo(() => [...(payments || [])].slice(0, 5), [payments]);
  const recentProjects = useMemo(() => [...(projects || [])].slice(0, 5), [projects]);
  const recentExpenses = useMemo(() => [...(expenses || [])].slice(0, 5), [expenses]);

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  if (isInitialSyncing) {
    return <DashboardSkeleton />;
  }

  const tooltipStyle = {
    backgroundColor: isDarkMode ? '#242C3E' : '#FFFFFF',
    borderRadius: '12px',
    border: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.12)' : 'rgba(32,40,58,0.10)'}`,
    color: isDarkMode ? '#F2F4FA' : '#20283A',
    fontSize: '12px',
    boxShadow: '0 10px 30px rgba(20, 24, 36, 0.16)',
  };

  return (
    <div className="space-y-6">
      {/* Executive Glass Header */}
      <div className={`${glassCardClass} p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4`}>
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#748096] dark:text-[#A2ABC0]">
            <span className="font-semibold text-[#6575D8] dark:text-[#929FFF]">
              {companySettings.companyName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{todayFormatted}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#20283A] dark:text-[#F2F4FA] truncate">
            {getTimeGreeting(user?.displayName)}
          </h2>
          <p className="text-xs sm:text-sm text-[#748096] dark:text-[#A2ABC0]">
            Live solar operations across {customers.length} customers, {projects.length} installations, and {invoices.length} invoices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setGlobalSearchOpen(true)}
            className={corpSecondaryBtnClass}
          >
            <Search className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />
            <span>Search</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quotation')}
            className={corpSecondaryBtnClass}
          >
            <Plus className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />
            <span>Quotation</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={corpSecondaryBtnClass}
          >
            <Plus className="w-3.5 h-3.5 text-[#55AFA5] dark:text-[#70C6B8]" />
            <span>Solar Project</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('billing')}
            className={corpPrimaryBtnClass}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Invoice</span>
          </button>
        </div>
      </div>

      {/* 8 Real-Data KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Revenue"
          value={`₹${totalRevenue.toLocaleString('en-IN')}`}
          subtext={`Across ${invoices.length} invoice${invoices.length === 1 ? '' : 's'}`}
          icon={<IndianRupee className="w-4 h-4" />}
          tone="indigo"
          actionLabel="Billing"
          onAction={() => setActiveTab('billing')}
        />

        <KpiCard
          label="Payments Received"
          value={`₹${totalReceived.toLocaleString('en-IN')}`}
          subtext={`${collectionRate}% collection rate`}
          icon={<CheckCircle2 className="w-4 h-4" />}
          tone="teal"
          valueClassName="text-[#278269] dark:text-[#70C6B8]"
          actionLabel="Payments"
          onAction={() => setActiveTab('payments')}
        />

        <KpiCard
          label="Pending Payments"
          value={`₹${totalPending.toLocaleString('en-IN')}`}
          subtext={`${outstandingInvoices.length} unpaid or partial`}
          icon={<Clock className="w-4 h-4" />}
          tone="danger"
          valueClassName={totalPending > 0 ? 'text-[#C43E4A] dark:text-[#F07882]' : ''}
          actionLabel="Collect"
          onAction={() => setActiveTab('payments')}
        />

        <KpiCard
          label="Total Expenses"
          value={`₹${totalExpenses.toLocaleString('en-IN')}`}
          subtext={`${expenses.length} recorded expense${expenses.length === 1 ? '' : 's'}`}
          icon={<Receipt className="w-4 h-4" />}
          tone="warning"
          actionLabel="Expenses"
          onAction={() => setActiveTab('expenses')}
        />

        <KpiCard
          label="Estimated Profit"
          value={`₹${estimatedProfit.toLocaleString('en-IN')}`}
          subtext="Revenue minus recorded expenses"
          icon={<TrendingUp className="w-4 h-4" />}
          tone={estimatedProfit >= 0 ? 'teal' : 'danger'}
          valueClassName={
            estimatedProfit >= 0
              ? 'text-[#278269] dark:text-[#70C6B8]'
              : 'text-[#C43E4A] dark:text-[#F07882]'
          }
          actionLabel="Reports"
          onAction={() => setActiveTab('reports')}
        />

        <KpiCard
          label="Active Solar Projects"
          value={`${activeProjects.length}`}
          subtext={`Total capacity: ${totalCapacityKW} kW`}
          icon={<Sun className="w-4 h-4" />}
          tone="indigo"
          actionLabel="Projects"
          onAction={() => setActiveTab('projects')}
        />

        <KpiCard
          label="Completed Projects"
          value={`${completedProjects.length}`}
          subtext={`Out of ${projects.length} total project${projects.length === 1 ? '' : 's'}`}
          icon={<CheckCircle2 className="w-4 h-4" />}
          tone="teal"
          actionLabel="View"
          onAction={() => setActiveTab('projects')}
        />

        <KpiCard
          label="Low Stock Alerts"
          value={`${lowStockItems.length}`}
          subtext={lowStockItems.length > 0 ? 'Items at or below alert level' : 'Stock levels healthy'}
          icon={<AlertTriangle className="w-4 h-4" />}
          tone={lowStockItems.length > 0 ? 'warning' : 'neutral'}
          valueClassName={lowStockItems.length > 0 ? 'text-[#B67312] dark:text-[#E8B054]' : ''}
          actionLabel="Inventory"
          onAction={() => setActiveTab('inventory')}
        />
      </div>

      {/* Cash & Bank Ledger Position */}
      <div className={`${glassCardClass} p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E9EAFE] dark:bg-[#929FFF]/16 border border-[#6575D8]/20 dark:border-[#929FFF]/25 text-[#6575D8] dark:text-[#929FFF] flex items-center justify-center shrink-0">
            <Landmark className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F2F4FA]">
              Cash &amp; Bank Position
            </h3>
            <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
              Real-time accounting and GST ledger balances
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 sm:gap-7">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#E3F3F0] dark:bg-[#70C6B8]/15 text-[#278269] dark:text-[#70C6B8]">
              <ArrowDownRight className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] font-medium block">
                Cash In
              </span>
              <span className="text-sm font-bold text-[#278269] dark:text-[#70C6B8] tabular-nums">
                +₹{(totalCashIn || 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#FDECEE] dark:bg-[#F07882]/15 text-[#C43E4A] dark:text-[#F07882]">
              <ArrowUpRight className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] font-medium block">
                Cash Out
              </span>
              <span className="text-sm font-bold text-[#C43E4A] dark:text-[#F07882] tabular-nums">
                -₹{(totalCashOut || 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#E9EAFE] dark:bg-[#929FFF]/16 text-[#6575D8] dark:text-[#929FFF]">
              <Landmark className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] font-medium block">
                Net Available
              </span>
              <span className="text-sm font-bold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                ₹{(totalAvailableCash || 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('accounting')}
            className={corpSecondaryBtnClass}
          >
            Open Ledger &rarr;
          </button>
        </div>
      </div>

      {/* Primary Analytics Grid: Monthly Revenue vs Expenses & Profit + Project Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`lg:col-span-2 ${glassCardClass} p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F2F4FA]">
                Revenue, Expenses &amp; Profit Overview
              </h3>
              <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                Monthly financial performance derived from recorded invoices and expenses
              </p>
            </div>
            <span className="text-xs font-semibold text-[#6575D8] dark:text-[#929FFF] tabular-nums">
              {monthlySeries.length > 0 ? `${monthlySeries.length} Months` : 'No History'}
            </span>
          </div>

          {monthlySeries.length === 0 ? (
            <div className="h-64 flex items-center justify-center border border-dashed border-[#20283A]/12 dark:border-white/12 rounded-xl bg-[#F3F5F9]/60 dark:bg-[#1A2030]/60">
              <EmptyState
                compact
                icon={<BarChart3 className="w-5 h-5" />}
                title="No Financial History Yet"
                description="Create invoices or record expenses to visualize monthly revenue, expenses, and profit."
              />
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlySeries} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="glassRevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={isDarkMode ? '#929FFF' : '#6575D8'} stopOpacity={0.28} />
                      <stop offset="95%" stopColor={isDarkMode ? '#929FFF' : '#6575D8'} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="glassProfGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={isDarkMode ? '#70C6B8' : '#55AFA5'} stopOpacity={0.28} />
                      <stop offset="95%" stopColor={isDarkMode ? '#70C6B8' : '#55AFA5'} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(32,40,58,0.08)'}
                    vertical={false}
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
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) =>
                      Math.abs(v) >= 100000
                        ? `₹${(v / 100000).toFixed(1)}L`
                        : `₹${Math.round(v / 1000)}k`
                    }
                  />
                  <Tooltip
                    formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, '']}
                    contentStyle={tooltipStyle}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke={isDarkMode ? '#929FFF' : '#6575D8'}
                    fillOpacity={1}
                    fill="url(#glassRevGrad)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    name="Expenses"
                    stroke={isDarkMode ? '#F07882' : '#D14D58'}
                    fillOpacity={0}
                    strokeWidth={1.75}
                  />
                  <Area
                    type="monotone"
                    dataKey="profit"
                    name="Profit"
                    stroke={isDarkMode ? '#70C6B8' : '#55AFA5'}
                    fillOpacity={1}
                    fill="url(#glassProfGrad)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Project Status Distribution */}
        <div className={`${glassCardClass} p-5 flex flex-col justify-between`}>
          <div>
            <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F2F4FA]">
              Project Status Distribution
            </h3>
            <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
              Real-time installation pipeline breakdown
            </p>

            {projects.length === 0 ? (
              <div className="h-48 my-3 flex items-center justify-center border border-dashed border-[#20283A]/12 dark:border-white/12 rounded-xl bg-[#F3F5F9]/60 dark:bg-[#1A2030]/60">
                <EmptyState
                  compact
                  icon={<Sun className="w-5 h-5" />}
                  title="No Projects Yet"
                  description="Add solar projects to view status distribution."
                />
              </div>
            ) : (
              <div className="h-48 my-3">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={projectStatusDist}
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {projectStatusDist.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#20283A]/8 dark:border-white/10 text-center">
            {projectStatusDist.map((st, i) => (
              <div
                key={st.name}
                className="p-2.5 rounded-xl bg-white/80 dark:bg-[#1A2030]/80 border border-[#20283A]/8 dark:border-white/8"
              >
                <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] font-medium flex items-center justify-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                  />
                  <span>{st.name}</span>
                </p>
                <p className="text-xs font-bold text-[#20283A] dark:text-[#F2F4FA] tabular-nums mt-0.5">
                  {st.value} sites
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Analytics Row: Payment Trends + Inventory Stock Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payment Collection Trend */}
        <div className={`lg:col-span-2 ${glassCardClass} p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F2F4FA]">
                Payment Collection Trends
              </h3>
              <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                Monthly payments collected vs billed revenue
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('payments')}
              className="text-xs font-semibold text-[#6575D8] dark:text-[#929FFF] hover:underline cursor-pointer"
            >
              View Payments &rarr;
            </button>
          </div>

          {monthlySeries.length === 0 ? (
            <div className="h-52 flex items-center justify-center border border-dashed border-[#20283A]/12 dark:border-white/12 rounded-xl bg-[#F3F5F9]/60 dark:bg-[#1A2030]/60">
              <EmptyState
                compact
                icon={<CreditCard className="w-5 h-5" />}
                title="No Payment History"
                description="Recorded customer collections will appear here by month."
              />
            </div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySeries} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(32,40,58,0.08)'}
                    vertical={false}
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
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) =>
                      Math.abs(v) >= 100000
                        ? `₹${(v / 100000).toFixed(1)}L`
                        : `₹${Math.round(v / 1000)}k`
                    }
                  />
                  <Tooltip
                    formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, '']}
                    contentStyle={tooltipStyle}
                  />
                  <Bar
                    dataKey="collected"
                    name="Collected"
                    fill={isDarkMode ? '#70C6B8' : '#55AFA5'}
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="revenue"
                    name="Billed"
                    fill={isDarkMode ? '#929FFF' : '#6575D8'}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Inventory Health Overview */}
        <div className={`${glassCardClass} p-5 flex flex-col justify-between`}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F2F4FA]">
                  Inventory Overview
                </h3>
                <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                  Active SKUs &amp; stock thresholds
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('inventory')}
                className="text-xs font-semibold text-[#6575D8] dark:text-[#929FFF] hover:underline cursor-pointer"
              >
                Open &rarr;
              </button>
            </div>

            {inventory.length === 0 ? (
              <EmptyState
                compact
                icon={<Package className="w-5 h-5" />}
                title="No Inventory SKUs"
                description="Add solar panels, inverters, or batteries to track stock."
              />
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl bg-white/85 dark:bg-[#1A2030]/85 border border-[#20283A]/8 dark:border-white/8">
                    <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] block">
                      Healthy Stock
                    </span>
                    <span className="text-lg font-bold text-[#278269] dark:text-[#70C6B8] tabular-nums">
                      {optimalStockCount}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-white/85 dark:bg-[#1A2030]/85 border border-[#20283A]/8 dark:border-white/8">
                    <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] block">
                      Low Stock Alert
                    </span>
                    <span className="text-lg font-bold text-[#B67312] dark:text-[#E8B054] tabular-nums">
                      {lowStockItems.length}
                    </span>
                  </div>
                </div>

                {lowStockItems.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[11px] font-semibold text-[#748096] dark:text-[#A2ABC0]">
                      Items needing restock
                    </p>
                    {lowStockItems.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#FEF5E4]/80 dark:bg-[#E8B054]/10 border border-[#C98218]/20 text-xs"
                      >
                        <span className="font-medium text-[#20283A] dark:text-[#F2F4FA] truncate">
                          {item.name}
                        </span>
                        <span className="font-mono font-semibold text-[#B67312] dark:text-[#E8B054] shrink-0 tabular-nums">
                          {item.currentStock} {item.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Operational Activity Grid (4 Real-Data Cards) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Invoices */}
        <div className={`${glassCardClass} p-5`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F2F4FA] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
              <span>Recent Invoices</span>
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('billing')}
              className="text-xs text-[#6575D8] dark:text-[#929FFF] hover:underline font-semibold cursor-pointer"
            >
              View All &rarr;
            </button>
          </div>

          {recentInvoices.length === 0 ? (
            <EmptyState
              compact
              icon={<FileText className="w-4 h-4" />}
              title="No Invoices Yet"
              description="No invoices have been created yet."
            />
          ) : (
            <div className="divide-y divide-[#20283A]/8 dark:divide-white/8">
              {recentInvoices.map((inv) => (
                <div key={inv.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#6575D8] dark:text-[#929FFF]">
                        {inv.invoiceNumber}
                      </span>
                      <span className="text-xs font-medium text-[#20283A] dark:text-[#F2F4FA] truncate">
                        {inv.customerName}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] mt-0.5 tabular-nums">
                      {inv.date} · Total ₹{Number(inv.grandTotal || 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <p className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                      ₹{Number(inv.remainingBalance || 0).toLocaleString('en-IN')} due
                    </p>
                    <StatusBadge>{inv.paymentStatus}</StatusBadge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Payments */}
        <div className={`${glassCardClass} p-5`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F2F4FA] flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#55AFA5] dark:text-[#70C6B8]" />
              <span>Recent Payments</span>
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('payments')}
              className="text-xs text-[#6575D8] dark:text-[#929FFF] hover:underline font-semibold cursor-pointer"
            >
              View All &rarr;
            </button>
          </div>

          {recentPayments.length === 0 ? (
            <EmptyState
              compact
              icon={<CreditCard className="w-4 h-4" />}
              title="No Payments Yet"
              description="No payment receipts recorded yet."
            />
          ) : (
            <div className="divide-y divide-[#20283A]/8 dark:divide-white/8">
              {recentPayments.map((pay) => (
                <div key={pay.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                        {pay.receiptNo}
                      </span>
                      <span className="text-xs font-medium text-[#748096] dark:text-[#A2ABC0] truncate">
                        {pay.customerName}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] mt-0.5">
                      {pay.paymentDate} · {pay.paymentMode} · {pay.invoiceNumber}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-[#278269] dark:text-[#70C6B8] tabular-nums">
                      +₹{Number(pay.amount || 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Solar Projects */}
        <div className={`${glassCardClass} p-5`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F2F4FA] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
              <span>Solar Projects Pipeline</span>
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('projects')}
              className="text-xs text-[#6575D8] dark:text-[#929FFF] hover:underline font-semibold cursor-pointer"
            >
              View All &rarr;
            </button>
          </div>

          {recentProjects.length === 0 ? (
            <EmptyState
              compact
              icon={<Sun className="w-4 h-4" />}
              title="No Projects Yet"
              description="No solar installation projects created yet."
            />
          ) : (
            <div className="divide-y divide-[#20283A]/8 dark:divide-white/8">
              {recentProjects.map((p) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#6575D8] dark:text-[#929FFF]">
                        {p.projectId}
                      </span>
                      <span className="text-xs font-medium text-[#20283A] dark:text-[#F2F4FA] truncate">
                        {p.customerName}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] mt-0.5 truncate">
                      {p.capacityKW} kW {p.systemType} · {p.technicianAssigned || 'Unassigned'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-medium text-[#748096] dark:text-[#A2ABC0] tabular-nums">
                      {p.progressPercent || 0}%
                    </span>
                    <StatusBadge>{p.status}</StatusBadge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Expenses */}
        <div className={`${glassCardClass} p-5`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F2F4FA] flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#C98218] dark:text-[#E8B054]" />
              <span>Recent Expenses</span>
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('expenses')}
              className="text-xs text-[#6575D8] dark:text-[#929FFF] hover:underline font-semibold cursor-pointer"
            >
              View All &rarr;
            </button>
          </div>

          {recentExpenses.length === 0 ? (
            <EmptyState
              compact
              icon={<Receipt className="w-4 h-4" />}
              title="No Expenses Logged"
              description="No business expenses recorded yet."
            />
          ) : (
            <div className="divide-y divide-[#20283A]/8 dark:divide-white/8">
              {recentExpenses.map((exp) => (
                <div key={exp.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#20283A] dark:text-[#F2F4FA] truncate">
                      {exp.title || exp.category}
                    </p>
                    <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] mt-0.5 truncate">
                      {exp.date} · {exp.category} · {exp.paymentMode}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#C43E4A] dark:text-[#F07882] tabular-nums shrink-0">
                    -₹{Number(exp.amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
