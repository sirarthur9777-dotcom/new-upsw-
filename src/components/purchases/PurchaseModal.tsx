import React, { useState, useEffect, useMemo } from 'react';
import {
  ShoppingCart,
  Plus,
  Trash2,
  Building2,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  Package,
  UserPlus,
} from 'lucide-react';
import { useApp, formatINR } from '../../context/AppContext';
import { Purchase, PurchaseItem } from '../../types';
import { DistributorModal } from './DistributorModal';
import {
  Modal,
  corpSubtleClass,
  corpInputClass,
  corpSelectClass,
  corpLabelClass,
  corpPrimaryBtnClass,
  corpSecondaryBtnClass,
  corpTableWrapClass,
  corpTableHeadClass,
  corpTableRowClass,
} from '../ui';

interface PurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Purchase | null;
}

export const PurchaseModal: React.FC<PurchaseModalProps> = ({
  isOpen,
  onClose,
  initialData,
}) => {
  const {
    products,
    distributors,
    companySettings,
    addPurchase,
    updatePurchase,
    addDistributor,
  } = useApp();

  const [distributorId, setDistributorId] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [dueDate, setDueDate] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Net 30');

  const [items, setItems] = useState<PurchaseItem[]>([]);

  const [shippingCharges, setShippingCharges] = useState<number>(0);
  const [roundOff, setRoundOff] = useState<number>(0);
  const [notes, setNotes] = useState('');
  const [waybillNumber, setWaybillNumber] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [dispatchLocation, setDispatchLocation] = useState('');

  const [paymentStatus, setPaymentStatus] = useState<
    'Paid' | 'Partial' | 'Unpaid'
  >('Unpaid');
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [paymentMode, setPaymentMode] = useState<
    'Cash' | 'Bank Transfer' | 'Cheque' | 'UPI' | 'RTGS' | 'Credit'
  >('Bank Transfer');
  const [paymentReference, setPaymentReference] = useState('');

  const [status, setStatus] = useState<
    'Ordered' | 'Partial' | 'Received' | 'Pending' | 'Cancelled'
  >('Received');

  const [distributorModalOpen, setDistributorModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedDistributor = useMemo(() => {
    return distributors.find((d) => d.id === distributorId) || null;
  }, [distributors, distributorId]);

  const isIntraState = useMemo(() => {
    if (!selectedDistributor) return true;
    const companyState = (companySettings.state || 'Uttar Pradesh')
      .trim()
      .toLowerCase();
    const vendorState = (selectedDistributor.state || 'Uttar Pradesh')
      .trim()
      .toLowerCase();
    return companyState === vendorState;
  }, [companySettings.state, selectedDistributor]);

  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      setDistributorId(initialData.distributorId || '');
      setInvoiceNumber(initialData.invoiceNumber || '');
      setPurchaseDate(
        initialData.purchaseDate || new Date().toISOString().split('T')[0]
      );
      setDueDate(initialData.dueDate || '');
      setPaymentTerms(initialData.paymentTerms || 'Net 30');
      setItems(
        initialData.items ? JSON.parse(JSON.stringify(initialData.items)) : []
      );
      setShippingCharges(Number(initialData.shippingCharges) || 0);
      setRoundOff(Number(initialData.roundOff) || 0);
      setNotes(initialData.notes || '');
      setWaybillNumber(initialData.waybillNumber || '');
      setVehicleNumber(initialData.vehicleNumber || '');
      setDispatchLocation(initialData.dispatchLocation || '');
      setPaymentStatus(initialData.paymentStatus || 'Unpaid');
      setPaidAmount(Number(initialData.paidAmount) || 0);
      setPaymentMode(initialData.paymentMode || 'Bank Transfer');
      setPaymentReference(initialData.paymentReference || '');
      setStatus(initialData.status || 'Received');
    } else {
      setDistributorId('');
      setInvoiceNumber(`INV-PUR-${Date.now().toString().slice(-5)}`);
      setPurchaseDate(new Date().toISOString().split('T')[0]);
      setDueDate('');
      setPaymentTerms('Net 30');
      setShippingCharges(0);
      setRoundOff(0);
      setNotes('');
      setWaybillNumber('');
      setVehicleNumber('');
      setDispatchLocation('');
      setPaymentStatus('Unpaid');
      setPaidAmount(0);
      setPaymentMode('Bank Transfer');
      setPaymentReference('');
      setStatus('Received');

      const activeProducts = products.filter((p) => p.status === 'Active');
      if (activeProducts.length > 0) {
        const firstProd = activeProducts[0];
        const defaultGst = Number(firstProd.gstRate) || 18;
        const defaultRate = Number(firstProd.purchasePrice) || 0;
        const taxable = defaultRate * 1;
        const gstAmt = (taxable * defaultGst) / 100;
        const total = taxable + gstAmt;

        setItems([
          {
            id: `item-${Date.now()}-1`,
            productId: firstProd.id,
            productName: firstProd.name,
            make: firstProd.make,
            model: firstProd.model,
            category: firstProd.category,
            hsnCode: firstProd.hsnCode || '85414300',
            unit: firstProd.unit || 'Nos',
            orderedQuantity: 1,
            receivedQuantity: 1,
            unitPrice: defaultRate,
            discountPercent: 0,
            discountAmount: 0,
            taxableAmount: taxable,
            gstRate: defaultGst,
            cgstAmount: isIntraState ? gstAmt / 2 : 0,
            sgstAmount: isIntraState ? gstAmt / 2 : 0,
            igstAmount: !isIntraState ? gstAmt : 0,
            totalAmount: total,
            serialNumbers: [],
          },
        ]);
      } else {
        setItems([]);
      }
    }
    setError(null);
  }, [isOpen, initialData, products]);

  const calculateItemRow = (
    item: PurchaseItem,
    field: keyof PurchaseItem,
    value: any
  ): PurchaseItem => {
    const updated: any = { ...item, [field]: value };

    if (field === 'productId') {
      const prod = products.find((p) => p.id === value);
      if (prod) {
        updated.productName = prod.name;
        updated.make = prod.make;
        updated.model = prod.model;
        updated.category = prod.category;
        updated.hsnCode = prod.hsnCode || '85414300';
        updated.unit = prod.unit || 'Nos';
        updated.unitPrice = Number(prod.purchasePrice) || 0;
        updated.gstRate = Number(prod.gstRate) || 18;
      }
    }

    const orderedQty = Math.max(0, Number(updated.orderedQuantity) || 0);
    const unitPrice = Math.max(0, Number(updated.unitPrice) || 0);
    const discountPct = Math.max(0, Number(updated.discountPercent) || 0);
    const gstRate = Math.max(0, Number(updated.gstRate) || 0);

    const baseAmount = orderedQty * unitPrice;
    const discountAmt = (baseAmount * discountPct) / 100;
    const taxableAmt = Math.max(0, baseAmount - discountAmt);
    const gstTotal = (taxableAmt * gstRate) / 100;

    updated.discountAmount = Number(discountAmt.toFixed(2));
    updated.taxableAmount = Number(taxableAmt.toFixed(2));

    if (isIntraState) {
      updated.cgstAmount = Number((gstTotal / 2).toFixed(2));
      updated.sgstAmount = Number((gstTotal / 2).toFixed(2));
      updated.igstAmount = 0;
    } else {
      updated.cgstAmount = 0;
      updated.sgstAmount = 0;
      updated.igstAmount = Number(gstTotal.toFixed(2));
    }

    updated.totalAmount = Number((taxableAmt + gstTotal).toFixed(2));
    return updated;
  };

  const handleItemChange = (
    index: number,
    field: keyof PurchaseItem,
    value: any
  ) => {
    setItems((prev) => {
      const copy = [...prev];
      copy[index] = calculateItemRow(copy[index], field, value);
      return copy;
    });
  };

  const handleAddItem = () => {
    const activeProducts = products.filter((p) => p.status === 'Active');
    const prod = activeProducts[0] || products[0];
    if (!prod) return;

    const defaultGst = Number(prod.gstRate) || 18;
    const defaultRate = Number(prod.purchasePrice) || 0;
    const taxable = defaultRate * 1;
    const gstAmt = (taxable * defaultGst) / 100;

    const newItem: PurchaseItem = {
      id: `item-${Date.now()}-${items.length + 1}`,
      productId: prod.id,
      productName: prod.name,
      make: prod.make,
      model: prod.model,
      category: prod.category,
      hsnCode: prod.hsnCode || '85414300',
      unit: prod.unit || 'Nos',
      orderedQuantity: 1,
      receivedQuantity: 1,
      unitPrice: defaultRate,
      discountPercent: 0,
      discountAmount: 0,
      taxableAmount: taxable,
      gstRate: defaultGst,
      cgstAmount: isIntraState ? gstAmt / 2 : 0,
      sgstAmount: isIntraState ? gstAmt / 2 : 0,
      igstAmount: !isIntraState ? gstAmt : 0,
      totalAmount: taxable + gstAmt,
      serialNumbers: [],
    };

    setItems((prev) => [...prev, newItem]);
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + (Number(item.taxableAmount) || 0),
      0
    );
    const totalCGST = items.reduce(
      (sum, item) => sum + (Number(item.cgstAmount) || 0),
      0
    );
    const totalSGST = items.reduce(
      (sum, item) => sum + (Number(item.sgstAmount) || 0),
      0
    );
    const totalIGST = items.reduce(
      (sum, item) => sum + (Number(item.igstAmount) || 0),
      0
    );
    const totalTax = totalCGST + totalSGST + totalIGST;
    const totalDiscount = items.reduce(
      (sum, item) => sum + (Number(item.discountAmount) || 0),
      0
    );

    const calculatedGrand =
      subtotal +
      totalTax +
      Number(shippingCharges || 0) +
      Number(roundOff || 0);
    const due = Math.max(0, calculatedGrand - Number(paidAmount || 0));

    return {
      subtotal: Number(subtotal.toFixed(2)),
      totalCGST: Number(totalCGST.toFixed(2)),
      totalSGST: Number(totalSGST.toFixed(2)),
      totalIGST: Number(totalIGST.toFixed(2)),
      totalTax: Number(totalTax.toFixed(2)),
      totalDiscount: Number(totalDiscount.toFixed(2)),
      grandTotal: Number(calculatedGrand.toFixed(2)),
      dueAmount: Number(due.toFixed(2)),
    };
  }, [items, shippingCharges, roundOff, paidAmount]);

  const handlePaidAmountChange = (amt: number) => {
    setPaidAmount(amt);
    if (amt >= totals.grandTotal && totals.grandTotal > 0) {
      setPaymentStatus('Paid');
    } else if (amt > 0) {
      setPaymentStatus('Partial');
    } else {
      setPaymentStatus('Unpaid');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!distributorId) {
      setError('Please select a distributor/supplier');
      return;
    }
    if (items.length === 0) {
      setError('Please add at least one product line item to this purchase');
      return;
    }
    for (const item of items) {
      if (!item.productId) {
        setError('All line items must be mapped to an existing product');
        return;
      }
      if (item.orderedQuantity <= 0) {
        setError(
          `Quantity for ${item.productName || 'item'} must be greater than 0`
        );
        return;
      }
    }

    setIsSubmitting(true);
    setError(null);

    const purchasePayload: Omit<Purchase, 'id' | 'createdAt'> = {
      purchaseOrderNumber:
        initialData?.purchaseOrderNumber || `PO-${Date.now().toString().slice(-6)}`,
      invoiceNumber: invoiceNumber.trim(),
      distributorId,
      distributorName: selectedDistributor?.companyName || 'Supplier',
      distributorGst: selectedDistributor?.gstNumber || '',
      purchaseDate,
      dueDate: dueDate || purchaseDate,
      paymentTerms,
      items,
      subtotal: totals.subtotal,
      totalDiscount: totals.totalDiscount,
      totalTax: totals.totalTax,
      cgstTotal: totals.totalCGST,
      sgstTotal: totals.totalSGST,
      igstTotal: totals.totalIGST,
      shippingCharges: Number(shippingCharges) || 0,
      roundOff: Number(roundOff) || 0,
      grandTotal: totals.grandTotal,
      paidAmount: Number(paidAmount) || 0,
      dueAmount: totals.dueAmount,
      paymentStatus,
      paymentMode,
      paymentReference: paymentReference.trim(),
      status,
      waybillNumber: waybillNumber.trim(),
      vehicleNumber: vehicleNumber.trim(),
      dispatchLocation: dispatchLocation.trim(),
      notes: notes.trim(),
    };

    try {
      if (initialData) {
        await updatePurchase(initialData.id, purchasePayload);
      } else {
        await addPurchase(purchasePayload);
      }
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save purchase bill');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={
          initialData
            ? `Edit Purchase Bill (${initialData.id})`
            : 'New Product Purchase & GRN'
        }
        subtitle="Inward stock receiving & vendor billing directly linked to single-source Inventory"
        maxWidthClass="max-w-5xl"
        footer={
          <div className="w-full flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#748096] dark:text-[#A2ABC0]">
              <CheckCircle2 className="w-4 h-4 text-[#278269] dark:text-[#70C6B8]" />
              <span>Single-Source Inventory Integration Active</span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className={corpSecondaryBtnClass}
              >
                Cancel
              </button>
              <button
                type="submit"
                form="purchase-modal-form"
                disabled={isSubmitting}
                className={corpPrimaryBtnClass}
              >
                <ShoppingCart className="w-4 h-4" />
                <span>
                  {isSubmitting
                    ? 'Saving...'
                    : initialData
                    ? 'Update Purchase & Stock'
                    : 'Save Purchase & Inward Stock'}
                </span>
              </button>
            </div>
          </div>
        }
      >
        <form
          id="purchase-modal-form"
          onSubmit={handleSubmit}
          className="space-y-5 text-xs"
        >
          {error && (
            <div className="p-3 rounded-xl bg-[#D14D58]/10 border border-[#D14D58]/25 flex items-center gap-2.5 text-xs text-[#C43E4A] dark:text-[#F07882] font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Distributor & References */}
          <div className={`${corpSubtleClass} p-4 space-y-4`}>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA] uppercase tracking-wider flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
                <span>1. Distributor & Inward Document References</span>
              </h3>
              <button
                type="button"
                onClick={() => setDistributorModalOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#5262C4] dark:text-[#929FFF] hover:underline cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Add New Vendor</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={corpLabelClass}>Distributor / Supplier *</label>
                <select
                  required
                  value={distributorId}
                  onChange={(e) => setDistributorId(e.target.value)}
                  className={corpSelectClass}
                >
                  <option value="">-- Choose Distributor --</option>
                  {distributors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.companyName} ({d.city || 'UP'}{' '}
                      {d.gstNumber ? `• ${d.gstNumber}` : ''})
                    </option>
                  ))}
                </select>
                {selectedDistributor && (
                  <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] mt-1 flex items-center gap-1.5">
                    <span>
                      GSTIN: {selectedDistributor.gstNumber || 'Unregistered'}
                    </span>
                    <span>•</span>
                    <span
                      className={
                        isIntraState
                          ? 'text-[#278269] dark:text-[#70C6B8]'
                          : 'text-[#5262C4] dark:text-[#929FFF]'
                      }
                    >
                      {isIntraState
                        ? 'Intra-State (CGST+SGST)'
                        : 'Inter-State (IGST)'}
                    </span>
                  </p>
                )}
              </div>

              <div>
                <label className={corpLabelClass}>
                  Vendor Invoice / Bill No *
                </label>
                <input
                  type="text"
                  required
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  placeholder="e.g. WE-2026-9812"
                  className={`${corpInputClass} font-mono uppercase`}
                />
              </div>

              <div>
                <label className={corpLabelClass}>Bill / Purchase Date *</label>
                <input
                  type="date"
                  required
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  className={corpInputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className={corpLabelClass}>Payment Terms</label>
                <select
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  className={corpSelectClass}
                >
                  <option value="Immediate">Immediate / Advance</option>
                  <option value="Net 7">Net 7 Days</option>
                  <option value="Net 15">Net 15 Days</option>
                  <option value="Net 30">Net 30 Days</option>
                  <option value="Net 45">Net 45 Days</option>
                  <option value="Net 60">Net 60 Days</option>
                </select>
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
                <label className={corpLabelClass}>E-Waybill / LR No</label>
                <input
                  type="text"
                  value={waybillNumber}
                  onChange={(e) => setWaybillNumber(e.target.value)}
                  placeholder="e.g. 541298412091"
                  className={corpInputClass}
                />
              </div>

              <div>
                <label className={corpLabelClass}>Receiving Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className={corpSelectClass}
                >
                  <option value="Received">Goods Fully Received (GRN)</option>
                  <option value="Partial">Partial Stock Received</option>
                  <option value="Ordered">PO Dispatched (Pending Arrival)</option>
                  <option value="Pending">Draft / Awaiting Supplier</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Line Items */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA] uppercase tracking-wider flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
                  <span>2. Purchased Items & Stock Inward</span>
                </h3>
                <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                  Received quantities automatically add to inventory stock on saving
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddItem}
                className={corpPrimaryBtnClass}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Product Line</span>
              </button>
            </div>

            <div className={corpTableWrapClass}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className={corpTableHeadClass}>
                    <tr>
                      <th className="p-3 min-w-[220px]">Product / Equipment</th>
                      <th className="p-3 w-20 text-center">HSN</th>
                      <th className="p-3 w-24 text-right">Qty Ordered</th>
                      <th className="p-3 w-24 text-right">Qty Inward</th>
                      <th className="p-3 w-28 text-right">Unit Rate (₹)</th>
                      <th className="p-3 w-20 text-right">Disc %</th>
                      <th className="p-3 w-24 text-right">Taxable</th>
                      <th className="p-3 w-20 text-right">GST %</th>
                      <th className="p-3 w-28 text-right">Line Total</th>
                      <th className="p-3 w-10 text-center"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td
                          colSpan={10}
                          className="p-8 text-center text-[#748096] dark:text-[#A2ABC0]"
                        >
                          No items added yet. Click Add Product Line above.
                        </td>
                      </tr>
                    ) : (
                      items.map((item, idx) => {
                        const selectedProd = products.find(
                          (p) => p.id === item.productId
                        );
                        return (
                          <tr key={item.id || idx} className={corpTableRowClass}>
                            <td className="p-2.5">
                              <select
                                value={item.productId}
                                onChange={(e) =>
                                  handleItemChange(
                                    idx,
                                    'productId',
                                    e.target.value
                                  )
                                }
                                className={`${corpSelectClass} !py-1.5 text-xs`}
                              >
                                {products.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.name} [{p.category}] - Stock:{' '}
                                    {p.currentStock} {p.unit}
                                  </option>
                                ))}
                              </select>
                              {selectedProd && (
                                <div className="text-[10px] text-[#748096] dark:text-[#A2ABC0] mt-1">
                                  Make: {selectedProd.make || '-'} • Stock:{' '}
                                  {selectedProd.currentStock}{' '}
                                  {selectedProd.unit}
                                </div>
                              )}
                            </td>

                            <td className="p-2.5 text-center font-mono text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                              {item.hsnCode || '85414300'}
                            </td>

                            <td className="p-2.5">
                              <input
                                type="number"
                                min={1}
                                value={item.orderedQuantity}
                                onChange={(e) =>
                                  handleItemChange(
                                    idx,
                                    'orderedQuantity',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className={`${corpInputClass} !py-1 text-right text-xs font-semibold tabular-nums`}
                              />
                            </td>

                            <td className="p-2.5">
                              <input
                                type="number"
                                min={0}
                                max={item.orderedQuantity}
                                value={item.receivedQuantity}
                                onChange={(e) =>
                                  handleItemChange(
                                    idx,
                                    'receivedQuantity',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className={`${corpInputClass} !py-1 text-right text-xs font-semibold text-[#5262C4] dark:text-[#929FFF] tabular-nums`}
                              />
                            </td>

                            <td className="p-2.5">
                              <input
                                type="number"
                                step="0.01"
                                min={0}
                                value={item.unitPrice}
                                onChange={(e) =>
                                  handleItemChange(
                                    idx,
                                    'unitPrice',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className={`${corpInputClass} !py-1 text-right text-xs font-semibold tabular-nums`}
                              />
                            </td>

                            <td className="p-2.5">
                              <input
                                type="number"
                                step="0.1"
                                min={0}
                                max={100}
                                value={item.discountPercent || 0}
                                onChange={(e) =>
                                  handleItemChange(
                                    idx,
                                    'discountPercent',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className={`${corpInputClass} !py-1 text-right text-xs tabular-nums`}
                              />
                            </td>

                            <td className="p-2.5 text-right font-medium tabular-nums">
                              ₹
                              {(item.taxableAmount || 0).toLocaleString(
                                'en-IN',
                                { minimumFractionDigits: 2 }
                              )}
                            </td>

                            <td className="p-2.5">
                              <select
                                value={item.gstRate}
                                onChange={(e) =>
                                  handleItemChange(
                                    idx,
                                    'gstRate',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className={`${corpSelectClass} !py-1 !px-1.5 text-right text-xs`}
                              >
                                <option value={0}>0%</option>
                                <option value={5}>5%</option>
                                <option value={12}>12%</option>
                                <option value={18}>18%</option>
                                <option value={28}>28%</option>
                              </select>
                            </td>

                            <td className="p-2.5 text-right font-semibold tabular-nums">
                              ₹
                              {(item.totalAmount || 0).toLocaleString('en-IN', {
                                minimumFractionDigits: 2,
                              })}
                            </td>

                            <td className="p-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(idx)}
                                className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#C43E4A] dark:hover:text-[#F07882] hover:bg-[#D14D58]/10 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Section 3: Summary & Delivery */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="space-y-3.5">
              <div>
                <label className={corpLabelClass}>Dispatch & Delivery Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Received in 2 pallets at warehouse, barcodes verified."
                  className={corpInputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={corpLabelClass}>Vehicle / Truck No</label>
                  <input
                    type="text"
                    value={vehicleNumber}
                    onChange={(e) =>
                      setVehicleNumber(e.target.value.toUpperCase())
                    }
                    placeholder="UP 62 AB 1234"
                    className={`${corpInputClass} font-mono uppercase`}
                  />
                </div>
                <div>
                  <label className={corpLabelClass}>Dispatch Location</label>
                  <input
                    type="text"
                    value={dispatchLocation}
                    onChange={(e) => setDispatchLocation(e.target.value)}
                    placeholder="Noida Warehouse"
                    className={corpInputClass}
                  />
                </div>
              </div>
            </div>

            <div className={`${corpSubtleClass} p-4 space-y-2`}>
              <h4 className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA] uppercase tracking-wider pb-2 border-b border-[#20283A]/10 dark:border-white/10">
                Purchase Order Valuation Breakdown
              </h4>

              <div className="flex justify-between text-[#748096] dark:text-[#A2ABC0]">
                <span>Taxable Subtotal:</span>
                <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                  {formatINR(totals.subtotal)}
                </span>
              </div>

              {totals.totalDiscount > 0 && (
                <div className="flex justify-between text-[#278269] dark:text-[#70C6B8]">
                  <span>Trade Discount:</span>
                  <span className="tabular-nums">
                    -{formatINR(totals.totalDiscount)}
                  </span>
                </div>
              )}

              {isIntraState ? (
                <>
                  <div className="flex justify-between text-[#748096] dark:text-[#A2ABC0]">
                    <span>CGST:</span>
                    <span className="tabular-nums">
                      {formatINR(totals.totalCGST)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#748096] dark:text-[#A2ABC0]">
                    <span>SGST:</span>
                    <span className="tabular-nums">
                      {formatINR(totals.totalSGST)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-[#748096] dark:text-[#A2ABC0]">
                  <span>IGST (Inter-State):</span>
                  <span className="tabular-nums">
                    {formatINR(totals.totalIGST)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 pt-1">
                <span className="text-[#748096] dark:text-[#A2ABC0]">
                  Freight & Shipping (₹):
                </span>
                <input
                  type="number"
                  min={0}
                  value={shippingCharges}
                  onChange={(e) =>
                    setShippingCharges(parseFloat(e.target.value) || 0)
                  }
                  className={`${corpInputClass} !w-28 !py-1 text-right text-xs font-semibold tabular-nums`}
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[#748096] dark:text-[#A2ABC0]">
                  Round Off:
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={roundOff}
                  onChange={(e) => setRoundOff(parseFloat(e.target.value) || 0)}
                  className={`${corpInputClass} !w-28 !py-1 text-right text-xs tabular-nums`}
                />
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-[#20283A]/10 dark:border-white/10 text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                <span>Grand Total:</span>
                <span className="text-base text-[#5262C4] dark:text-[#929FFF] tabular-nums">
                  {formatINR(totals.grandTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Section 4: Settlement */}
          <div className={`${corpSubtleClass} p-4 space-y-4`}>
            <h3 className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA] uppercase tracking-wider flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#278269] dark:text-[#70C6B8]" />
              <span>4. Vendor Settlement & Payment Entry</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
              <div>
                <label className={corpLabelClass}>Payment Status</label>
                <select
                  value={paymentStatus}
                  onChange={(e) => {
                    const next = e.target.value as any;
                    setPaymentStatus(next);
                    if (next === 'Paid') setPaidAmount(totals.grandTotal);
                    if (next === 'Unpaid') setPaidAmount(0);
                  }}
                  className={corpSelectClass}
                >
                  <option value="Unpaid">Unpaid (Full Due)</option>
                  <option value="Partial">Partial Paid</option>
                  <option value="Paid">Fully Paid</option>
                </select>
              </div>

              <div>
                <label className={corpLabelClass}>Paid Amount (₹)</label>
                <input
                  type="number"
                  min={0}
                  max={totals.grandTotal}
                  value={paidAmount}
                  onChange={(e) =>
                    handlePaidAmountChange(parseFloat(e.target.value) || 0)
                  }
                  className={`${corpInputClass} font-semibold tabular-nums`}
                />
              </div>

              <div>
                <label className={corpLabelClass}>Payment Mode</label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value as any)}
                  className={corpSelectClass}
                >
                  <option value="Bank Transfer">Bank Transfer / NEFT</option>
                  <option value="RTGS">RTGS</option>
                  <option value="UPI">UPI / QR</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Cash">Cash</option>
                  <option value="Credit">Credit Ledger</option>
                </select>
              </div>

              <div>
                <label className={corpLabelClass}>Ref / UTR / Cheque No</label>
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="e.g. UTR-982104928"
                  className={`${corpInputClass} font-mono`}
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-[#FEF5E4]/85 dark:bg-[#E8B054]/12 border border-[#E5A435]/30 text-xs">
              <span className="font-semibold text-[#A96A0E] dark:text-[#E8B054]">
                Outstanding Balance to Distributor:
              </span>
              <span className="font-semibold text-[#A96A0E] dark:text-[#E8B054] text-sm tabular-nums">
                {formatINR(totals.dueAmount)}
              </span>
            </div>
          </div>
        </form>
      </Modal>

      <DistributorModal
        isOpen={distributorModalOpen}
        onClose={() => setDistributorModalOpen(false)}
        onSave={async (newDist) => {
          const created = await addDistributor(newDist);
          if (created?.id) {
            setDistributorId(created.id);
          }
        }}
      />
    </>
  );
};
