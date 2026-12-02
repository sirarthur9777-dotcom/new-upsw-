import React, { useState, useEffect } from 'react';
import {
  Building2,
  Phone,
  Mail,
  UserCheck,
  Save,
  AlertCircle,
} from 'lucide-react';
import { Distributor } from '../../types';
import {
  Modal,
  corpInputClass,
  corpSelectClass,
  corpLabelClass,
  corpPrimaryBtnClass,
  corpSecondaryBtnClass,
} from '../ui';

interface DistributorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<Distributor, 'id' | 'createdAt'>) => Promise<any>;
  initialData?: Distributor | null;
}

export const DistributorModal: React.FC<DistributorModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
}) => {
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Jaunpur');
  const [state, setState] = useState('Uttar Pradesh');
  const [pincode, setPincode] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Net 30');
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setCompanyName(initialData.companyName || '');
      setContactPerson(initialData.contactPerson || '');
      setMobile(initialData.mobile || '');
      setEmail(initialData.email || '');
      setGstNumber(initialData.gstNumber || '');
      setPanNumber(initialData.panNumber || '');
      setAddress(initialData.address || '');
      setCity(initialData.city || 'Jaunpur');
      setState(initialData.state || 'Uttar Pradesh');
      setPincode(initialData.pincode || '');
      setBankName(initialData.bankName || '');
      setAccountNumber(initialData.accountNumber || '');
      setIfscCode(initialData.ifscCode || '');
      setPaymentTerms(initialData.paymentTerms || 'Net 30');
      setStatus(initialData.status || 'Active');
      setNotes(initialData.notes || '');
    } else {
      setCompanyName('');
      setContactPerson('');
      setMobile('');
      setEmail('');
      setGstNumber('');
      setPanNumber('');
      setAddress('');
      setCity('Jaunpur');
      setState('Uttar Pradesh');
      setPincode('');
      setBankName('');
      setAccountNumber('');
      setIfscCode('');
      setPaymentTerms('Net 30');
      setStatus('Active');
      setNotes('');
    }
    setError(null);
  }, [initialData, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) {
      setError('Company / Distributor Name is required');
      return;
    }
    if (!mobile.trim()) {
      setError('Contact Phone number is required');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSave({
        companyName: companyName.trim(),
        contactPerson: contactPerson.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        gstNumber: gstNumber.trim().toUpperCase(),
        panNumber: panNumber.trim().toUpperCase(),
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        bankName: bankName.trim(),
        accountNumber: accountNumber.trim(),
        ifscCode: ifscCode.trim().toUpperCase(),
        paymentTerms,
        status,
        notes: notes.trim(),
        totalPurchases: initialData?.totalPurchases || 0,
        outstandingAmount: initialData?.outstandingAmount || 0,
      });
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save distributor details');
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
          ? 'Edit Distributor / Supplier'
          : 'Add New Distributor / Supplier'
      }
      subtitle="Manage solar vendor profile, GSTIN tax credentials, and bank payout details"
      maxWidthClass="max-w-3xl"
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
            form="distributor-modal-form"
            disabled={isSubmitting}
            className={corpPrimaryBtnClass}
          >
            <Save className="w-4 h-4" />
            <span>
              {isSubmitting
                ? 'Saving...'
                : initialData
                ? 'Update Distributor'
                : 'Save Distributor'}
            </span>
          </button>
        </>
      }
    >
      <form
        id="distributor-modal-form"
        onSubmit={handleSubmit}
        className="space-y-5 text-xs"
      >
        {error && (
          <div className="p-3 rounded-xl bg-[#D14D58]/10 border border-[#D14D58]/25 flex items-center gap-2.5 text-xs text-[#C43E4A] dark:text-[#F07882] font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <h3 className="text-[11px] font-semibold text-[#748096] dark:text-[#A2ABC0] uppercase tracking-wider mb-3">
            1. Business & Contact Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={corpLabelClass}>Company / Firm Name *</label>
              <div className="relative">
                <Building2 className="w-4 h-4 absolute left-3 top-2.5 text-[#748096] dark:text-[#A2ABC0]" />
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Waaree Energies Ltd / Gautam Solar"
                  className={`${corpInputClass} pl-9`}
                />
              </div>
            </div>

            <div>
              <label className={corpLabelClass}>Contact Person Name</label>
              <div className="relative">
                <UserCheck className="w-4 h-4 absolute left-3 top-2.5 text-[#748096] dark:text-[#A2ABC0]" />
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="e.g. Rajesh Kumar"
                  className={`${corpInputClass} pl-9`}
                />
              </div>
            </div>

            <div>
              <label className={corpLabelClass}>Mobile / Phone Number *</label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3 top-2.5 text-[#748096] dark:text-[#A2ABC0]" />
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className={`${corpInputClass} pl-9`}
                />
              </div>
            </div>

            <div>
              <label className={corpLabelClass}>Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-2.5 text-[#748096] dark:text-[#A2ABC0]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. sales@vendor.com"
                  className={`${corpInputClass} pl-9`}
                />
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-[11px] font-semibold text-[#748096] dark:text-[#A2ABC0] uppercase tracking-wider mb-3">
            2. GSTIN & Tax Identifications
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={corpLabelClass}>GST Number (GSTIN)</label>
              <input
                type="text"
                maxLength={15}
                value={gstNumber}
                onChange={(e) => {
                  const val = e.target.value.toUpperCase();
                  setGstNumber(val);
                  if (val.length >= 10 && !panNumber) {
                    const derivedPan = val.substring(2, 12);
                    if (/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(derivedPan)) {
                      setPanNumber(derivedPan);
                    }
                  }
                }}
                placeholder="09AAAAA0000A1Z5"
                className={`${corpInputClass} font-mono uppercase`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>PAN Number</label>
              <input
                type="text"
                maxLength={10}
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                placeholder="AAAAA0000A"
                className={`${corpInputClass} font-mono uppercase`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Payment Credit Terms</label>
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
          </div>
        </div>

        <div>
          <h3 className="text-[11px] font-semibold text-[#748096] dark:text-[#A2ABC0] uppercase tracking-wider mb-3">
            3. Business Address
          </h3>
          <div className="space-y-3">
            <div>
              <label className={corpLabelClass}>
                Street / Industrial Area / Office Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Plot No. 45, Phase 2, Industrial Area"
                className={corpInputClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={corpLabelClass}>City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Jaunpur / Varanasi / Noida"
                  className={corpInputClass}
                />
              </div>
              <div>
                <label className={corpLabelClass}>State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="Uttar Pradesh"
                  className={corpInputClass}
                />
              </div>
              <div>
                <label className={corpLabelClass}>PIN Code</label>
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="222001"
                  className={corpInputClass}
                />
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-[11px] font-semibold text-[#748096] dark:text-[#A2ABC0] uppercase tracking-wider mb-3">
            4. Banking & Settlement Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={corpLabelClass}>Bank Name</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="State Bank of India / HDFC"
                className={corpInputClass}
              />
            </div>
            <div>
              <label className={corpLabelClass}>Account Number</label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="987654321000"
                className={`${corpInputClass} font-mono`}
              />
            </div>
            <div>
              <label className={corpLabelClass}>IFSC Code</label>
              <input
                type="text"
                maxLength={11}
                value={ifscCode}
                onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                placeholder="SBIN0001234"
                className={`${corpInputClass} font-mono uppercase`}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={corpLabelClass}>Distributor Status</label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as 'Active' | 'Inactive')
              }
              className={corpSelectClass}
            >
              <option value="Active">Active Vendor</option>
              <option value="Inactive">Inactive / Suspended</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={corpLabelClass}>Internal Remarks / Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Authorised tier-1 distributor, free delivery on orders > ₹2L"
              className={corpInputClass}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};
