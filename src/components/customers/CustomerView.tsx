import React, { useState, useMemo } from 'react';
import {
  UserPlus,
  Printer,
  Edit2,
  Trash2,
  Eye,
  X,
  CheckCircle2,
  FileCheck,
  Download,
  Users,
  Phone,
  MapPin,
  Mail,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Customer, ProjectType } from '../../types';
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

export const CustomerView: React.FC = () => {
  const {
    customers,
    projects,
    invoices,
    payments,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    triggerPrint,
    exportToCSV,
  } = useApp();

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deleteTargetCustomer, setDeleteTargetCustomer] = useState<Customer | null>(null);
  const [detailCustomer, setDetailCustomer] = useState<Customer | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [formError, setFormError] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    fatherName: '',
    mobile: '',
    altMobile: '',
    email: '',
    address: '',
    village: '',
    block: '',
    district: '',
    state: 'Uttar Pradesh',
    pincode: '',
    aadharNumber: '',
    gstNumber: '',
    projectType: 'Residential' as ProjectType,
    photoUrl: '',
  });

  const handleOpenAdd = () => {
    setEditingCustomer(null);
    setFormError(null);
    setFormData({
      name: '',
      fatherName: '',
      mobile: '',
      altMobile: '',
      email: '',
      address: '',
      village: '',
      block: '',
      district: '',
      state: 'Uttar Pradesh',
      pincode: '',
      aadharNumber: '',
      gstNumber: '',
      projectType: 'Residential',
      photoUrl: '',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (c: Customer) => {
    setEditingCustomer(c);
    setFormError(null);
    setFormData({
      name: c.name,
      fatherName: c.fatherName,
      mobile: c.mobile,
      altMobile: c.altMobile || '',
      email: c.email,
      address: c.address,
      village: c.village,
      block: c.block,
      district: c.district,
      state: c.state,
      pincode: c.pincode,
      aadharNumber: c.aadharNumber,
      gstNumber: c.gstNumber || '',
      projectType: c.projectType,
      photoUrl: c.photoUrl || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim() || !formData.mobile?.trim()) {
      setFormError('Please fill in required fields (Customer Name and Mobile Number).');
      return;
    }

    setFormError(null);
    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, formData);
        setToastType('success');
        setToastMessage(`Customer ${formData.name} updated successfully`);
        setHighlightedId(editingCustomer.id);
      } else {
        const newId = await addCustomer(formData);
        setToastType('success');
        setToastMessage(`New customer ${formData.name} added successfully`);
        if (newId) setHighlightedId(newId);
      }
      setModalOpen(false);
      setTimeout(() => {
        setToastMessage(null);
        setHighlightedId(null);
      }, 4000);
    } catch (err) {
      console.error(err);
      setFormError('Error saving customer record. Please try again.');
    }
  };

  const filteredCustomers = useMemo(() => {
    return (customers || []).filter((c) => {
      const q = search.toLowerCase();
      const matchesSearch =
        (c.name || '').toLowerCase().includes(q) ||
        (c.mobile || '').includes(q) ||
        (c.id || '').toLowerCase().includes(q) ||
        (c.district || '').toLowerCase().includes(q) ||
        (c.village || '').toLowerCase().includes(q);

      const matchesType = filterType === 'ALL' || c.projectType === filterType;
      return matchesSearch && matchesType;
    });
  }, [customers, search, filterType]);

  const handleExportCustomers = () => {
    exportToCSV('customers');
  };

  const detailProjects = useMemo(
    () => (detailCustomer ? projects.filter((p) => p.customerId === detailCustomer.id) : []),
    [detailCustomer, projects]
  );
  const detailInvoices = useMemo(
    () => (detailCustomer ? invoices.filter((i) => i.customerId === detailCustomer.id) : []),
    [detailCustomer, invoices]
  );
  const detailPayments = useMemo(
    () => (detailCustomer ? payments.filter((p) => p.customerId === detailCustomer.id) : []),
    [detailCustomer, payments]
  );

  const residentialCount = customers.filter((c) => c.projectType === 'Residential').length;
  const commercialCount = customers.filter((c) => c.projectType !== 'Residential').length;

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs font-medium flex items-center justify-between ${
            toastType === 'error'
              ? 'bg-[#D14D58]/10 border-[#D14D58]/25 text-[#C43E4A] dark:text-[#F07882]'
              : 'bg-[#E3F3F0] dark:bg-[#70C6B8]/15 border-[#55AFA5]/30 text-[#278269] dark:text-[#70C6B8]'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <PageHeader
        section="Overview"
        title="Customer Directory & CRM"
        subtitle="Manage solar consumers, KYC documents, plant categories, and site contact records"
        actions={
          <>
            <button onClick={handleExportCustomers} className={corpSecondaryBtnClass}>
              <Download className="w-4 h-4 text-[#748096] dark:text-[#A2ABC0]" />
              <span>Export CSV</span>
            </button>
            <button onClick={handleOpenAdd} className={corpPrimaryBtnClass}>
              <UserPlus className="w-4 h-4" />
              <span>Add Customer</span>
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          label="Total Customers"
          value={customers.length}
          subtext="Registered consumer accounts"
          icon={<Users className="w-4 h-4" />}
          tone="indigo"
        />
        <KpiCard
          label="Residential Clients"
          value={residentialCount}
          subtext="Home rooftop consumers"
          icon={<Users className="w-4 h-4" />}
          tone="success"
        />
        <KpiCard
          label="Commercial & Other"
          value={commercialCount}
          subtext="Commercial, industrial & govt."
          icon={<Users className="w-4 h-4" />}
          tone="neutral"
        />
      </div>

      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, mobile, customer ID, district..."
      >
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
          {['ALL', 'Residential', 'Commercial', 'Industrial', 'Government'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                filterType === type
                  ? 'bg-[#6575D8] dark:bg-[#929FFF] text-white dark:text-[#141824] font-semibold'
                  : 'bg-white dark:bg-[#1A2030] text-[#748096] dark:text-[#A2ABC0] border border-[#20283A]/10 dark:border-white/10 hover:text-[#20283A] dark:hover:text-[#F2F4FA]'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </FilterBar>

      {/* Desktop Table */}
      <div className={`hidden md:block ${corpTableWrapClass}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={corpTableHeadClass}>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Father Name</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      icon={<Users className="w-5 h-5" />}
                      title="No customers found"
                      description="Try adjusting your search or filter criteria, or add a new customer."
                    />
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => {
                  const isHighlighted = c.id === highlightedId;
                  return (
                    <tr
                      key={c.id}
                      className={`${corpTableRowClass} ${
                        isHighlighted ? 'bg-[#E9EAFE]/50 dark:bg-[#929FFF]/10' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#E9EAFE] dark:bg-[#929FFF]/15 border border-[#6575D8]/15 dark:border-[#929FFF]/20 text-[#6575D8] dark:text-[#929FFF] flex items-center justify-center font-semibold text-sm shrink-0">
                            {c.name ? c.name[0].toUpperCase() : 'C'}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-sm truncate">
                                {c.name}
                              </p>
                              {isHighlighted && <StatusBadge variant="indigo">Saved</StatusBadge>}
                            </div>
                            <p className="font-mono text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                              {c.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-[#748096] dark:text-[#A2ABC0]">
                        {c.fatherName || '—'}
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                          {c.mobile}
                        </p>
                        <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] truncate max-w-[160px]">
                          {c.email || 'No email'}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 max-w-[220px]">
                        <p className="text-[#20283A] dark:text-[#F2F4FA] font-medium truncate">
                          {[c.district, c.state].filter(Boolean).join(', ') || '—'}
                        </p>
                        <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] truncate">
                          {c.address || c.village || '—'}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <StatusBadge
                          variant={
                            c.projectType === 'Residential'
                              ? 'success'
                              : c.projectType === 'Commercial'
                              ? 'indigo'
                              : c.projectType === 'Industrial'
                              ? 'warning'
                              : 'neutral'
                          }
                        >
                          {c.projectType}
                        </StatusBadge>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailCustomer(c)}
                            className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#6575D8] dark:hover:text-[#929FFF] hover:bg-[#E9EAFE]/60 dark:hover:bg-[#929FFF]/10 border border-transparent hover:border-[#6575D8]/20 transition-colors cursor-pointer"
                            title="View Profile & Documents"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => triggerPrint('customer_card', c)}
                            className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#20283A] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-[#262D3F] border border-transparent hover:border-[#20283A]/10 dark:hover:border-white/10 transition-colors cursor-pointer"
                            title="Print Customer Card"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(c)}
                            className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#6575D8] dark:hover:text-[#929FFF] hover:bg-[#E9EAFE]/60 dark:hover:bg-[#929FFF]/10 border border-transparent hover:border-[#6575D8]/20 transition-colors cursor-pointer"
                            title="Edit Customer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTargetCustomer(c)}
                            className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#D14D58] dark:hover:text-[#F07882] hover:bg-[#D14D58]/10 border border-transparent hover:border-[#D14D58]/20 transition-colors cursor-pointer"
                            title="Delete Customer"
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
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden space-y-3">
        {filteredCustomers.length === 0 ? (
          <div className={corpCardClass}>
            <EmptyState
              icon={<Users className="w-5 h-5" />}
              title="No customers found"
              description="Adjust filters or add a new customer."
              compact
            />
          </div>
        ) : (
          filteredCustomers.map((c) => (
            <div key={c.id} className={`${corpCardClass} p-4 space-y-3`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#E9EAFE] dark:bg-[#929FFF]/15 border border-[#6575D8]/15 dark:border-[#929FFF]/20 text-[#6575D8] dark:text-[#929FFF] flex items-center justify-center font-semibold text-sm shrink-0">
                    {c.name ? c.name[0].toUpperCase() : 'C'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#20283A] dark:text-[#F2F4FA] truncate">
                      {c.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                      {c.id}
                    </p>
                  </div>
                </div>
                <StatusBadge
                  variant={
                    c.projectType === 'Residential'
                      ? 'success'
                      : c.projectType === 'Commercial'
                      ? 'indigo'
                      : 'neutral'
                  }
                >
                  {c.projectType}
                </StatusBadge>
              </div>

              <div className="grid grid-cols-1 gap-1.5 text-xs text-[#748096] dark:text-[#A2ABC0]">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span className="tabular-nums text-[#20283A] dark:text-[#F2F4FA] font-medium">
                    {c.mobile}
                  </span>
                </div>
                {c.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{c.email}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {[c.village, c.district, c.state].filter(Boolean).join(', ') || '—'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-[#20283A]/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setDetailCustomer(c)}
                  className={`${corpSecondaryBtnClass} px-2.5 py-1.5 text-xs`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerPrint('customer_card', c)}
                  className={`${corpSecondaryBtnClass} px-2.5 py-1.5 text-xs`}
                >
                  <Printer className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenEdit(c)}
                  className={`${corpSecondaryBtnClass} px-2.5 py-1.5 text-xs`}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTargetCustomer(c)}
                  className="p-1.5 rounded-lg border border-[#D14D58]/25 text-[#D14D58] dark:text-[#F07882] hover:bg-[#D14D58]/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ADD / EDIT CUSTOMER MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCustomer ? 'Edit Customer Details' : 'Add New Solar Customer'}
        subtitle="Enter consumer profile, KYC identifiers, and installation address"
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {formError && (
            <div className="px-3.5 py-2.5 rounded-xl bg-[#D14D58]/10 border border-[#D14D58]/25 text-xs font-medium text-[#C43E4A] dark:text-[#F07882]">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={corpLabelClass}>Customer Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Ramesh Chandra"
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Father Name</label>
              <input
                type="text"
                value={formData.fatherName}
                onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                placeholder="e.g. Ram Kumar"
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Mobile Number *</label>
              <input
                type="text"
                required
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                placeholder="10 Digit Mobile"
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Alternative Number</label>
              <input
                type="text"
                value={formData.altMobile}
                onChange={(e) => setFormData({ ...formData, altMobile: e.target.value })}
                placeholder="Alternate Mobile"
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@domain.com"
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Project Category</label>
              <select
                value={formData.projectType}
                onChange={(e) =>
                  setFormData({ ...formData, projectType: e.target.value as ProjectType })
                }
                className={corpSelectClass}
              >
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Industrial">Industrial</option>
                <option value="Government">Government</option>
              </select>
            </div>

            <div>
              <label className={corpLabelClass}>Village / Locality</label>
              <input
                type="text"
                value={formData.village}
                onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                placeholder="Village Name"
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Block / Tehsil</label>
              <input
                type="text"
                value={formData.block}
                onChange={(e) => setFormData({ ...formData, block: e.target.value })}
                placeholder="Tehsil / Block"
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>District</label>
              <input
                type="text"
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                placeholder="District"
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>State</label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Pincode</label>
              <input
                type="text"
                value={formData.pincode}
                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                placeholder="6 Digit PIN"
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Aadhar Number</label>
              <input
                type="text"
                value={formData.aadharNumber}
                onChange={(e) => setFormData({ ...formData, aadharNumber: e.target.value })}
                placeholder="12 Digit Aadhar"
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>GST Number (Optional)</label>
              <input
                type="text"
                value={formData.gstNumber}
                onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
                placeholder="15 Digit GSTIN"
                className={corpInputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className={corpLabelClass}>Full Installation Address</label>
              <textarea
                rows={2}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="House No, Street, Landmark..."
                className={corpInputClass}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#20283A]/10 dark:border-white/10 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className={corpSecondaryBtnClass}
            >
              Cancel
            </button>
            <button type="submit" className={corpPrimaryBtnClass}>
              Save Customer Record
            </button>
          </div>
        </form>
      </Modal>

      {/* DETAIL PROFILE DRAWER */}
      {detailCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-end bg-[#141824]/55 backdrop-blur-sm"
          onClick={() => setDetailCustomer(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#242C3E] h-full p-6 shadow-2xl border-l border-[#20283A]/10 dark:border-white/10 overflow-y-auto space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#20283A]/10 dark:border-white/10 pb-4">
              <div>
                <h3 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-base">
                  Customer Profile
                </h3>
                <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                  Linked account & KYC overview
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailCustomer(null)}
                className="p-1.5 rounded-lg text-[#748096] hover:text-[#20283A] dark:text-[#A2ABC0] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-[#262D3F] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-[#E9EAFE] dark:bg-[#929FFF]/15 border border-[#6575D8]/15 dark:border-[#929FFF]/20 text-[#6575D8] dark:text-[#929FFF] flex items-center justify-center font-semibold text-xl shrink-0">
                {detailCustomer.name ? detailCustomer.name[0].toUpperCase() : 'C'}
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-base truncate">
                  {detailCustomer.name}
                </h4>
                <p className="font-mono text-xs text-[#6575D8] dark:text-[#929FFF]">
                  {detailCustomer.id}
                </p>
                <div className="mt-1">
                  <StatusBadge variant="indigo">{detailCustomer.projectType}</StatusBadge>
                </div>
              </div>
            </div>

            <div className={`${corpSubtleClass} p-4 space-y-2 text-xs text-[#20283A] dark:text-[#F2F4FA]`}>
              <div className="flex justify-between gap-3">
                <span className="text-[#748096] dark:text-[#A2ABC0]">Father Name</span>
                <span className="font-medium text-right">{detailCustomer.fatherName || '—'}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#748096] dark:text-[#A2ABC0]">Mobile</span>
                <span className="font-medium tabular-nums">{detailCustomer.mobile}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#748096] dark:text-[#A2ABC0]">Alt Mobile</span>
                <span className="font-medium tabular-nums">{detailCustomer.altMobile || '—'}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#748096] dark:text-[#A2ABC0]">Email</span>
                <span className="font-medium truncate">{detailCustomer.email || '—'}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#748096] dark:text-[#A2ABC0]">Aadhar Number</span>
                <span className="font-mono">{detailCustomer.aadharNumber || '—'}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-[#748096] dark:text-[#A2ABC0]">GSTIN</span>
                <span className="font-mono">{detailCustomer.gstNumber || '—'}</span>
              </div>
              <div className="pt-2 border-t border-[#20283A]/10 dark:border-white/10">
                <span className="text-[#748096] dark:text-[#A2ABC0] block mb-0.5">Location</span>
                <p className="font-medium">
                  {[
                    detailCustomer.village,
                    detailCustomer.district,
                    detailCustomer.state,
                    detailCustomer.pincode,
                  ]
                    .filter(Boolean)
                    .join(', ') || '—'}
                </p>
                {detailCustomer.address && (
                  <p className="text-[#748096] dark:text-[#A2ABC0] mt-0.5">
                    {detailCustomer.address}
                  </p>
                )}
              </div>
            </div>

            {/* Linked Activity Summary */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className={`${corpSubtleClass} p-3`}>
                <p className="text-[10px] uppercase tracking-wider text-[#748096] dark:text-[#A2ABC0] font-semibold">
                  Projects
                </p>
                <p className="text-base font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums mt-0.5">
                  {detailProjects.length}
                </p>
              </div>
              <div className={`${corpSubtleClass} p-3`}>
                <p className="text-[10px] uppercase tracking-wider text-[#748096] dark:text-[#A2ABC0] font-semibold">
                  Invoices
                </p>
                <p className="text-base font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums mt-0.5">
                  {detailInvoices.length}
                </p>
              </div>
              <div className={`${corpSubtleClass} p-3`}>
                <p className="text-[10px] uppercase tracking-wider text-[#748096] dark:text-[#A2ABC0] font-semibold">
                  Receipts
                </p>
                <p className="text-base font-semibold text-[#278269] dark:text-[#70C6B8] tabular-nums mt-0.5">
                  {detailPayments.length}
                </p>
              </div>
            </div>

            {/* Documents List */}
            <div>
              <h5 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-xs mb-2.5 flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
                <span>Uploaded Solar Documents ({detailCustomer.documents?.length || 0})</span>
              </h5>

              <div className="space-y-2">
                {detailCustomer.documents && detailCustomer.documents.length > 0 ? (
                  detailCustomer.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className={`${corpSubtleClass} p-3 flex items-center justify-between text-xs`}
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[#20283A] dark:text-[#F2F4FA] truncate">
                          {doc.title}
                        </p>
                        <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                          {doc.fileType} &middot; {doc.size} &middot; {doc.uploadDate}
                        </p>
                      </div>
                      <StatusBadge variant="success">Verified</StatusBadge>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#748096] dark:text-[#A2ABC0] py-2">
                    No documents uploaded yet.
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                triggerPrint('customer_card', detailCustomer);
                setDetailCustomer(null);
              }}
              className={`${corpPrimaryBtnClass} w-full`}
            >
              <Printer className="w-4 h-4" />
              <span>Print Customer Pass Card</span>
            </button>
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(deleteTargetCustomer)}
        onClose={() => setDeleteTargetCustomer(null)}
        title="Delete Customer?"
        maxWidthClass="max-w-sm"
        footer={
          deleteTargetCustomer && (
            <>
              <button
                type="button"
                onClick={() => setDeleteTargetCustomer(null)}
                className={corpSecondaryBtnClass}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteCustomer(deleteTargetCustomer.id);
                  setDeleteTargetCustomer(null);
                }}
                className={corpDangerBtnClass}
              >
                Delete Customer
              </button>
            </>
          )
        }
      >
        <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
          Are you sure you want to delete customer{' '}
          <strong className="text-[#20283A] dark:text-[#F2F4FA]">
            {deleteTargetCustomer?.name}
          </strong>
          ? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
};
