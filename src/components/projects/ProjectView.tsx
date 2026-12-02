import React, { useState } from 'react';
import {
  Sun,
  Plus,
  Edit2,
  Trash2,
  Download,
  LayoutGrid,
  Table as TableIcon,
  CheckCircle2,
  Clock,
  Zap,
  MapPin,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Project, SystemType, ProjectStatus, ProjectType } from '../../types';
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

export const ProjectView: React.FC = () => {
  const { projects, customers, employees, addProject, updateProject, deleteProject } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deleteTargetProject, setDeleteTargetProject] = useState<Project | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    customerId: '',
    customerName: '',
    customerMobile: '',
    projectType: 'Residential' as ProjectType,
    systemType: 'Hybrid' as SystemType,
    capacityKW: 5,
    panelsCount: 10,
    panelModel: 'Adani 540W Mono PERC',
    inverterModel: 'Luminous 5KVA Hybrid',
    batteryCount: 4,
    batteryModel: 'Luminous 150Ah Tubular',
    structureType: 'HDG High Structure',
    installationDate: new Date().toISOString().split('T')[0],
    completionDate: '',
    warrantyYears: 5,
    technicianAssigned: employees[0]?.name || 'Amit Kumar',
    status: 'Pending' as ProjectStatus,
    progressPercent: 10,
    location: '',
    notes: '',
  });

  const handleOpenAdd = () => {
    setEditingProject(null);
    const firstCust = customers[0];
    setFormData({
      customerId: firstCust?.id || '',
      customerName: firstCust?.name || '',
      customerMobile: firstCust?.mobile || '',
      projectType: firstCust?.projectType || 'Residential',
      systemType: 'Hybrid',
      capacityKW: 5,
      panelsCount: 10,
      panelModel: 'Waaree 540W Mono PERC',
      inverterModel: 'Growatt 5kW Hybrid',
      batteryCount: 4,
      batteryModel: 'Exide 150Ah Tubular',
      structureType: 'Super High Structure HDG',
      installationDate: new Date().toISOString().split('T')[0],
      completionDate: '',
      warrantyYears: 5,
      technicianAssigned: employees[0]?.name || 'Amit Kumar',
      status: 'Pending',
      progressPercent: 10,
      location: firstCust ? `${firstCust.district}, ${firstCust.state}` : 'Local Site',
      notes: '',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (p: Project) => {
    setEditingProject(p);
    setFormData({
      customerId: p.customerId,
      customerName: p.customerName,
      customerMobile: p.customerMobile,
      projectType: p.projectType,
      systemType: p.systemType,
      capacityKW: p.capacityKW,
      panelsCount: p.panelsCount,
      panelModel: p.panelModel,
      inverterModel: p.inverterModel,
      batteryCount: p.batteryCount || 0,
      batteryModel: p.batteryModel || '',
      structureType: p.structureType,
      installationDate: p.installationDate,
      completionDate: p.completionDate || '',
      warrantyYears: p.warrantyYears,
      technicianAssigned: p.technicianAssigned,
      status: p.status,
      progressPercent: p.progressPercent,
      location: p.location,
      notes: p.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProject) {
      updateProject(editingProject.id, formData);
    } else {
      addProject(formData);
    }
    setModalOpen(false);
  };

  const handleExportExcel = () => {
    if (projects.length === 0) {
      setExportNotice('No solar projects available to export right now.');
      setTimeout(() => setExportNotice(null), 3500);
      return;
    }

    const headers = [
      'Project ID',
      'Customer Name',
      'Mobile',
      'Location',
      'Project Type',
      'System Type',
      'Capacity (KW)',
      'Panels Count',
      'Panel Model',
      'Inverter Model',
      'Battery Count',
      'Battery Model',
      'Structure Type',
      'Assigned Technician',
      'Installation Date',
      'Warranty (Years)',
      'Status',
      'Progress (%)',
      'Notes',
    ];

    const rows = projects.map((p) => [
      `"${p.projectId || ''}"`,
      `"${p.customerName || ''}"`,
      `"${p.customerMobile || ''}"`,
      `"${p.location || ''}"`,
      `"${p.projectType || ''}"`,
      `"${p.systemType || ''}"`,
      p.capacityKW || 0,
      p.panelsCount || 0,
      `"${p.panelModel || ''}"`,
      `"${p.inverterModel || ''}"`,
      p.batteryCount || 0,
      `"${p.batteryModel || ''}"`,
      `"${p.structureType || ''}"`,
      `"${p.technicianAssigned || ''}"`,
      `"${p.installationDate || ''}"`,
      p.warrantyYears || 0,
      `"${p.status || ''}"`,
      `${p.progressPercent || 0}%`,
      `"${(p.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `UPSW_Solar_Projects_Export_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.projectId.toLowerCase().includes(search.toLowerCase()) ||
      p.customerName.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = projects.filter((p) => p.status === 'Running' || p.status === 'Pending').length;
  const completedCount = projects.filter((p) => p.status === 'Completed').length;
  const totalKW = projects.reduce((sum, p) => sum + (Number(p.capacityKW) || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        section="Overview"
        title="Solar Project Management"
        subtitle="Track solar system installations, plant capacity (KW), technicians, and site progress"
        actions={
          <>
            <button onClick={handleExportExcel} className={corpSecondaryBtnClass}>
              <Download className="w-4 h-4 text-[#748096] dark:text-[#A2ABC0]" />
              <span>Export CSV</span>
            </button>
            <button onClick={handleOpenAdd} className={corpPrimaryBtnClass}>
              <Plus className="w-4 h-4" />
              <span>Create Solar Project</span>
            </button>
          </>
        }
      />

      {exportNotice && (
        <div className="px-4 py-3 rounded-xl bg-[#C98218]/10 border border-[#C98218]/25 text-xs font-medium text-[#B67312] dark:text-[#E8B054]">
          {exportNotice}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          label="Active Installations"
          value={activeCount}
          subtext="Pending or currently running"
          icon={<Clock className="w-4 h-4" />}
          tone="warning"
        />
        <KpiCard
          label="Completed Sites"
          value={completedCount}
          subtext="Commissioned & handed over"
          icon={<CheckCircle2 className="w-4 h-4" />}
          tone="success"
        />
        <KpiCard
          label="Total Installed Capacity"
          value={`${totalKW.toLocaleString()} kW`}
          subtext={`Across ${projects.length} solar projects`}
          icon={<Zap className="w-4 h-4" />}
          tone="indigo"
        />
      </div>

      <FilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search Project ID, Customer, Location..."
      >
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
          {['ALL', 'Pending', 'Running', 'Completed', 'Cancelled'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#6575D8] dark:bg-[#929FFF] text-white dark:text-[#141824] font-semibold'
                  : 'bg-white dark:bg-[#1A2030] text-[#748096] dark:text-[#A2ABC0] border border-[#20283A]/10 dark:border-white/10 hover:text-[#20283A] dark:hover:text-[#F2F4FA]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-1 bg-[#E9EDF5]/75 dark:bg-[#1A2030] p-1 rounded-xl border border-[#20283A]/10 dark:border-white/10">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              viewMode === 'table'
                ? 'bg-white dark:bg-[#242C3E] text-[#6575D8] dark:text-[#929FFF] shadow-xs'
                : 'text-[#748096] dark:text-[#A2ABC0] hover:text-[#20283A] dark:hover:text-[#F2F4FA]'
            }`}
            title="Table View"
          >
            <TableIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('card')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              viewMode === 'card'
                ? 'bg-white dark:bg-[#242C3E] text-[#6575D8] dark:text-[#929FFF] shadow-xs'
                : 'text-[#748096] dark:text-[#A2ABC0] hover:text-[#20283A] dark:hover:text-[#F2F4FA]'
            }`}
            title="Card View"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      </FilterBar>

      {/* DESKTOP TABLE VIEW */}
      {viewMode === 'table' && (
        <div className={`hidden md:block ${corpTableWrapClass}`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={corpTableHeadClass}>
                  <th className="px-4 py-3">Project ID</th>
                  <th className="px-4 py-3">Customer & Location</th>
                  <th className="px-4 py-3">Capacity & System</th>
                  <th className="px-4 py-3">Hardware Specs</th>
                  <th className="px-4 py-3">Technician</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-xs text-[#20283A] dark:text-[#F2F4FA]">
                {filteredProjects.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <EmptyState
                        icon={<Sun className="w-5 h-5" />}
                        title="No solar projects found"
                        description="Try clearing filters or create a new solar project."
                      />
                    </td>
                  </tr>
                ) : (
                  filteredProjects.map((p) => (
                    <tr key={p.id} className={corpTableRowClass}>
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-xs font-semibold text-[#6575D8] dark:text-[#929FFF] bg-[#E9EAFE] dark:bg-[#929FFF]/15 px-2 py-0.5 rounded-md border border-[#6575D8]/15 dark:border-[#929FFF]/20 inline-block">
                          {p.projectId}
                        </span>
                        <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] mt-1 block tabular-nums">
                          {p.installationDate}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-sm">
                          {p.customerName}
                        </p>
                        <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] tabular-nums">
                          {p.customerMobile}
                        </p>
                        <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] truncate max-w-[200px]">
                          {p.location}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-sm tabular-nums block">
                          {p.capacityKW} kW
                        </span>
                        <div className="flex items-center gap-1.5 mt-1">
                          <StatusBadge variant="neutral">{p.systemType}</StatusBadge>
                          <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                            {p.projectType}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 max-w-[220px]">
                        <p className="font-medium text-[#20283A] dark:text-[#F2F4FA] truncate">
                          {p.panelsCount}x {p.panelModel}
                        </p>
                        <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] truncate">
                          Inverter: {p.inverterModel}
                        </p>
                        {p.batteryModel && (
                          <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] truncate">
                            Battery: {p.batteryCount}x {p.batteryModel}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#20283A] dark:text-[#F2F4FA]">
                          {p.technicianAssigned}
                        </p>
                        <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                          Warranty: {p.warrantyYears} yrs
                        </p>
                      </td>

                      <td className="px-4 py-3.5 min-w-[140px]">
                        <div className="flex justify-between items-center text-[11px] mb-1">
                          <span className="text-[#748096] dark:text-[#A2ABC0]">Progress</span>
                          <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                            {p.progressPercent}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[#E9EDF5] dark:bg-[#1A2030] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#6575D8] dark:bg-[#929FFF] transition-all duration-300 rounded-full"
                            style={{ width: `${p.progressPercent}%` }}
                          />
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <StatusBadge>{p.status}</StatusBadge>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(p)}
                            className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#6575D8] dark:hover:text-[#929FFF] hover:bg-[#E9EAFE]/60 dark:hover:bg-[#929FFF]/10 border border-transparent hover:border-[#6575D8]/20 transition-colors cursor-pointer"
                            title="Edit Project"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTargetProject(p)}
                            className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#D14D58] dark:hover:text-[#F07882] hover:bg-[#D14D58]/10 border border-transparent hover:border-[#D14D58]/20 transition-colors cursor-pointer"
                            title="Delete Project"
                          >
                            <Trash2 className="w-4 h-4" />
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
      )}

      {/* CARD VIEW (Always on mobile, selectable on desktop) */}
      <div
        className={`${
          viewMode === 'card' ? 'grid' : 'grid md:hidden'
        } grid-cols-1 md:grid-cols-2 gap-4`}
      >
        {filteredProjects.length === 0 ? (
          <div className={`col-span-full ${corpCardClass}`}>
            <EmptyState
              icon={<Sun className="w-5 h-5" />}
              title="No solar projects found"
              description="Try clearing filters or create a new solar project."
            />
          </div>
        ) : (
          filteredProjects.map((p) => (
            <div key={p.id} className={`${corpCardClass} p-5 space-y-4`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-semibold text-[#6575D8] dark:text-[#929FFF] bg-[#E9EAFE] dark:bg-[#929FFF]/15 px-2 py-0.5 rounded-md border border-[#6575D8]/15 dark:border-[#929FFF]/20">
                      {p.projectId}
                    </span>
                    <StatusBadge variant="neutral">{p.systemType}</StatusBadge>
                  </div>

                  <h3 className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-base mt-2 truncate">
                    {p.customerName}
                  </h3>
                  <p className="text-xs text-[#748096] dark:text-[#A2ABC0] flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{p.location}</span>
                  </p>
                </div>

                <StatusBadge>{p.status}</StatusBadge>
              </div>

              <div className={`grid grid-cols-3 gap-2 p-3 ${corpSubtleClass} text-center text-xs`}>
                <div>
                  <p className="text-[10px] text-[#748096] dark:text-[#A2ABC0] uppercase font-semibold">
                    Capacity
                  </p>
                  <p className="font-semibold text-[#6575D8] dark:text-[#929FFF] tabular-nums mt-0.5">
                    {p.capacityKW} kW
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#748096] dark:text-[#A2ABC0] uppercase font-semibold">
                    Panels
                  </p>
                  <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums mt-0.5">
                    {p.panelsCount} Nos
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-[#748096] dark:text-[#A2ABC0] uppercase font-semibold">
                    Warranty
                  </p>
                  <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums mt-0.5">
                    {p.warrantyYears} Yrs
                  </p>
                </div>
              </div>

              <div className="text-xs space-y-1 text-[#748096] dark:text-[#A2ABC0]">
                <p>
                  <span className="font-medium text-[#20283A] dark:text-[#F2F4FA]">Panel:</span>{' '}
                  {p.panelModel}
                </p>
                <p>
                  <span className="font-medium text-[#20283A] dark:text-[#F2F4FA]">Inverter:</span>{' '}
                  {p.inverterModel}
                </p>
                {p.batteryModel && (
                  <p>
                    <span className="font-medium text-[#20283A] dark:text-[#F2F4FA]">Battery:</span>{' '}
                    {p.batteryCount}x {p.batteryModel}
                  </p>
                )}
                <p className="flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 shrink-0" />
                  <span>{p.technicianAssigned}</span>
                </p>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-[#20283A]/10 dark:border-white/10">
                <div className="flex justify-between text-xs">
                  <span className="text-[#748096] dark:text-[#A2ABC0]">Installation Progress</span>
                  <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                    {p.progressPercent}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#E9EDF5] dark:bg-[#1A2030] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#6575D8] dark:bg-[#929FFF] transition-all duration-300 rounded-full"
                    style={{ width: `${p.progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] font-mono">
                  {p.installationDate}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(p)}
                    className={`${corpSecondaryBtnClass} px-2.5 py-1.5 text-xs`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTargetProject(p)}
                    className="p-1.5 rounded-lg border border-[#D14D58]/25 text-[#D14D58] dark:text-[#F07882] hover:bg-[#D14D58]/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* CREATE / EDIT PROJECT MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProject ? 'Edit Solar Project' : 'Create Solar Installation Project'}
        subtitle="Configure system capacity, hardware models, technician assignment, and progress"
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={corpLabelClass}>Select Customer *</label>
              <select
                required
                value={formData.customerId}
                onChange={(e) => {
                  const cust = customers.find((c) => c.id === e.target.value);
                  if (cust) {
                    setFormData({
                      ...formData,
                      customerId: cust.id,
                      customerName: cust.name,
                      customerMobile: cust.mobile,
                      projectType: cust.projectType,
                      location: `${cust.district}, ${cust.state}`,
                    });
                  }
                }}
                className={corpSelectClass}
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.id} - {c.district})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={corpLabelClass}>System Configuration</label>
              <select
                value={formData.systemType}
                onChange={(e) =>
                  setFormData({ ...formData, systemType: e.target.value as SystemType })
                }
                className={corpSelectClass}
              >
                <option value="On Grid">On Grid</option>
                <option value="Off Grid">Off Grid</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className={corpLabelClass}>Plant Capacity (KW)</label>
              <input
                type="number"
                min={1}
                value={formData.capacityKW}
                onChange={(e) => setFormData({ ...formData, capacityKW: Number(e.target.value) })}
                className={`${corpInputClass} font-semibold tabular-nums`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Panels Count</label>
              <input
                type="number"
                min={1}
                value={formData.panelsCount}
                onChange={(e) => setFormData({ ...formData, panelsCount: Number(e.target.value) })}
                className={`${corpInputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Solar Panel Model</label>
              <input
                type="text"
                value={formData.panelModel}
                onChange={(e) => setFormData({ ...formData, panelModel: e.target.value })}
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Inverter Model</label>
              <input
                type="text"
                value={formData.inverterModel}
                onChange={(e) => setFormData({ ...formData, inverterModel: e.target.value })}
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Assigned Technician</label>
              <select
                value={formData.technicianAssigned}
                onChange={(e) =>
                  setFormData({ ...formData, technicianAssigned: e.target.value })
                }
                className={corpSelectClass}
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.name}>
                    {emp.name} ({emp.designation})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={corpLabelClass}>Project Status</label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value as ProjectStatus })
                }
                className={corpSelectClass}
              >
                <option value="Pending">Pending</option>
                <option value="Running">Running</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className={corpLabelClass}>
                Completion Progress ({formData.progressPercent}%)
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={formData.progressPercent}
                onChange={(e) =>
                  setFormData({ ...formData, progressPercent: Number(e.target.value) })
                }
                className="w-full accent-[#6575D8] dark:accent-[#929FFF] mt-2"
              />
            </div>

            <div>
              <label className={corpLabelClass}>Installation Date</label>
              <input
                type="date"
                value={formData.installationDate}
                onChange={(e) => setFormData({ ...formData, installationDate: e.target.value })}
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
              Save Solar Project
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTargetProject)}
        onClose={() => setDeleteTargetProject(null)}
        title="Delete Solar Project?"
        maxWidthClass="max-w-sm"
        footer={
          deleteTargetProject && (
            <>
              <button
                type="button"
                onClick={() => setDeleteTargetProject(null)}
                className={corpSecondaryBtnClass}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProject(deleteTargetProject.id);
                  setDeleteTargetProject(null);
                }}
                className={corpDangerBtnClass}
              >
                Delete Project
              </button>
            </>
          )
        }
      >
        <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
          Are you sure you want to delete project{' '}
          <strong className="text-[#20283A] dark:text-[#F2F4FA]">
            {deleteTargetProject?.projectId}
          </strong>
          ? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
};
