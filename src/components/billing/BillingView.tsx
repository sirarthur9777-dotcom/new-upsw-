import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Printer,
  Download,
  Eye,
  X,
  Search,
  Layers,
  Edit2,
  Lock,
  Truck,
  ChevronDown,
  Check,
  CheckCircle2,
  Clock,
  Receipt,
  AlertTriangle,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Invoice, InvoiceItem, PaymentMode, Product, ProjectType } from '../../types';
import {
  PageHeader,
  KpiCard,
  StatusBadge,
  FilterBar,
  Modal,
  EmptyState,
  corpCardClass,
  corpSubtleClass,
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

// Helper to clean floating-point artifacts for display (e.g., 15400.00000001 -> 15400)
const cleanRate = (val: any): string | number => {
  if (val === '' || val === undefined || val === null) return '';
  const num = Number(val);
  if (isNaN(num)) return val;
  return Math.round((num + Number.EPSILON) * 100) / 100;
};

interface SearchableInventorySelectProps {
  id: string;
  products: Product[];
  selectedItemName: string;
  onSelect: (productId: string) => void;
}

const SearchableInventorySelect: React.FC<SearchableInventorySelectProps> = ({
  id,
  products,
  selectedItemName,
  onSelect,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const currentSelectedProduct = useMemo(() => {
    const normalized = (selectedItemName || '').trim().toLowerCase();
    if (!normalized) return null;
    return (
      products.find((p) => {
        const displayName = `${p.productName || p.name || ''} (${p.make || 'UBSW'})`.toLowerCase();
        const rawName = (p.productName || p.name || '').toLowerCase();
        return displayName === normalized || rawName === normalized;
      }) || null
    );
  }, [products, selectedItemName]);

  const filteredProducts = useMemo(() => {
    const rawQuery = searchQuery.trim().toLowerCase();
    if (!rawQuery) return products;

    const tokens = rawQuery.split(/\s+/).filter(Boolean);
    const scored: { product: Product; score: number }[] = [];

    for (const p of products) {
      const productName = (p.productName || p.name || '').toLowerCase();
      const make = (p.make || p.brand || '').toLowerCase();
      const model = (p.model || '').toLowerCase();
      const category = (p.category || '').toLowerCase();
      const sku = (p.productId || p.id || '').toLowerCase();
      const barcode = (p.barcode || '').toLowerCase();
      const hsn = (p.hsnCode || '').toLowerCase();
      const specs = (p.specifications || '').toLowerCase();
      const supplier = (p.supplier || '').toLowerCase();

      const combined = `${productName} ${make} ${model} ${category} ${sku} ${barcode} ${hsn} ${specs} ${supplier}`;
      const matchesAllTokens = tokens.every((token) => combined.includes(token));
      if (!matchesAllTokens) continue;

      let score = 0;
      if (sku === rawQuery || barcode === rawQuery || productName === rawQuery) score += 1000;
      else if (sku.startsWith(rawQuery) || barcode.startsWith(rawQuery)) score += 600;

      if (productName.startsWith(rawQuery)) score += 500;
      else if (productName.includes(rawQuery)) score += 300;

      if (model.startsWith(rawQuery) || make.startsWith(rawQuery)) score += 200;
      else if (model.includes(rawQuery) || make.includes(rawQuery)) score += 120;

      if (category.includes(rawQuery) || hsn.includes(rawQuery)) score += 80;

      for (const token of tokens) {
        if (productName.split(/[\s\-_/()]+/).some((w) => w.startsWith(token))) {
          score += 50;
        }
      }

      scored.push({ product: p, score });
    }

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (a.product.productName || a.product.name || '').localeCompare(
        b.product.productName || b.product.name || ''
      );
    });

    return scored.map((entry) => entry.product);
  }, [products, searchQuery]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchQuery, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 10);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.children[highlightedIndex] as HTMLElement | undefined;
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [highlightedIndex, isOpen]);

  const handleSelectItem = (product: Product) => {
    onSelect(product.id);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filteredProducts.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % filteredProducts.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filteredProducts.length > 0) {
        setHighlightedIndex((prev) => (prev - 1 + filteredProducts.length) % filteredProducts.length);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredProducts.length > 0 && filteredProducts[highlightedIndex]) {
        handleSelectItem(filteredProducts[highlightedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'Tab') {
      setIsOpen(false);
    }
  };

  const getProductDisplayPrice = (p: Product) =>
    p.salePrice || Math.round((p.purchasePrice || 0) * (1 + (p.margin ?? 10) / 100));

  return (
    <div ref={containerRef} className="relative w-full" onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        title="Choose from Inventory (Auto-fills HSN & Rate)"
        className={`w-full px-3.5 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#1A2030] border text-xs font-medium text-left flex items-center justify-between gap-2 focus:outline-none transition-all cursor-pointer ${
          isOpen
            ? 'border-[#6575D8] dark:border-[#929FFF] ring-2 ring-[#6575D8]/20 dark:ring-[#929FFF]/25'
            : 'border-[#20283A]/12 dark:border-white/12 hover:border-[#6575D8]/60 dark:hover:border-[#929FFF]/60'
        }`}
      >
        <span className="truncate text-[#20283A] dark:text-[#F2F4FA]">
          {currentSelectedProduct
            ? `[${currentSelectedProduct.category}] ${currentSelectedProduct.productName || currentSelectedProduct.name} (${currentSelectedProduct.make || 'UBSW'}) • ₹${getProductDisplayPrice(currentSelectedProduct).toLocaleString('en-IN')}`
            : '-- Choose from Inventory (Auto-fills HSN & Rate) --'}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#748096] dark:text-[#A2ABC0] shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#6575D8] dark:text-[#929FFF]' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          className="absolute left-0 right-0 mt-1.5 z-50 rounded-2xl bg-[#FFFFFF] dark:bg-[#242C3E] border border-[#20283A]/12 dark:border-white/12 shadow-[0_14px_38px_rgba(32,40,58,0.16)] dark:shadow-[0_16px_42px_rgba(0,0,0,0.45)] overflow-hidden"
          role="dialog"
          aria-label="Search Inventory Items"
        >
          <div className="p-2 border-b border-[#20283A]/8 dark:border-white/10 bg-[#F3F5F9] dark:bg-[#1A2030]">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF] absolute left-2.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search item, category, brand, SKU, HSN..."
                aria-label="Search inventory products"
                className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#242C3E] text-[#20283A] dark:text-[#F2F4FA] border border-[#20283A]/12 dark:border-white/12 focus:border-[#6575D8] dark:focus:border-[#929FFF] focus:outline-none text-xs placeholder-[#748096]/70 dark:placeholder-[#A2ABC0]/60"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  title="Clear search"
                  className="absolute right-2 p-0.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#20283A] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-[#2E3850] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <ul
            ref={listRef}
            role="listbox"
            className="max-h-60 overflow-y-auto divide-y divide-[#20283A]/6 dark:divide-white/8"
          >
            {filteredProducts.length === 0 ? (
              <li className="px-4 py-6 text-center text-xs text-[#748096] dark:text-[#A2ABC0]">
                <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                  No matching items found.
                </p>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      searchInputRef.current?.focus();
                    }}
                    className="mt-1.5 text-[11px] font-semibold text-[#6575D8] dark:text-[#929FFF] hover:underline cursor-pointer"
                  >
                    Clear search to show all {products.length} items
                  </button>
                )}
              </li>
            ) : (
              filteredProducts.map((p, optionIdx) => {
                const isHighlighted = optionIdx === highlightedIndex;
                const isSelected = currentSelectedProduct?.id === p.id;
                const displayPrice = getProductDisplayPrice(p);

                return (
                  <li
                    key={p.id}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIndex(optionIdx)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelectItem(p)}
                    className={`px-3 py-2 cursor-pointer flex items-center justify-between gap-2 text-xs transition-colors ${
                      isHighlighted
                        ? 'bg-[#E9EAFE] dark:bg-[#929FFF]/18 text-[#20283A] dark:text-[#F2F4FA]'
                        : isSelected
                        ? 'bg-[#E9EAFE]/55 dark:bg-[#929FFF]/10 text-[#20283A] dark:text-[#F2F4FA]'
                        : 'text-[#20283A] dark:text-[#F2F4FA] hover:bg-[#E9EAFE]/40 dark:hover:bg-[#929FFF]/10'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-1.5 py-0.5 rounded-md bg-[#E9EAFE] dark:bg-[#929FFF]/15 text-[#5262C4] dark:text-[#929FFF] font-semibold text-[10px] shrink-0">
                          {p.category}
                        </span>
                        <span className="font-semibold truncate">
                          {p.productName || p.name}
                        </span>
                        {p.make && (
                          <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] shrink-0">
                            ({p.make})
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-[#748096] dark:text-[#A2ABC0] mt-0.5 font-mono">
                        <span>HSN: {p.hsnCode || '8541'}</span>
                        <span>•</span>
                        <span>SKU: {p.productId || p.id}</span>
                        {p.model && (
                          <>
                            <span>•</span>
                            <span className="font-sans truncate">{p.model}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <div className="font-mono font-semibold text-[#6575D8] dark:text-[#929FFF] tabular-nums">
                          ₹{displayPrice.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-[#748096] dark:text-[#A2ABC0]">
                          Stock: {p.stock ?? 0} {p.unit || 'Nos'}
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />
                      )}
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export const BillingView: React.FC = () => {
  const {
    invoices,
    customers,
    projects,
    products,
    companySettings,
    addCustomer,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    triggerPrint,
  } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingInvoiceId, setEditingInvoiceId] = useState<string | null>(null);
  const [noticeBanner, setNoticeBanner] = useState<{
    type: 'warning' | 'error';
    text: string;
  } | null>(null);
  const [deleteTargetInvoice, setDeleteTargetInvoice] = useState<Invoice | null>(null);

  const [customerMode, setCustomerMode] = useState<'saved' | 'direct'>(
    customers.length > 0 ? 'saved' : 'direct'
  );
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [directName, setDirectName] = useState('');
  const [directMobile, setDirectMobile] = useState('');
  const [directAddress, setDirectAddress] = useState('');
  const [directGst, setDirectGst] = useState('');
  const [directPan, setDirectPan] = useState('');
  const [directState, setDirectState] = useState('Uttar Pradesh');
  const [directStateCode, setDirectStateCode] = useState('09');
  const [directProjectType, setDirectProjectType] = useState<ProjectType>('Residential');
  const [saveCustomerOnSubmit, setSaveCustomerOnSubmit] = useState(false);
  const [savingCustomer, setSavingCustomer] = useState(false);
  const [modalNotice, setModalNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]
  );
  const [placeOfSupply, setPlaceOfSupply] = useState('09-Uttar Pradesh');
  const [reverseCharge, setReverseCharge] = useState('No');

  const [grNo, setGrNo] = useState('');
  const [transportName, setTransportName] = useState('By Road (Direct Dispatch)');
  const [vehicleNo, setVehicleNo] = useState('');
  const [station, setStation] = useState('Site Destination');
  const [ewayBillNo, setEwayBillNo] = useState('');

  const [sameAsBilling, setSameAsBilling] = useState(true);
  const [shippingName, setShippingName] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingMobile, setShippingMobile] = useState('');
  const [shippingState, setShippingState] = useState('Uttar Pradesh');
  const [shippingStateCode, setShippingStateCode] = useState('09');
  const [shippingGst, setShippingGst] = useState('');
  const [shippingPan, setShippingPan] = useState('');

  const [paymentMode, setPaymentMode] = useState<PaymentMode>('Bank Transfer');
  const [advancePaid, setAdvancePaid] = useState<number>(0);
  const [notes, setNotes] = useState('50% Advance received. Balance upon net metering.');

  const [items, setItems] = useState<InvoiceItem[]>([
    {
      id: '1',
      name: 'Adani 540W Mono PERC Solar Panels',
      description: 'Supply of High Efficiency Mono PERC Solar PV Modules (DCR/Non-DCR)',
      hsnCode: '8541',
      serialNumbers: '',
      quantity: 10,
      unit: 'Nos',
      rate: 11800,
      gstPercent: 12,
      cgstRate: 6,
      cgstAmount: 7080,
      sgstRate: 6,
      sgstAmount: 7080,
      discount: 0,
      subtotal: 118000,
      tax: 14160,
      total: 132160,
    },
    {
      id: '2',
      name: 'Luminous 5KVA Hybrid Solar PCU Inverter',
      description: 'Pure Sine Wave High Frequency Solar PCU Inverter with MPPT',
      hsnCode: '8504',
      serialNumbers: '',
      quantity: 1,
      unit: 'Set',
      rate: 48000,
      gstPercent: 18,
      cgstRate: 9,
      cgstAmount: 4140,
      sgstRate: 9,
      sgstAmount: 4140,
      discount: 2000,
      subtotal: 46000,
      tax: 8280,
      total: 54280,
    },
  ]);

  const formatCustomerAddress = (address?: string, district?: string) =>
    [address?.trim(), district?.trim()].filter(Boolean).join(', ');

  const resetDirectCustomerFields = () => {
    setDirectName('');
    setDirectMobile('');
    setDirectAddress('');
    setDirectGst('');
    setDirectPan('');
    setDirectState('Uttar Pradesh');
    setDirectStateCode('09');
    setDirectProjectType('Residential');
    setSaveCustomerOnSubmit(false);
    setModalNotice(null);
  };

  const handleSaveDirectCustomerNow = async () => {
    const trimmedName = directName.trim();
    if (!trimmedName) {
      setModalNotice({ type: 'error', text: 'Please enter Customer Name before saving.' });
      return;
    }
    setSavingCustomer(true);
    setModalNotice(null);
    try {
      const saved = await addCustomer({
        name: trimmedName,
        mobile: directMobile.trim(),
        address: directAddress.trim(),
        gstNumber: directGst.trim().toUpperCase(),
        panNumber: directPan.trim().toUpperCase(),
        state: directState.trim() || 'Uttar Pradesh',
        stateCode: directStateCode.trim() || '09',
        projectType: directProjectType,
        documents: [],
      });
      setSelectedCustomerId(saved.id);
      setCustomerMode('saved');
      setSaveCustomerOnSubmit(false);
      setModalNotice({
        type: 'success',
        text: `Customer "${saved.name}" saved to Customers list and selected.`,
      });
    } catch {
      setModalNotice({ type: 'error', text: 'Failed to save customer. Please try again.' });
    } finally {
      setSavingCustomer(false);
    }
  };

  const openCreateModal = () => {
    setEditingInvoiceId(null);
    if (customers.length > 0) {
      setCustomerMode('saved');
      setSelectedCustomerId(customers[0].id);
    } else {
      setCustomerMode('direct');
      setSelectedCustomerId('');
    }
    resetDirectCustomerFields();
    setSelectedProjectId(projects[0]?.id || '');
    setInvoiceDate(new Date().toISOString().split('T')[0]);
    setDueDate(new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]);
    setPlaceOfSupply('09-Uttar Pradesh');
    setReverseCharge('No');
    setGrNo('');
    setTransportName('By Road (Direct Dispatch)');
    setVehicleNo('');
    setStation('Site Destination');
    setEwayBillNo('');
    setSameAsBilling(true);
    setShippingName('');
    setShippingAddress('');
    setShippingMobile('');
    setShippingState('Uttar Pradesh');
    setShippingStateCode('09');
    setShippingGst('');
    setShippingPan('');
    setPaymentMode('Bank Transfer');
    setAdvancePaid(0);
    setNotes('50% Advance received. Balance upon net metering.');
    setItems([
      {
        id: '1',
        name: 'Adani 540W Mono PERC Solar Panels',
        description: 'Supply of High Efficiency Mono PERC Solar PV Modules (DCR/Non-DCR)',
        hsnCode: '8541',
        serialNumbers: '',
        quantity: 10,
        unit: 'Nos',
        rate: 11800,
        gstPercent: 12,
        cgstRate: 6,
        cgstAmount: 7080,
        sgstRate: 6,
        sgstAmount: 7080,
        discount: 0,
        subtotal: 118000,
        tax: 14160,
        total: 132160,
      },
    ]);
    setModalOpen(true);
  };

  const openEditModal = (inv: Invoice) => {
    const isLocked =
      (inv.paymentStatus === 'Paid' && (Number(inv.remainingBalance) || 0) <= 0) || inv.isLocked;
    if (isLocked) {
      setNoticeBanner({
        type: 'warning',
        text: `Invoice ${inv.invoiceNumber} is fully PAID (Remaining Balance ₹0) and LOCKED for accounting audit integrity. To edit this invoice, please reverse its payment transaction in the Accounting module first.`,
      });
      return;
    }

    setEditingInvoiceId(inv.id);
    setModalNotice(null);
    setSaveCustomerOnSubmit(false);
    const linkedCustomer = inv.customerId ? customers.find((c) => c.id === inv.customerId) : null;
    if (linkedCustomer) {
      setCustomerMode('saved');
      setSelectedCustomerId(linkedCustomer.id);
      setDirectName(linkedCustomer.name || '');
      setDirectMobile(linkedCustomer.mobile || '');
      setDirectAddress(formatCustomerAddress(linkedCustomer.address, linkedCustomer.district));
      setDirectGst(linkedCustomer.gstNumber || '');
      setDirectPan(linkedCustomer.panNumber || '');
      setDirectState(linkedCustomer.state || 'Uttar Pradesh');
      setDirectStateCode(linkedCustomer.stateCode || '09');
      setDirectProjectType(linkedCustomer.projectType || 'Residential');
    } else {
      setCustomerMode('direct');
      setSelectedCustomerId('');
      setDirectName(inv.customerName || '');
      setDirectMobile(inv.customerMobile || '');
      setDirectAddress(inv.customerAddress || '');
      setDirectGst(inv.customerGst && inv.customerGst !== 'Unregistered' ? inv.customerGst : '');
      setDirectPan(inv.customerPan || '');
      setDirectState(inv.customerState || 'Uttar Pradesh');
      setDirectStateCode(inv.customerStateCode || '09');
      setDirectProjectType(inv.projectType || 'Residential');
    }
    setSelectedProjectId(inv.projectId || '');
    setInvoiceDate(inv.date || new Date().toISOString().split('T')[0]);
    setDueDate(inv.dueDate || new Date().toISOString().split('T')[0]);
    setPlaceOfSupply(inv.placeOfSupply || '09-Uttar Pradesh');
    setReverseCharge(inv.reverseCharge || 'No');
    setGrNo(inv.grNo || '');
    setTransportName(inv.transportName || 'By Road (Direct Dispatch)');
    setVehicleNo(inv.vehicleNo || '');
    setStation(inv.station || 'Site Destination');
    setEwayBillNo(inv.ewayBillNo || '');
    setSameAsBilling(!inv.shippingName || inv.shippingName === inv.customerName);
    setShippingName(inv.shippingName || '');
    setShippingAddress(inv.shippingAddress || '');
    setShippingMobile(inv.shippingMobile || '');
    setShippingState(inv.shippingState || 'Uttar Pradesh');
    setShippingStateCode(inv.shippingStateCode || '09');
    setShippingGst(inv.shippingGst || '');
    setShippingPan(inv.shippingPan || '');
    setPaymentMode(inv.paymentMode || 'Bank Transfer');
    setAdvancePaid(inv.advancePaid || 0);
    setNotes(inv.notes || '');
    setItems(
      inv.items && inv.items.length > 0
        ? inv.items.map((it) => {
            const cleanR =
              typeof it.rate === 'number'
                ? Math.round((it.rate + Number.EPSILON) * 100) / 100
                : it.rate;
            const cleanSub =
              typeof it.subtotal === 'number'
                ? Math.round((it.subtotal + Number.EPSILON) * 100) / 100
                : it.subtotal;
            const cleanTax =
              typeof it.tax === 'number'
                ? Math.round((it.tax + Number.EPSILON) * 100) / 100
                : it.tax;
            const cleanTot =
              typeof it.total === 'number'
                ? Math.round((it.total + Number.EPSILON) * 100) / 100
                : it.total;
            return {
              ...it,
              rate: cleanR,
              subtotal: cleanSub,
              tax: cleanTax,
              total: cleanTot,
              serialNumbers: it.serialNumbers || '',
            };
          })
        : [
            {
              id: '1',
              name: '',
              description: '',
              hsnCode: '8541',
              serialNumbers: '',
              quantity: 1,
              unit: 'Nos',
              rate: 0,
              gstPercent: 18,
              cgstRate: 9,
              cgstAmount: 0,
              sgstRate: 9,
              sgstAmount: 0,
              discount: 0,
              subtotal: 0,
              tax: 0,
              total: 0,
            },
          ]
    );
    setModalOpen(true);
  };

  const handleAddItem = (product?: (typeof products)[0]) => {
    if (product) {
      const rate =
        product.salePrice || Math.round(product.purchasePrice * (1 + (product.margin ?? 10) / 100));
      const isSolarEquip = [
        'VFD',
        'Solar Panel',
        'Solar Panels',
        'Inverters',
        'Batteries',
      ].includes(product.category);
      const gstP = isSolarEquip ? 12 : 18;
      const sub = rate;
      const cgstR = gstP / 2;
      const sgstR = gstP / 2;
      const cgstA = Math.round(sub * (cgstR / 100));
      const sgstA = Math.round(sub * (sgstR / 100));
      const tax = cgstA + sgstA;
      let hsn = product.hsnCode;
      if (!hsn) {
        const cat = (product.category || '').toLowerCase();
        if (cat.includes('panel')) hsn = '8541';
        else if (cat.includes('inverter') || cat.includes('vfd')) hsn = '8504';
        else if (cat.includes('battery')) hsn = '8507';
        else if (cat.includes('structure')) hsn = '7308';
        else hsn = '8504';
      }
      const newItem: InvoiceItem = {
        id: String(Date.now()),
        name: `${product.productName || product.name} (${product.make || 'UBSW'})`,
        description: product.model ? `Model: ${product.model}` : '',
        hsnCode: hsn,
        quantity: 1,
        unit: product.unit || 'Nos',
        rate: rate,
        gstPercent: gstP,
        cgstRate: cgstR,
        cgstAmount: cgstA,
        sgstRate: sgstR,
        sgstAmount: sgstA,
        discount: 0,
        subtotal: sub,
        tax: tax,
        total: sub + tax,
      };
      setItems([...items, newItem]);
    } else {
      const newItem: InvoiceItem = {
        id: String(Date.now()),
        name: '',
        description: '',
        hsnCode: '8504',
        quantity: 1,
        unit: 'Nos',
        rate: 0,
        gstPercent: 18,
        cgstRate: 9,
        cgstAmount: 0,
        sgstRate: 9,
        sgstAmount: 0,
        discount: 0,
        subtotal: 0,
        tax: 0,
        total: 0,
      };
      setItems([...items, newItem]);
    }
  };

  const handleSelectProductForItem = (id: string, productId: string) => {
    const p = products.find((prod) => prod.id === productId);
    if (!p) return;
    const rate = p.salePrice || Math.round(p.purchasePrice * (1 + (p.margin ?? 10) / 100));
    const isSolarEquip = [
      'VFD',
      'Solar Panel',
      'Solar Panels',
      'Inverters',
      'Batteries',
    ].includes(p.category);
    const gstP = isSolarEquip ? 12 : 18;
    let hsn = p.hsnCode;
    if (!hsn) {
      const cat = (p.category || '').toLowerCase();
      if (cat.includes('panel')) hsn = '8541';
      else if (cat.includes('inverter') || cat.includes('vfd')) hsn = '8504';
      else if (cat.includes('battery')) hsn = '8507';
      else if (cat.includes('structure')) hsn = '7308';
      else hsn = '8504';
    }

    setItems(
      items.map((it) => {
        if (it.id === id) {
          const qty = Number(it.quantity) || 1;
          const disc = Number(it.discount) || 0;
          const sub = Math.max(0, qty * rate - disc);
          const cgstR = gstP / 2;
          const sgstR = gstP / 2;
          const cgstA = Math.round(sub * (cgstR / 100));
          const sgstA = Math.round(sub * (sgstR / 100));
          const tax = cgstA + sgstA;
          return {
            ...it,
            name: `${p.productName || p.name} (${p.make || 'UBSW'})`,
            description: p.model ? `Model: ${p.model}` : '',
            hsnCode: hsn,
            unit: p.unit || 'Nos',
            rate: rate,
            gstPercent: gstP,
            cgstRate: cgstR,
            cgstAmount: cgstA,
            sgstRate: sgstR,
            sgstAmount: sgstA,
            subtotal: sub,
            tax: tax,
            total: sub + tax,
          };
        }
        return it;
      })
    );
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter((it) => it.id !== id));
  };

  const handleItemChange = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(
      items.map((it) => {
        if (it.id === id) {
          const updated = { ...it, [field]: value };

          if (field === 'name') {
            const match = products.find(
              (p) =>
                p.productName?.toLowerCase() === String(value).toLowerCase() ||
                `${p.productName} (${p.make})`.toLowerCase() === String(value).toLowerCase()
            );
            if (match) {
              updated.rate =
                match.salePrice ||
                Math.round(match.purchasePrice * (1 + (match.margin ?? 10) / 100));
              updated.unit = match.unit || updated.unit || 'Nos';
              const isSolarEquip = [
                'VFD',
                'Solar Panel',
                'Solar Panels',
                'Inverters',
                'Batteries',
              ].includes(match.category);
              updated.gstPercent = isSolarEquip ? 12 : 18;
              if (match.hsnCode) updated.hsnCode = match.hsnCode;
            }
          }

          if (field === 'rate') {
            if (value === '' || value === undefined || value === null) {
              updated.rate = '';
            } else {
              const parsed = parseFloat(value);
              updated.rate = isNaN(parsed)
                ? 0
                : Math.round((parsed + Number.EPSILON) * 100) / 100;
            }
          }

          const qty = Number(updated.quantity) || 0;
          const rate = Number(updated.rate) || 0;
          const disc = Number(updated.discount) || 0;
          const gstP = Number(updated.gstPercent) || 0;

          const sub = Math.max(0, qty * rate - disc);
          const cgstR = gstP / 2;
          const sgstR = gstP / 2;
          const cgstA = Math.round(sub * (cgstR / 100));
          const sgstA = Math.round(sub * (sgstR / 100));
          const tax = cgstA + sgstA;
          const tot = sub + tax;

          return {
            ...updated,
            cgstRate: cgstR,
            cgstAmount: cgstA,
            sgstRate: sgstR,
            sgstAmount: sgstA,
            subtotal: sub,
            tax,
            total: tot,
          };
        }
        return it;
      })
    );
  };

  const subtotal = items.reduce((acc, it) => acc + it.subtotal, 0);
  const taxTotal = items.reduce((acc, it) => acc + it.tax, 0);
  const cgstTotal = items.reduce((acc, it) => acc + (it.cgstAmount || 0), 0);
  const sgstTotal = items.reduce((acc, it) => acc + (it.sgstAmount || 0), 0);
  const discountTotal = items.reduce((acc, it) => acc + it.discount, 0);
  const grandTotal = items.reduce((acc, it) => acc + it.total, 0);
  const remainingBalance = Math.max(0, grandTotal - advancePaid);

  const resolveCustomerForInvoice = () => {
    if (customerMode === 'saved') {
      const cust = customers.find((c) => c.id === selectedCustomerId);
      if (!cust) {
        setModalNotice({
          type: 'error',
          text: 'Please select a saved customer or switch to Direct / New Customer.',
        });
        return null;
      }
      return {
        customerId: cust.id,
        customerName: cust.name,
        customerMobile: cust.mobile || '',
        customerAddress: formatCustomerAddress(cust.address, cust.district),
        customerGst: cust.gstNumber || 'Unregistered',
        customerPan: cust.panNumber || '',
        customerState: cust.state || 'Uttar Pradesh',
        customerStateCode: cust.stateCode || '09',
        projectType: cust.projectType || 'Residential',
      };
    }

    const trimmedName = directName.trim();
    if (!trimmedName) {
      setModalNotice({ type: 'error', text: 'Please enter Customer Name.' });
      return null;
    }

    return {
      customerId: '',
      customerName: trimmedName,
      customerMobile: directMobile.trim(),
      customerAddress: directAddress.trim(),
      customerGst: directGst.trim().toUpperCase() || 'Unregistered',
      customerPan: directPan.trim().toUpperCase(),
      customerState: directState.trim() || 'Uttar Pradesh',
      customerStateCode: directStateCode.trim() || '09',
      projectType: directProjectType,
    };
  };

  const handleCreateInvoiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalNotice(null);
    const resolved = resolveCustomerForInvoice();
    if (!resolved) return;

    let finalCustomerId = resolved.customerId;
    if (customerMode === 'direct' && saveCustomerOnSubmit) {
      setSavingCustomer(true);
      try {
        const saved = await addCustomer({
          name: resolved.customerName,
          mobile: resolved.customerMobile,
          address: resolved.customerAddress,
          gstNumber: resolved.customerGst === 'Unregistered' ? '' : resolved.customerGst,
          panNumber: resolved.customerPan,
          state: resolved.customerState,
          stateCode: resolved.customerStateCode,
          projectType: resolved.projectType,
          documents: [],
        });
        finalCustomerId = saved.id;
      } finally {
        setSavingCustomer(false);
      }
    } else if (customerMode === 'direct' && editingInvoiceId) {
      const existing = invoices.find((inv) => inv.id === editingInvoiceId);
      finalCustomerId = existing?.customerId || '';
    }

    const invoicePayload = {
      customerId: finalCustomerId,
      customerName: resolved.customerName,
      customerMobile: resolved.customerMobile,
      customerAddress: resolved.customerAddress,
      customerGst: resolved.customerGst,
      customerPan: resolved.customerPan,
      customerState: resolved.customerState,
      customerStateCode: resolved.customerStateCode,

      shippingName: sameAsBilling ? resolved.customerName : shippingName || resolved.customerName,
      shippingAddress: sameAsBilling
        ? resolved.customerAddress
        : shippingAddress || resolved.customerAddress,
      shippingMobile: sameAsBilling
        ? resolved.customerMobile
        : shippingMobile || resolved.customerMobile,
      shippingGst: sameAsBilling ? resolved.customerGst : shippingGst || 'Unregistered',
      shippingPan: sameAsBilling ? resolved.customerPan : shippingPan || '',
      shippingState: sameAsBilling ? resolved.customerState : shippingState || 'Uttar Pradesh',
      shippingStateCode: sameAsBilling ? resolved.customerStateCode : shippingStateCode || '09',

      placeOfSupply: placeOfSupply || `${resolved.customerStateCode}-${resolved.customerState}`,
      reverseCharge: reverseCharge || 'No',
      grNo: grNo || '',
      transportName: transportName || 'By Road (Direct Dispatch)',
      vehicleNo: vehicleNo || '',
      station: station || 'Site Destination',
      ewayBillNo: ewayBillNo.trim(),

      projectId: selectedProjectId || '',
      projectType: resolved.projectType,
      date: invoiceDate,
      dueDate,
      items,
      subtotal,
      cgstTotal,
      sgstTotal,
      taxTotal,
      discountTotal,
      grandTotal,
      advancePaid,
      remainingBalance,
      paymentMode,
      paymentStatus: (remainingBalance <= 0
        ? 'Paid'
        : advancePaid > 0
        ? 'Partial'
        : 'Pending') as 'Paid' | 'Partial' | 'Pending',
      notes: notes || '',
    };

    if (editingInvoiceId) {
      updateInvoice(editingInvoiceId, invoicePayload);
    } else {
      addInvoice(invoicePayload);
    }

    setModalOpen(false);
    setEditingInvoiceId(null);
  };

  const handleExportInvoicesExcel = () => {
    if (invoices.length === 0) {
      setNoticeBanner({
        type: 'warning',
        text: 'No invoices available to export.',
      });
      return;
    }

    const headers = [
      'Invoice Number',
      'Customer Name',
      'Mobile',
      'Customer GSTIN',
      'Date',
      'Due Date',
      'Payment Status',
      'Subtotal (₹)',
      'Tax Total (₹)',
      'Discount (₹)',
      'Grand Total (₹)',
      'Advance Paid (₹)',
      'Remaining Balance (₹)',
      'Payment Mode',
      'Notes',
    ];

    const rows = invoices.map((inv) => [
      `"${inv.invoiceNumber || ''}"`,
      `"${inv.customerName || ''}"`,
      `"${inv.customerMobile || ''}"`,
      `"${inv.customerGst || ''}"`,
      `"${inv.date || ''}"`,
      `"${inv.dueDate || ''}"`,
      `"${inv.paymentStatus || ''}"`,
      inv.subtotal || 0,
      inv.taxTotal || 0,
      inv.discountTotal || 0,
      inv.grandTotal || 0,
      inv.advancePaid || 0,
      inv.remainingBalance || 0,
      `"${inv.paymentMode || ''}"`,
      `"${(inv.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `UPSW_Billing_Invoices_Export_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      inv.customerName.toLowerCase().includes(search.toLowerCase()) ||
      inv.customerMobile.includes(search);

    const matchesStatus = statusFilter === 'ALL' || inv.paymentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalBilled = invoices.reduce((s, inv) => s + (Number(inv.grandTotal) || 0), 0);
  const totalPending = invoices.reduce((s, inv) => s + (Number(inv.remainingBalance) || 0), 0);
  const paidCount = invoices.filter((inv) => inv.paymentStatus === 'Paid').length;

  return (
    <div className="space-y-6">
      <PageHeader
        section="Sales"
        title="Billing & Tax Invoices"
        subtitle="Generate A4 GST compliant invoices with company letterhead, serial numbers & UPI QR code"
        actions={
          <>
            <button onClick={handleExportInvoicesExcel} className={corpSecondaryBtnClass}>
              <Download className="w-4 h-4 text-[#748096] dark:text-[#A2ABC0]" />
              <span>Export CSV</span>
            </button>
            <button onClick={openCreateModal} className={corpPrimaryBtnClass}>
              <Plus className="w-4 h-4" />
              <span>Create GST Invoice</span>
            </button>
          </>
        }
      />

      {noticeBanner && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 px-4 py-3 rounded-2xl border backdrop-blur-md text-xs ${
            noticeBanner.type === 'error'
              ? 'bg-[#FDECEE]/95 dark:bg-[#F07882]/15 border-[#D14D58]/30 text-[#C43E4A] dark:text-[#F07882]'
              : 'bg-[#FEF5E4]/95 dark:bg-[#E8B054]/15 border-[#C98218]/30 text-[#A96A0E] dark:text-[#E8B054]'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed font-medium">{noticeBanner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setNoticeBanner(null)}
            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            aria-label="Dismiss message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          label="Total Invoiced Value"
          value={`₹${totalBilled.toLocaleString('en-IN')}`}
          subtext={`${invoices.length} GST invoices`}
          icon={<Receipt className="w-4 h-4" />}
          tone="indigo"
        />
        <KpiCard
          label="Pending Balance"
          value={`₹${totalPending.toLocaleString('en-IN')}`}
          subtext="Receivable across open bills"
          icon={<Clock className="w-4 h-4" />}
          tone="warning"
        />
        <KpiCard
          label="Paid Invoices"
          value={paidCount}
          subtext="Settled & audit-locked"
          icon={<CheckCircle2 className="w-4 h-4" />}
          tone="success"
        />
      </div>

      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search invoice #, customer name, mobile..."
      >
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
          {['ALL', 'Paid', 'Partial', 'Pending'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#6575D8] dark:bg-[#929FFF] text-white dark:text-[#141824] font-semibold shadow-[0_2px_10px_rgba(101,117,216,0.25)]'
                  : 'bg-white/80 dark:bg-[#1A2030] text-[#748096] dark:text-[#A2ABC0] border border-[#20283A]/10 dark:border-white/10 hover:text-[#20283A] dark:hover:text-[#F2F4FA] hover:bg-[#E9EAFE]/50 dark:hover:bg-[#242C3E]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </FilterBar>

      {/* Desktop Invoices Table */}
      <div className={`hidden md:block ${corpTableWrapClass}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className={corpTableHeadClass}>
                <th className="px-4 py-3">Invoice #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date / Due</th>
                <th className="px-4 py-3 text-right">Grand Total</th>
                <th className="px-4 py-3 text-right">Advance</th>
                <th className="px-4 py-3 text-right">Balance</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Print & Actions</th>
              </tr>
            </thead>
            <tbody className="text-[#20283A] dark:text-[#F2F4FA]">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <EmptyState
                      icon={<FileText className="w-5 h-5" />}
                      title="No invoices generated yet"
                      description='Click "Create GST Invoice" to issue your first tax invoice.'
                    />
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const isLocked =
                    (inv.paymentStatus === 'Paid' && (Number(inv.remainingBalance) || 0) <= 0) ||
                    inv.isLocked;
                  return (
                    <tr key={inv.id} className={corpTableRowClass}>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[#5262C4] dark:text-[#929FFF] whitespace-nowrap">
                        {inv.invoiceNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                          {inv.customerName}
                        </p>
                        <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] tabular-nums">
                          {inv.customerMobile}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-[#748096] dark:text-[#A2ABC0] tabular-nums whitespace-nowrap">
                        <p>{inv.date}</p>
                        <p className="text-[11px] opacity-80">Due: {inv.dueDate}</p>
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold tabular-nums whitespace-nowrap">
                        ₹{inv.grandTotal.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-[#278269] dark:text-[#70C6B8] tabular-nums whitespace-nowrap">
                        ₹{inv.advancePaid.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-[#C43E4A] dark:text-[#F07882] tabular-nums whitespace-nowrap">
                        ₹{inv.remainingBalance.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {isLocked ? (
                          <StatusBadge variant="success">
                            <Lock className="w-3 h-3" />
                            <span>Paid &amp; Locked</span>
                          </StatusBadge>
                        ) : (
                          <StatusBadge>{inv.paymentStatus}</StatusBadge>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => triggerPrint('invoice', inv)}
                            className={`${corpPrimaryBtnClass} px-3 py-1.5 text-[11px]`}
                            title="Print or Download PDF"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Print A4</span>
                          </button>
                          {isLocked ? (
                            <span
                              className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] opacity-60 cursor-not-allowed inline-flex items-center justify-center"
                              title="Invoice is fully PAID and locked. To modify or delete, reverse payment in Accounting first."
                            >
                              <Lock className="w-4 h-4" />
                            </span>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditModal(inv)}
                                className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#6575D8] dark:hover:text-[#929FFF] hover:bg-[#E9EAFE]/70 dark:hover:bg-[#929FFF]/15 border border-transparent hover:border-[#6575D8]/20 dark:hover:border-[#929FFF]/25 transition-colors cursor-pointer"
                                title="Edit Invoice"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTargetInvoice(inv)}
                                className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#C43E4A] dark:hover:text-[#F07882] hover:bg-[#D14D58]/10 border border-transparent hover:border-[#D14D58]/25 transition-colors cursor-pointer"
                                title="Delete Invoice"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Invoice Cards */}
      <div className="md:hidden space-y-3">
        {filteredInvoices.length === 0 ? (
          <div className={corpCardClass}>
            <EmptyState
              icon={<FileText className="w-5 h-5" />}
              title="No invoices generated yet"
              compact
            />
          </div>
        ) : (
          filteredInvoices.map((inv) => {
            const isLocked =
              (inv.paymentStatus === 'Paid' && (Number(inv.remainingBalance) || 0) <= 0) ||
              inv.isLocked;
            return (
              <div key={inv.id} className={`${corpCardClass} p-4 space-y-3`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-semibold text-[#5262C4] dark:text-[#929FFF]">
                      {inv.invoiceNumber}
                    </p>
                    <p className="font-semibold text-sm text-[#20283A] dark:text-[#F2F4FA] mt-0.5">
                      {inv.customerName}
                    </p>
                    <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] tabular-nums">
                      {inv.date} &middot; Due {inv.dueDate}
                    </p>
                  </div>
                  {isLocked ? (
                    <StatusBadge variant="success">
                      <Lock className="w-3 h-3" />
                      <span>Paid</span>
                    </StatusBadge>
                  ) : (
                    <StatusBadge>{inv.paymentStatus}</StatusBadge>
                  )}
                </div>

                <div className={`grid grid-cols-3 gap-2 p-2.5 ${corpSubtleClass} text-xs`}>
                  <div>
                    <p className="text-[10px] text-[#748096] dark:text-[#A2ABC0]">Total</p>
                    <p className="font-semibold tabular-nums text-[#20283A] dark:text-[#F2F4FA]">
                      ₹{inv.grandTotal.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#748096] dark:text-[#A2ABC0]">Advance</p>
                    <p className="font-semibold tabular-nums text-[#278269] dark:text-[#70C6B8]">
                      ₹{inv.advancePaid.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#748096] dark:text-[#A2ABC0]">Balance</p>
                    <p className="font-semibold tabular-nums text-[#C43E4A] dark:text-[#F07882]">
                      ₹{inv.remainingBalance.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => triggerPrint('invoice', inv)}
                    className={`${corpPrimaryBtnClass} px-3 py-1.5 text-xs`}
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print A4</span>
                  </button>
                  {!isLocked && (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditModal(inv)}
                        className={`${corpSecondaryBtnClass} px-2.5 py-1.5 text-xs`}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTargetInvoice(inv)}
                        className="p-1.5 rounded-xl border border-[#D14D58]/25 text-[#C43E4A] dark:text-[#F07882] hover:bg-[#D14D58]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* CREATE / EDIT INVOICE MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#141824]/60 backdrop-blur-sm overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-6xl bg-[#FFFFFF] dark:bg-[#242C3E] rounded-2xl shadow-[0_24px_60px_rgba(32,40,58,0.28)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)] border border-[#20283A]/10 dark:border-white/12 overflow-hidden my-2 sm:my-4 max-h-[94vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#20283A]/8 dark:border-white/10 bg-[#F3F5F9]/90 dark:bg-[#1A2030] shrink-0">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-[#20283A] dark:text-[#F2F4FA] flex flex-wrap items-center gap-2">
                  <span>{editingInvoiceId ? 'Edit GST Tax Invoice' : 'Create Modern Tax Invoice'}</span>
                  <StatusBadge variant="indigo">GST EPC Compliant</StatusBadge>
                </h3>
                <p className="text-xs text-[#748096] dark:text-[#A2ABC0] mt-0.5">
                  Auto calculates subtotal, CGST/SGST %, discount & remaining balance
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl text-[#748096] dark:text-[#A2ABC0] hover:text-[#20283A] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-[#2E3850] cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form & Scrollable Content */}
            <form
              onSubmit={handleCreateInvoiceSubmit}
              className="flex flex-col flex-1 min-h-0 overflow-hidden"
            >
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 text-xs">
                {/* Top Details: Customer (Saved or Direct/New) & Invoice Meta */}
                <div className={`p-4 sm:p-5 ${corpSubtleClass} space-y-4`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#20283A]/10 dark:border-white/10">
                    <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-xs sm:text-sm flex items-center gap-2">
                      {customerMode === 'direct' ? (
                        <UserPlus className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
                      ) : (
                        <Users className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
                      )}
                      <span>Billed To (Customer Details)</span>
                    </span>

                    <div className="inline-flex rounded-xl p-0.5 bg-[#E9EDF5] dark:bg-[#1A2030] border border-[#20283A]/10 dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => {
                          setCustomerMode('saved');
                          setModalNotice(null);
                          if (!selectedCustomerId && customers.length > 0) {
                            setSelectedCustomerId(customers[0].id);
                          }
                        }}
                        className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                          customerMode === 'saved'
                            ? 'bg-[#FFFFFF] dark:bg-[#242C3E] text-[#5262C4] dark:text-[#929FFF] shadow-sm'
                            : 'text-[#748096] dark:text-[#A2ABC0] hover:text-[#20283A] dark:hover:text-[#F2F4FA]'
                        }`}
                      >
                        Saved Customer
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomerMode('direct');
                          setModalNotice(null);
                        }}
                        className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                          customerMode === 'direct'
                            ? 'bg-[#6575D8] dark:bg-[#929FFF] text-white dark:text-[#141824] shadow-sm'
                            : 'text-[#748096] dark:text-[#A2ABC0] hover:text-[#20283A] dark:hover:text-[#F2F4FA]'
                        }`}
                      >
                        Direct / New
                      </button>
                    </div>
                  </div>

                  {modalNotice && (
                    <div
                      className={`px-3 py-2 rounded-xl border text-[11px] font-medium flex items-center gap-2 ${
                        modalNotice.type === 'success'
                          ? 'bg-[#E3F3F0] dark:bg-[#70C6B8]/15 border-[#278269]/25 text-[#278269] dark:text-[#70C6B8]'
                          : 'bg-[#FDECEE] dark:bg-[#F07882]/15 border-[#D14D58]/30 text-[#C43E4A] dark:text-[#F07882]'
                      }`}
                    >
                      {modalNotice.type === 'success' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{modalNotice.text}</span>
                    </div>
                  )}

                  {customerMode === 'saved' ? (
                    customers.length > 0 ? (
                      <div>
                        <label className={corpLabelClass}>Select Saved Customer (Billed To) *</label>
                        <select
                          value={selectedCustomerId}
                          onChange={(e) => setSelectedCustomerId(e.target.value)}
                          className={corpSelectClass}
                        >
                          {customers.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} {c.mobile ? `(${c.mobile})` : ''}
                              {c.district || c.address ? ` - ${c.district || c.address}` : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-[#FFFFFF] dark:bg-[#242C3E] border border-[#20283A]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[#748096] dark:text-[#A2ABC0]">
                          No saved customers yet. You can generate this invoice directly without saving first.
                        </span>
                        <button
                          type="button"
                          onClick={() => setCustomerMode('direct')}
                          className={`${corpPrimaryBtnClass} px-3 py-1.5 text-[11px]`}
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Enter Directly</span>
                        </button>
                      </div>
                    )
                  ) : (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="sm:col-span-2">
                          <label className={corpLabelClass}>Customer / Firm Name *</label>
                          <input
                            type="text"
                            required
                            value={directName}
                            onChange={(e) => setDirectName(e.target.value)}
                            placeholder="Enter customer or company name"
                            className={corpInputClass}
                          />
                        </div>
                        <div>
                          <label className={corpLabelClass}>Mobile Number</label>
                          <input
                            type="text"
                            value={directMobile}
                            onChange={(e) => setDirectMobile(e.target.value)}
                            placeholder="e.g. 9876543210"
                            className={`${corpInputClass} font-mono`}
                          />
                        </div>
                        <div>
                          <label className={corpLabelClass}>Project Type</label>
                          <select
                            value={directProjectType}
                            onChange={(e) => setDirectProjectType(e.target.value as ProjectType)}
                            className={corpSelectClass}
                          >
                            <option value="Residential">Residential</option>
                            <option value="Commercial">Commercial</option>
                            <option value="Industrial">Industrial</option>
                            <option value="Government">Government</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="sm:col-span-2">
                          <label className={corpLabelClass}>Billing Address / Village / City</label>
                          <input
                            type="text"
                            value={directAddress}
                            onChange={(e) => setDirectAddress(e.target.value)}
                            placeholder="Full billing address"
                            className={corpInputClass}
                          />
                        </div>
                        <div>
                          <label className={corpLabelClass}>GSTIN (Optional)</label>
                          <input
                            type="text"
                            value={directGst}
                            onChange={(e) => setDirectGst(e.target.value)}
                            placeholder="Unregistered if blank"
                            className={`${corpInputClass} font-mono uppercase`}
                          />
                        </div>
                        <div>
                          <label className={corpLabelClass}>PAN (Optional)</label>
                          <input
                            type="text"
                            value={directPan}
                            onChange={(e) => setDirectPan(e.target.value)}
                            placeholder="ABCDE1234F"
                            className={`${corpInputClass} font-mono uppercase`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                        <div>
                          <label className={corpLabelClass}>State</label>
                          <input
                            type="text"
                            value={directState}
                            onChange={(e) => setDirectState(e.target.value)}
                            placeholder="Uttar Pradesh"
                            className={corpInputClass}
                          />
                        </div>
                        <div>
                          <label className={corpLabelClass}>State Code</label>
                          <input
                            type="text"
                            value={directStateCode}
                            onChange={(e) => setDirectStateCode(e.target.value)}
                            placeholder="09"
                            className={`${corpInputClass} font-mono`}
                          />
                        </div>
                        <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 py-1.5">
                          <label className="flex items-center gap-2 cursor-pointer text-[11px] sm:text-xs font-medium text-[#20283A] dark:text-[#F2F4FA]">
                            <input
                              type="checkbox"
                              checked={saveCustomerOnSubmit}
                              onChange={(e) => setSaveCustomerOnSubmit(e.target.checked)}
                              className="w-4 h-4 rounded accent-[#6575D8] dark:accent-[#929FFF] cursor-pointer"
                            />
                            <span>Also save this customer to Customers list</span>
                          </label>
                          <button
                            type="button"
                            disabled={savingCustomer}
                            onClick={handleSaveDirectCustomerNow}
                            className={`${corpSecondaryBtnClass} px-3 py-1.5 text-[11px]`}
                          >
                            <UserPlus className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />
                            <span>{savingCustomer ? 'Saving...' : 'Save Customer Now'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-[#20283A]/10 dark:border-white/10">
                    <div>
                      <label className={corpLabelClass}>Invoice Date</label>
                      <input
                        type="date"
                        value={invoiceDate}
                        onChange={(e) => setInvoiceDate(e.target.value)}
                        className={corpInputClass}
                      />
                    </div>

                    <div>
                      <label className={corpLabelClass}>Payment Due Date</label>
                      <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className={corpInputClass}
                      />
                    </div>

                    <div>
                      <label className={corpLabelClass}>Place of Supply</label>
                      <input
                        type="text"
                        value={placeOfSupply}
                        onChange={(e) => setPlaceOfSupply(e.target.value)}
                        placeholder="e.g. 09-Uttar Pradesh"
                        className={corpInputClass}
                      />
                    </div>

                    <div>
                      <label className={corpLabelClass}>Reverse Charge</label>
                      <select
                        value={reverseCharge}
                        onChange={(e) => setReverseCharge(e.target.value)}
                        className={corpSelectClass}
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>

                    <div>
                      <label className={corpLabelClass}>GR / RR / DC No.</label>
                      <input
                        type="text"
                        value={grNo}
                        onChange={(e) => setGrNo(e.target.value)}
                        placeholder="e.g. GR-9821"
                        className={`${corpInputClass} font-mono`}
                      />
                    </div>

                    <div>
                      <label className={corpLabelClass}>Vehicle Number</label>
                      <input
                        type="text"
                        value={vehicleNo}
                        onChange={(e) => setVehicleNo(e.target.value)}
                        placeholder="e.g. UP 62 AB 9988"
                        className={`${corpInputClass} font-mono uppercase`}
                      />
                    </div>

                    <div>
                      <label className={corpLabelClass}>E-Way Bill No.</label>
                      <input
                        type="text"
                        value={ewayBillNo}
                        onChange={(e) => setEwayBillNo(e.target.value)}
                        placeholder="e.g. 1234 5678 9012"
                        className={`${corpInputClass} font-mono`}
                      />
                    </div>
                  </div>
                </div>

                {/* Shipped To (Consignee) Details Toggle */}
                <div className={`p-4 sm:p-5 ${corpSubtleClass} space-y-3.5`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-xs sm:text-sm flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
                      <span>Consignee / Shipped To Details</span>
                    </span>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[#748096] dark:text-[#A2ABC0]">
                      <input
                        type="checkbox"
                        checked={sameAsBilling}
                        onChange={(e) => setSameAsBilling(e.target.checked)}
                        className="w-4 h-4 rounded accent-[#6575D8] dark:accent-[#929FFF] cursor-pointer"
                      />
                      <span>Same as Billed To (Customer Details)</span>
                    </label>
                  </div>

                  {!sameAsBilling && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-3 border-t border-[#20283A]/10 dark:border-white/10">
                      <div>
                        <label className={corpLabelClass}>Consignee Name</label>
                        <input
                          type="text"
                          value={shippingName}
                          onChange={(e) => setShippingName(e.target.value)}
                          placeholder="Recipient / Site Contact Name"
                          className={corpInputClass}
                        />
                      </div>
                      <div>
                        <label className={corpLabelClass}>Consignee Mobile</label>
                        <input
                          type="text"
                          value={shippingMobile}
                          onChange={(e) => setShippingMobile(e.target.value)}
                          placeholder="Phone Number"
                          className={corpInputClass}
                        />
                      </div>
                      <div>
                        <label className={corpLabelClass}>Consignee GSTIN / PAN</label>
                        <input
                          type="text"
                          value={shippingGst}
                          onChange={(e) => setShippingGst(e.target.value)}
                          placeholder="GSTIN or Unregistered"
                          className={`${corpInputClass} font-mono uppercase`}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={corpLabelClass}>Delivery / Site Address</label>
                        <input
                          type="text"
                          value={shippingAddress}
                          onChange={(e) => setShippingAddress(e.target.value)}
                          placeholder="Full delivery location address"
                          className={corpInputClass}
                        />
                      </div>
                      <div>
                        <label className={corpLabelClass}>State & State Code</label>
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={shippingState}
                            onChange={(e) => setShippingState(e.target.value)}
                            placeholder="Uttar Pradesh"
                            className={`${corpInputClass} col-span-2`}
                          />
                          <input
                            type="text"
                            value={shippingStateCode}
                            onChange={(e) => setShippingStateCode(e.target.value)}
                            placeholder="09"
                            className={`${corpInputClass} col-span-1 text-center font-mono`}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Dynamic Items Table */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-sm sm:text-base">
                        Invoice Line Items &amp; GST Rates
                      </h4>
                      <p className="text-xs text-[#748096] dark:text-[#A2ABC0] mt-0.5">
                        Line items are automatically synchronized and calculated in real-time
                      </p>
                    </div>
                  </div>

                  <datalist id="billing-inventory-products">
                    {products.map((p) => (
                      <option
                        key={p.id}
                        value={`${p.productName || p.name} (${p.make || 'UBSW'})`}
                      >
                        HSN: {p.hsnCode || '8541'} | Rate: ₹{p.salePrice} | Unit: {p.unit || 'Nos'}
                      </option>
                    ))}
                  </datalist>

                  <div className="space-y-4">
                    {items.map((item, idx) => (
                      <div
                        key={item.id}
                        id={`invoice-item-card-${idx}`}
                        className={`p-4 sm:p-5 ${corpSubtleClass} space-y-4`}
                      >
                        {/* SKU Quick Select Bar */}
                        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3 pb-3 border-b border-[#20283A]/10 dark:border-white/10">
                          <div className="flex items-center gap-2 shrink-0 order-1">
                            <StatusBadge variant="indigo">
                              <Layers className="w-3 h-3" />
                              <span>ITEM #{idx + 1}</span>
                            </StatusBadge>
                          </div>

                          <div className="w-full sm:w-auto sm:flex-1 sm:min-w-[200px] order-3 sm:order-2">
                            <SearchableInventorySelect
                              id={`item-inventory-select-${idx}`}
                              products={products}
                              selectedItemName={item.name}
                              onSelect={(productId) => handleSelectProductForItem(item.id, productId)}
                            />
                          </div>

                          <button
                            type="button"
                            id={`remove-item-btn-${idx}`}
                            onClick={() => handleRemoveItem(item.id)}
                            className="flex items-center gap-1.5 text-xs font-medium text-[#C43E4A] dark:text-[#F07882] hover:underline whitespace-nowrap shrink-0 cursor-pointer p-1 order-2 sm:order-3"
                            title="Delete this item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Item</span>
                          </button>
                        </div>

                        {/* Item Fields */}
                        <div className="flex flex-wrap items-end gap-3">
                          <div className="flex-1 min-w-[220px]">
                            <label className={corpLabelClass}>
                              Description of Goods / Services *
                            </label>
                            <input
                              type="text"
                              list="billing-inventory-products"
                              value={item.name}
                              onChange={(e) => handleItemChange(item.id, 'name', e.target.value)}
                              placeholder="Item name & brand"
                              title={item.name}
                              className={`${corpInputClass} h-10`}
                            />
                          </div>

                          <div className="w-24 sm:w-28 shrink-0">
                            <label className={`${corpLabelClass} text-center`}>HSN/SAC</label>
                            <input
                              type="text"
                              value={item.hsnCode || '8541'}
                              onChange={(e) => handleItemChange(item.id, 'hsnCode', e.target.value)}
                              placeholder="8541"
                              className={`${corpInputClass} h-10 text-center font-mono`}
                            />
                          </div>

                          <div className="w-16 shrink-0">
                            <label className={`${corpLabelClass} text-center`}>Qty</label>
                            <input
                              type="number"
                              min={1}
                              value={item.quantity}
                              onChange={(e) =>
                                handleItemChange(item.id, 'quantity', e.target.value)
                              }
                              className={`${corpInputClass} h-10 text-center font-semibold tabular-nums`}
                            />
                          </div>

                          <div className="w-16 shrink-0">
                            <label className={`${corpLabelClass} text-center`}>Unit</label>
                            <input
                              type="text"
                              value={item.unit}
                              onChange={(e) => handleItemChange(item.id, 'unit', e.target.value)}
                              className={`${corpInputClass} h-10 text-center`}
                            />
                          </div>

                          <div className="w-28 sm:w-32 shrink-0">
                            <label className={corpLabelClass}>Rate (₹)</label>
                            <input
                              type="number"
                              step="0.01"
                              value={cleanRate(item.rate)}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val === '') {
                                  handleItemChange(item.id, 'rate', '');
                                } else {
                                  const num = parseFloat(val);
                                  handleItemChange(
                                    item.id,
                                    'rate',
                                    isNaN(num) ? 0 : Math.round((num + Number.EPSILON) * 100) / 100
                                  );
                                }
                              }}
                              placeholder="0.00"
                              className={`${corpInputClass} h-10 text-right font-mono font-semibold tabular-nums`}
                            />
                          </div>

                          <div className="w-20 sm:w-24 shrink-0">
                            <label className={`${corpLabelClass} text-center`}>GST %</label>
                            <select
                              value={item.gstPercent}
                              onChange={(e) =>
                                handleItemChange(item.id, 'gstPercent', e.target.value)
                              }
                              className={`${corpSelectClass} h-10 text-center font-semibold`}
                            >
                              <option value={0}>0%</option>
                              <option value={5}>5%</option>
                              <option value={12}>12%</option>
                              <option value={18}>18%</option>
                              <option value={28}>28%</option>
                            </select>
                          </div>

                          <div className="w-32 sm:w-36 shrink-0">
                            <label className={`${corpLabelClass} text-right`}>Total (₹)</label>
                            <div
                              id={`invoice-item-total-${idx}`}
                              className="w-full h-10 px-3 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#242C3E] border border-[#6575D8]/30 dark:border-[#929FFF]/35 text-[#5262C4] dark:text-[#929FFF] font-semibold font-mono text-xs sm:text-sm text-right whitespace-nowrap flex items-center justify-end select-all tabular-nums"
                              title={`Total: ₹${(Number(item.total) || 0).toLocaleString('en-IN', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}`}
                            >
                              ₹
                              {(Number(item.total) || 0).toLocaleString('en-IN', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Product Serial Number(s) */}
                        <div className="pt-2.5 border-t border-[#20283A]/10 dark:border-white/10">
                          <div className="flex items-center justify-between mb-1.5 gap-2">
                            <label className="text-[11px] font-semibold text-[#748096] dark:text-[#A2ABC0] tracking-wider uppercase">
                              Serial Number(s)
                            </label>
                            <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                              Single or multiple (comma / line break separated)
                            </span>
                          </div>
                          <textarea
                            rows={1}
                            value={item.serialNumbers || ''}
                            onChange={(e) =>
                              handleItemChange(item.id, 'serialNumbers', e.target.value)
                            }
                            placeholder="e.g. SN001234, SN001235, SN001236"
                            className={`${corpInputClass} font-mono placeholder:font-sans min-h-[38px] resize-y`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Easy-access Add Item button positioned right below the items list */}
                  <div className="pt-1 flex justify-center sm:justify-end">
                    <button
                      type="button"
                      id="add-invoice-item-btn"
                      onClick={() => handleAddItem()}
                      className={`${corpPrimaryBtnClass} w-full sm:w-auto justify-center px-5 py-2.5`}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Item</span>
                    </button>
                  </div>
                </div>

                {/* Total Summary Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-[#20283A]/10 dark:border-white/10">
                  <div className="space-y-4">
                    <div>
                      <label className={corpLabelClass}>Payment Mode</label>
                      <select
                        value={paymentMode}
                        onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                        className={corpSelectClass}
                      >
                        <option value="Cash">Cash</option>
                        <option value="UPI">UPI / Digital QR</option>
                        <option value="Bank Transfer">NEFT / RTGS / Bank Transfer</option>
                        <option value="Cheque">Cheque</option>
                      </select>
                    </div>

                    <div>
                      <label className={corpLabelClass}>Advance Received (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={advancePaid === 0 ? '' : advancePaid}
                        onChange={(e) =>
                          setAdvancePaid(e.target.value === '' ? 0 : Number(e.target.value))
                        }
                        placeholder="0.00"
                        className={`${corpInputClass} font-mono font-semibold tabular-nums`}
                      />
                    </div>

                    <div>
                      <label className={corpLabelClass}>Invoice Notes / Terms</label>
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Delivery terms, warranty details, payment conditions, etc."
                        className={`${corpInputClass} resize-y min-h-[60px]`}
                      />
                    </div>
                  </div>

                  <div className={`p-5 ${corpSubtleClass} space-y-2.5 text-xs sm:text-sm`}>
                    <div className="flex justify-between items-center text-[#748096] dark:text-[#A2ABC0]">
                      <span>Taxable Value (Subtotal)</span>
                      <span className="font-semibold font-mono text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                        ₹
                        {subtotal.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[#748096] dark:text-[#A2ABC0]">
                      <span>CGST Amount</span>
                      <span className="font-mono text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                        ₹
                        {cgstTotal.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[#748096] dark:text-[#A2ABC0]">
                      <span>SGST Amount</span>
                      <span className="font-mono text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                        ₹
                        {sgstTotal.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[#748096] dark:text-[#A2ABC0] font-medium border-t border-[#20283A]/10 dark:border-white/10 pt-2">
                      <span>Total GST</span>
                      <span className="font-mono text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                        ₹
                        {taxTotal.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between items-center font-semibold text-sm sm:text-base text-[#20283A] dark:text-[#F2F4FA] pt-2.5 border-t border-[#20283A]/10 dark:border-white/10">
                      <span>Invoice Grand Total</span>
                      <span className="text-[#6575D8] dark:text-[#929FFF] font-mono text-base sm:text-lg tabular-nums">
                        ₹
                        {grandTotal.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between items-center font-semibold text-[#278269] dark:text-[#70C6B8] pt-1">
                      <span>Advance Received</span>
                      <span className="font-mono tabular-nums">
                        ₹
                        {advancePaid.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between items-center font-semibold text-sm sm:text-base text-[#C43E4A] dark:text-[#F07882] pt-2 border-t border-[#20283A]/10 dark:border-white/10">
                      <span>Balance Amount Due</span>
                      <span className="font-mono text-base sm:text-lg tabular-nums">
                        ₹
                        {remainingBalance.toLocaleString('en-IN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky Bottom Actions Bar */}
              <div className="px-5 sm:px-6 py-3.5 border-t border-[#20283A]/8 dark:border-white/10 bg-[#F3F5F9]/95 dark:bg-[#1A2030] flex flex-wrap items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setModalNotice(null);
                    const resolved = resolveCustomerForInvoice();
                    if (!resolved) return;
                    const previewInv: Invoice = {
                      id: 'preview-' + Date.now(),
                      invoiceNumber: `${companySettings.invoicePrefix || 'UB-INV-'}PREVIEW`,
                      customerId: resolved.customerId,
                      customerName: resolved.customerName,
                      customerMobile: resolved.customerMobile,
                      customerAddress: resolved.customerAddress,
                      customerGst: resolved.customerGst,
                      customerPan: resolved.customerPan,
                      customerState: resolved.customerState,
                      customerStateCode: resolved.customerStateCode,
                      shippingName: sameAsBilling
                        ? resolved.customerName
                        : shippingName || resolved.customerName,
                      shippingAddress: sameAsBilling
                        ? resolved.customerAddress
                        : shippingAddress || resolved.customerAddress,
                      shippingMobile: sameAsBilling
                        ? resolved.customerMobile
                        : shippingMobile || resolved.customerMobile,
                      shippingGst: sameAsBilling
                        ? resolved.customerGst
                        : shippingGst || 'Unregistered',
                      shippingPan: sameAsBilling ? resolved.customerPan : shippingPan,
                      shippingState: sameAsBilling ? resolved.customerState : shippingState,
                      shippingStateCode: sameAsBilling
                        ? resolved.customerStateCode
                        : shippingStateCode,
                      placeOfSupply:
                        placeOfSupply || `${resolved.customerStateCode}-${resolved.customerState}`,
                      reverseCharge: reverseCharge || 'No',
                      grNo,
                      transportName,
                      vehicleNo,
                      station,
                      ewayBillNo: ewayBillNo.trim(),
                      projectType: resolved.projectType,
                      date: invoiceDate,
                      dueDate,
                      items,
                      subtotal,
                      cgstTotal,
                      sgstTotal,
                      taxTotal,
                      discountTotal,
                      grandTotal,
                      advancePaid,
                      remainingBalance,
                      paymentMode,
                      paymentStatus:
                        remainingBalance <= 0
                          ? 'Paid'
                          : advancePaid > 0
                          ? 'Partial'
                          : 'Pending',
                      notes,
                    };
                    triggerPrint('invoice', previewInv);
                  }}
                  className={corpSecondaryBtnClass}
                >
                  <Eye className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
                  <span>Preview Single A4 Invoice</span>
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className={corpSecondaryBtnClass}
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={savingCustomer} className={corpPrimaryBtnClass}>
                    {savingCustomer
                      ? 'Saving...'
                      : saveCustomerOnSubmit && customerMode === 'direct'
                      ? 'Save Customer & Invoice'
                      : 'Save & Generate Invoice'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE INVOICE CONFIRMATION MODAL */}
      <Modal
        isOpen={!!deleteTargetInvoice}
        onClose={() => setDeleteTargetInvoice(null)}
        title="Delete GST Invoice"
        subtitle="This action permanently removes the invoice"
        maxWidthClass="max-w-md"
      >
        {deleteTargetInvoice && (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-[#D14D58]/10 text-[#C43E4A] dark:text-[#F07882] shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
                Are you sure you want to delete invoice{' '}
                <strong className="font-mono text-[#5262C4] dark:text-[#929FFF]">
                  {deleteTargetInvoice.invoiceNumber}
                </strong>{' '}
                for customer{' '}
                <strong className="text-[#20283A] dark:text-[#F2F4FA]">
                  {deleteTargetInvoice.customerName}
                </strong>
                ?
              </p>
            </div>
            <div className="pt-2 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTargetInvoice(null)}
                className={corpSecondaryBtnClass}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteInvoice(deleteTargetInvoice.id);
                  setDeleteTargetInvoice(null);
                }}
                className={corpDangerBtnClass}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
