import React, { useState } from 'react';
import {
  Building2,
  Database,
  Upload,
  Download,
  Moon,
  Sun,
  Palette,
  Save,
  QrCode,
  Check,
  Image as ImageIcon,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { initialCompanySettings } from '../../data/mockData';
import {
  PageHeader,
  StatusBadge,
  corpCardClass,
  corpSubtleClass,
  corpInputClass,
  corpLabelClass,
  corpPrimaryBtnClass,
  corpSecondaryBtnClass,
} from '../ui';

export const SettingsView: React.FC = () => {
  const {
    companySettings,
    updateCompanySettings,
    isDarkMode,
    toggleDarkMode,
    exportDatabaseJSON,
    importDatabaseJSON,
  } = useApp();

  const [formState, setFormState] = useState({ ...companySettings });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [statusNotice, setStatusNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setStatusNotice({ type, text });
    setTimeout(() => setStatusNotice(null), 4500);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanySettings(formState);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleResetToDefault = () => {
    setFormState({ ...initialCompanySettings });
    updateCompanySettings(initialCompanySettings);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const ok = importDatabaseJSON(content);
        if (ok) {
          showNotice('success', 'Database restored successfully from backup file.');
        } else {
          showNotice('error', 'Failed to import JSON file. Please check file format.');
        }
      }
    };
    reader.readAsText(file);
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldKey: 'logoUrl' | 'upiQrUrl' | 'signatureUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const dataUrl = evt.target?.result as string;
      if (dataUrl) {
        setFormState((prev) => ({ ...prev, [fieldKey]: dataUrl }));
      }
    };
    reader.readAsDataURL(file);
  };

  const generateUpiQr = () => {
    if (!formState.upiId) {
      showNotice('error', 'Please enter a valid UPI VPA ID first (e.g. solarix@hdfcbank).');
      return;
    }
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=${encodeURIComponent(
      formState.upiId
    )}&pn=${encodeURIComponent(formState.companyName || 'Solarix Energy')}`;
    setFormState((prev) => ({ ...prev, upiQrUrl: qrUrl }));
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        section="Management"
        title="ERP System Settings & Profile"
        subtitle="Configure company GSTIN, bank details for A4 invoice printouts, appearance mode & JSON backup"
        badge={
          savedSuccess ? (
            <StatusBadge variant="success">
              <Check className="w-3 h-3" />
              <span>Settings Saved</span>
            </StatusBadge>
          ) : undefined
        }
        actions={
          <button
            type="button"
            onClick={handleResetToDefault}
            className={corpSecondaryBtnClass}
          >
            Reset to Upadhyay Brother Profile
          </button>
        }
      />

      {statusNotice && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            statusNotice.type === 'success'
              ? 'bg-[#E3F3F0] dark:bg-[#70C6B8]/15 border-[#55AFA5]/30 text-[#278269] dark:text-[#70C6B8]'
              : 'bg-[#D14D58]/10 border-[#D14D58]/25 text-[#C43E4A] dark:text-[#F07882]'
          }`}
        >
          <span>{statusNotice.text}</span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="text-[11px] font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Company Profile Section */}
        <div className={`${corpCardClass} p-5 sm:p-6 space-y-5`}>
          <div className="flex items-center gap-2.5 border-b border-[#20283A]/10 dark:border-white/10 pb-3.5">
            <Building2 className="w-5 h-5 text-[#6575D8] dark:text-[#929FFF]" />
            <h3 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-base">
              Company Letterhead & GST Details
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={corpLabelClass}>Company Name *</label>
              <input
                type="text"
                required
                value={formState.companyName}
                onChange={(e) => setFormState({ ...formState, companyName: e.target.value })}
                className={`${corpInputClass} font-semibold`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Company Tagline / Subtitle</label>
              <input
                type="text"
                value={formState.tagline}
                onChange={(e) => setFormState({ ...formState, tagline: e.target.value })}
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>GSTIN Number *</label>
              <input
                type="text"
                required
                value={formState.gstNumber}
                onChange={(e) => setFormState({ ...formState, gstNumber: e.target.value })}
                className={`${corpInputClass} font-mono font-semibold text-[#6575D8] dark:text-[#929FFF]`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Company PAN Number</label>
              <input
                type="text"
                value={formState.panNumber || ''}
                onChange={(e) => setFormState({ ...formState, panNumber: e.target.value })}
                placeholder="e.g. AEIPU6555N"
                className={`${corpInputClass} font-mono uppercase`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>State & State Code</label>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="State Name"
                  value={formState.state || ''}
                  onChange={(e) => setFormState({ ...formState, state: e.target.value })}
                  className={`${corpInputClass} col-span-2`}
                />
                <input
                  type="text"
                  placeholder="Code (09)"
                  value={formState.stateCode || ''}
                  onChange={(e) => setFormState({ ...formState, stateCode: e.target.value })}
                  className={`${corpInputClass} col-span-1 font-mono text-center`}
                />
              </div>
            </div>

            <div>
              <label className={corpLabelClass}>Official Phone Number</label>
              <input
                type="text"
                value={formState.phone}
                onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Email Address</label>
              <input
                type="email"
                value={formState.email}
                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Invoice Number Prefix</label>
              <input
                type="text"
                value={formState.invoicePrefix}
                onChange={(e) => setFormState({ ...formState, invoicePrefix: e.target.value })}
                className={`${corpInputClass} font-mono`}
              />
            </div>

            <div className="md:col-span-2">
              <label className={corpLabelClass}>Full Office Address</label>
              <input
                type="text"
                value={formState.address}
                onChange={(e) => setFormState({ ...formState, address: e.target.value })}
                className={corpInputClass}
              />
            </div>
          </div>
        </div>

        {/* Bank & Payment Details */}
        <div className={`${corpCardClass} p-5 sm:p-6 space-y-5`}>
          <div className="flex items-center gap-2.5 border-b border-[#20283A]/10 dark:border-white/10 pb-3.5">
            <QrCode className="w-5 h-5 text-[#6575D8] dark:text-[#929FFF]" />
            <h3 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-base">
              Bank Account & Payment Details
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={corpLabelClass}>Bank Name</label>
              <input
                type="text"
                value={formState.bankName}
                onChange={(e) => setFormState({ ...formState, bankName: e.target.value })}
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Account Holder Name</label>
              <input
                type="text"
                placeholder="e.g. Upadhyay Brother Solar Works"
                value={formState.accountHolderName || ''}
                onChange={(e) =>
                  setFormState({ ...formState, accountHolderName: e.target.value })
                }
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Account Number</label>
              <input
                type="text"
                value={formState.accountNumber}
                onChange={(e) => setFormState({ ...formState, accountNumber: e.target.value })}
                className={`${corpInputClass} font-mono`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>IFSC Code</label>
              <input
                type="text"
                value={formState.ifscCode}
                onChange={(e) => setFormState({ ...formState, ifscCode: e.target.value })}
                className={`${corpInputClass} font-mono uppercase`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Bank Branch</label>
              <input
                type="text"
                value={formState.bankBranch || ''}
                onChange={(e) => setFormState({ ...formState, bankBranch: e.target.value })}
                placeholder="e.g. Jaunpur Main Branch"
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>UPI VPA ID</label>
              <input
                type="text"
                value={formState.upiId}
                onChange={(e) => setFormState({ ...formState, upiId: e.target.value })}
                className={`${corpInputClass} font-mono`}
              />
            </div>

            <div className="md:col-span-2">
              <label className={corpLabelClass}>Standard Invoice Terms & Conditions</label>
              <textarea
                rows={3}
                value={formState.termsAndConditions || ''}
                onChange={(e) =>
                  setFormState({ ...formState, termsAndConditions: e.target.value })
                }
                placeholder="Enter standard terms (one per line)..."
                className={`${corpInputClass} leading-relaxed`}
              />
            </div>
          </div>
        </div>

        {/* Company Logo, Payment QR Code & Digital Signature */}
        <div className={`${corpCardClass} p-5 sm:p-6 space-y-5`}>
          <div className="flex items-center gap-2.5 border-b border-[#20283A]/10 dark:border-white/10 pb-3.5">
            <ImageIcon className="w-5 h-5 text-[#6575D8] dark:text-[#929FFF]" />
            <h3 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-base">
              Invoice Media, Payment QR Code & Digital Signature
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* 1. Company Logo */}
            <div className={`${corpSubtleClass} p-4 space-y-3`}>
              <div className="flex items-center justify-between">
                <label className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-xs">
                  Company Logo
                </label>
                <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                  A4 Header
                </span>
              </div>

              <div className="w-full h-28 bg-white dark:bg-[#1A2030] rounded-xl border border-dashed border-[#20283A]/15 dark:border-white/15 flex items-center justify-center p-2 overflow-hidden">
                {formState.logoUrl ? (
                  <img
                    src={formState.logoUrl}
                    alt="Company Logo Preview"
                    className="max-h-24 max-w-full object-contain"
                  />
                ) : (
                  <span className="text-[#748096] dark:text-[#A2ABC0] text-xs">
                    No logo set
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Logo Image URL..."
                  value={formState.logoUrl}
                  onChange={(e) => setFormState({ ...formState, logoUrl: e.target.value })}
                  className={`${corpInputClass} text-xs`}
                />
                <label className={`${corpSecondaryBtnClass} w-full py-1.5 text-xs cursor-pointer`}>
                  <Upload className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />
                  <span>Upload Custom Logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'logoUrl')}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* 2. Payment UPI QR Code */}
            <div className={`${corpSubtleClass} p-4 space-y-3`}>
              <div className="flex items-center justify-between">
                <label className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-xs">
                  UPI Payment QR Code
                </label>
                <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                  Invoice Footer
                </span>
              </div>

              <div className="w-full h-28 bg-white dark:bg-[#1A2030] rounded-xl border border-dashed border-[#20283A]/15 dark:border-white/15 flex items-center justify-center p-2 overflow-hidden">
                {formState.upiQrUrl ? (
                  <img
                    src={formState.upiQrUrl}
                    alt="Payment QR Preview"
                    className="max-h-24 max-w-full object-contain"
                  />
                ) : (
                  <span className="text-[#748096] dark:text-[#A2ABC0] text-xs">
                    No QR code set
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="QR Code Image URL..."
                  value={formState.upiQrUrl}
                  onChange={(e) => setFormState({ ...formState, upiQrUrl: e.target.value })}
                  className={`${corpInputClass} text-xs`}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={generateUpiQr}
                    className={`${corpPrimaryBtnClass} flex-1 py-1.5 text-xs`}
                  >
                    Auto Generate QR
                  </button>
                  <label className={`${corpSecondaryBtnClass} py-1.5 px-2.5 text-xs cursor-pointer`}>
                    <Upload className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'upiQrUrl')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* 3. Digital Signature */}
            <div className={`${corpSubtleClass} p-4 space-y-3`}>
              <div className="flex items-center justify-between">
                <label className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-xs">
                  Digital Signature & Signatory
                </label>
                <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                  Authorized Sign
                </span>
              </div>

              <div className="w-full h-28 bg-white dark:bg-[#1A2030] rounded-xl border border-dashed border-[#20283A]/15 dark:border-white/15 flex items-center justify-center p-2 overflow-hidden">
                {formState.signatureUrl ? (
                  <img
                    src={formState.signatureUrl}
                    alt="Digital Signature Preview"
                    className="max-h-24 max-w-full object-contain contrast-125 dark:invert"
                  />
                ) : (
                  <span className="text-[#748096] dark:text-[#A2ABC0] text-xs">
                    No signature image set
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Signatory Designation (e.g. Managing Director)"
                  value={formState.authorizedSignatoryName || ''}
                  onChange={(e) =>
                    setFormState({ ...formState, authorizedSignatoryName: e.target.value })
                  }
                  className={`${corpInputClass} text-xs`}
                />

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Signature Image URL..."
                    value={formState.signatureUrl || ''}
                    onChange={(e) => setFormState({ ...formState, signatureUrl: e.target.value })}
                    className={`${corpInputClass} text-xs`}
                  />
                  <label className={`${corpSecondaryBtnClass} py-1.5 px-2.5 text-xs shrink-0 cursor-pointer`}>
                    <Upload className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'signatureUrl')}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Appearance & Database Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Appearance */}
          <div className={`${corpCardClass} p-5 sm:p-6 space-y-4`}>
            <div className="flex items-center gap-2.5 border-b border-[#20283A]/10 dark:border-white/10 pb-3.5">
              <Palette className="w-5 h-5 text-[#6575D8] dark:text-[#929FFF]" />
              <h3 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-base">
                Appearance & Theme Mode
              </h3>
            </div>

            <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
              SolarFlow Enterprise Edition pairs translucent frosted glass navigation with crisp, high-legibility financial surfaces across Light and Dark workspaces.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (isDarkMode) toggleDarkMode();
                }}
                className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  !isDarkMode
                    ? 'border-[#6575D8] bg-[#E9EAFE]/70 text-[#20283A]'
                    : 'border-white/10 bg-[#1A2030] text-[#A2ABC0] hover:text-[#F2F4FA]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Sun className="w-4 h-4 text-[#6575D8]" />
                  {!isDarkMode && <StatusBadge variant="indigo">Active</StatusBadge>}
                </div>
                <p className="text-xs font-semibold">Light Mode</p>
                <p className="text-[11px] opacity-80 mt-0.5">Cool Mist (#F3F5F9)</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isDarkMode) toggleDarkMode();
                }}
                className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  isDarkMode
                    ? 'border-[#929FFF] bg-[#929FFF]/15 text-[#F2F4FA]'
                    : 'border-[#20283A]/10 bg-[#F3F5F9] text-[#748096] hover:text-[#20283A]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Moon className="w-4 h-4 text-[#929FFF]" />
                  {isDarkMode && <StatusBadge variant="indigo">Active</StatusBadge>}
                </div>
                <p className="text-xs font-semibold">Dark Mode</p>
                <p className="text-[11px] opacity-80 mt-0.5">Midnight Slate (#141824)</p>
              </button>
            </div>
          </div>

          {/* Database Backup & Restore */}
          <div className={`${corpCardClass} p-5 sm:p-6 space-y-4`}>
            <div className="flex items-center gap-2.5 border-b border-[#20283A]/10 dark:border-white/10 pb-3.5">
              <Database className="w-5 h-5 text-[#6575D8] dark:text-[#929FFF]" />
              <h3 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-base">
                Database Backup & Restore
              </h3>
            </div>

            <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
              Export a complete single-file JSON backup containing customers, solar projects, invoices, purchases, and inventory logs.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={exportDatabaseJSON}
                className={`${corpSecondaryBtnClass} flex-1`}
              >
                <Download className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
                <span>Export Full ERP JSON</span>
              </button>

              <label className={`${corpSecondaryBtnClass} flex-1 cursor-pointer`}>
                <Upload className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
                <span>Restore from JSON</span>
                <input type="file" accept=".json" onChange={handleFileImport} className="hidden" />
              </label>
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex justify-end pt-2">
          <button type="submit" className={`${corpPrimaryBtnClass} px-6 py-2.5`}>
            <Save className="w-4 h-4" />
            <span>Save Company Profile & Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};
