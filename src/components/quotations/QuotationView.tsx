import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Plus,
  ArrowRight,
  Printer,
  Trash2,
  Edit2,
  Eye,
  Download,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  FileText,
  Layers,
  Copy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Quotation, QuotationItem, SystemType, ProjectType } from '../../types';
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

export const QuotationView: React.FC = () => {
  const {
    quotations,
    customers,
    products,
    addQuotation,
    updateQuotation,
    deleteQuotation,
    convertQuotationToInvoice,
    triggerPrint,
    exportToCSV,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);

  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [capacityKW, setCapacityKW] = useState(10);
  const [systemType, setSystemType] = useState<SystemType>('On Grid');
  const [projectType, setProjectType] = useState<ProjectType>('Residential');
  const [validityDays, setValidityDays] = useState(15);
  const [status, setStatus] = useState<'Draft' | 'Sent' | 'Approved' | 'Converted'>('Sent');
  const [terms, setTerms] = useState(
    '1. 50% Advance with PO. 2. 40% on material delivery. 3. 10% post net metering commissioning.'
  );

  const [formItems, setFormItems] = useState<Omit<QuotationItem, 'id'>[]>([
    {
      description: 'Waaree 540W Mono PERC Solar Panels',
      qty: 20,
      unit: 'Nos',
      rate: 12000,
      amount: 240000,
      serialNumbers: '',
    },
    {
      description: 'Growatt 10kW On-Grid Inverter',
      qty: 1,
      unit: 'Set',
      rate: 75000,
      amount: 75000,
      serialNumbers: '',
    },
    {
      description: 'HDG High Structure & Cable Kit',
      qty: 1,
      unit: 'Lot',
      rate: 45000,
      amount: 45000,
      serialNumbers: '',
    },
  ]);

  const estimatedCost = formItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const taxAmount = Math.round(estimatedCost * 0.12);
  const grandTotal = estimatedCost + taxAmount;

  const handleAddItemRow = (product?: (typeof products)[0]) => {
    if (product) {
      const rate =
        product.salePrice || Math.round(product.purchasePrice * (1 + (product.margin ?? 10) / 100));
      setFormItems([
        ...formItems,
        {
          description: `${product.productName || product.name} (${product.make || 'UBSW'})`,
          qty: 1,
          unit: product.unit || 'Nos',
          rate: rate,
          amount: rate,
          serialNumbers: '',
        },
      ]);
    } else {
      setFormItems([
        ...formItems,
        { description: '', qty: 1, unit: 'Nos', rate: 0, amount: 0, serialNumbers: '' },
      ]);
    }
  };

  const handleSelectProductForItem = (index: number, productId: string) => {
    const p = products.find((prod) => prod.id === productId);
    if (!p) return;
    const rate = p.salePrice || Math.round(p.purchasePrice * (1 + (p.margin ?? 10) / 100));
    const qty = formItems[index]?.qty || 1;
    const updated = [...formItems];
    updated[index] = {
      ...updated[index],
      description: `${p.productName || p.name} (${p.make || 'UBSW'})`,
      name: p.productName || p.name,
      brand: p.make || p.brand,
      model: p.model,
      hsnCode: p.hsnCode || '85044090',
      unit: p.unit || 'Nos',
      rate: rate,
      amount: Math.round(qty * rate),
      taxRate: p.gstPercent || 12,
    };
    setFormItems(updated);
  };

  const handleRemoveItemRow = (index: number) => {
    if (formItems.length === 1) return;
    setFormItems(formItems.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: keyof Omit<QuotationItem, 'id'>, value: any) => {
    const updated = [...formItems];
    const current = { ...updated[index], [field]: value };

    if (field === 'description') {
      const match = products.find(
        (p) =>
          p.productName?.toLowerCase() === String(value).toLowerCase() ||
          `${p.productName} (${p.make})`.toLowerCase() === String(value).toLowerCase()
      );
      if (match) {
        current.rate =
          match.salePrice || Math.round(match.purchasePrice * (1 + (match.margin ?? 10) / 100));
        current.unit = match.unit || current.unit || 'Nos';
      }
    }

    if (field === 'qty' || field === 'rate' || field === 'description') {
      const q = field === 'qty' ? Number(value) : current.qty;
      const r = field === 'rate' ? Number(value) : current.rate;
      current.amount = Math.round((Number(q) || 0) * (Number(r) || 0));
    }

    updated[index] = current;
    setFormItems(updated);
  };

  const openCreateModal = () => {
    if (customers.length > 0) setSelectedCustomerId(customers[0].id);
    setCapacityKW(10);
    setSystemType('On Grid');
    setProjectType('Residential');
    setValidityDays(15);
    setStatus('Sent');
    setTerms(
      '1. 50% Advance with PO. 2. 40% on material delivery. 3. 10% post net metering commissioning.'
    );
    setFormItems([
      {
        description: 'Waaree 540W Mono PERC Solar Panels',
        qty: 20,
        unit: 'Nos',
        rate: 12000,
        amount: 240000,
        serialNumbers: '',
      },
      {
        description: 'Growatt 10kW On-Grid Inverter',
        qty: 1,
        unit: 'Set',
        rate: 75000,
        amount: 75000,
        serialNumbers: '',
      },
      {
        description: 'HDG High Structure & Cable Kit',
        qty: 1,
        unit: 'Lot',
        rate: 45000,
        amount: 45000,
        serialNumbers: '',
      },
    ]);
    setAddModalOpen(true);
  };

  const openEditModal = (q: Quotation) => {
    setSelectedQuotation(q);
    setSelectedCustomerId(q.customerId);
    setCapacityKW(q.capacityKW);
    setSystemType(q.systemType);
    setProjectType(q.projectType);
    setValidityDays(q.validityDays || 15);
    setStatus(q.status);
    setTerms(q.termsAndConditions || '');
    setFormItems(
      q.items.map((it) => ({
        description: it.description,
        qty: it.qty,
        unit: it.unit,
        rate: it.rate,
        amount: it.amount,
        serialNumbers: it.serialNumbers || '',
        name: it.name,
        brand: it.brand,
        model: it.model,
        hsnCode: it.hsnCode,
        taxRate: it.taxRate,
      }))
    );
    setEditModalOpen(true);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === selectedCustomerId);
    if (!cust) {
      showToast('Please select a valid customer', 'error');
      return;
    }

    const newQ = addQuotation({
      customerId: cust.id,
      customerName: cust.name,
      customerEmail: cust.email || 'customer@gmail.com',
      customerMobile: cust.mobile,
      customerAddress: (cust as any).address || (cust as any).village || 'Jaunpur, Uttar Pradesh',
      customerState: (cust as any).state || 'Uttar Pradesh',
      customerStateCode: (cust as any).stateCode || '09',
      customerGstin: (cust as any).gstNumber || '',
      shippingName: cust.name,
      shippingAddress: (cust as any).address || (cust as any).village || 'Jaunpur, Uttar Pradesh',
      shippingMobile: cust.mobile,
      shippingState: (cust as any).state || 'Uttar Pradesh',
      shippingStateCode: (cust as any).stateCode || '09',
      shippingGstin: (cust as any).gstNumber || '',
      placeOfSupply: '09-Uttar Pradesh',
      reverseCharge: 'No',
      delivery: 'By Road (Direct Dispatch)',
      paymentTerms: '50% Advance, 40% on Delivery, 10% on Commissioning',
      installation: 'Included (as per scope)',
      warranty: 'As per manufacturer / OEM guidelines',
      projectType,
      systemType,
      capacityKW,
      items: formItems.map((it, idx) => ({ id: String(idx + 1), ...it })),
      estimatedCost,
      taxAmount,
      grandTotal,
      validityDays,
      validUntil: new Date(Date.now() + validityDays * 86400000).toISOString().split('T')[0],
      termsAndConditions: terms,
      status,
    });

    setAddModalOpen(false);
    showToast(`Quotation ${newQ.quoteNumber} created successfully!`, 'success');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuotation) return;

    const cust = customers.find((c) => c.id === selectedCustomerId) || {
      name: selectedQuotation.customerName,
      mobile: selectedQuotation.customerMobile,
      email: selectedQuotation.customerEmail,
    };

    updateQuotation(selectedQuotation.id, {
      customerId: selectedCustomerId,
      customerName: cust.name,
      customerMobile: cust.mobile,
      customerEmail: cust.email || selectedQuotation.customerEmail,
      customerAddress:
        (cust as any).address || selectedQuotation.customerAddress || 'Jaunpur, Uttar Pradesh',
      customerState: (cust as any).state || selectedQuotation.customerState || 'Uttar Pradesh',
      customerStateCode: (cust as any).stateCode || selectedQuotation.customerStateCode || '09',
      customerGstin: (cust as any).gstNumber || selectedQuotation.customerGstin || '',
      shippingName: cust.name || selectedQuotation.shippingName,
      shippingAddress:
        (cust as any).address || selectedQuotation.shippingAddress || 'Jaunpur, Uttar Pradesh',
      shippingMobile: cust.mobile || selectedQuotation.shippingMobile,
      shippingState: (cust as any).state || selectedQuotation.shippingState || 'Uttar Pradesh',
      shippingStateCode: (cust as any).stateCode || selectedQuotation.shippingStateCode || '09',
      shippingGstin: (cust as any).gstNumber || selectedQuotation.shippingGstin || '',
      projectType,
      systemType,
      capacityKW,
      items: formItems.map((it, idx) => ({ id: String(idx + 1), ...it })),
      estimatedCost,
      taxAmount,
      grandTotal,
      validityDays,
      validUntil: new Date(Date.now() + validityDays * 86400000).toISOString().split('T')[0],
      termsAndConditions: terms,
      status,
    });

    setEditModalOpen(false);
    showToast(`Quotation ${selectedQuotation.quoteNumber} updated successfully!`, 'success');
  };

  const handleDeleteConfirm = () => {
    if (!selectedQuotation) return;
    deleteQuotation(selectedQuotation.id);
    setDeleteModalOpen(false);
    showToast(`Quotation ${selectedQuotation.quoteNumber} deleted successfully.`, 'info');
  };

  const handleConvert = (q: Quotation) => {
    const inv = convertQuotationToInvoice(q.id);
    if (inv) {
      showToast(`Quotation converted to Invoice ${inv.invoiceNumber}!`, 'success');
    } else {
      showToast('Failed to convert quotation.', 'error');
    }
  };

  const handleExportCSV = () => {
    const exportRows = quotations.map((q) => ({
      'Quotation ID': q.quoteNumber,
      Date: q.createdAt,
      'Customer Name': q.customerName,
      'Contact Number': q.customerMobile,
      'Capacity (KW)': `${q.capacityKW} KW`,
      'System Type': q.systemType,
      'Items Count': q.items.length,
      'Estimated Cost (₹)': q.estimatedCost,
      'Tax Amount (₹)': q.taxAmount,
      'Grand Total (₹)': q.grandTotal,
      Status: q.status,
      'Valid Until': q.validUntil,
    }));
    exportToCSV('Solar_Quotations_Report', exportRows);
    showToast('Exported quotations to CSV', 'success');
  };

  const filteredQuotations = quotations.filter((q) => {
    const matchesSearch =
      q.quoteNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.customerMobile.includes(searchTerm) ||
      q.items.some((i) => i.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredQuotations.length / itemsPerPage) || 1;
  const paginatedQuotations = filteredQuotations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalValuation = quotations.reduce((acc, q) => acc + q.grandTotal, 0);
  const convertedCount = quotations.filter((q) => q.status === 'Converted').length;
  const pendingCount = quotations.filter((q) => q.status === 'Sent' || q.status === 'Draft').length;

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-[0_12px_32px_rgba(32,40,58,0.18)] backdrop-blur-md flex items-center gap-2.5 border text-xs font-semibold ${
            toastType === 'success'
              ? 'bg-[#278269] border-[#55AFA5]/40 text-white'
              : toastType === 'error'
              ? 'bg-[#D14D58] border-[#F07882]/40 text-white'
              : 'bg-[#20283A] dark:bg-[#242C3E] border-white/15 text-[#F2F4FA]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <PageHeader
        section="Sales"
        title="Solar Quotation Management"
        subtitle="Generate, customize, track, and convert solar system estimates into GST invoices"
        actions={
          <>
            <button onClick={handleExportCSV} className={corpSecondaryBtnClass}>
              <Download className="w-4 h-4 text-[#748096] dark:text-[#A2ABC0]" />
              <span>Export CSV</span>
            </button>
            <button onClick={openCreateModal} className={corpPrimaryBtnClass}>
              <Plus className="w-4 h-4" />
              <span>Create New Quotation</span>
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Quotations"
          value={quotations.length}
          subtext="Lifetime quotes generated"
          icon={<FileSpreadsheet className="w-4 h-4" />}
          tone="indigo"
        />
        <KpiCard
          label="Pending / Sent"
          value={pendingCount}
          subtext="Awaiting customer approval"
          icon={<Clock className="w-4 h-4" />}
          tone="warning"
        />
        <KpiCard
          label="Converted to Invoice"
          value={convertedCount}
          subtext="Successfully closed orders"
          icon={<CheckCircle2 className="w-4 h-4" />}
          tone="success"
        />
        <KpiCard
          label="Total Quoted Value"
          value={`₹${totalValuation.toLocaleString('en-IN')}`}
          subtext="Combined estimates value"
          icon={<FileText className="w-4 h-4" />}
          tone="neutral"
        />
      </div>

      <FilterBar
        searchQuery={searchTerm}
        onSearchChange={(val) => {
          setSearchTerm(val);
          setCurrentPage(1);
        }}
        searchPlaceholder="Search Quote ID, Customer Name, Mobile..."
      >
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
          {['ALL', 'Draft', 'Sent', 'Approved', 'Converted'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setCurrentPage(1);
              }}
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

      {/* Desktop Table */}
      <div className={`hidden md:block ${corpTableWrapClass}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className={corpTableHeadClass}>
                <th className="px-4 py-3">Quotation ID</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Items Summary</th>
                <th className="px-4 py-3 text-center">System</th>
                <th className="px-4 py-3 text-right">Total Amount</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-[#20283A] dark:text-[#F2F4FA]">
              {paginatedQuotations.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <EmptyState
                      icon={<FileSpreadsheet className="w-5 h-5" />}
                      title="No quotations found"
                      description="Create a solar quotation or adjust your search filters."
                    />
                  </td>
                </tr>
              ) : (
                paginatedQuotations.map((q) => {
                  const firstItem = q.items[0]?.description || 'Solar System Package';
                  const extraItemsCount = q.items.length - 1;
                  return (
                    <tr key={q.id} className={corpTableRowClass}>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[#5262C4] dark:text-[#929FFF] whitespace-nowrap">
                        {q.quoteNumber}
                      </td>
                      <td className="px-4 py-3.5 text-[#748096] dark:text-[#A2ABC0] whitespace-nowrap tabular-nums">
                        {q.createdAt}
                      </td>
                      <td className="px-4 py-3.5 font-semibold whitespace-nowrap">
                        {q.customerName}
                      </td>
                      <td className="px-4 py-3.5 text-[#748096] dark:text-[#A2ABC0] font-mono whitespace-nowrap tabular-nums">
                        {q.customerMobile}
                      </td>
                      <td className="px-4 py-3.5 max-w-[210px] truncate text-[#748096] dark:text-[#A2ABC0]">
                        <span>{firstItem}</span>
                        {extraItemsCount > 0 && (
                          <span className="ml-1 text-[11px] text-[#6575D8] dark:text-[#929FFF] font-semibold">
                            +{extraItemsCount} more
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <StatusBadge variant="neutral">
                          {q.capacityKW} KW ({q.systemType})
                        </StatusBadge>
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold whitespace-nowrap text-sm tabular-nums">
                        ₹{q.grandTotal.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <StatusBadge>{q.status}</StatusBadge>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => triggerPrint('quotation', q)}
                            className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#6575D8] dark:hover:text-[#929FFF] hover:bg-[#E9EAFE]/70 dark:hover:bg-[#929FFF]/15 transition-colors cursor-pointer"
                            title="Preview / Print A4 Quotation"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const { id, quoteNumber, createdAt, ...rest } = q;
                              const newQ = addQuotation({
                                ...rest,
                                status: 'Draft',
                              });
                              showToast(`Quotation duplicated as ${newQ.quoteNumber}`, 'success');
                            }}
                            className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#6575D8] dark:hover:text-[#929FFF] hover:bg-[#E9EAFE]/70 dark:hover:bg-[#929FFF]/15 transition-colors cursor-pointer"
                            title="Duplicate Quotation"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => triggerPrint('quotation', q)}
                            className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#20283A] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-[#2E3850] transition-colors cursor-pointer"
                            title="Print Quotation"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(q)}
                            className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#6575D8] dark:hover:text-[#929FFF] hover:bg-[#E9EAFE]/70 dark:hover:bg-[#929FFF]/15 transition-colors cursor-pointer"
                            title="Edit Quotation"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          {q.status !== 'Converted' && (
                            <button
                              type="button"
                              onClick={() => handleConvert(q)}
                              className={`${corpPrimaryBtnClass} px-2.5 py-1 text-[11px]`}
                              title="Convert to Invoice"
                            >
                              <span>Convert</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedQuotation(q);
                              setDeleteModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#C43E4A] dark:hover:text-[#F07882] hover:bg-[#D14D58]/10 transition-colors cursor-pointer"
                            title="Delete Quotation"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-4 py-3 bg-[#F3F5F9]/80 dark:bg-[#1A2030]/80 border-t border-[#20283A]/8 dark:border-white/10 flex items-center justify-between text-xs">
            <span className="text-[#748096] dark:text-[#A2ABC0]">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
              {Math.min(currentPage * itemsPerPage, filteredQuotations.length)} of{' '}
              {filteredQuotations.length} quotations
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className={`${corpSecondaryBtnClass} p-1.5`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className={`${corpSecondaryBtnClass} p-1.5`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {paginatedQuotations.length === 0 ? (
          <div className={corpCardClass}>
            <EmptyState
              icon={<FileSpreadsheet className="w-5 h-5" />}
              title="No quotations found"
              compact
            />
          </div>
        ) : (
          paginatedQuotations.map((q) => (
            <div key={q.id} className={`${corpCardClass} p-4 space-y-3`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-semibold text-[#5262C4] dark:text-[#929FFF]">
                    {q.quoteNumber}
                  </p>
                  <p className="font-semibold text-sm text-[#20283A] dark:text-[#F2F4FA] mt-0.5">
                    {q.customerName}
                  </p>
                  <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                    {q.capacityKW} kW {q.systemType} &middot; {q.createdAt}
                  </p>
                </div>
                <StatusBadge>{q.status}</StatusBadge>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#20283A]/8 dark:border-white/10">
                <span className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                  ₹{q.grandTotal.toLocaleString('en-IN')}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => triggerPrint('quotation', q)}
                    className={`${corpSecondaryBtnClass} px-2.5 py-1.5 text-xs`}
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(q)}
                    className={`${corpSecondaryBtnClass} px-2.5 py-1.5 text-xs`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {q.status !== 'Converted' && (
                    <button
                      type="button"
                      onClick={() => handleConvert(q)}
                      className={`${corpPrimaryBtnClass} px-2.5 py-1.5 text-xs`}
                    >
                      Convert
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* VIEW DETAILS MODAL */}
      <Modal
        isOpen={viewModalOpen && !!selectedQuotation}
        onClose={() => setViewModalOpen(false)}
        title={`Quotation Details - ${selectedQuotation?.customerName || ''}`}
        subtitle={selectedQuotation?.quoteNumber}
        maxWidthClass="max-w-2xl"
      >
        {selectedQuotation && (
          <div className="space-y-4 text-xs">
            <div className={`grid grid-cols-2 gap-4 p-4 ${corpSubtleClass}`}>
              <div>
                <p className="text-[#748096] dark:text-[#A2ABC0]">Customer Mobile</p>
                <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                  {selectedQuotation.customerMobile}
                </p>
                <p className="text-[#748096] dark:text-[#A2ABC0] mt-2">Email</p>
                <p className="font-medium text-[#20283A] dark:text-[#F2F4FA]">
                  {selectedQuotation.customerEmail}
                </p>
              </div>
              <div>
                <p className="text-[#748096] dark:text-[#A2ABC0]">Plant System</p>
                <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                  {selectedQuotation.capacityKW} KW {selectedQuotation.systemType} (
                  {selectedQuotation.projectType})
                </p>
                <p className="text-[#748096] dark:text-[#A2ABC0] mt-2">Valid Until</p>
                <p className="font-semibold text-[#6575D8] dark:text-[#929FFF]">
                  {selectedQuotation.validUntil}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                Line Items Breakdown
              </h4>
              <div className="bg-[#FFFFFF] dark:bg-[#242C3E] border border-[#20283A]/10 dark:border-white/10 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className={corpTableHeadClass}>
                      <th className="p-3">Description</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3 text-right">Rate (₹)</th>
                      <th className="p-3 text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#20283A]/6 dark:divide-white/8">
                    {selectedQuotation.items.map((it, idx) => (
                      <tr key={idx}>
                        <td className="p-3 font-medium text-[#20283A] dark:text-[#F2F4FA]">
                          {it.description}
                        </td>
                        <td className="p-3 text-center text-[#748096] dark:text-[#A2ABC0]">
                          {it.qty} {it.unit}
                        </td>
                        <td className="p-3 text-right text-[#748096] dark:text-[#A2ABC0] tabular-nums">
                          ₹{it.rate.toLocaleString('en-IN')}
                        </td>
                        <td className="p-3 text-right font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                          ₹{it.amount.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className={`p-4 ${corpSubtleClass} space-y-2 text-xs`}>
              <div className="flex justify-between text-[#748096] dark:text-[#A2ABC0]">
                <span>Subtotal Material Cost</span>
                <span className="font-mono text-[#20283A] dark:text-[#F2F4FA] font-semibold tabular-nums">
                  ₹{selectedQuotation.estimatedCost.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-[#748096] dark:text-[#A2ABC0]">
                <span>GST Tax (12%)</span>
                <span className="font-mono text-[#20283A] dark:text-[#F2F4FA] font-semibold tabular-nums">
                  ₹{selectedQuotation.taxAmount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-[#20283A] dark:text-[#F2F4FA] text-sm pt-2 border-t border-[#20283A]/10 dark:border-white/10">
                <span>Grand Total</span>
                <span className="text-[#6575D8] dark:text-[#929FFF] text-base font-mono tabular-nums">
                  ₹{selectedQuotation.grandTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {selectedQuotation.termsAndConditions && (
              <div>
                <h4 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] mb-1">
                  Terms &amp; Conditions
                </h4>
                <p className={`p-3 ${corpSubtleClass} text-[#748096] dark:text-[#A2ABC0] leading-relaxed whitespace-pre-line`}>
                  {selectedQuotation.termsAndConditions}
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-[#20283A]/10 dark:border-white/10 flex flex-wrap justify-between items-center gap-2">
              <button
                type="button"
                onClick={() => triggerPrint('quotation', selectedQuotation)}
                className={corpSecondaryBtnClass}
              >
                <Printer className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
                <span>Print A4 Quote</span>
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setViewModalOpen(false)}
                  className={corpSecondaryBtnClass}
                >
                  Close
                </button>
                {selectedQuotation.status !== 'Converted' && (
                  <button
                    type="button"
                    onClick={() => {
                      handleConvert(selectedQuotation);
                      setViewModalOpen(false);
                    }}
                    className={corpPrimaryBtnClass}
                  >
                    <span>Convert to Invoice</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* CREATE / EDIT MODAL */}
      <Modal
        isOpen={addModalOpen || editModalOpen}
        onClose={() => {
          setAddModalOpen(false);
          setEditModalOpen(false);
        }}
        title={
          addModalOpen
            ? 'Create Solar System Quotation'
            : `Edit Quotation ${selectedQuotation?.quoteNumber}`
        }
        subtitle="Select customer, system capacity, inventory line items, and quotation validity"
        maxWidthClass="max-w-3xl"
      >
        <form
          onSubmit={addModalOpen ? handleCreateSubmit : handleEditSubmit}
          className="space-y-4 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className={corpLabelClass}>Select Customer *</label>
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className={corpSelectClass}
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.mobile}) - {c.projectType}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={corpLabelClass}>Plant Capacity (KW)</label>
              <input
                type="number"
                min={1}
                required
                value={capacityKW}
                onChange={(e) => setCapacityKW(Number(e.target.value))}
                className={`${corpInputClass} font-semibold tabular-nums`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={corpLabelClass}>System Type</label>
              <select
                value={systemType}
                onChange={(e) => setSystemType(e.target.value as SystemType)}
                className={corpSelectClass}
              >
                <option value="On Grid">On Grid</option>
                <option value="Off Grid">Off Grid</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className={corpLabelClass}>Validity (Days)</label>
              <input
                type="number"
                value={validityDays}
                onChange={(e) => setValidityDays(Number(e.target.value))}
                className={`${corpInputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Quotation Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className={corpSelectClass}
              >
                <option value="Draft">Draft</option>
                <option value="Sent">Sent</option>
                <option value="Approved">Approved</option>
                <option value="Converted">Converted</option>
              </select>
            </div>
          </div>

          {/* Line Items Builder */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-sm">
                Line Items &amp; Materials
              </h4>
              <button
                type="button"
                onClick={() => handleAddItemRow()}
                className={corpPrimaryBtnClass}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            <datalist id="quotation-inventory-products">
              {products.map((p) => (
                <option
                  key={p.id}
                  value={`${p.productName || p.name} (${p.make || 'UBSW'})`}
                >
                  Rate: ₹{p.salePrice} | Unit: {p.unit || 'Nos'} | Stock: {p.stock}
                </option>
              ))}
            </datalist>

            <div className="space-y-3">
              {formItems.map((item, idx) => (
                <div key={idx} className={`p-3.5 ${corpSubtleClass} space-y-3`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#20283A]/10 dark:border-white/10">
                    <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#748096] dark:text-[#A2ABC0] flex items-center gap-1 shrink-0">
                        <Layers className="w-3 h-3 text-[#6575D8] dark:text-[#929FFF]" />
                        <span>Product:</span>
                      </span>
                      <select
                        className={`${corpSelectClass} py-1.5 text-xs flex-1 max-w-sm`}
                        onChange={(e) => handleSelectProductForItem(idx, e.target.value)}
                        defaultValue=""
                      >
                        <option value="" disabled>
                          -- Choose Inventory Item (Auto-fills Rate) --
                        </option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            [{p.category}] {p.productName || p.name} ({p.make}) • Sale: ₹
                            {p.salePrice?.toLocaleString('en-IN')} (Stock: {p.stock})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">Unit:</span>
                      <input
                        type="text"
                        placeholder="Unit"
                        value={item.unit || 'Nos'}
                        onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                        className={`${corpInputClass} w-16 py-1 text-center text-xs`}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveItemRow(idx)}
                        className="p-1.5 text-[#C43E4A] dark:text-[#F07882] hover:bg-[#D14D58]/10 rounded-lg transition-colors cursor-pointer"
                        title="Delete Item Row"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-2.5 items-center">
                    <div className="col-span-12 sm:col-span-5">
                      <label className={corpLabelClass}>Item Description / Model *</label>
                      <input
                        type="text"
                        required
                        list="quotation-inventory-products"
                        placeholder="Type to search or enter description"
                        value={item.description}
                        onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                        className={corpInputClass}
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <label className={corpLabelClass}>Quantity</label>
                      <input
                        type="number"
                        min={1}
                        required
                        placeholder="Qty"
                        value={item.qty}
                        onChange={(e) => handleItemChange(idx, 'qty', Number(e.target.value))}
                        className={`${corpInputClass} text-center font-semibold tabular-nums`}
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <label className={corpLabelClass}>Rate (₹)</label>
                      <input
                        type="number"
                        required
                        placeholder="Rate (₹)"
                        value={item.rate}
                        onChange={(e) => handleItemChange(idx, 'rate', Number(e.target.value))}
                        className={`${corpInputClass} text-right font-mono font-semibold tabular-nums`}
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-3 text-right">
                      <label className={`${corpLabelClass} text-right`}>Line Amount</label>
                      <div className="px-3 py-2 rounded-xl bg-[#FFFFFF] dark:bg-[#242C3E] border border-[#6575D8]/30 dark:border-[#929FFF]/35 font-semibold text-[#5262C4] dark:text-[#929FFF] text-xs text-right tabular-nums">
                        ₹{item.amount?.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#20283A]/10 dark:border-white/10">
                    <div className="flex items-center justify-between mb-1 gap-2">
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
                      onChange={(e) => handleItemChange(idx, 'serialNumbers', e.target.value)}
                      placeholder="e.g. SN001234, SN001235, SN001236"
                      className={`${corpInputClass} font-mono placeholder:font-sans min-h-[38px] resize-y`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`p-4 ${corpSubtleClass} space-y-2`}>
            <div className="flex justify-between text-[#748096] dark:text-[#A2ABC0]">
              <span>Subtotal Material</span>
              <span className="font-mono text-[#20283A] dark:text-[#F2F4FA] font-semibold tabular-nums">
                ₹{estimatedCost.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between text-[#748096] dark:text-[#A2ABC0]">
              <span>Estimated Tax (12% GST)</span>
              <span className="font-mono text-[#20283A] dark:text-[#F2F4FA] font-semibold tabular-nums">
                ₹{taxAmount.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-[#20283A] dark:text-[#F2F4FA] text-sm pt-2 border-t border-[#20283A]/10 dark:border-white/10">
              <span>Calculated Grand Total</span>
              <span className="text-base text-[#6575D8] dark:text-[#929FFF] font-mono tabular-nums">
                ₹{grandTotal.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div>
            <label className={corpLabelClass}>Terms &amp; Conditions</label>
            <textarea
              rows={2}
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              className={corpInputClass}
            />
          </div>

          <div className="pt-4 border-t border-[#20283A]/10 dark:border-white/10 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                setAddModalOpen(false);
                setEditModalOpen(false);
              }}
              className={corpSecondaryBtnClass}
            >
              Cancel
            </button>
            <button type="submit" className={corpPrimaryBtnClass}>
              {addModalOpen ? 'Save Quotation' : 'Update Quotation'}
            </button>
          </div>
        </form>
      </Modal>

      {/* CONFIRMATION DELETE DIALOG */}
      <Modal
        isOpen={deleteModalOpen && !!selectedQuotation}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Quotation"
        subtitle="This action cannot be undone"
        maxWidthClass="max-w-md"
      >
        {selectedQuotation && (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-[#D14D58]/10 text-[#C43E4A] dark:text-[#F07882] shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
                Are you sure you want to delete quotation{' '}
                <strong className="font-mono text-[#5262C4] dark:text-[#929FFF]">
                  {selectedQuotation.quoteNumber}
                </strong>{' '}
                for customer{' '}
                <strong className="text-[#20283A] dark:text-[#F2F4FA]">
                  {selectedQuotation.customerName}
                </strong>
                ?
              </p>
            </div>

            <div className="pt-2 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className={corpSecondaryBtnClass}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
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
