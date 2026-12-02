import React, { useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  Sun,
  FileText,
  FileSpreadsheet,
  CreditCard,
  Package,
  Receipt,
  UserCheck,
  BarChart3,
  Settings,
  Moon,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Zap,
  ShoppingCart,
  RotateCcw,
  Building2,
  Landmark,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TabType } from '../types';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (col: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

interface NavItem {
  id: TabType;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) => {
  const {
    activeTab,
    setActiveTab,
    companySettings,
    isDarkMode,
    toggleDarkMode,
    userRole,
    inventory,
    projects,
    invoices,
    purchases,
    user,
    logout,
    setAuthModalOpen,
  } = useApp();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, setMobileOpen]);

  const lowStockCount = inventory.filter((i) => i.currentStock <= i.minStockAlert).length;
  const runningProjectsCount = projects.filter((p) => p.status === 'Running').length;
  const pendingInvoicesCount = invoices.filter((inv) => inv.paymentStatus !== 'Paid').length;
  const pendingPurchasesCount = (purchases || []).filter((p) => p.paymentStatus !== 'Paid').length;

  const sections: NavSection[] = [
    {
      title: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
        {
          id: 'projects',
          label: 'Solar Projects',
          icon: <Sun className="w-4 h-4" />,
          badge: runningProjectsCount,
        },
      ],
    },
    {
      title: 'Sales & Billing',
      items: [
        { id: 'quotation', label: 'Quotations', icon: <FileSpreadsheet className="w-4 h-4" /> },
        {
          id: 'billing',
          label: 'Billing & Invoices',
          icon: <FileText className="w-4 h-4" />,
          badge: pendingInvoicesCount,
        },
        { id: 'payments', label: 'Payments', icon: <CreditCard className="w-4 h-4" /> },
      ],
    },
    {
      title: 'Finance',
      items: [
        { id: 'accounting', label: 'Accounting & GST', icon: <Landmark className="w-4 h-4" /> },
        { id: 'expenses', label: 'Expenses', icon: <Receipt className="w-4 h-4" /> },
        { id: 'reports', label: 'Enterprise Reports', icon: <BarChart3 className="w-4 h-4" /> },
      ],
    },
    {
      title: 'Procurement',
      items: [
        {
          id: 'purchases',
          label: 'Product Purchases',
          icon: <ShoppingCart className="w-4 h-4" />,
          badge: pendingPurchasesCount,
        },
        {
          id: 'purchase-returns',
          label: 'Purchase Returns',
          icon: <RotateCcw className="w-4 h-4" />,
        },
        {
          id: 'distributors',
          label: 'Distributors & Suppliers',
          icon: <Building2 className="w-4 h-4" />,
        },
      ],
    },
    {
      title: 'Management',
      items: [
        {
          id: 'inventory',
          label: 'Inventory & Stock',
          icon: <Package className="w-4 h-4" />,
          badge: lowStockCount,
        },
        { id: 'employees', label: 'Employees', icon: <UserCheck className="w-4 h-4" /> },
        { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  const handleNavigate = (tab: TabType) => {
    setActiveTab(tab);
    setMobileOpen(false);
  };

  const renderNavButton = (item: NavItem, isDrawerMode: boolean) => {
    const isActive = activeTab === item.id;
    const isCompact = !isDrawerMode && collapsed;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNavigate(item.id)}
        title={isCompact ? item.label : undefined}
        className={`w-full flex items-center gap-2.5 px-3 py-2.5 lg:py-2 rounded-xl text-[13px] transition-all duration-150 relative cursor-pointer ${
          isCompact ? 'justify-center px-2' : ''
        } ${
          isActive
            ? 'bg-[#E9EAFE] dark:bg-[#929FFF]/16 text-[#5262C4] dark:text-[#929FFF] font-semibold border border-[#6575D8]/20 dark:border-[#929FFF]/25 shadow-[0_2px_10px_rgba(101,117,216,0.12)]'
            : 'text-[#748096] dark:text-[#A2ABC0] font-medium hover:text-[#20283A] dark:hover:text-[#F2F4FA] hover:bg-white/60 dark:hover:bg-white/5 border border-transparent'
        }`}
      >
        <span
          className={`shrink-0 transition-colors ${
            isActive
              ? 'text-[#6575D8] dark:text-[#929FFF]'
              : 'text-[#748096] dark:text-[#A2ABC0]'
          }`}
        >
          {item.icon}
        </span>

        {!isCompact && <span className="truncate whitespace-nowrap">{item.label}</span>}

        {item.badge !== undefined && item.badge > 0 && (
          <span
            className={`ml-auto px-1.5 py-0.5 text-[10px] font-semibold tabular-nums rounded-md ${
              isActive
                ? 'bg-[#6575D8]/15 text-[#5262C4] dark:bg-[#929FFF]/25 dark:text-[#F2F4FA]'
                : 'bg-[#E9EDF5] dark:bg-[#1A2030] text-[#20283A] dark:text-[#A2ABC0]'
            } ${isCompact ? 'absolute -top-0.5 -right-0.5 px-1 py-0 text-[9px] leading-tight' : ''}`}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  const renderSidebarContent = (isDrawerMode: boolean) => {
    const isCompact = !isDrawerMode && collapsed;

    return (
      <div className="flex flex-col h-full bg-white/72 dark:bg-[#262D3F]/80 backdrop-blur-xl text-[#20283A] dark:text-[#F2F4FA] border-r border-white/80 dark:border-white/10 shadow-[8px_0_32px_rgba(32,40,58,0.05)] dark:shadow-[8px_0_32px_rgba(0,0,0,0.3)]">
        {/* Brand Header */}
        <div className="h-14 flex items-center justify-between px-3.5 border-b border-[#20283A]/6 dark:border-white/10 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {companySettings.logoUrl ? (
              <img
                src={companySettings.logoUrl}
                alt="Company Logo"
                className="w-8 h-8 rounded-xl object-contain bg-white dark:bg-[#1A2030] p-0.5 shrink-0 border border-[#20283A]/10 dark:border-white/10"
              />
            ) : (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6575D8] to-[#55AFA5] flex items-center justify-center text-white shrink-0 shadow-[0_4px_12px_rgba(101,117,216,0.28)]">
                <Zap className="w-4 h-4" />
              </div>
            )}
            {!isCompact && (
              <div className="min-w-0">
                <p className="font-bold text-xs text-[#20283A] dark:text-[#F2F4FA] truncate leading-tight">
                  {companySettings.companyName}
                </p>
                <p className="text-[11px] text-[#6575D8] dark:text-[#929FFF] font-semibold">
                  SolarFlow ERP
                </p>
              </div>
            )}
          </div>

          {isDrawerMode ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="p-2 rounded-xl text-[#748096] hover:text-[#20283A] dark:text-[#A2ABC0] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              aria-label={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              className="p-1.5 rounded-xl text-[#748096] hover:text-[#6575D8] dark:text-[#A2ABC0] dark:hover:text-[#929FFF] bg-white/80 dark:bg-[#1A2030]/80 border border-[#20283A]/10 dark:border-white/10 transition-colors cursor-pointer shrink-0"
            >
              {collapsed ? (
                <ChevronRight className="w-3.5 h-3.5" />
              ) : (
                <ChevronLeft className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Sections */}
        <nav
          aria-label="Primary Sidebar Navigation"
          className="flex-1 overflow-y-auto py-3.5 px-2.5 space-y-4"
        >
          {sections.map((section) => (
            <div key={section.title}>
              {!isCompact ? (
                <div className="px-3 pb-1.5 text-[11px] font-semibold text-[#748096] dark:text-[#A2ABC0]">
                  {section.title}
                </div>
              ) : (
                <div className="mx-2 my-1 border-t border-[#20283A]/8 dark:border-white/10" />
              )}
              <div className="space-y-0.5">
                {section.items.map((item) => renderNavButton(item, isDrawerMode))}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Theme & Profile Controls */}
        <div className="p-2.5 border-t border-[#20283A]/6 dark:border-white/10 space-y-2 shrink-0 bg-white/40 dark:bg-[#1A2030]/50">
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`w-full flex items-center ${
              isCompact ? 'justify-center' : 'justify-between'
            } px-3 py-2 rounded-xl bg-white/80 dark:bg-[#242C3E]/90 border border-[#20283A]/8 dark:border-white/10 hover:border-[#6575D8]/40 dark:hover:border-[#929FFF]/40 text-xs text-[#20283A] dark:text-[#F2F4FA] transition-colors cursor-pointer`}
          >
            <div className="flex items-center gap-2">
              {isDarkMode ? (
                <Sun className="w-3.5 h-3.5 text-[#929FFF]" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#6575D8]" />
              )}
              {!isCompact && (
                <span className="font-medium">{isDarkMode ? 'Dark Theme' : 'Light Theme'}</span>
              )}
            </div>
            {!isCompact && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#E9EDF5] dark:bg-[#1A2030] text-[#748096] dark:text-[#A2ABC0] font-semibold">
                {isDarkMode ? 'Dark' : 'Light'}
              </span>
            )}
          </button>

          <div className="flex items-center justify-between gap-2 px-2.5 py-2 bg-white/85 dark:bg-[#242C3E]/90 rounded-xl border border-[#20283A]/8 dark:border-white/10">
            <button
              type="button"
              onClick={() => {
                setAuthModalOpen(true);
                setMobileOpen(false);
              }}
              className="flex items-center gap-2 overflow-hidden flex-1 text-left cursor-pointer"
              title="Account & Cloud Sync Status"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#6575D8] to-[#55AFA5] flex items-center justify-center text-xs font-semibold text-white shrink-0 overflow-hidden">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
                ) : (
                  (user?.displayName || user?.email || userRole)[0].toUpperCase()
                )}
              </div>
              {!isCompact && (
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                    {user?.displayName || user?.email?.split('@')[0] || 'Solar Admin'}
                  </p>
                  <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] truncate">
                    {userRole}
                  </p>
                </div>
              )}
            </button>
            {!isCompact && (
              <button
                type="button"
                onClick={async () => {
                  setMobileOpen(false);
                  await logout();
                }}
                className="p-1.5 rounded-lg text-[#748096] hover:text-[#D14D58] hover:bg-[#D14D58]/10 transition-colors cursor-pointer shrink-0"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed Translucent Sidebar */}
      <aside
        className={`hidden lg:flex fixed top-0 left-0 bottom-0 z-30 flex-col transition-[width] duration-200 no-print print:hidden ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-in Glass Navigation Drawer (320px–430px+ tested) */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex no-print print:hidden">
          <div
            className="fixed inset-0 bg-[#141824]/45 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[276px] max-w-[85vw] h-full flex flex-col shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
