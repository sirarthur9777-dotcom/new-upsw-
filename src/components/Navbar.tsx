import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Bell,
  Plus,
  Shield,
  FileText,
  FileSpreadsheet,
  UserPlus,
  Sun,
  Moon,
  X,
  Check,
  ChevronDown,
  CloudCheck,
  User as UserIcon,
  LogOut,
  ShoppingCart,
  Sparkles,
  Radio,
  Menu,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

interface NavbarProps {
  sidebarCollapsed: boolean;
  onOpenMobileNav: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ sidebarCollapsed, onOpenMobileNav }) => {
  const {
    activeTab,
    setActiveTab,
    userRole,
    setUserRole,
    notifications,
    markNotificationRead,
    clearAllNotifications,
    setGlobalSearchOpen,
    setAuditLogOpen,
    isDarkMode,
    toggleDarkMode,
    user,
    logout,
    setAuthModalOpen,
    isCloudSynced,
    setIsAiAssistantOpen,
    setIsVoiceLiveActive,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [quickActionOpen, setQuickActionOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const closeAll = () => {
      setNotifOpen(false);
      setRoleDropdownOpen(false);
      setQuickActionOpen(false);
      setUserMenuOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        closeAll();
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAll();
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const roles: UserRole[] = ['Admin', 'Manager', 'Technician', 'Accountant'];

  const tabMeta: Record<string, { section: string; title: string }> = {
    dashboard: { section: 'Overview', title: 'Dashboard' },
    customers: { section: 'Overview', title: 'Customers' },
    projects: { section: 'Overview', title: 'Solar Projects' },
    quotation: { section: 'Sales & Billing', title: 'Quotations' },
    billing: { section: 'Sales & Billing', title: 'Billing & Invoices' },
    payments: { section: 'Sales & Billing', title: 'Payments' },
    accounting: { section: 'Finance', title: 'Accounting & GST' },
    expenses: { section: 'Finance', title: 'Expenses' },
    reports: { section: 'Finance', title: 'Enterprise Reports' },
    purchases: { section: 'Procurement', title: 'Product Purchases' },
    'purchase-returns': { section: 'Procurement', title: 'Purchase Returns' },
    distributors: { section: 'Procurement', title: 'Distributors & Suppliers' },
    inventory: { section: 'Management', title: 'Inventory & Stock' },
    employees: { section: 'Management', title: 'Employees' },
    settings: { section: 'Management', title: 'Settings' },
  };

  const currentMeta = tabMeta[activeTab] || { section: 'Workspace', title: activeTab };

  const iconBtnClass =
    'p-2 rounded-xl text-[#748096] hover:text-[#20283A] dark:text-[#A2ABC0] dark:hover:text-[#F2F4FA] bg-white/80 dark:bg-[#242C3E]/80 hover:bg-[#E9EAFE]/70 dark:hover:bg-[#929FFF]/15 border border-[#20283A]/10 dark:border-white/10 transition-colors cursor-pointer';

  const dropdownPanelClass =
    'bg-[#FFFFFF] dark:bg-[#242C3E] rounded-2xl shadow-[0_20px_44px_rgba(20,24,36,0.16)] dark:shadow-[0_20px_44px_rgba(0,0,0,0.55)] border border-[#20283A]/10 dark:border-white/12 z-50';

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 right-0 left-0 z-20 h-14 transition-[left] duration-200 flex items-center justify-between gap-2 px-3 sm:px-5 bg-white/72 dark:bg-[#262D3F]/76 backdrop-blur-xl border-b border-white/80 dark:border-white/10 shadow-[0_4px_20px_rgba(32,40,58,0.04)] no-print print:hidden ${
        sidebarCollapsed ? 'lg:left-[76px]' : 'lg:left-64'
      }`}
    >
      {/* Left: Mobile Drawer Trigger + Breadcrumb + Page Title + Global Search */}
      <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#20283A] dark:text-[#F2F4FA] bg-white/85 dark:bg-[#242C3E]/85 border border-[#20283A]/10 dark:border-white/10 hover:bg-[#E9EAFE] dark:hover:bg-[#929FFF]/15 transition-colors shrink-0 cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="min-w-0 flex items-center gap-2">
          <div className="hidden xl:flex items-center gap-1.5 text-xs text-[#748096] dark:text-[#A2ABC0] whitespace-nowrap">
            <span>{currentMeta.section}</span>
            <span aria-hidden="true">/</span>
          </div>
          <h1 className="text-sm sm:text-base font-bold text-[#20283A] dark:text-[#F2F4FA] truncate">
            {currentMeta.title}
          </h1>
          {isCloudSynced && (
            <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#E3F3F0] dark:bg-[#70C6B8]/15 text-[#278269] dark:text-[#70C6B8] border border-[#55AFA5]/30 shrink-0">
              <CloudCheck className="w-3 h-3" />
              <span>Synced</span>
            </span>
          )}
        </div>

        {/* Desktop Global Search Trigger */}
        <button
          type="button"
          onClick={() => setGlobalSearchOpen(true)}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/85 dark:bg-[#1A2030]/85 text-[#748096] dark:text-[#A2ABC0] text-xs border border-[#20283A]/10 dark:border-white/10 hover:border-[#6575D8] dark:hover:border-[#929FFF] transition-colors w-52 lg:w-64 cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF] shrink-0" />
          <span className="truncate">Search records...</span>
          <kbd className="ml-auto px-1.5 py-0.5 text-[10px] font-mono bg-[#F3F5F9] dark:bg-[#242C3E] border border-[#20283A]/10 dark:border-white/10 rounded text-[#748096] dark:text-[#A2ABC0]">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Mobile Search */}
        <button
          type="button"
          onClick={() => setGlobalSearchOpen(true)}
          aria-label="Global Search"
          className={`md:hidden ${iconBtnClass}`}
          title="Search"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Quick Action Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setQuickActionOpen(!quickActionOpen);
              setNotifOpen(false);
              setRoleDropdownOpen(false);
              setUserMenuOpen(false);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#6575D8] hover:bg-[#5262C4] dark:bg-[#929FFF] dark:hover:bg-[#AAB4FF] text-[#FFFFFF] dark:text-[#141824] font-semibold text-xs whitespace-nowrap transition-all shadow-[0_4px_12px_rgba(101,117,216,0.25)] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Quick Action</span>
          </button>

          {quickActionOpen && (
            <div className={`absolute right-0 mt-2 w-56 py-1.5 ${dropdownPanelClass}`}>
              <div className="px-3 py-1.5 text-[11px] font-semibold text-[#748096] dark:text-[#A2ABC0]">
                Create New Record
              </div>
              {[
                {
                  tab: 'billing' as const,
                  label: 'New Tax Invoice',
                  icon: <FileText className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />,
                },
                {
                  tab: 'quotation' as const,
                  label: 'New Quotation',
                  icon: <FileSpreadsheet className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />,
                },
                {
                  tab: 'projects' as const,
                  label: 'New Solar Project',
                  icon: <Sun className="w-3.5 h-3.5 text-[#C98218] dark:text-[#E8B054]" />,
                },
                {
                  tab: 'purchases' as const,
                  label: 'New Product Purchase',
                  icon: <ShoppingCart className="w-3.5 h-3.5 text-[#55AFA5] dark:text-[#70C6B8]" />,
                },
                {
                  tab: 'customers' as const,
                  label: 'Add Customer',
                  icon: <UserPlus className="w-3.5 h-3.5 text-[#55AFA5] dark:text-[#70C6B8]" />,
                },
              ].map((item) => (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.tab);
                    setQuickActionOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-xs font-medium text-[#20283A] dark:text-[#F2F4FA] hover:bg-[#E9EAFE]/55 dark:hover:bg-[#929FFF]/12 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-lg bg-[#F3F5F9] dark:bg-[#1A2030] flex items-center justify-center shrink-0">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Live Voice */}
        <button
          type="button"
          onClick={() => setIsVoiceLiveActive(true)}
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-[#242C3E]/80 hover:bg-[#E9EAFE]/70 dark:hover:bg-[#929FFF]/15 text-[#20283A] dark:text-[#F2F4FA] text-xs font-medium border border-[#20283A]/10 dark:border-white/10 transition-colors cursor-pointer whitespace-nowrap"
          title="Live Voice Assistant"
        >
          <Radio className="w-3.5 h-3.5 text-[#D14D58] dark:text-[#F07882]" />
          <span className="hidden xl:inline">Live Voice</span>
        </button>

        {/* AI Copilot */}
        <button
          type="button"
          onClick={() => setIsAiAssistantOpen(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#E9EAFE]/85 dark:bg-[#929FFF]/15 hover:bg-[#E9EAFE] dark:hover:bg-[#929FFF]/25 text-[#5262C4] dark:text-[#929FFF] text-xs font-semibold border border-[#6575D8]/20 dark:border-[#929FFF]/25 transition-colors cursor-pointer whitespace-nowrap"
          title="Open AI Copilot"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">AI Copilot</span>
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleDarkMode}
          aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className={iconBtnClass}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDarkMode ? (
            <Sun className="w-4 h-4 text-[#929FFF]" />
          ) : (
            <Moon className="w-4 h-4 text-[#6575D8]" />
          )}
        </button>

        {/* Audit Trail */}
        <button
          type="button"
          onClick={() => setAuditLogOpen(true)}
          className={`hidden sm:inline-flex ${iconBtnClass}`}
          title="Audit Trail Logs"
          aria-label="Audit Trail Logs"
        >
          <Shield className="w-4 h-4" />
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen(!notifOpen);
              setQuickActionOpen(false);
              setRoleDropdownOpen(false);
              setUserMenuOpen(false);
            }}
            className={`${iconBtnClass} relative`}
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 flex items-center justify-center text-[10px] font-bold bg-[#6575D8] dark:bg-[#929FFF] text-white dark:text-[#141824] rounded-full tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className={`absolute right-0 mt-2 w-72 sm:w-80 p-4 ${dropdownPanelClass}`}>
              <div className="flex items-center justify-between pb-3 border-b border-[#20283A]/8 dark:border-white/10">
                <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F2F4FA] flex items-center gap-2">
                  <span>Notifications</span>
                  {unreadCount > 0 && (
                    <span className="text-xs text-[#6575D8] dark:text-[#929FFF] font-semibold tabular-nums">
                      · {unreadCount} unread
                    </span>
                  )}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={clearAllNotifications}
                    className="text-[11px] text-[#748096] hover:text-[#D14D58] transition-colors font-medium cursor-pointer"
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-[#748096] hover:text-[#20283A] dark:hover:text-[#F2F4FA] p-0.5 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="max-h-72 overflow-y-auto mt-2 space-y-2">
                {notifications.length === 0 ? (
                  <p className="text-xs text-[#748096] dark:text-[#A2ABC0] text-center py-6">
                    No notifications
                  </p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.linkTab) setActiveTab(n.linkTab);
                        setNotifOpen(false);
                      }}
                      className={`p-2.5 rounded-xl border transition-colors cursor-pointer text-xs ${
                        n.read
                          ? 'bg-[#F3F5F9] dark:bg-[#1A2030] border-[#20283A]/8 dark:border-white/8 text-[#748096]'
                          : 'bg-[#E9EAFE]/45 dark:bg-[#929FFF]/12 border-[#6575D8]/25 text-[#20283A] dark:text-[#F2F4FA]'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-semibold">{n.title}</span>
                        <span className="text-[10px] text-[#748096] dark:text-[#A2ABC0] shrink-0">
                          {n.date}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#748096] dark:text-[#A2ABC0] leading-snug">
                        {n.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Role Switcher */}
        <div className="relative hidden md:block">
          <button
            type="button"
            onClick={() => {
              setRoleDropdownOpen(!roleDropdownOpen);
              setQuickActionOpen(false);
              setNotifOpen(false);
              setUserMenuOpen(false);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-[#242C3E]/80 text-xs font-medium text-[#20283A] dark:text-[#F2F4FA] border border-[#20283A]/10 dark:border-white/10 hover:bg-[#E9EAFE]/70 dark:hover:bg-[#929FFF]/15 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{userRole}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#748096] dark:text-[#A2ABC0]" />
          </button>

          {roleDropdownOpen && (
            <div className={`absolute right-0 mt-2 w-44 py-1.5 ${dropdownPanelClass}`}>
              <div className="px-3 py-1 text-[11px] font-semibold text-[#748096] dark:text-[#A2ABC0]">
                Switch Role
              </div>
              {roles.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setUserRole(r);
                    setRoleDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between transition-colors cursor-pointer ${
                    userRole === r
                      ? 'bg-[#E9EAFE] dark:bg-[#929FFF]/16 text-[#5262C4] dark:text-[#929FFF] font-semibold'
                      : 'text-[#20283A] dark:text-[#F2F4FA] hover:bg-[#F3F5F9] dark:hover:bg-[#1A2030]'
                  }`}
                >
                  <span>{r}</span>
                  {userRole === r && <Check className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setUserMenuOpen(!userMenuOpen);
              setQuickActionOpen(false);
              setNotifOpen(false);
              setRoleDropdownOpen(false);
            }}
            className="flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-xl bg-white/80 dark:bg-[#242C3E]/80 text-[#20283A] dark:text-[#F2F4FA] text-xs font-semibold border border-[#20283A]/10 dark:border-white/10 hover:bg-[#E9EAFE]/70 dark:hover:bg-[#929FFF]/15 transition-colors cursor-pointer"
            title="Account Menu"
          >
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#6575D8] to-[#55AFA5] text-white flex items-center justify-center font-semibold text-xs overflow-hidden shrink-0">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
              ) : (
                (user?.displayName || user?.email || 'U')[0].toUpperCase()
              )}
            </div>
            <span className="max-w-[96px] truncate hidden lg:inline font-medium">
              {user?.displayName || user?.email?.split('@')[0]}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#748096] dark:text-[#A2ABC0] hidden sm:inline" />
          </button>

          {userMenuOpen && (
            <div className={`absolute right-0 mt-2 w-60 p-3 space-y-2.5 ${dropdownPanelClass}`}>
              <div className="p-2.5 rounded-xl bg-[#F3F5F9] dark:bg-[#1A2030] border border-[#20283A]/8 dark:border-white/8 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6575D8] to-[#55AFA5] text-white flex items-center justify-center font-semibold text-xs overflow-hidden shrink-0">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
                  ) : (
                    (user?.displayName || user?.email || 'U')[0].toUpperCase()
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                    {user?.displayName || 'Solar Enterprise User'}
                  </p>
                  <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] truncate">
                    {user?.email}
                  </p>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <div className="px-1 py-1 flex items-center justify-between text-[#748096] dark:text-[#A2ABC0]">
                  <span>Role</span>
                  <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">{userRole}</span>
                </div>
                <div className="px-1 py-1 flex items-center justify-between text-[#748096] dark:text-[#A2ABC0]">
                  <span>Database</span>
                  <span className="font-semibold text-[#278269] dark:text-[#70C6B8] flex items-center gap-1">
                    <CloudCheck className="w-3.5 h-3.5" />
                    <span>{isCloudSynced ? 'Connected' : 'Local'}</span>
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-[#20283A]/8 dark:border-white/10 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    setAuthModalOpen(true);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-medium text-[#20283A] dark:text-[#F2F4FA] hover:bg-[#F3F5F9] dark:hover:bg-[#1A2030] flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />
                  <span>Account &amp; Cloud Status</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setUserMenuOpen(false);
                    await logout();
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-semibold text-[#D14D58] dark:text-[#F07882] hover:bg-[#D14D58]/10 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
