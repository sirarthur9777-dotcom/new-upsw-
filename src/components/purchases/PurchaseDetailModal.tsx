import React, { useState } from 'react';
import { X, Printer, CreditCard, Edit2, Package } from 'lucide-react';
import { Purchase } from '../../types';
import { useApp, formatINR } from '../../context/AppContext';
import { PurchaseInvoicePrint } from './PurchaseInvoicePrint';
import {
  Modal,
  StatusBadge,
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

interface PurchaseDetailModalProps {
  purchase: Purchase;
  onClose: () => void;
  onEdit: () => void;
}

export const PurchaseDetailModal: React.FC<PurchaseDetailModalProps> = ({
  purchase,
  onClose,
  onEdit,
}) => {
  const { companySettings, updatePurchase } = useApp();
  const [printOpen, setPrintOpen] = useState(false);
  const [settlementOpen, setSettlementOpen] = useState(false);
  const [additionalPayment, setAdditionalPayment] = useState<number>(
    purchase.dueAmount || 0
  );
  const [paymentMode, setPaymentMode] = useState('Bank Transfer');
  const [paymentRef, setPaymentRef] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (additionalPayment <= 0) return;

    setIsUpdating(true);
    const newPaid = (Number(purchase.paidAmount) || 0) + additionalPayment;
    const newDue = Math.max(0, (Number(purchase.grandTotal) || 0) - newPaid);
    const newPaymentStatus = newDue === 0 ? 'Paid' : 'Partial';

    await updatePurchase(purchase.id, {
      paidAmount: newPaid,
      dueAmount: newDue,
      paymentStatus: newPaymentStatus,
      paymentReference: paymentRef
        ? `${purchase.paymentReference || ''} | ${paymentRef}`.trim()
        : purchase.paymentReference,
    });

    setIsUpdating(false);
    setSettlementOpen(false);
  };

  return (
    <>
      <Modal
        isOpen
        onClose={onClose}
        title={`Purchase #${purchase.id}`}
        subtitle={`Vendor: ${purchase.distributorName} • Inv: ${purchase.invoiceNumber} • Date: ${purchase.purchaseDate}`}
        maxWidthClass="max-w-4xl"
        footer={
          <div className="w-full flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => setPrintOpen(true)}
              className={corpSecondaryBtnClass}
            >
              <Printer className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
              <span>Print Tax Purchase Bill</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onEdit}
                className={corpSecondaryBtnClass}
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className={corpPrimaryBtnClass}
              >
                Done
              </button>
            </div>
          </div>
        }
      >
        <div className="space-y-5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge>{purchase.paymentStatus}</StatusBadge>
            <StatusBadge variant="indigo">{purchase.status}</StatusBadge>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className={`${corpSubtleClass} p-4`}>
              <span className="text-[10px] font-semibold text-[#748096] dark:text-[#A2ABC0] uppercase tracking-wider block">
                Distributor / Vendor
              </span>
              <p className="font-semibold text-sm text-[#20283A] dark:text-[#F2F4FA] mt-1">
                {purchase.distributorName}
              </p>
              <p className="font-mono text-[#748096] dark:text-[#A2ABC0] mt-0.5">
                GSTIN: {purchase.distributorGst || 'Unregistered'}
              </p>
              <p className="text-[#748096] dark:text-[#A2ABC0] mt-0.5">
                Terms: {purchase.paymentTerms || 'Net 30'}
              </p>
            </div>

            <div className={`${corpSubtleClass} p-4`}>
              <span className="text-[10px] font-semibold text-[#748096] dark:text-[#A2ABC0] uppercase tracking-wider block">
                Shipment & Inward Info
              </span>
              <p className="font-medium mt-1">
                Status:{' '}
                <strong className="text-[#5262C4] dark:text-[#929FFF]">
                  {purchase.status}
                </strong>
              </p>
              {purchase.waybillNumber && (
                <p className="font-mono text-[#748096] dark:text-[#A2ABC0]">
                  Waybill: {purchase.waybillNumber}
                </p>
              )}
              {purchase.vehicleNumber && (
                <p className="font-mono text-[#748096] dark:text-[#A2ABC0]">
                  Vehicle: {purchase.vehicleNumber}
                </p>
              )}
              {purchase.dispatchLocation && (
                <p className="text-[#748096] dark:text-[#A2ABC0]">
                  Location: {purchase.dispatchLocation}
                </p>
              )}
            </div>

            <div className={`${corpSubtleClass} p-4`}>
              <span className="text-[10px] font-semibold text-[#748096] dark:text-[#A2ABC0] uppercase tracking-wider block">
                Valuation & Settlement
              </span>
              <p className="text-lg font-semibold text-[#20283A] dark:text-[#F2F4FA] mt-0.5 tabular-nums">
                {formatINR(purchase.grandTotal)}
              </p>
              <div className="flex items-center justify-between text-[11px] mt-1 tabular-nums">
                <span className="text-[#748096] dark:text-[#A2ABC0]">
                  Paid: {formatINR(purchase.paidAmount || 0)}
                </span>
                <span className="font-semibold text-[#B67312] dark:text-[#E8B054]">
                  Due: {formatINR(purchase.dueAmount || 0)}
                </span>
              </div>
              {purchase.dueAmount > 0 && (
                <button
                  type="button"
                  onClick={() => setSettlementOpen(true)}
                  className={`${corpPrimaryBtnClass} w-full mt-2.5 !py-1.5 text-xs`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Record Vendor Payment</span>
                </button>
              )}
            </div>
          </div>

          {settlementOpen && (
            <form
              onSubmit={handleRecordPayment}
              className="p-4 rounded-xl bg-[#FEF5E4]/85 dark:bg-[#E8B054]/12 border border-[#E5A435]/30 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-[#A96A0E] dark:text-[#E8B054] flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4" />
                  <span>Record Payment to {purchase.distributorName}</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setSettlementOpen(false)}
                  className="text-[#748096] hover:text-[#20283A] dark:text-[#A2ABC0] dark:hover:text-[#F2F4FA] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={corpLabelClass}>Amount to Pay (₹)</label>
                  <input
                    type="number"
                    min={1}
                    max={purchase.dueAmount}
                    value={additionalPayment}
                    onChange={(e) =>
                      setAdditionalPayment(parseFloat(e.target.value) || 0)
                    }
                    className={`${corpInputClass} font-semibold tabular-nums`}
                  />
                </div>
                <div>
                  <label className={corpLabelClass}>Payment Mode</label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className={corpSelectClass}
                  >
                    <option value="Bank Transfer">Bank Transfer / NEFT</option>
                    <option value="RTGS">RTGS</option>
                    <option value="UPI">UPI</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
                <div>
                  <label className={corpLabelClass}>
                    Transaction / Cheque Reference
                  </label>
                  <input
                    type="text"
                    value={paymentRef}
                    onChange={(e) => setPaymentRef(e.target.value)}
                    placeholder="UTR / Cheque No"
                    className={corpInputClass}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSettlementOpen(false)}
                  className={corpSecondaryBtnClass}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className={corpPrimaryBtnClass}
                >
                  {isUpdating ? 'Saving...' : 'Save Payment Entry'}
                </button>
              </div>
            </form>
          )}

          <div>
            <h4 className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Package className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
              <span>Purchased Equipment Items & Inventory Inward</span>
            </h4>
            <div className={corpTableWrapClass}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className={corpTableHeadClass}>
                    <tr>
                      <th className="p-3">Product Name</th>
                      <th className="p-3 text-center">HSN</th>
                      <th className="p-3 text-right">Ordered</th>
                      <th className="p-3 text-right">Inward Received</th>
                      <th className="p-3 text-right">Unit Rate</th>
                      <th className="p-3 text-right">Taxable</th>
                      <th className="p-3 text-center">GST %</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {purchase.items?.map((item, idx) => (
                      <tr key={item.id || idx} className={corpTableRowClass}>
                        <td className="p-3">
                          <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] block">
                            {item.productName}
                          </span>
                          <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                            {item.make ? `Make: ${item.make}` : ''}{' '}
                            {item.model ? `• Model: ${item.model}` : ''}
                          </span>
                        </td>
                        <td className="p-3 text-center font-mono text-[#748096] dark:text-[#A2ABC0]">
                          {item.hsnCode || '-'}
                        </td>
                        <td className="p-3 text-right tabular-nums">
                          {item.orderedQuantity} {item.unit || 'Nos'}
                        </td>
                        <td className="p-3 text-right font-semibold text-[#5262C4] dark:text-[#929FFF] tabular-nums">
                          {item.receivedQuantity} {item.unit || 'Nos'}
                        </td>
                        <td className="p-3 text-right font-mono tabular-nums">
                          {formatINR(item.unitPrice)}
                        </td>
                        <td className="p-3 text-right font-mono tabular-nums">
                          {formatINR(item.taxableAmount)}
                        </td>
                        <td className="p-3 text-center font-mono">
                          {item.gstRate}%
                        </td>
                        <td className="p-3 text-right font-semibold font-mono tabular-nums">
                          {formatINR(item.totalAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className={`${corpSubtleClass} grid grid-cols-1 sm:grid-cols-2 gap-4 p-4`}>
            <div>
              <span className="text-[11px] font-semibold text-[#748096] dark:text-[#A2ABC0] uppercase tracking-wider block mb-1">
                Remarks / Inward Notes
              </span>
              <p className="text-[#20283A] dark:text-[#F2F4FA]">
                {purchase.notes || 'No special notes recorded.'}
              </p>
              {purchase.paymentReference && (
                <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] mt-2 font-mono">
                  Ref/UTR: {purchase.paymentReference}
                </p>
              )}
            </div>

            <div className="space-y-1.5 text-[#748096] dark:text-[#A2ABC0] tabular-nums">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                  {formatINR(purchase.subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Total Tax (GST):</span>
                <span>{formatINR(purchase.totalTax)}</span>
              </div>
              {purchase.shippingCharges > 0 && (
                <div className="flex justify-between">
                  <span>Shipping & Freight:</span>
                  <span>{formatINR(purchase.shippingCharges)}</span>
                </div>
              )}
              {purchase.roundOff !== 0 && (
                <div className="flex justify-between">
                  <span>Round Off:</span>
                  <span>{formatINR(purchase.roundOff)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-[#20283A]/10 dark:border-white/10 font-semibold text-sm text-[#20283A] dark:text-[#F2F4FA]">
                <span>Grand Total:</span>
                <span className="text-base text-[#5262C4] dark:text-[#929FFF]">
                  {formatINR(purchase.grandTotal)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {printOpen && (
        <PurchaseInvoicePrint
          purchase={purchase}
          companySettings={companySettings}
          onClose={() => setPrintOpen(false)}
        />
      )}
    </>
  );
};
