import React, { useState, useMemo } from 'react';
import {
  Building2,
  Plus,
  Phone,
  CreditCard,
  Edit2,
  Trash2,
  Download,
  Eye,
  TrendingUp,
} from 'lucide-react';
import { useApp, formatINR } from '../../context/AppContext';
import { Distributor } from '../../types';
import { DistributorModal } from './DistributorModal';
import {
  PageHeader,
  KpiCard,
  StatusBadge,
  FilterBar,
  Modal,
  EmptyState,
  corpCardClass,
  corpSubtleClass,
  corpSelectClass,
  corpPrimaryBtnClass,
  corpSecondaryBtnClass,
  corpDangerBtnClass,
  corpTableWrapClass,
  corpTableHeadClass,
  corpTableRowClass,
} from '../ui';

export const DistributorView: React.FC = () => {
  const {
    distributors,
    purchases,
    addDistributor,
    updateDistributor,
    deleteDistributor,
    exportToCSV,
    setActiveTab,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Inactive'>(
    'ALL'
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDistributor, setEditingDistributor] =
    useState<Distributor | null>(null);
  const [selectedDistributor, setSelectedDistributor] =
    useState<Distributor | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const filteredDistributors = useMemo(() => {
    return (distributors || []).filter((d) => {
      const matchesSearch =
        d.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (d.contactPerson &&
          d.contactPerson.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (d.gstNumber &&
          d.gstNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (d.city && d.city.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (d.mobile && d.mobile.includes(searchTerm));

      const matchesStatus = statusFilter === 'ALL' || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [distributors, searchTerm, statusFilter]);

  const stats = useMemo(() => {
    const totalCount = distributors.length;
    const activeCount = distributors.filter(
      (d) => d.status === 'Active'
    ).length;
    const totalProcured = distributors.reduce(
      (sum, d) => sum + (Number(d.totalPurchases) || 0),
      0
    );
    const totalPayable = distributors.reduce(
      (sum, d) => sum + (Number(d.outstandingAmount) || 0),
      0
    );

    return { totalCount, activeCount, totalProcured, totalPayable };
  }, [distributors]);

  const handleExportCSV = () => {
    const rows = filteredDistributors.map((d) => ({
      ID: d.id,
      'Company Name': d.companyName,
      'Contact Person': d.contactPerson || '',
      Mobile: d.mobile,
      Email: d.email || '',
      GSTIN: d.gstNumber || '',
      PAN: d.panNumber || '',
      City: d.city || '',
      State: d.state || '',
      'Payment Terms': d.paymentTerms || '',
      'Total Purchases (₹)': d.totalPurchases || 0,
      'Outstanding Balance (₹)': d.outstandingAmount || 0,
      Status: d.status,
    }));
    exportToCSV(
      `Distributors_List_${new Date().toISOString().split('T')[0]}`,
      rows
    );
  };

  const handleSaveDistributor = async (
    data: Omit<Distributor, 'id' | 'createdAt'>
  ) => {
    if (editingDistributor) {
      await updateDistributor(editingDistributor.id, data);
    } else {
      await addDistributor(data);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteDistributor(id);
    setDeleteConfirmId(null);
  };

  const distributorPurchases = useMemo(() => {
    if (!selectedDistributor) return [];
    return (purchases || []).filter(
      (p) => p.distributorId === selectedDistributor.id
    );
  }, [purchases, selectedDistributor]);

  return (
    <div className="space-y-5">
      <PageHeader
        section="Procurement"
        title="Distributors & Suppliers"
        subtitle="Manage solar equipment manufacturers, authorized dealers, and vendor ledgers."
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
                setEditingDistributor(null);
                setModalOpen(true);
              }}
              className={corpPrimaryBtnClass}
            >
              <Plus className="w-4 h-4" />
              <span>Add Distributor</span>
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard
          label="Total Vendors"
          value={stats.totalCount}
          tone="indigo"
          icon={<Building2 className="w-4 h-4" />}
          subtext={`${stats.activeCount} Active Vendors`}
        />
        <KpiCard
          label="Total Procured"
          value={formatINR(stats.totalProcured)}
          tone="success"
          icon={<TrendingUp className="w-4 h-4" />}
          subtext="Lifetime solar purchases"
        />
        <KpiCard
          label="Total Payables Due"
          value={formatINR(stats.totalPayable)}
          tone="warning"
          icon={<CreditCard className="w-4 h-4" />}
          subtext="Outstanding vendor balances"
        />
        <KpiCard
          label="Purchase Orders"
          value={purchases.length}
          tone="neutral"
          icon={<Building2 className="w-4 h-4" />}
          subtext="Linked vendor bills"
          actionLabel="Go to Purchases"
          onAction={() => setActiveTab('purchases')}
        />
      </div>

      <FilterBar
        searchQuery={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search by vendor, GSTIN, city, phone..."
      >
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className={`${corpSelectClass} !w-auto text-xs py-2`}
        >
          <option value="ALL">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </FilterBar>

      {/* Desktop Table */}
      <div className="hidden md:block">
        <div className={corpTableWrapClass}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className={corpTableHeadClass}>
                <tr>
                  <th className="px-4 py-3.5">Distributor & Contact</th>
                  <th className="px-4 py-3.5">GSTIN / City</th>
                  <th className="px-4 py-3.5">Payment Terms</th>
                  <th className="px-4 py-3.5 text-right">Total Purchases</th>
                  <th className="px-4 py-3.5 text-right">Outstanding Due</th>
                  <th className="px-4 py-3.5 text-center">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDistributors.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <EmptyState
                        icon={<Building2 className="w-5 h-5" />}
                        title="No distributors found"
                        description="Click Add Distributor to register your first supplier."
                      />
                    </td>
                  </tr>
                ) : (
                  filteredDistributors.map((d) => (
                    <tr key={d.id} className={corpTableRowClass}>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] block">
                          {d.companyName}
                        </span>
                        <div className="flex items-center gap-2 text-[11px] text-[#748096] dark:text-[#A2ABC0] mt-0.5">
                          {d.contactPerson && <span>{d.contactPerson}</span>}
                          {d.contactPerson && d.mobile && <span>•</span>}
                          {d.mobile && (
                            <a
                              href={`tel:${d.mobile}`}
                              className="text-[#5262C4] dark:text-[#929FFF] hover:underline inline-flex items-center gap-0.5"
                            >
                              <Phone className="w-3 h-3" />
                              <span>{d.mobile}</span>
                            </a>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        {d.gstNumber ? (
                          <span className="font-mono text-[11px] font-semibold bg-[#E9EDF5] dark:bg-white/10 text-[#20283A] dark:text-[#F2F4FA] px-1.5 py-0.5 rounded">
                            {d.gstNumber}
                          </span>
                        ) : (
                          <span className="text-[#748096] dark:text-[#A2ABC0] text-[11px]">
                            Unregistered
                          </span>
                        )}
                        <span className="block text-[11px] text-[#748096] dark:text-[#A2ABC0] mt-0.5">
                          {d.city || 'Jaunpur'}, {d.state || 'UP'}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <StatusBadge variant="neutral">
                          {d.paymentTerms || 'Net 30'}
                        </StatusBadge>
                      </td>

                      <td className="px-4 py-3 text-right font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                        {formatINR(d.totalPurchases || 0)}
                      </td>

                      <td className="px-4 py-3 text-right font-semibold tabular-nums">
                        {(d.outstandingAmount || 0) > 0 ? (
                          <span className="text-[#B67312] dark:text-[#E8B054]">
                            {formatINR(d.outstandingAmount || 0)}
                          </span>
                        ) : (
                          <span className="text-[#278269] dark:text-[#70C6B8]">₹0.00</span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-center">
                        <StatusBadge>{d.status}</StatusBadge>
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedDistributor(d)}
                            title="View Ledger & Purchases"
                            className="p-1.5 rounded-lg text-[#748096] hover:text-[#20283A] dark:text-[#A2ABC0] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-white/10 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingDistributor(d);
                              setModalOpen(true);
                            }}
                            title="Edit Distributor"
                            className="p-1.5 rounded-lg text-[#748096] hover:text-[#5262C4] dark:text-[#A2ABC0] dark:hover:text-[#929FFF] hover:bg-[#E9EAFE] dark:hover:bg-[#929FFF]/15 transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(d.id)}
                            title="Delete Distributor"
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
        {filteredDistributors.length === 0 ? (
          <div className={corpCardClass}>
            <EmptyState
              compact
              icon={<Building2 className="w-5 h-5" />}
              title="No distributors found"
            />
          </div>
        ) : (
          filteredDistributors.map((d) => (
            <div key={d.id} className={`${corpCardClass} p-4 space-y-2.5`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                    {d.companyName}
                  </p>
                  <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                    {d.mobile} • {d.city || 'Jaunpur'}
                  </p>
                </div>
                <StatusBadge>{d.status}</StatusBadge>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#20283A]/10 dark:border-white/10 text-xs tabular-nums">
                <span className="text-[#748096] dark:text-[#A2ABC0]">
                  Due: {formatINR(d.outstandingAmount || 0)}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedDistributor(d)}
                    className={`${corpSecondaryBtnClass} !py-1 !px-2.5 text-xs`}
                  >
                    Ledger
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDistributor(d);
                      setModalOpen(true);
                    }}
                    className={`${corpSecondaryBtnClass} !py-1 !px-2.5 text-xs`}
                  >
                    Edit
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
        title="Delete Distributor?"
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
        <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
          Are you sure you want to remove this distributor profile? Existing
          purchase order history remains preserved.
        </p>
      </Modal>

      {/* Distributor Ledger & Detail Modal */}
      <Modal
        isOpen={Boolean(selectedDistributor)}
        onClose={() => setSelectedDistributor(null)}
        title={selectedDistributor?.companyName || 'Distributor Ledger'}
        subtitle="Vendor Ledger & Purchase Order Procurement History"
        maxWidthClass="max-w-4xl"
        footer={
          <button
            type="button"
            onClick={() => setSelectedDistributor(null)}
            className={corpSecondaryBtnClass}
          >
            Close
          </button>
        }
      >
        {selectedDistributor && (
          <div className="space-y-5 text-xs">
            <div className={`${corpSubtleClass} grid grid-cols-1 sm:grid-cols-3 gap-4 p-4`}>
              <div>
                <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] font-semibold block">
                  Contact Details
                </span>
                <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA] mt-0.5">
                  {selectedDistributor.contactPerson || 'N/A'}
                </p>
                <p className="text-[#748096] dark:text-[#A2ABC0]">
                  {selectedDistributor.mobile}
                </p>
                {selectedDistributor.email && (
                  <p className="text-[#748096] dark:text-[#A2ABC0]">
                    {selectedDistributor.email}
                  </p>
                )}
              </div>
              <div>
                <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] font-semibold block">
                  Tax & Registration
                </span>
                <p className="font-mono mt-0.5 text-[#20283A] dark:text-[#F2F4FA]">
                  GSTIN: {selectedDistributor.gstNumber || 'Unregistered'}
                </p>
                <p className="font-mono text-[#748096] dark:text-[#A2ABC0]">
                  PAN: {selectedDistributor.panNumber || 'N/A'}
                </p>
                <p className="text-[#748096] dark:text-[#A2ABC0]">
                  Terms: {selectedDistributor.paymentTerms || 'Net 30'}
                </p>
              </div>
              <div>
                <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] font-semibold block">
                  Bank Account
                </span>
                <p className="font-semibold mt-0.5 text-[#20283A] dark:text-[#F2F4FA]">
                  {selectedDistributor.bankName || 'N/A'}
                </p>
                <p className="font-mono text-[#748096] dark:text-[#A2ABC0]">
                  A/C: {selectedDistributor.accountNumber || 'N/A'}
                </p>
                <p className="font-mono text-[#748096] dark:text-[#A2ABC0]">
                  IFSC: {selectedDistributor.ifscCode || 'N/A'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <KpiCard
                label="Total Lifetime Purchases"
                value={formatINR(selectedDistributor.totalPurchases || 0)}
                tone="success"
              />
              <KpiCard
                label="Current Payable Balance"
                value={formatINR(selectedDistributor.outstandingAmount || 0)}
                tone="warning"
              />
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#20283A] dark:text-[#F2F4FA] mb-2">
                Procurement Orders & Invoices ({distributorPurchases.length})
              </h4>
              <div className={corpTableWrapClass}>
                <table className="w-full text-left text-xs">
                  <thead className={corpTableHeadClass}>
                    <tr>
                      <th className="p-2.5">Date / PO No</th>
                      <th className="p-2.5">Invoice No</th>
                      <th className="p-2.5">Items</th>
                      <th className="p-2.5 text-right">Amount</th>
                      <th className="p-2.5 text-right">Due</th>
                      <th className="p-2.5 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {distributorPurchases.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="text-center py-6 text-[#748096] dark:text-[#A2ABC0]"
                        >
                          No purchases recorded from this distributor yet.
                        </td>
                      </tr>
                    ) : (
                      distributorPurchases.map((p) => (
                        <tr key={p.id} className={corpTableRowClass}>
                          <td className="p-2.5">
                            <span className="font-semibold block text-[#20283A] dark:text-[#F2F4FA]">
                              {p.id}
                            </span>
                            <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                              {p.purchaseDate}
                            </span>
                          </td>
                          <td className="p-2.5 font-mono text-[11px]">
                            {p.invoiceNumber || '-'}
                          </td>
                          <td className="p-2.5">
                            {p.items?.length || 0} Products
                          </td>
                          <td className="p-2.5 text-right font-semibold tabular-nums">
                            {formatINR(p.grandTotal)}
                          </td>
                          <td className="p-2.5 text-right font-semibold text-[#B67312] dark:text-[#E8B054] tabular-nums">
                            {formatINR(p.dueAmount || 0)}
                          </td>
                          <td className="p-2.5 text-center">
                            <StatusBadge>{p.status}</StatusBadge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <DistributorModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingDistributor(null);
        }}
        onSave={handleSaveDistributor}
        initialData={editingDistributor}
      />
    </div>
  );
};
