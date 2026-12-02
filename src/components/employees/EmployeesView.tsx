import React, { useState } from 'react';
import {
  Users,
  Plus,
  CheckCircle2,
  XCircle,
  Edit2,
  Trash2,
  Eye,
  AlertTriangle,
  Download,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  UserCheck,
  Phone,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Employee } from '../../types';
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

export const EmployeesView: React.FC = () => {
  const { employees, addEmployee, updateEmployee, deleteEmployee, projects, exportToCSV } =
    useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    designation: 'Solar System Technician',
    department: 'Installation',
    phone: '',
    email: '',
    joiningDate: new Date().toISOString().split('T')[0],
    salary: 25000,
    status: 'Active' as 'Active' | 'On Leave' | 'Inactive',
    attendanceToday: 'Present' as 'Present' | 'Absent' | 'Leave' | 'Half Day',
    photoUrl: '',
    assignedProjects: [] as string[],
  });

  const departments = ['Engineering', 'Installation', 'Operations', 'Sales', 'Accounts'];

  const openAddModal = () => {
    const nextCode = `EMP-${100 + employees.length + 1}`;
    setFormData({
      code: nextCode,
      name: 'Pankaj Kumar',
      designation: 'Senior Field Engineer',
      department: 'Engineering',
      phone: '9876543210',
      email: 'pankaj.tech@solarix.com',
      joiningDate: new Date().toISOString().split('T')[0],
      salary: 32000,
      status: 'Active',
      attendanceToday: 'Present',
      photoUrl: '',
      assignedProjects: [projects[0]?.id || 'PRJ-1'],
    });
    setAddModalOpen(true);
  };

  const openEditModal = (emp: Employee) => {
    setSelectedEmployee(emp);
    setFormData({
      code: emp.code,
      name: emp.name,
      designation: emp.designation,
      department: emp.department || 'Installation',
      phone: emp.phone,
      email: emp.email,
      joiningDate: emp.joiningDate,
      salary: emp.salary,
      status: emp.status,
      attendanceToday: emp.attendanceToday,
      photoUrl: emp.photoUrl || '',
      assignedProjects: emp.assignedProjects || [],
    });
    setEditModalOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      showToast('Please provide employee name and contact number.', 'error');
      return;
    }

    addEmployee({
      code: formData.code,
      name: formData.name,
      designation: formData.designation,
      department: formData.department,
      phone: formData.phone,
      email: formData.email,
      joiningDate: formData.joiningDate,
      salary: Number(formData.salary),
      status: formData.status,
      attendanceToday: formData.attendanceToday,
      photoUrl: formData.photoUrl,
      assignedProjects: formData.assignedProjects,
    });

    setAddModalOpen(false);
    showToast(`Employee ${formData.name} added successfully!`, 'success');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;

    updateEmployee(selectedEmployee.id, {
      name: formData.name,
      designation: formData.designation,
      department: formData.department,
      phone: formData.phone,
      email: formData.email,
      joiningDate: formData.joiningDate,
      salary: Number(formData.salary),
      status: formData.status,
      attendanceToday: formData.attendanceToday,
      photoUrl: formData.photoUrl,
      assignedProjects: formData.assignedProjects,
    });

    setEditModalOpen(false);
    showToast(`Updated employee details for ${formData.name}.`, 'success');
  };

  const handleDeleteConfirm = () => {
    if (!selectedEmployee) return;
    deleteEmployee(selectedEmployee.id);
    setDeleteModalOpen(false);
    showToast(`Removed employee ${selectedEmployee.name}.`, 'info');
  };

  const handleToggleAttendance = (emp: Employee) => {
    const nextAttendance =
      emp.attendanceToday === 'Present'
        ? 'Half Day'
        : emp.attendanceToday === 'Half Day'
        ? 'Absent'
        : 'Present';

    updateEmployee(emp.id, { attendanceToday: nextAttendance });
    showToast(`Updated attendance for ${emp.name} to ${nextAttendance}`, 'info');
  };

  const handleToggleStatus = (emp: Employee) => {
    const nextStatus =
      emp.status === 'Active' ? 'On Leave' : emp.status === 'On Leave' ? 'Inactive' : 'Active';
    updateEmployee(emp.id, { status: nextStatus });
    showToast(`Employee ${emp.name} marked as ${nextStatus}`, 'info');
  };

  const handleExportCSV = () => {
    const rows = employees.map((e) => ({
      'Employee Code': e.code,
      Name: e.name,
      Designation: e.designation,
      Department: e.department,
      Phone: e.phone,
      Email: e.email,
      'Joining Date': e.joiningDate,
      'Salary (₹)': e.salary,
      Status: e.status,
      'Attendance Today': e.attendanceToday,
    }));
    exportToCSV('Solar_Employees_Roster', rows);
    showToast('Exported employee roster to CSV', 'success');
  };

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.phone.includes(searchTerm) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDept = departmentFilter === 'ALL' || emp.department === departmentFilter;
    const matchesStatus = statusFilter === 'ALL' || emp.status === statusFilter;

    return matchesSearch && matchesDept && matchesStatus;
  });

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage) || 1;
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalEmployees = employees.length;
  const activeCount = employees.filter((e) => e.status === 'Active').length;
  const presentTodayCount = employees.filter(
    (e) => e.attendanceToday === 'Present' || e.attendanceToday === 'Half Day'
  ).length;
  const totalPayroll = employees.reduce((sum, e) => sum + e.salary, 0);

  return (
    <div className="space-y-6">
      {toastMessage && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 border text-xs font-semibold backdrop-blur-md ${
            toastType === 'success'
              ? 'bg-[#278269] border-[#55AFA5]/40 text-white'
              : toastType === 'error'
              ? 'bg-[#D14D58] border-[#D14D58]/40 text-white'
              : 'bg-[#242C3E] border-white/15 text-[#F2F4FA]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <PageHeader
        section="Management"
        title="Employee & Staff Directory"
        subtitle="Manage solar engineers, field technicians, department structures, payroll & daily attendance"
        actions={
          <>
            <button onClick={handleExportCSV} className={corpSecondaryBtnClass}>
              <Download className="w-4 h-4 text-[#748096] dark:text-[#A2ABC0]" />
              <span>Export CSV</span>
            </button>
            <button onClick={openAddModal} className={corpPrimaryBtnClass}>
              <Plus className="w-4 h-4" />
              <span>Add Employee</span>
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Total Headcount"
          value={totalEmployees}
          subtext="Total staff roster"
          icon={<Users className="w-4 h-4" />}
          tone="indigo"
        />
        <KpiCard
          label="Active Staff"
          value={activeCount}
          subtext="Currently active status"
          icon={<UserCheck className="w-4 h-4" />}
          tone="success"
        />
        <KpiCard
          label="Present Today"
          value={presentTodayCount}
          subtext="On site / duty today"
          icon={<CheckCircle2 className="w-4 h-4" />}
          tone="teal"
        />
        <KpiCard
          label="Monthly Payroll"
          value={`₹${totalPayroll.toLocaleString('en-IN')}`}
          subtext="Cumulative staff salary"
          icon={<DollarSign className="w-4 h-4" />}
          tone="neutral"
        />
      </div>

      <FilterBar
        searchQuery={searchTerm}
        onSearchChange={(val) => {
          setSearchTerm(val);
          setCurrentPage(1);
        }}
        searchPlaceholder="Search employee ID, name, designation, phone..."
      >
        <select
          value={departmentFilter}
          onChange={(e) => {
            setDepartmentFilter(e.target.value);
            setCurrentPage(1);
          }}
          className={`${corpSelectClass} w-auto min-w-[140px] py-1.5 text-xs`}
        >
          <option value="ALL">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className={`${corpSelectClass} w-auto min-w-[130px] py-1.5 text-xs`}
        >
          <option value="ALL">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="On Leave">On Leave</option>
        </select>
      </FilterBar>

      {/* Desktop Table */}
      <div className={`hidden md:block ${corpTableWrapClass}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className={corpTableHeadClass}>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Designation</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3 text-center">Joined</th>
                <th className="px-4 py-3 text-right">Salary (₹)</th>
                <th className="px-4 py-3 text-center">Attendance</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-[#20283A] dark:text-[#F2F4FA]">
              {paginatedEmployees.length === 0 ? (
                <tr>
                  <td colSpan={10}>
                    <EmptyState
                      icon={<Users className="w-5 h-5" />}
                      title="No employees found"
                      description="Try clearing search filters or add a new staff member."
                    />
                  </td>
                </tr>
              ) : (
                paginatedEmployees.map((emp) => {
                  const initial = emp.name.charAt(0).toUpperCase();
                  return (
                    <tr key={emp.id} className={corpTableRowClass}>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[#6575D8] dark:text-[#929FFF] whitespace-nowrap">
                        {emp.code}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          {emp.photoUrl ? (
                            <img
                              src={emp.photoUrl}
                              alt={emp.name}
                              className="w-8 h-8 rounded-xl object-cover border border-[#20283A]/10 dark:border-white/10"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-xl bg-[#E9EAFE] dark:bg-[#929FFF]/15 border border-[#6575D8]/15 dark:border-[#929FFF]/20 text-[#6575D8] dark:text-[#929FFF] font-semibold flex items-center justify-center text-xs">
                              {initial}
                            </div>
                          )}
                          <span className="font-semibold">{emp.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[#748096] dark:text-[#A2ABC0] whitespace-nowrap">
                        {emp.designation}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge variant="neutral">
                          {emp.department || 'Installation'}
                        </StatusBadge>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-mono text-[11px] tabular-nums">{emp.phone}</div>
                        <div className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                          {emp.email}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-center text-[#748096] dark:text-[#A2ABC0] font-mono text-[11px] whitespace-nowrap">
                        {emp.joiningDate}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold whitespace-nowrap tabular-nums">
                        ₹{emp.salary.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleAttendance(emp)}
                          title="Click to cycle attendance"
                          className="cursor-pointer"
                        >
                          <StatusBadge
                            variant={
                              emp.attendanceToday === 'Present'
                                ? 'success'
                                : emp.attendanceToday === 'Half Day'
                                ? 'warning'
                                : 'danger'
                            }
                          >
                            {emp.attendanceToday === 'Present' ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <XCircle className="w-3 h-3" />
                            )}
                            <span>{emp.attendanceToday}</span>
                          </StatusBadge>
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(emp)}
                          title="Click to cycle status"
                          className="cursor-pointer"
                        >
                          <StatusBadge
                            variant={
                              emp.status === 'Active'
                                ? 'success'
                                : emp.status === 'On Leave'
                                ? 'warning'
                                : 'neutral'
                            }
                          >
                            {emp.status}
                          </StatusBadge>
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedEmployee(emp);
                              setViewModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#6575D8] dark:hover:text-[#929FFF] hover:bg-[#E9EAFE]/60 dark:hover:bg-[#929FFF]/10 border border-transparent hover:border-[#6575D8]/20 transition-colors cursor-pointer"
                            title="View Employee Profile"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(emp)}
                            className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#6575D8] dark:hover:text-[#929FFF] hover:bg-[#E9EAFE]/60 dark:hover:bg-[#929FFF]/10 border border-transparent hover:border-[#6575D8]/20 transition-colors cursor-pointer"
                            title="Edit Employee"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedEmployee(emp);
                              setDeleteModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-[#748096] dark:text-[#A2ABC0] hover:text-[#D14D58] dark:hover:text-[#F07882] hover:bg-[#D14D58]/10 border border-transparent hover:border-[#D14D58]/20 transition-colors cursor-pointer"
                            title="Delete Employee"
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

        {totalPages > 1 && (
          <div className="px-4 py-3 bg-[#F3F5F9]/80 dark:bg-[#1A2030] border-t border-[#20283A]/10 dark:border-white/10 flex items-center justify-between text-xs">
            <span className="text-[#748096] dark:text-[#A2ABC0]">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
              {Math.min(currentPage * itemsPerPage, filteredEmployees.length)} of{' '}
              {filteredEmployees.length} staff records
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className={`${corpSecondaryBtnClass} p-1.5`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className={`${corpSecondaryBtnClass} p-1.5`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {paginatedEmployees.length === 0 ? (
          <div className={corpCardClass}>
            <EmptyState icon={<Users className="w-5 h-5" />} title="No employees found" compact />
          </div>
        ) : (
          paginatedEmployees.map((emp) => (
            <div key={emp.id} className={`${corpCardClass} p-4 space-y-3`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-[#6575D8] dark:text-[#929FFF]">
                    {emp.code}
                  </p>
                  <p className="font-semibold text-sm text-[#20283A] dark:text-[#F2F4FA] truncate">
                    {emp.name}
                  </p>
                  <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                    {emp.designation} &middot; {emp.department || 'Installation'}
                  </p>
                </div>
                <StatusBadge
                  variant={
                    emp.status === 'Active'
                      ? 'success'
                      : emp.status === 'On Leave'
                      ? 'warning'
                      : 'neutral'
                  }
                >
                  {emp.status}
                </StatusBadge>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-[#748096] dark:text-[#A2ABC0] tabular-nums">
                  <Phone className="w-3.5 h-3.5" />
                  {emp.phone}
                </span>
                <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                  ₹{emp.salary.toLocaleString('en-IN')}/mo
                </span>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-[#20283A]/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => handleToggleAttendance(emp)}
                  className="cursor-pointer"
                >
                  <StatusBadge
                    variant={
                      emp.attendanceToday === 'Present'
                        ? 'success'
                        : emp.attendanceToday === 'Half Day'
                        ? 'warning'
                        : 'danger'
                    }
                  >
                    {emp.attendanceToday}
                  </StatusBadge>
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEmployee(emp);
                      setViewModalOpen(true);
                    }}
                    className={`${corpSecondaryBtnClass} px-2.5 py-1.5 text-xs`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(emp)}
                    className={`${corpSecondaryBtnClass} px-2.5 py-1.5 text-xs`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEmployee(emp);
                      setDeleteModalOpen(true);
                    }}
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

      {/* VIEW DETAILS MODAL */}
      <Modal
        isOpen={viewModalOpen && !!selectedEmployee}
        onClose={() => setViewModalOpen(false)}
        title="Employee Roster Card"
        subtitle={selectedEmployee?.code}
        maxWidthClass="max-w-lg"
      >
        {selectedEmployee && (
          <div className="space-y-4">
            <div className={`flex items-center gap-4 p-4 ${corpSubtleClass}`}>
              {selectedEmployee.photoUrl ? (
                <img
                  src={selectedEmployee.photoUrl}
                  alt={selectedEmployee.name}
                  className="w-14 h-14 rounded-xl object-cover border border-[#20283A]/10 dark:border-white/10"
                />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-white dark:bg-[#242C3E] border border-[#20283A]/10 dark:border-white/10 text-[#6575D8] dark:text-[#929FFF] font-semibold flex items-center justify-center text-xl">
                  {selectedEmployee.name.charAt(0)}
                </div>
              )}
              <div>
                <h4 className="text-base font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                  {selectedEmployee.name}
                </h4>
                <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                  {selectedEmployee.designation}
                </p>
                <div className="mt-1.5">
                  <StatusBadge variant="indigo">
                    {selectedEmployee.department || 'Installation'}
                  </StatusBadge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className={`${corpSubtleClass} p-3 space-y-1`}>
                <p className="text-[#748096] dark:text-[#A2ABC0]">Phone Contact</p>
                <p className="font-mono font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                  {selectedEmployee.phone}
                </p>
              </div>
              <div className={`${corpSubtleClass} p-3 space-y-1`}>
                <p className="text-[#748096] dark:text-[#A2ABC0]">Email Address</p>
                <p className="font-medium text-[#20283A] dark:text-[#F2F4FA] truncate">
                  {selectedEmployee.email || '—'}
                </p>
              </div>
            </div>

            <div className={`grid grid-cols-3 gap-3 p-3.5 ${corpSubtleClass} text-center text-xs`}>
              <div>
                <p className="text-[#748096] dark:text-[#A2ABC0] text-[10px] uppercase">
                  Joining Date
                </p>
                <p className="font-mono font-semibold text-[#20283A] dark:text-[#F2F4FA] mt-0.5">
                  {selectedEmployee.joiningDate}
                </p>
              </div>
              <div>
                <p className="text-[#748096] dark:text-[#A2ABC0] text-[10px] uppercase">
                  Monthly Salary
                </p>
                <p className="font-semibold text-[#278269] dark:text-[#70C6B8] text-sm tabular-nums mt-0.5">
                  ₹{selectedEmployee.salary.toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className="text-[#748096] dark:text-[#A2ABC0] text-[10px] uppercase">
                  Today Status
                </p>
                <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA] mt-0.5">
                  {selectedEmployee.attendanceToday}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#20283A]/10 dark:border-white/10 flex justify-end">
              <button
                type="button"
                onClick={() => setViewModalOpen(false)}
                className={corpSecondaryBtnClass}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ADD / EDIT EMPLOYEE MODAL */}
      <Modal
        isOpen={addModalOpen || editModalOpen}
        onClose={() => {
          setAddModalOpen(false);
          setEditModalOpen(false);
        }}
        title={
          addModalOpen ? 'Add New Employee / Staff' : `Edit Employee ${selectedEmployee?.code}`
        }
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={addModalOpen ? handleAddSubmit : handleEditSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={corpLabelClass}>Employee Code *</label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className={`${corpInputClass} font-mono`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Full Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={corpInputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={corpLabelClass}>Designation *</label>
              <input
                type="text"
                required
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Department</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className={corpSelectClass}
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className={corpLabelClass}>Phone Number *</label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={`${corpInputClass} font-mono`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={corpInputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className={corpLabelClass}>Joining Date</label>
              <input
                type="date"
                value={formData.joiningDate}
                onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Monthly Salary (₹)</label>
              <input
                type="number"
                value={formData.salary}
                onChange={(e) => setFormData({ ...formData, salary: Number(e.target.value) })}
                className={`${corpInputClass} font-semibold tabular-nums`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className={corpSelectClass}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>
          </div>

          <div>
            <label className={corpLabelClass}>Profile Photo URL (Optional)</label>
            <input
              type="url"
              placeholder="https://..."
              value={formData.photoUrl}
              onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
              className={corpInputClass}
            />
          </div>

          <div className="pt-4 border-t border-[#20283A]/10 dark:border-white/10 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                setAddModalOpen(false);
                setEditModalOpen(false);
              }}
              className={corpSecondaryBtnClass}
            >
              Cancel
            </button>
            <button type="submit" className={corpPrimaryBtnClass}>
              {addModalOpen ? 'Save Employee' : 'Update Employee'}
            </button>
          </div>
        </form>
      </Modal>

      {/* CONFIRMATION DELETE DIALOG */}
      <Modal
        isOpen={deleteModalOpen && !!selectedEmployee}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Employee Record"
        subtitle="This action cannot be undone"
        maxWidthClass="max-w-md"
      >
        {selectedEmployee && (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-[#D14D58]/10 text-[#D14D58] dark:text-[#F07882] shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
                Are you sure you want to delete employee record for{' '}
                <strong className="text-[#20283A] dark:text-[#F2F4FA]">
                  {selectedEmployee.name}
                </strong>{' '}
                (<span className="font-mono text-[#6575D8] dark:text-[#929FFF]">{selectedEmployee.code}</span>)?
              </p>
            </div>

            <div className="pt-2 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className={corpSecondaryBtnClass}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className={corpDangerBtnClass}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
