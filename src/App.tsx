import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { PrintModal } from './components/PrintModal';
import { GlobalSearchModal } from './components/search/GlobalSearchModal';
import { AuditLogModal } from './components/audit/AuditLogModal';
import { AuthModal } from './components/auth/AuthModal';
import { AuthScreen } from './components/auth/AuthScreen';
import { AuthLoadingSplash } from './components/auth/AuthLoadingSplash';

import { DashboardView } from './components/dashboard/DashboardView';
import { CustomerView } from './components/customers/CustomerView';
import { ProjectView } from './components/projects/ProjectView';
import { BillingView } from './components/billing/BillingView';
import { QuotationView } from './components/quotations/QuotationView';
import { PaymentView } from './components/payments/PaymentView';
import { InventoryView } from './components/inventory/InventoryView';
import { PurchaseView } from './components/purchases/PurchaseView';
import { DistributorView } from './components/purchases/DistributorView';
import { PurchaseReturnView } from './components/purchases/PurchaseReturnView';
import { ExpensesView } from './components/expenses/ExpensesView';
import { EmployeesView } from './components/employees/EmployeesView';
import { ReportsView } from './components/reports/ReportsView';
import { SettingsView } from './components/settings/SettingsView';
import { AccountingView } from './components/accounting/AccountingView';
import { GeminiChatModal } from './components/ai/GeminiChatModal';
import { GeminiLiveVoiceModal } from './components/ai/GeminiLiveVoiceModal';

const AppContent: React.FC = () => {
  const {
    activeTab,
    isDarkMode,
    authModalOpen,
    setAuthModalOpen,
    user,
    authLoading,
    isAiAssistantOpen,
    setIsAiAssistantOpen,
    isVoiceLiveActive,
    setIsVoiceLiveActive,
  } = useApp();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  if (authLoading) {
    return <AuthLoadingSplash />;
  }

  if (!user) {
    return <AuthScreen />;
  }

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'customers':
        return <CustomerView />;
      case 'projects':
        return <ProjectView />;
      case 'billing':
        return <BillingView />;
      case 'quotation':
        return <QuotationView />;
      case 'payments':
        return <PaymentView />;
      case 'accounting':
        return <AccountingView />;
      case 'inventory':
        return <InventoryView />;
      case 'purchases':
        return <PurchaseView />;
      case 'distributors':
        return <DistributorView />;
      case 'purchase-returns':
        return <PurchaseReturnView />;
      case 'expenses':
        return <ExpensesView />;
      case 'employees':
        return <EmployeesView />;
      case 'reports':
        return <ReportsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen w-full overflow-x-hidden glass-atmosphere text-[#20283A] dark:text-[#F2F4FA] transition-colors duration-200 selection:bg-[#6575D8]/20 selection:text-[#5262C4] dark:selection:text-[#929FFF]">
        {/* Persistent Translucent Navigation */}
        <Sidebar
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          mobileOpen={mobileNavOpen}
          setMobileOpen={setMobileNavOpen}
        />
        <Navbar
          sidebarCollapsed={sidebarCollapsed}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        {/* Main Content Workspace */}
        <main
          className={`pt-20 px-3 sm:px-5 lg:px-8 pb-16 transition-[margin] duration-200 no-print print:hidden ml-0 min-w-0 ${
            sidebarCollapsed ? 'lg:ml-[76px]' : 'lg:ml-64'
          }`}
        >
          <div className="max-w-[1400px] mx-auto min-w-0">{renderActiveView()}</div>
        </main>

        {/* Global Modals */}
        <PrintModal />
        <GlobalSearchModal />
        <AuditLogModal />
        <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />

        {/* Gemini AI Copilot Chat Modal */}
        <GeminiChatModal
          isOpen={isAiAssistantOpen}
          onClose={() => setIsAiAssistantOpen(false)}
          onOpenLiveVoice={() => setIsVoiceLiveActive(true)}
        />

        {/* Gemini Live Voice Modal */}
        <GeminiLiveVoiceModal
          isOpen={isVoiceLiveActive}
          onClose={() => setIsVoiceLiveActive(false)}
          onOpenChat={() => setIsAiAssistantOpen(true)}
        />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
