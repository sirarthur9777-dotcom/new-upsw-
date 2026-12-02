import React, { useState, useEffect, useMemo } from 'react';
import { RotateCcw, AlertCircle } from 'lucide-react';
import { useApp, formatINR } from '../../context/AppContext';
import { PurchaseReturn } from '../../types';
import {
  Modal,
  corpInputClass,
  corpSelectClass,
  corpLabelClass,
  corpDangerBtnClass,
  corpSecondaryBtnClass,
  corpSubtleClass,
} from '../ui';

interface PurchaseReturnModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: PurchaseReturn | null;
}

export const PurchaseReturnModal: React.FC<PurchaseReturnModalProps> = ({
  isOpen,
  onClose,
  initialData,
}) => {
  const {
    products,
    distributors,
    purchases,
    addPurchaseReturn,
    updatePurchaseReturn,
  } = useApp();

  const [purchaseId, setPurchaseId] = useState('');
  const [distributorId, setDistributorId] = useState('');
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState<number>(1);
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [returnReason, setReturnReason] = useState<
    | 'Damaged in Transit'
    | 'Defective'
    | 'Wrong Specification'
    | 'Excess Stock'
    | 'Warranty Replacement'
  >('Defective');
  const [returnDate, setReturnDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [debitNoteNumber, setDebitNoteNumber] = useState('');
  const [status, setStatus] = useState<
    'Pending' | 'Approved' | 'Refunded' | 'Replaced'
  >('Approved');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedProduct = useMemo(() => {
    return products.find((p) => p.id === productId) || null;
  }, [products, productId]);

  const selectedDistributor = useMemo(() => {
    return distributors.find((d) => d.id === distributorId) || null;
  }, [distributors, distributorId]);

  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      setPurchaseId(initialData.purchaseId || '');
      setDistributorId(initialData.distributorId || '');
      setProductId(initialData.productId || '');
      setQuantity(Number(initialData.quantity) || 1);
      setUnitPrice(Number(initialData.unitPrice) || 0);
      setReturnReason(initialData.returnReason || 'Defective');
      setReturnDate(
        initialData.returnDate || new Date().toISOString().split('T')[0]
      );
      setDebitNoteNumber(initialData.debitNoteNumber || '');
      setStatus(initialData.status || 'Approved');
      setNotes(initialData.notes || '');
    } else {
      setPurchaseId('');
      setDistributorId(distributors[0]?.id || '');
      const firstProd = products[0];
      setProductId(firstProd?.id || '');
      setQuantity(1);
      setUnitPrice(Number(firstProd?.purchasePrice) || 0);
      setReturnReason('Defective');
      setReturnDate(new Date().toISOString().split('T')[0]);
      setDebitNoteNumber(`DN-${Date.now().toString().slice(-6)}`);
      setStatus('Approved');
      setNotes('');
    }
    setError(null);
  }, [isOpen, initialData, products, distributors]);

  const handlePurchaseSelect = (pId: string) => {
    setPurchaseId(pId);
    const purchase = purchases.find((p) => p.id === pId);
    if (purchase) {
      if (purchase.distributorId) setDistributorId(purchase.distributorId);
      if (purchase.items && purchase.items.length > 0) {
        const firstItem = purchase.items[0];
        setProductId(firstItem.productId);
        setUnitPrice(firstItem.unitPrice);
        setQuantity(Math.min(1, firstItem.receivedQuantity || 1));
      }
    }
  };

  const handleProductSelect = (pId: string) => {
    setProductId(pId);
    const prod = products.find((p) => p.id === pId);
    if (prod) {
      setUnitPrice(Number(prod.purchasePrice) || 0);
    }
  };

  const returnAmount = Number((quantity * unitPrice).toFixed(2));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!distributorId) {
      setError('Please select a distributor');
      return;
    }
    if (!productId) {
      setError('Please select a product from inventory');
      return;
    }
    if (quantity <= 0) {
      setError('Return quantity must be greater than 0');
      return;
    }

    if (
      selectedProduct &&
      quantity > selectedProduct.currentStock &&
      !initialData
    ) {
      setError(
        `Cannot return ${quantity} ${selectedProduct.unit}. Current stock in inventory is only ${selectedProduct.currentStock} ${selectedProduct.unit}.`
      );
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const payload: Omit<PurchaseReturn, 'id' | 'createdAt'> = {
      purchaseId: purchaseId || undefined,
      distributorId,
      distributorName: selectedDistributor?.companyName || 'Supplier',
      productId,
      productName: selectedProduct?.name || 'Product',
      quantity,
      unitPrice,
      returnAmount,
      returnReason,
      returnDate,
      debitNoteNumber: debitNoteNumber.trim(),
      status,
      notes: notes.trim(),
    };

    try {
      if (initialData) {
        await updatePurchaseReturn(initialData.id, payload);
      } else {
        await addPurchaseReturn(payload);
      }
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save purchase return');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        initialData
          ? 'Edit Purchase Return'
          : 'Record Purchase Return & Debit Note'
      }
      subtitle="Return damaged/excess goods to vendor and automatically adjust inventory stock"
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className={corpSecondaryBtnClass}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="purchase-return-form"
            disabled={isSubmitting}
            className={corpDangerBtnClass}
          >
            <RotateCcw className="w-4 h-4" />
            <span>
              {isSubmitting ? 'Recording...' : 'Record Return & Adjust Stock'}
            </span>
          </button>
        </>
      }
    >
      <form
        id="purchase-return-form"
        onSubmit={handleSubmit}
        className="space-y-4 text-xs"
      >
        {error && (
          <div className="p-3 rounded-xl bg-[#D14D58]/10 border border-[#D14D58]/25 flex items-center gap-2.5 text-xs text-[#C43E4A] dark:text-[#F07882] font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className={corpLabelClass}>
            Link Original Purchase Bill (Optional)
          </label>
          <select
            value={purchaseId}
            onChange={(e) => handlePurchaseSelect(e.target.value)}
            className={corpSelectClass}
          >
            <option value="">-- Direct Vendor Return (No PO linked) --</option>
            {purchases.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} • {p.distributorName} • Inv: {p.invoiceNumber} (₹
                {p.grandTotal})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={corpLabelClass}>Distributor / Vendor *</label>
            <select
              required
              value={distributorId}
              onChange={(e) => setDistributorId(e.target.value)}
              className={corpSelectClass}
            >
              <option value="">-- Select Distributor --</option>
              {distributors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.companyName} ({d.city || 'UP'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={corpLabelClass}>Debit Note / Ref Number</label>
            <input
              type="text"
              value={debitNoteNumber}
              onChange={(e) => setDebitNoteNumber(e.target.value)}
              placeholder="DN-2026-001"
              className={`${corpInputClass} font-mono uppercase`}
            />
          </div>
        </div>

        <div>
          <label className={corpLabelClass}>
            Select Product from Inventory *
          </label>
          <select
            required
            value={productId}
            onChange={(e) => handleProductSelect(e.target.value)}
            className={corpSelectClass}
          >
            <option value="">-- Select Product --</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} [{p.category}] - In Stock: {p.currentStock} {p.unit}{' '}
                (Rate: ₹{p.purchasePrice})
              </option>
            ))}
          </select>
          {selectedProduct && (
            <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] mt-1">
              Current Inventory Stock:{' '}
              <strong className="text-[#20283A] dark:text-[#F2F4FA]">
                {selectedProduct.currentStock} {selectedProduct.unit}
              </strong>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={corpLabelClass}>Return Quantity *</label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
              className={`${corpInputClass} font-semibold tabular-nums`}
            />
          </div>
          <div>
            <label className={corpLabelClass}>Unit Purchase Price (₹)</label>
            <input
              type="number"
              min={0}
              value={unitPrice}
              onChange={(e) => setUnitPrice(parseFloat(e.target.value) || 0)}
              className={`${corpInputClass} font-semibold tabular-nums`}
            />
          </div>
          <div>
            <label className={corpLabelClass}>Total Refund Value</label>
            <div className={`${corpSubtleClass} px-3 py-2 text-sm font-semibold text-[#C43E4A] dark:text-[#F07882] tabular-nums`}>
              {formatINR(returnAmount)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={corpLabelClass}>Return Reason</label>
            <select
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value as any)}
              className={corpSelectClass}
            >
              <option value="Defective">Defective / Non-Functional</option>
              <option value="Damaged in Transit">
                Damaged in Transit / Glass Crack
              </option>
              <option value="Wrong Specification">
                Wrong Specification / Wattage
              </option>
              <option value="Warranty Replacement">Warranty Replacement</option>
              <option value="Excess Stock">Excess Stock Return</option>
            </select>
          </div>
          <div>
            <label className={corpLabelClass}>Return Date</label>
            <input
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className={corpInputClass}
            />
          </div>
          <div>
            <label className={corpLabelClass}>Return Settlement Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className={corpSelectClass}
            >
              <option value="Approved">Approved & Adjusted</option>
              <option value="Pending">Pending Vendor Acknowledgment</option>
              <option value="Refunded">Refund Received in Bank</option>
              <option value="Replaced">Replacement Unit Received</option>
            </select>
          </div>
        </div>

        <div>
          <label className={corpLabelClass}>Detailed Reason / Vendor Remarks</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. 2 micro inverters failed on-site testing; distributor approved replacement via courier."
            className={corpInputClass}
          />
        </div>
      </form>
    </Modal>
  );
};
