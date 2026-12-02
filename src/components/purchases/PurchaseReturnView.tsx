import React, { useState, useMemo } from 'react';
import {
  RotateCcw,
  Plus,
  AlertCircle,
  Download,
  Trash2,
  CheckCircle2,
  Clock,
  Edit2,
} from 'lucide-react';
import { useApp, formatINR } from '../../context/AppContext';
import { PurchaseReturn } from '../../types';
import { PurchaseReturnModal } from './PurchaseReturnModal';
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

export const PurchaseReturnView: React.FC = () => {
  const { purchaseReturns, deletePurchaseReturn, exportToCSV } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | 'Approved' | 'Pending' | 'Refunded' | 'Replaced'
  >('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReturn, setEditingReturn] = useState<PurchaseReturn | null>(
    null
  );
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const filteredReturns = useMemo(() => {
    return (purchaseReturns || []).filter((r) => {
      const matchesSearch =
        (r.distributorName &&
          r.distributorName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (r.productName &&
          r.productName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (r.debitNoteNumber &&
          r.debitNoteNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (r.id && r.id.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (r.returnReason &&
          r.returnReason.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [purchaseReturns, searchTerm, statusFilter]);

  const stats = useMemo(() => {
    const totalCount = purchaseReturns.length;
    const totalReturnValue = purchaseReturns.reduce(
      (sum, r) => sum + (Number(r.returnAmount) || 0),
      0
    );
    const approvedCount = purchaseReturns.filter(
      (r) => r.status === 'Approved'
    ).length;
    const pendingCount = purchaseReturns.filter(
      (r) => r.status === 'Pending'
    ).length;

    return { totalCount, totalReturnValue, approvedCount, pendingCount };
  }, [purchaseReturns]);

  const handleExportCSV = () => {
    const rows = filteredReturns.map((r) => ({
      'Return ID': r.id,
      Date: r.returnDate,
      Distributor: r.distributorName,
      Product: r.productName,
      Quantity: r.quantity,
      'Unit Price (₹)': r.unitPrice,
      'Total Refund (₹)': r.returnAmount,
      Reason: r.returnReason,
      'Debit Note No': r.debitNoteNumber || '',
      Status: r.status,
      Notes: r.notes || '',
    }));
    exportToCSV(
      `Purchase_Returns_${new Date().toISOString().split('T')[0]}`,
      rows
    );
  };

  const handleDelete = async (id: string) => {
    await deletePurchaseReturn(id);
    setDeleteConfirmId(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        section="Procurement"
        title="Purchase Returns & Debit Notes"
        subtitle="Manage goods return to vendors (RTV), damaged solar equipment, and supplier debit adjustments."
        actions={
          <>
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
                setEditingReturn(null);
                setModalOpen(true);
              }}
              className={corpDangerBtnClass}
            >
              <Plus className="w-4 h-4" />
              <span>Record Purchase Return</span>
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard
          label="Total Returns"
          value={stats.totalCount}
          tone="danger"
          icon={<RotateCcw className="w-4 h-4" />}
          subtext="Recorded vendor return claims"
        />
        <KpiCard
          label="Total Return Value"
          value={formatINR(stats.totalReturnValue)}
          tone="danger"
          icon={<AlertCircle className="w-4 h-4" />}
          subtext="Total debit note claims"
        />
        <KpiCard
          label="Approved & Deducted"
          value={stats.approvedCount}
          tone="success"
          icon={<CheckCircle2 className="w-4 h-4" />}
          subtext="Inventory auto-deducted"
        />
        <KpiCard
          label="Pending Review"
          value={stats.pendingCount}
          tone="warning"
          icon={<Clock className="w-4 h-4" />}
          subtext="Awaiting vendor confirmation"
        />
      </div>

      <FilterBar
        searchQuery={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search returns, product, vendor, reason..."
      >
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className={`${corpSelectClass} !w-auto text-xs py-2`}
        >
          <option value="ALL">All Status</option>
          <option value="Approved">Approved</option>
          <option value="Pending">Pending</option>
          <option value="Refunded">Refunded</option>
          <option value="Replaced">Replaced</option>
        </select>
      </FilterBar>

      {/* Desktop Table */}
      <div className="hidden md:block">
        <div className={corpTableWrapClass}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className={corpTableHeadClass}>
                <tr>
                  <th className="px-4 py-3.5">Return Date / ID</th>
                  <th className="px-4 py-3.5">Distributor</th>
                  <th className="px-4 py-3.5">Product Returned</th>
                  <th className="px-4 py-3.5 text-center">Qty</th>
                  <th className="px-4 py-3.5 text-right">Debit Value</th>
                  <th className="px-4 py-3.5">Reason</th>
                  <th className="px-4 py-3.5 text-center">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReturns.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <EmptyState
                        icon={<RotateCcw className="w-5 h-5" />}
                        title="No purchase returns recorded"
                        description="Click Record Purchase Return when goods need to be returned to a vendor."
                      />
                    </td>
                  </tr>
                ) : (
                  filteredReturns.map((r) => (
                    <tr key={r.id} className={corpTableRowClass}>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] block">
                          {r.id}
                        </span>
                        <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                          {r.returnDate}
                        </span>
                        {r.debitNoteNumber && (
                          <span className="block font-mono text-[10px] text-[#748096] dark:text-[#A2ABC0]">
                            DN: {r.debitNoteNumber}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                        {r.distributorName}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                        {r.productName}
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-[#C43E4A] dark:text-[#F07882] tabular-nums">
                        -{r.quantity}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                        {formatINR(r.returnAmount)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge variant="neutral">
                          {r.returnReason}
                        </StatusBadge>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <StatusBadge>{r.status}</StatusBadge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingReturn(r);
                              setModalOpen(true);
                            }}
                            title="Edit Return"
                            className="p-1.5 rounded-lg text-[#748096] hover:text-[#5262C4] dark:text-[#A2ABC0] dark:hover:text-[#929FFF] hover:bg-[#E9EAFE] dark:hover:bg-[#929FFF]/15 transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(r.id)}
                            title="Delete Return"
                            className="p-1.5 rounded-lg text-[#748096] hover:text-[#C43E4A] dark:text-[#A2ABC0] dark:hover:text-[#F07882] hover:bg-[#D14D58]/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-2.5">
        {filteredReturns.length === 0 ? (
          <div className={corpCardClass}>
            <EmptyState
              compact
              icon={<RotateCcw className="w-5 h-5" />}
              title="No purchase returns recorded"
            />
          </div>
        ) : (
          filteredReturns.map((r) => (
            <div key={r.id} className={`${corpCardClass} p-4 space-y-2.5`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                    {r.productName}
                  </p>
                  <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                    {r.distributorName} • {r.returnDate}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                    {formatINR(r.returnAmount)}
                  </p>
                  <StatusBadge>{r.status}</StatusBadge>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#20283A]/10 dark:border-white/10 text-xs">
                <StatusBadge variant="neutral">{r.returnReason}</StatusBadge>
                <button
                  type="button"
                  onClick={() => {
                    setEditingReturn(r);
                    setModalOpen(true);
                  }}
                  className={`${corpSecondaryBtnClass} !py-1 !px-2.5 text-xs`}
                >
                  Edit
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal
        isOpen={Boolean(deleteConfirmId)}
        onClose={() => setDeleteConfirmId(null)}
        title="Delete Purchase Return?"
        maxWidthClass="max-w-sm"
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
                Confirm Delete
              </button>
            </>
          )
        }
      >
        <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
          Are you sure you want to delete this purchase return entry?
        </p>
      </Modal>

      <PurchaseReturnModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingReturn(null);
        }}
        initialData={editingReturn}
      />
    </div>
  );
};
