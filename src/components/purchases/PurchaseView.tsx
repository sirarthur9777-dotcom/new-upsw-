import React, { useState, useMemo } from 'react';
import {
  ShoppingCart,
  Plus,
  Building2,
  Download,
  Eye,
  Edit2,
  Trash2,
  Printer,
  Clock,
  TrendingUp,
  CreditCard,
  Package,
} from 'lucide-react';
import { useApp, formatINR } from '../../context/AppContext';
import { Purchase } from '../../types';
import { PurchaseModal } from './PurchaseModal';
import { PurchaseDetailModal } from './PurchaseDetailModal';
import { PurchaseInvoicePrint } from './PurchaseInvoicePrint';
import {
  PageHeader,
  KpiCard,
  StatusBadge,
  FilterBar,
  Modal,
  EmptyState,
  corpCardClass,
  corpSelectClass,
  corpPrimaryBtnClass,
  corpSecondaryBtnClass,
  corpDangerBtnClass,
  corpTableWrapClass,
  corpTableHeadClass,
  corpTableRowClass,
} from '../ui';

export const PurchaseView: React.FC = () => {
  const {
    purchases,
    distributors,
    deletePurchase,
    exportToCSV,
    companySettings,
    setActiveTab,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | 'Received' | 'Partial' | 'Ordered' | 'Pending'
  >('ALL');
  const [paymentFilter, setPaymentFilter] = useState<
    'ALL' | 'Paid' | 'Partial' | 'Unpaid'
  >('ALL');
  const [distributorFilter, setDistributorFilter] = useState<string>('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState<Purchase | null>(null);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [printPurchase, setPrintPurchase] = useState<Purchase | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const filteredPurchases = useMemo(() => {
    return (purchases || []).filter((p) => {
      const matchesSearch =
        (p.id && p.id.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.invoiceNumber &&
          p.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.distributorName &&
          p.distributorName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.items &&
          p.items.some((i) =>
            i.productName.toLowerCase().includes(searchTerm.toLowerCase())
          ));

      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
      const matchesPayment =
        paymentFilter === 'ALL' || p.paymentStatus === paymentFilter;
      const matchesDistributor =
        distributorFilter === 'ALL' || p.distributorId === distributorFilter;

      return (
        matchesSearch && matchesStatus && matchesPayment && matchesDistributor
      );
    });
  }, [purchases, searchTerm, statusFilter, paymentFilter, distributorFilter]);

  const stats = useMemo(() => {
    const totalCount = purchases.length;
    const totalValue = purchases.reduce(
      (sum, p) => sum + (Number(p.grandTotal) || 0),
      0
    );
    const totalPaid = purchases.reduce(
      (sum, p) => sum + (Number(p.paidAmount) || 0),
      0
    );
    const totalDue = purchases.reduce(
      (sum, p) => sum + (Number(p.dueAmount) || 0),
      0
    );
    const receivedCount = purchases.filter(
      (p) => p.status === 'Received'
    ).length;

    return { totalCount, totalValue, totalPaid, totalDue, receivedCount };
  }, [purchases]);

  const handleExportCSV = () => {
    const rows = filteredPurchases.map((p) => ({
      'PO Number': p.id,
      'Vendor Invoice No': p.invoiceNumber,
      Date: p.purchaseDate,
      Distributor: p.distributorName,
      GSTIN: p.distributorGst || '',
      'Items Count': p.items?.length || 0,
      'Subtotal (₹)': p.subtotal,
      'GST Tax (₹)': p.totalTax,
      'Shipping (₹)': p.shippingCharges || 0,
      'Grand Total (₹)': p.grandTotal,
      'Paid Amount (₹)': p.paidAmount || 0,
      'Due Amount (₹)': p.dueAmount || 0,
      'Payment Status': p.paymentStatus,
      'Receiving Status': p.status,
    }));
    exportToCSV(
      `Purchases_Ledger_${new Date().toISOString().split('T')[0]}`,
      rows
    );
  };

  const handleDelete = async (id: string) => {
    await deletePurchase(id);
    setDeleteConfirmId(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        section="Procurement"
        title="Product Purchases & Stock Inward (GRN)"
        subtitle="Procurement management linked directly with single-source inventory stock and vendor billing."
        actions={
          <>
            <button
              type="button"
              onClick={() => setActiveTab('distributors')}
              className={corpSecondaryBtnClass}
            >
              <Building2 className="w-4 h-4" />
              <span>Distributors ({distributors.length})</span>
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className={corpSecondaryBtnClass}
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingPurchase(null);
                setModalOpen(true);
              }}
              className={corpPrimaryBtnClass}
            >
              <Plus className="w-4 h-4" />
              <span>New Purchase</span>
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard
          label="Total Purchases Value"
          value={formatINR(stats.totalValue)}
          tone="indigo"
          icon={<TrendingUp className="w-4 h-4" />}
          subtext={`${stats.totalCount} Purchase Bills Recorded`}
        />
        <KpiCard
          label="Paid to Vendors"
          value={formatINR(stats.totalPaid)}
          tone="success"
          icon={<CreditCard className="w-4 h-4" />}
          subtext="Settled supplier payments"
        />
        <KpiCard
          label="Outstanding Payables"
          value={formatINR(stats.totalDue)}
          tone="warning"
          icon={<Clock className="w-4 h-4" />}
          subtext="Pending vendor balances"
        />
        <KpiCard
          label="Stock Receiving Rate"
          value={`${stats.receivedCount} / ${stats.totalCount}`}
          tone="neutral"
          icon={<Package className="w-4 h-4" />}
          subtext="Goods fully received & inwarded"
        />
      </div>

      <FilterBar
        searchQuery={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search by PO, vendor invoice, supplier, product..."
      >
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className={`${corpSelectClass} !w-auto text-xs py-2`}
        >
          <option value="ALL">All Status</option>
          <option value="Received">Received</option>
          <option value="Partial">Partial</option>
          <option value="Ordered">Ordered</option>
          <option value="Pending">Pending</option>
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value as any)}
          className={`${corpSelectClass} !w-auto text-xs py-2`}
        >
          <option value="ALL">All Payment</option>
          <option value="Paid">Paid</option>
          <option value="Partial">Partial</option>
          <option value="Unpaid">Unpaid</option>
        </select>

        <select
          value={distributorFilter}
          onChange={(e) => setDistributorFilter(e.target.value)}
          className={`${corpSelectClass} !w-auto max-w-[160px] text-xs py-2`}
        >
          <option value="ALL">All Vendors</option>
          {distributors.map((d) => (
            <option key={d.id} value={d.id}>
              {d.companyName}
            </option>
          ))}
        </select>
      </FilterBar>

      {/* Desktop Table */}
      <div className="hidden md:block">
        <div className={corpTableWrapClass}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className={corpTableHeadClass}>
                <tr>
                  <th className="px-4 py-3.5">PO & Invoice No</th>
                  <th className="px-4 py-3.5">Distributor / Supplier</th>
                  <th className="px-4 py-3.5">Equipment / Items</th>
                  <th className="px-4 py-3.5 text-center">Inward Progress</th>
                  <th className="px-4 py-3.5 text-right">Grand Total</th>
                  <th className="px-4 py-3.5 text-center">Payment</th>
                  <th className="px-4 py-3.5 text-center">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPurchases.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <EmptyState
                        icon={<ShoppingCart className="w-5 h-5" />}
                        title="No purchase bills found"
                        description="Click New Purchase to inward stock from distributors."
                      />
                    </td>
                  </tr>
                ) : (
                  filteredPurchases.map((p) => {
                    const totalOrdered =
                      p.items?.reduce(
                        (s, i) => s + (Number(i.orderedQuantity) || 0),
                        0
                      ) || 0;
                    const totalReceived =
                      p.items?.reduce(
                        (s, i) => s + (Number(i.receivedQuantity) || 0),
                        0
                      ) || 0;
                    const percentReceived =
                      totalOrdered > 0
                        ? Math.round((totalReceived / totalOrdered) * 100)
                        : 100;

                    return (
                      <tr key={p.id} className={corpTableRowClass}>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] block">
                            {p.id}
                          </span>
                          <div className="flex items-center gap-1.5 text-[11px] text-[#748096] dark:text-[#A2ABC0] mt-0.5">
                            <span className="font-mono">{p.invoiceNumber}</span>
                            <span>•</span>
                            <span>{p.purchaseDate}</span>
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] block">
                            {p.distributorName}
                          </span>
                          <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] font-mono block">
                            {p.distributorGst || 'Unregistered'}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <div className="max-w-xs truncate font-medium text-[#20283A] dark:text-[#F2F4FA]">
                            {p.items
                              ?.map(
                                (item) =>
                                  `${item.productName} (${
                                    item.receivedQuantity || item.orderedQuantity
                                  })`
                                )
                              .join(', ')}
                          </div>
                          <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                            {p.items?.length || 0} product line
                            {p.items?.length !== 1 ? 's' : ''}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-center">
                          <div className="inline-flex flex-col items-center">
                            <span className="text-[11px] font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                              {totalReceived} / {totalOrdered}
                            </span>
                            <div className="w-16 h-1.5 bg-[#E9EDF5] dark:bg-white/10 rounded-full overflow-hidden mt-1">
                              <div
                                className={`h-full rounded-full ${
                                  percentReceived === 100
                                    ? 'bg-[#278269] dark:bg-[#70C6B8]'
                                    : percentReceived > 0
                                    ? 'bg-[#6575D8] dark:bg-[#929FFF]'
                                    : 'bg-[#E5A435] dark:bg-[#E8B054]'
                                }`}
                                style={{ width: `${percentReceived}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3 text-right tabular-nums">
                          <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] block">
                            {formatINR(p.grandTotal)}
                          </span>
                          {p.dueAmount > 0 ? (
                            <span className="text-[11px] font-medium text-[#B67312] dark:text-[#E8B054] block">
                              Due: {formatINR(p.dueAmount)}
                            </span>
                          ) : (
                            <span className="text-[11px] text-[#278269] dark:text-[#70C6B8] font-medium block">
                              Fully Settled
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3 text-center">
                          <StatusBadge>{p.paymentStatus}</StatusBadge>
                        </td>

                        <td className="px-4 py-3 text-center">
                          <StatusBadge>{p.status}</StatusBadge>
                        </td>

                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedPurchase(p)}
                              title="View Purchase Detail"
                              className="p-1.5 rounded-lg text-[#748096] hover:text-[#20283A] dark:text-[#A2ABC0] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-white/10 transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPrintPurchase(p)}
                              title="Print Purchase Bill / GRN"
                              className="p-1.5 rounded-lg text-[#748096] hover:text-[#20283A] dark:text-[#A2ABC0] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-white/10 transition-colors cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPurchase(p);
                                setModalOpen(true);
                              }}
                              title="Edit Purchase"
                              className="p-1.5 rounded-lg text-[#748096] hover:text-[#5262C4] dark:text-[#A2ABC0] dark:hover:text-[#929FFF] hover:bg-[#E9EAFE] dark:hover:bg-[#929FFF]/15 transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmId(p.id)}
                              title="Delete Purchase"
                              className="p-1.5 rounded-lg text-[#748096] hover:text-[#C43E4A] dark:text-[#A2ABC0] dark:hover:text-[#F07882] hover:bg-[#D14D58]/10 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-2.5">
        {filteredPurchases.length === 0 ? (
          <div className={corpCardClass}>
            <EmptyState
              compact
              icon={<ShoppingCart className="w-5 h-5" />}
              title="No purchase bills found"
            />
          </div>
        ) : (
          filteredPurchases.map((p) => (
            <div key={p.id} className={`${corpCardClass} p-4 space-y-3`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                    {p.distributorName}
                  </p>
                  <p className="text-[11px] font-mono text-[#748096] dark:text-[#A2ABC0]">
                    {p.invoiceNumber} • {p.purchaseDate}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                    {formatINR(p.grandTotal)}
                  </p>
                  <StatusBadge>{p.paymentStatus}</StatusBadge>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#20283A]/10 dark:border-white/10 text-xs">
                <StatusBadge>{p.status}</StatusBadge>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPurchase(p)}
                    className={`${corpSecondaryBtnClass} !py-1.5 !px-2.5 text-xs`}
                  >
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintPurchase(p)}
                    className={`${corpSecondaryBtnClass} !py-1.5 !px-2.5 text-xs`}
                  >
                    Print
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteConfirmId)}
        onClose={() => setDeleteConfirmId(null)}
        title="Delete Purchase Bill?"
        maxWidthClass="max-w-md"
        footer={
          deleteConfirmId && (
            <>
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className={corpSecondaryBtnClass}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteConfirmId)}
                className={corpDangerBtnClass}
              >
                Confirm Delete & Revert Stock
              </button>
            </>
          )
        }
      >
        <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
          Are you sure you want to delete this purchase bill? The received items
          will be deducted from your inventory stock automatically.
        </p>
      </Modal>

      <PurchaseModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingPurchase(null);
        }}
        initialData={editingPurchase}
      />

      {selectedPurchase && (
        <PurchaseDetailModal
          purchase={selectedPurchase}
          onClose={() => setSelectedPurchase(null)}
          onEdit={() => {
            const p = selectedPurchase;
            setSelectedPurchase(null);
            setEditingPurchase(p);
            setModalOpen(true);
          }}
        />
      )}

      {printPurchase && (
        <PurchaseInvoicePrint
          purchase={printPurchase}
          companySettings={companySettings}
          onClose={() => setPrintPurchase(null)}
        />
      )}
    </div>
  );
};
