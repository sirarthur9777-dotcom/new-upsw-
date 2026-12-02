import React, { useState, useEffect } from 'react';
import { Search, X, User, FileText, Sun, Package, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const GlobalSearchModal: React.FC = () => {
  const {
    globalSearchOpen,
    setGlobalSearchOpen,
    customers,
    invoices,
    projects,
    inventory,
    setActiveTab,
  } = useApp();

  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!globalSearchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGlobalSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [globalSearchOpen, setGlobalSearchOpen]);

  if (!globalSearchOpen) return null;

  const q = query.toLowerCase().trim();

  const matchedCustomers = q
    ? customers.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.mobile.includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.district.toLowerCase().includes(q)
      )
    : [];

  const matchedInvoices = q
    ? invoices.filter(
        (inv) =>
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.customerName.toLowerCase().includes(q) ||
          inv.customerMobile.includes(q)
      )
    : [];

  const matchedProjects = q
    ? projects.filter(
        (p) =>
          p.projectId.toLowerCase().includes(q) ||
          p.customerName.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q)
      )
    : [];

  const matchedInventory = q
    ? inventory.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.brand.toLowerCase().includes(q) ||
          i.barcode.includes(q)
      )
    : [];

  const hasResults =
    matchedCustomers.length > 0 ||
    matchedInvoices.length > 0 ||
    matchedProjects.length > 0 ||
    matchedInventory.length > 0;

  const itemCardClass =
    'p-3 rounded-xl bg-[#F3F5F9] dark:bg-[#1A2030] hover:bg-[#E9EAFE]/70 dark:hover:bg-[#929FFF]/12 border border-[#20283A]/8 dark:border-white/8 cursor-pointer flex items-center justify-between transition-colors';

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 px-4 bg-[#141824]/55 backdrop-blur-sm"
      onClick={() => setGlobalSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-[#FFFFFF] dark:bg-[#242C3E] rounded-2xl shadow-[0_24px_60px_rgba(20,24,36,0.28)] border border-white/80 dark:border-white/12 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#20283A]/8 dark:border-white/10 bg-[#F3F5F9] dark:bg-[#1A2030]">
          <Search className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by customer name, mobile, invoice #, project ID, barcode..."
            className="w-full bg-transparent text-sm text-[#20283A] dark:text-[#F2F4FA] font-medium placeholder-[#748096] dark:placeholder-[#A2ABC0] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setGlobalSearchOpen(false)}
            aria-label="Close global search"
            className="p-1.5 rounded-xl text-[#748096] hover:text-[#20283A] dark:text-[#A2ABC0] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-[#242C3E] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-4 space-y-4">
          {!q && (
            <div className="text-center py-10 text-xs text-[#748096] dark:text-[#A2ABC0]">
              Type to search across Customers, Invoices, Solar Projects, and Inventory.
            </div>
          )}

          {q && !hasResults && (
            <div className="text-center py-10 text-xs text-[#748096] dark:text-[#A2ABC0]">
              No matching records found for &ldquo;{query}&rdquo;.
            </div>
          )}

          {matchedCustomers.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold text-[#6575D8] dark:text-[#929FFF] mb-2 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                <span>Customers ({matchedCustomers.length})</span>
              </div>
              <div className="space-y-1.5">
                {matchedCustomers.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setActiveTab('customers');
                      setGlobalSearchOpen(false);
                    }}
                    className={itemCardClass}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                        {c.name}
                      </p>
                      <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                        {c.mobile} · {c.district}, {c.state}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF] shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {matchedInvoices.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold text-[#6575D8] dark:text-[#929FFF] mb-2 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Invoices ({matchedInvoices.length})</span>
              </div>
              <div className="space-y-1.5">
                {matchedInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    onClick={() => {
                      setActiveTab('billing');
                      setGlobalSearchOpen(false);
                    }}
                    className={itemCardClass}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#6575D8] dark:text-[#929FFF]">
                          {inv.invoiceNumber}
                        </span>
                        <span className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                          {inv.customerName}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] tabular-nums">
                        Total: ₹{inv.grandTotal.toLocaleString('en-IN')} · {inv.paymentStatus}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF] shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {matchedProjects.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold text-[#6575D8] dark:text-[#929FFF] mb-2 flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5" />
                <span>Solar Projects ({matchedProjects.length})</span>
              </div>
              <div className="space-y-1.5">
                {matchedProjects.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setActiveTab('projects');
                      setGlobalSearchOpen(false);
                    }}
                    className={itemCardClass}
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-xs font-semibold text-[#6575D8] dark:text-[#929FFF]">
                        {p.projectId}
                      </span>
                      <p className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                        {p.customerName} ({p.capacityKW} kW {p.systemType})
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF] shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {matchedInventory.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold text-[#55AFA5] dark:text-[#70C6B8] mb-2 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" />
                <span>Stock Items ({matchedInventory.length})</span>
              </div>
              <div className="space-y-1.5">
                {matchedInventory.map((i) => (
                  <div
                    key={i.id}
                    onClick={() => {
                      setActiveTab('inventory');
                      setGlobalSearchOpen(false);
                    }}
                    className={itemCardClass}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                        {i.name}
                      </p>
                      <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] tabular-nums">
                        Stock: {i.currentStock} {i.unit} · ₹{i.unitPrice} · Code: {i.barcode}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF] shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
