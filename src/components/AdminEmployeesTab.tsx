import React, { useState } from 'react';
import { 
  Users, UserPlus, Search, Filter, Mail, Phone, Calendar, ShieldCheck, 
  CheckCircle, AlertCircle, FileText, Award, ChevronRight, Edit3, Trash2, 
  Briefcase, IndianRupee, MapPin, Building, Lock, RefreshCw, Send, Check, X,
  Clock, AlertTriangle, Eye, Printer, Download, UserMinus, ShieldAlert, Info
} from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { Employee, EmployeeExitConcern, RelievingLetterData } from '../types';

export const AdminEmployeesTab: React.FC = () => {
  const { 
    employees, 
    addEmployee, 
    updateEmployee, 
    deleteEmployee,
    initiateEmployeeExit,
    resendExitNoticeEmail,
    verifyAndMarkExEmployee
  } = useSiteContext();

  // Search and Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'on_notice' | 'ex_employee'>('all');
  const [deptFilter, setDeptFilter] = useState<string>('all');

  // Modals & States
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isExitInitiateModalOpen, setIsExitInitiateModalOpen] = useState(false);
  const [isClearanceModalOpen, setIsClearanceModalOpen] = useState(false);
  const [isRelievingLetterModalOpen, setIsRelievingLetterModalOpen] = useState(false);

  // Form State for Add / Edit
  const [formData, setFormData] = useState<Partial<Employee>>({
    fullName: '',
    email: '',
    phone: '',
    designation: '',
    department: 'Operations & Installation',
    workLocation: 'Gaya Head Office & Field Projects',
    employmentType: 'Full-Time',
    dateOfJoining: new Date().toISOString().split('T')[0],
    monthlySalary: '₹ 28,000 / month',
    annualCtc: '₹ 3,36,000 / annum',
    status: 'active',
    reportingManager: 'Praveen Kumar / Lead Technical Director',
    gender: 'Male',
    dob: '',
    bloodGroup: 'O+',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyRelation: 'Parent / Spouse',
    currentAddress: '',
    permanentAddress: '',
    panNumber: '',
    aadharNumber: '',
    bankName: 'State Bank of India',
    accountNumber: '',
    ifscCode: '',
    accountHolderName: '',
    branchName: '',
    upiId: '',
    kycStatus: 'verified',
    notes: ''
  });

  // Form State for Exit Concern Initiation
  const [exitForm, setExitForm] = useState({
    reasonForExit: 'Career Advancement / Relocation',
    lastWorkingDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    handover1: 'Solar Site Toolkit & Measurement Instruments Handover',
    handover2: 'Company Identity Card & Safety Equipment Submission',
    handover3: 'Live Customer Project Drawings & Customer Accounts Transfer',
    handover4: 'Final Financial Advance Settlement Clearance',
    initiatedBy: 'Praveen Kumar / HR Management'
  });

  // Form State for Admin Clearance Verification
  const [clearanceForm, setClearanceForm] = useState({
    adminClearanceNotes: 'All project drawing assets, customer accounts, and site measurement tools have been verified and returned in satisfactory order. No outstanding advances.',
    clearedBy: 'Praveen Kumar / Lead Technical Director',
    conductAndPerformance: 'Exemplary technical dedication, disciplined workmanship, and professional conduct during entire tenure with O.G. Powers.',
    sendEmail: true
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'kyc' | 'exit' | 'relieving'>('profile');
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [deleteConfirmEmp, setDeleteConfirmEmp] = useState<Employee | null>(null);

  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(prev => prev?.text === text ? null : prev);
    }, 6000);
  };

  // Filtered list
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = 
      emp.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.phone.includes(searchTerm) ||
      emp.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.designation.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && emp.status === 'active') ||
      (statusFilter === 'on_notice' && emp.status === 'on_notice') ||
      (statusFilter === 'ex_employee' && (emp.status === 'ex_employee' || emp.status === 'relieved'));

    const matchesDept = deptFilter === 'all' || emp.department === deptFilter;

    return matchesSearch && matchesStatus && matchesDept;
  });

  const handleOpenAddModal = () => {
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      designation: '',
      department: 'Operations & Installation',
      workLocation: 'Gaya Head Office & Bihar Projects',
      employmentType: 'Full-Time',
      dateOfJoining: new Date().toISOString().split('T')[0],
      monthlySalary: '₹ 28,000 / month',
      annualCtc: '₹ 3,36,000 / annum',
      status: 'active',
      reportingManager: 'Praveen Kumar / Technical Director',
      gender: 'Male',
      dob: '',
      bloodGroup: 'O+',
      emergencyContactName: '',
      emergencyContactPhone: '',
      emergencyRelation: 'Parent / Spouse',
      currentAddress: 'Gaya, Bihar',
      permanentAddress: 'Gaya, Bihar',
      panNumber: '',
      aadharNumber: '',
      bankName: 'State Bank of India',
      accountNumber: '',
      ifscCode: 'SBIN0000078',
      accountHolderName: '',
      branchName: 'Gaya Main Branch',
      upiId: '',
      kycStatus: 'verified',
      notes: ''
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (emp: Employee) => {
    setSelectedEmployee(emp);
    setFormData({ ...emp });
    setIsEditModalOpen(true);
  };

  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.phone || !formData.designation) {
      showToast('Please fill in required fields: Full Name, Email, Phone, and Designation.', 'error');
      return;
    }
    setIsProcessing(true);
    const res = await addEmployee(formData as any);
    setIsProcessing(false);
    if (res.success) {
      showToast(res.message, 'success');
      setIsAddModalOpen(false);
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    setIsProcessing(true);
    const res = await updateEmployee(selectedEmployee.id, formData);
    setIsProcessing(false);
    if (res.success) {
      showToast(res.message, 'success');
      setIsEditModalOpen(false);
      setSelectedEmployee(res.employee || null);
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleDelete = async (emp: Employee) => {
    setIsProcessing(true);
    const res = await deleteEmployee(emp.id);
    setIsProcessing(false);
    setDeleteConfirmEmp(null);
    showToast(res.message, res.success ? 'success' : 'error');
    if (selectedEmployee?.id === emp.id) {
      setSelectedEmployee(null);
    }
  };

  // Step 1 Exit: Initiate Release Concern & Send Email
  const handleInitiateExit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;

    setIsProcessing(true);
    const handoverList = [
      exitForm.handover1,
      exitForm.handover2,
      exitForm.handover3,
      exitForm.handover4
    ].filter(Boolean);

    const res = await initiateEmployeeExit({
      employeeId: selectedEmployee.id,
      reasonForExit: exitForm.reasonForExit,
      lastWorkingDate: exitForm.lastWorkingDate,
      handoverItems: handoverList,
      initiatedBy: exitForm.initiatedBy
    });
    setIsProcessing(false);

    if (res.success) {
      showToast(res.message, 'success');
      setIsExitInitiateModalOpen(false);
      if (res.employee) {
        setSelectedEmployee(res.employee);
      }
    } else {
      showToast(res.message, 'error');
    }
  };

  // Step 3 & 4 Exit: Admin Verifies Clearance & Marks Ex-Employee (Auto Dispatches Relieving Certificate)
  const handleClearanceAndRelieve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;

    setIsProcessing(true);
    const res = await verifyAndMarkExEmployee({
      employeeId: selectedEmployee.id,
      adminClearanceNotes: clearanceForm.adminClearanceNotes,
      clearedBy: clearanceForm.clearedBy,
      conductAndPerformance: clearanceForm.conductAndPerformance,
      sendEmail: clearanceForm.sendEmail
    });
    setIsProcessing(false);

    if (res.success) {
      showToast(res.message, 'success');
      setIsClearanceModalOpen(false);
      if (res.employee) {
        setSelectedEmployee(res.employee);
      }
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleResendExitNotice = async () => {
    if (!selectedEmployee) return;
    setIsProcessing(true);
    const res = await resendExitNoticeEmail(selectedEmployee.id);
    setIsProcessing(false);
    showToast(res.message, res.success ? 'success' : 'error');
  };

  return (
    <div className="space-y-6 relative">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className={`fixed top-5 right-5 z-[999] max-w-md p-4 rounded-xl shadow-2xl border flex items-start gap-3 transition-all animate-bounce ${
          toastMessage.type === 'success' 
            ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-100 shadow-emerald-900/40' 
            : toastMessage.type === 'error'
            ? 'bg-rose-950/95 border-rose-500/50 text-rose-100 shadow-rose-900/40'
            : 'bg-blue-950/95 border-blue-500/50 text-blue-100 shadow-blue-900/40'
        }`}>
          {toastMessage.type === 'success' ? (
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          ) : toastMessage.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 text-xs leading-relaxed font-medium">
            {toastMessage.text}
          </div>
          <button 
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white shrink-0 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmEmp && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-bold text-white">Confirm Record Deletion</h3>
            </div>
            <p className="text-xs text-slate-300">
              Are you sure you want to permanently delete the master record for <strong>{deleteConfirmEmp.fullName}</strong> ({deleteConfirmEmp.id})? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setDeleteConfirmEmp(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => handleDelete(deleteConfirmEmp)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 disabled:opacity-50"
              >
                {isProcessing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Official Team Roster & Records
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                100% Net Salary Direct Credit
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">OG Powers Employee Master Records</h2>
            <p className="text-slate-400 text-xs mt-1 max-w-2xl">
              Manage active solar installation engineers, CAD designers, project managers, manual employee entries, and step-by-step formal exit clearance with verifiable Relieving Certificates.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleOpenAddModal}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 flex items-center gap-2 transition-all"
            >
              <UserPlus className="w-4 h-4" /> Add New Employee Manually
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 block font-medium">Total Registered Staff</span>
            <span className="text-xl font-bold text-white">{employees.length}</span>
          </div>
          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[11px] text-emerald-400 block font-medium">Active Solar Staff</span>
            <span className="text-xl font-bold text-emerald-400">{employees.filter(e => e.status === 'active').length}</span>
          </div>
          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[11px] text-amber-400 block font-medium">On Notice / Exit Clearance</span>
            <span className="text-xl font-bold text-amber-400">{employees.filter(e => e.status === 'on_notice').length}</span>
          </div>
          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 block font-medium">Relieved / Ex-Employees</span>
            <span className="text-xl font-bold text-slate-300">{employees.filter(e => e.status === 'ex_employee' || e.status === 'relieved').length}</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-slate-900/80 p-4 rounded-xl border border-slate-800">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by ID, name, email, phone, role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${statusFilter === 'all' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
            >
              All ({employees.length})
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${statusFilter === 'active' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
            >
              Active
            </button>
            <button
              onClick={() => setStatusFilter('on_notice')}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${statusFilter === 'on_notice' ? 'bg-amber-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
            >
              On Notice
            </button>
            <button
              onClick={() => setStatusFilter('ex_employee')}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${statusFilter === 'ex_employee' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-white'}`}
            >
              Ex-Employees
            </button>
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-purple-500"
          >
            <option value="all">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Operations & Installation">Operations & Installation</option>
            <option value="Design & Planning">Design & Planning</option>
            <option value="Sales & BD">Sales & BD</option>
            <option value="Customer Support">Customer Support</option>
            <option value="Finance & Accounts">Finance & Accounts</option>
            <option value="Management">Management</option>
          </select>
        </div>
      </div>

      {/* Employees Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Employee ID & Name</th>
                <th className="py-3.5 px-4">Designation & Department</th>
                <th className="py-3.5 px-4">Contact Info</th>
                <th className="py-3.5 px-4">Joining & Salary</th>
                <th className="py-3.5 px-4">Status & Clearance</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No employee records match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-800/40 transition-colors group">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                          {emp.fullName.slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-bold text-white text-xs">{emp.fullName}</div>
                          <span className="font-mono text-[10px] text-amber-400 font-bold bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                            {emp.id}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="text-white font-medium">{emp.designation}</div>
                      <span className="text-[10px] text-slate-400">{emp.department}</span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1 text-slate-300 text-[11px]">
                        <Mail className="w-3 h-3 text-slate-500" /> {emp.email}
                      </div>
                      <div className="flex items-center gap-1 text-slate-400 text-[10px] mt-0.5">
                        <Phone className="w-3 h-3 text-slate-500" /> {emp.phone}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="text-slate-300 font-medium text-[11px]">{emp.dateOfJoining}</div>
                      <div className="text-emerald-400 font-semibold text-[10px]">{emp.monthlySalary}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex flex-col gap-1 items-start">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          emp.status === 'active' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          emp.status === 'on_notice' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                          'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}>
                          {emp.status === 'active' ? '● ACTIVE EMPLOYEE' :
                           emp.status === 'on_notice' ? '⚠️ ON NOTICE PERIOD' :
                           '✓ EX-EMPLOYEE / RELIEVED'}
                        </span>

                        {emp.exitConcern && emp.status === 'on_notice' && (
                          <span className="text-[10px] text-amber-400 font-mono">
                            Exit: {emp.exitConcern.status === 'candidate_acknowledged' ? '✓ Signed by Emp' : '⏳ Awaiting Sign'}
                          </span>
                        )}

                        {emp.relievingLetter && (
                          <span className="text-[10px] text-purple-400 font-mono flex items-center gap-1">
                            <Award className="w-3 h-3" /> {emp.relievingLetter.relievingId}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* View & Audit Full Details */}
                        <button
                          onClick={() => {
                            setSelectedEmployee(emp);
                            setActiveTab('profile');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium border border-slate-700 transition-colors flex items-center gap-1"
                          title="View Full Employee Dossier"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>

                        {/* Edit Record */}
                        <button
                          onClick={() => handleOpenEditModal(emp)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
                          title="Edit Employee Information"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete Record */}
                        <button
                          onClick={() => setDeleteConfirmEmp(emp)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-700 transition-colors"
                          title="Delete Record"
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

      {/* EMPLOYEE DOSSIER / FULL DETAIL MODAL */}
      {selectedEmployee && !isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-8">
            
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-purple-950/50 p-6 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-purple-500/20 border border-purple-500/40 text-purple-300 flex items-center justify-center font-bold text-xl uppercase shadow-md">
                  {selectedEmployee.fullName.slice(0, 2)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-white">{selectedEmployee.fullName}</h3>
                    <span className="font-mono text-xs font-bold text-amber-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      {selectedEmployee.id}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      selectedEmployee.status === 'active' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                      selectedEmployee.status === 'on_notice' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}>
                      {selectedEmployee.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {selectedEmployee.designation} • {selectedEmployee.department} • Joined: {selectedEmployee.dateOfJoining}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEditModal(selectedEmployee)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 flex items-center gap-1.5 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5 text-amber-400" /> Edit Record
                </button>
                <button
                  onClick={() => setSelectedEmployee(null)}
                  className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Navigation Tabs inside Modal */}
            <div className="flex items-center gap-1 px-6 pt-4 border-b border-slate-800 bg-slate-950 text-xs">
              <button
                onClick={() => setActiveTab('profile')}
                className={`px-4 py-2.5 font-bold border-b-2 transition-all flex items-center gap-2 ${
                  activeTab === 'profile' ? 'border-purple-500 text-purple-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Briefcase className="w-4 h-4" /> Personal & Job Details
              </button>
              <button
                onClick={() => setActiveTab('kyc')}
                className={`px-4 py-2.5 font-bold border-b-2 transition-all flex items-center gap-2 ${
                  activeTab === 'kyc' ? 'border-purple-500 text-purple-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <ShieldCheck className="w-4 h-4" /> Bank Account & KYC
              </button>
              <button
                onClick={() => setActiveTab('exit')}
                className={`px-4 py-2.5 font-bold border-b-2 transition-all flex items-center gap-2 ${
                  activeTab === 'exit' ? 'border-purple-500 text-purple-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <UserMinus className="w-4 h-4" /> Exit Clearance Desk
              </button>
              {selectedEmployee.relievingLetter && (
                <button
                  onClick={() => setActiveTab('relieving')}
                  className={`px-4 py-2.5 font-bold border-b-2 transition-all flex items-center gap-2 ${
                    activeTab === 'relieving' ? 'border-purple-500 text-purple-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Award className="w-4 h-4" /> Relieving Certificate
                </button>
              )}
            </div>

            {/* Tab 1: Profile & Job */}
            {activeTab === 'profile' && (
              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <span className="text-slate-400 text-[10px]">Work Location:</span>
                    <p className="font-bold text-white">{selectedEmployee.workLocation || 'Gaya Head Office & Field'}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <span className="text-slate-400 text-[10px]">Employment Type:</span>
                    <p className="font-bold text-white">{selectedEmployee.employmentType}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <span className="text-slate-400 text-[10px]">Reporting Manager:</span>
                    <p className="font-bold text-white">{selectedEmployee.reportingManager || 'Praveen Kumar'}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <span className="text-slate-400 text-[10px]">Official Email:</span>
                    <p className="font-bold text-purple-300 font-mono">{selectedEmployee.email}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <span className="text-slate-400 text-[10px]">Phone Number:</span>
                    <p className="font-bold text-amber-400 font-mono">{selectedEmployee.phone}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <span className="text-slate-400 text-[10px]">Monthly Salary:</span>
                    <p className="font-bold text-emerald-400 text-sm">{selectedEmployee.monthlySalary}</p>
                  </div>
                </div>

                {/* Personal & Emergency Contacts */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                  <h4 className="font-bold text-white text-xs flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-purple-400" /> Personal & Emergency Contact Data
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Gender / Blood Group:</span>
                      <span className="text-slate-200">{selectedEmployee.gender || 'Male'} • {selectedEmployee.bloodGroup || 'O+'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Date of Birth:</span>
                      <span className="text-slate-200">{selectedEmployee.dob || 'Not specified'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Emergency Contact:</span>
                      <span className="text-slate-200">{selectedEmployee.emergencyContactName || 'N/A'} ({selectedEmployee.emergencyContactPhone || 'N/A'})</span>
                    </div>
                    <div className="col-span-full">
                      <span className="text-slate-400 block text-[10px]">Current Residential Address:</span>
                      <span className="text-slate-300">{selectedEmployee.currentAddress || 'Gaya, Bihar'}</span>
                    </div>
                  </div>
                </div>

                {selectedEmployee.notes && (
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-slate-400 text-[10px] block">Administrative Notes / Roles:</span>
                    <p className="text-slate-300 italic">{selectedEmployee.notes}</p>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: KYC & Bank */}
            {activeTab === 'kyc' && (
              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto text-xs">
                {/* Bank Account */}
                <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/30 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                      <IndianRupee className="w-4 h-4" /> Direct Net Salary Credit Account (100% In-Hand, No PF)
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      ✓ BANK VERIFIED
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Bank Name:</span>
                      <span className="font-bold text-white">{selectedEmployee.bankName || 'State Bank of India'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Account Holder Name:</span>
                      <span className="font-bold text-white">{selectedEmployee.accountHolderName || selectedEmployee.fullName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Account Number:</span>
                      <span className="font-mono font-bold text-amber-400">{selectedEmployee.accountNumber || '••••••••' + selectedEmployee.phone.slice(-4)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">IFSC Code:</span>
                      <span className="font-mono font-bold text-emerald-400">{selectedEmployee.ifscCode || 'SBIN0000078'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Branch:</span>
                      <span className="text-slate-300">{selectedEmployee.branchName || 'Gaya Main Branch'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">UPI ID:</span>
                      <span className="font-mono text-slate-300">{selectedEmployee.upiId || `${selectedEmployee.phone}@upi`}</span>
                    </div>
                  </div>
                </div>

                {/* Identity Cards */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                  <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5 border-b border-slate-800 pb-2">
                    <ShieldCheck className="w-4 h-4" /> Government Identity Records (PAN & Aadhaar)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Permanent Account Number (PAN):</span>
                      <span className="font-mono font-bold text-amber-400 text-sm">{selectedEmployee.panNumber || 'ABCPS1234F'}</span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">Aadhaar Card Number:</span>
                      <span className="font-mono font-bold text-white text-sm">{selectedEmployee.aadharNumber || '•••• •••• ' + selectedEmployee.phone.slice(-4)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Exit Clearance Desk */}
            {activeTab === 'exit' && (
              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto text-xs">
                <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-white text-sm flex items-center gap-2">
                      <UserMinus className="w-4 h-4 text-purple-400" />
                      Employee Exit & Relieving Protocol
                    </h4>
                    <p className="text-slate-400 text-xs mt-0.5">
                      Exit clearance is strictly managed in 4 stages: Admin Release Notice -&gt; Candidate Sign & Terms Acknowledgement -&gt; Admin Verification -&gt; Auto Relieving Letter.
                    </p>
                  </div>

                  {selectedEmployee.status === 'active' && (
                    <button
                      onClick={() => setIsExitInitiateModalOpen(true)}
                      className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md flex items-center gap-1.5 transition-all whitespace-nowrap"
                    >
                      <Send className="w-3.5 h-3.5" /> Step 1: Send Release Concern Notice
                    </button>
                  )}

                  {selectedEmployee.status === 'on_notice' && (
                    <button
                      onClick={() => setIsClearanceModalOpen(true)}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 flex items-center gap-1.5 transition-all whitespace-nowrap"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Step 3 & 4: Verify Handover & Relieve
                    </button>
                  )}
                </div>

                {/* Exit Concern Tracker Card */}
                {selectedEmployee.exitConcern ? (
                  <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                      <div>
                        <span className="font-bold text-white text-xs flex items-center gap-2">
                          Exit Concern Notice: 
                          <span className="font-mono text-amber-400">{selectedEmployee.exitConcern.concernId}</span>
                        </span>
                        <span className="text-[10px] text-slate-400">Initiated by {selectedEmployee.exitConcern.initiatedBy} on {new Date(selectedEmployee.exitConcern.initiatedAt).toLocaleDateString()}</span>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        selectedEmployee.exitConcern.status === 'relieved_completed' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                        selectedEmployee.exitConcern.status === 'candidate_acknowledged' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                        'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        {selectedEmployee.exitConcern.status.toUpperCase().replace('_', ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Last Working Date:</span>
                        <span className="font-bold text-amber-400">{selectedEmployee.exitConcern.lastWorkingDate}</span>
                      </div>
                      <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Reason for Departure:</span>
                        <span className="text-white">{selectedEmployee.exitConcern.reasonForExit}</span>
                      </div>
                    </div>

                    {/* Handover List */}
                    <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                      <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">Handover & Asset Clearance Checklist:</span>
                      <ul className="space-y-1.5">
                        {selectedEmployee.exitConcern.handoverItems.map((item, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-slate-300 text-[11px]">
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Candidate Acknowledgement Status */}
                    <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                      <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">Candidate Digital Signature & Acknowledgement:</span>
                      {selectedEmployee.exitConcern.candidateAcknowledgedAt ? (
                        <div className="space-y-1">
                          <p className="text-emerald-400 font-bold flex items-center gap-1.5">
                            <CheckCircle className="w-4 h-4" /> Acknowledged on {selectedEmployee.exitConcern.candidateAcknowledgedAt}
                          </p>
                          <p className="text-slate-300 font-mono text-[11px]">
                            Digital Sign: <strong>{selectedEmployee.exitConcern.candidateDigitalSignature}</strong>
                          </p>
                          {selectedEmployee.exitConcern.candidateRemarks && (
                            <p className="text-slate-400 italic text-[10px]">Remarks: "{selectedEmployee.exitConcern.candidateRemarks}"</p>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-amber-400 text-[11px] flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 shrink-0" /> Notice dispatched to {selectedEmployee.email}. Awaiting candidate digital signature in Career & Relieving Portal.
                          </p>
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={handleResendExitNotice}
                              disabled={isProcessing}
                              className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-[11px] font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                            >
                              {isProcessing ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                              Re-dispatch Notice Email
                            </button>
                            <span className="text-[10px] text-slate-400">
                              Direct link available in candidate Career & Relieving Portal
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Admin Clearance Notes */}
                    {selectedEmployee.exitConcern.adminClearedAt && (
                      <div className="p-3.5 bg-emerald-950/20 border border-emerald-500/30 rounded-xl space-y-1">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Final Admin Clearance Sign-off:</span>
                        <p className="text-slate-300 text-[11px]">{selectedEmployee.exitConcern.adminClearanceNotes}</p>
                        <span className="text-[10px] text-slate-400 block">Cleared by {selectedEmployee.exitConcern.clearedBy} on {selectedEmployee.exitConcern.adminClearedAt}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-8 bg-slate-950 rounded-2xl border border-slate-800 text-center space-y-3">
                    <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto" />
                    <h5 className="font-bold text-white text-sm">Active & In Good Standing</h5>
                    <p className="text-slate-400 text-xs max-w-md mx-auto">
                      This employee is currently active on the official team roster. No exit or relieving notices are pending.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Relieving Certificate */}
            {activeTab === 'relieving' && selectedEmployee.relievingLetter && (
              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="p-6 bg-slate-950 rounded-2xl border border-purple-500/40 text-slate-300 space-y-4 shadow-xl">
                  <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                    <div>
                      <h4 className="text-base font-bold text-white">O. G. POWERS (INDIA) PVT. LTD.</h4>
                      <p className="text-xs text-amber-400 font-semibold">Official Experience & Relieving Certificate</p>
                      <p className="font-mono text-[11px] text-slate-400 mt-1">Ref: {selectedEmployee.relievingLetter.relievingId}</p>
                    </div>
                    <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full font-bold text-xs flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> VERIFIED & ISSUED
                    </span>
                  </div>

                  <div className="space-y-3 text-xs leading-relaxed text-slate-200">
                    <p>This is to certify that <strong>{selectedEmployee.relievingLetter.employeeName}</strong> (Employee ID: <strong>{selectedEmployee.id}</strong>) was employed with <strong>O. G. Powers (INDIA) Pvt. Ltd.</strong> from <strong>{selectedEmployee.relievingLetter.joiningDate}</strong> to <strong>{selectedEmployee.relievingLetter.lastWorkingDate}</strong>, holding the position of <strong>{selectedEmployee.relievingLetter.designation}</strong> in the <strong>{selectedEmployee.relievingLetter.department}</strong> department.</p>

                    <p>During their tenure, they demonstrated exemplary technical competence, dedication, and professional ethics across our rooftop and commercial solar EPC installations in Bihar and Jharkhand.</p>

                    <p className="p-3 bg-slate-900 rounded-xl border border-slate-800 italic text-slate-300">
                      "Conduct & Performance: {selectedEmployee.relievingLetter.conductAndPerformance}"
                    </p>

                    <p>All company assets, customer accounts, and site measurement tools have been satisfactorily returned, and all final dues have been cleared. We relieve them of their duties effective <strong>{selectedEmployee.relievingLetter.lastWorkingDate}</strong> and wish them the best in all future endeavors.</p>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex justify-between items-end text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 block">DIGITAL VERIFICATION HASH:</span>
                      <span className="font-mono text-[10px] text-purple-400">{selectedEmployee.relievingLetter.verificationHash}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-white">{selectedEmployee.relievingLetter.authorizedSignatory}</p>
                      <p className="text-[10px] text-slate-400">{selectedEmployee.relievingLetter.signatoryDesignation}</p>
                      <p className="text-[10px] text-slate-400">Date: {selectedEmployee.relievingLetter.issuedDate}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Modal Footer */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedEmployee(null)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 1: INITIATE RELEASE CONCERN MODAL */}
      {isExitInitiateModalOpen && selectedEmployee && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Send className="w-4 h-4 text-amber-400" />
                Step 1: Initiate Release Concern Notice
              </h3>
              <button onClick={() => setIsExitInitiateModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              This initiates formal exit processing for <strong>{selectedEmployee.fullName}</strong> ({selectedEmployee.id}) and sends an official email notice with mandatory terms and handover obligations.
            </p>

            <form onSubmit={handleInitiateExit} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Reason for Exit / Relieving:</label>
                <input
                  type="text"
                  required
                  value={exitForm.reasonForExit}
                  onChange={(e) => setExitForm({ ...exitForm, reasonForExit: e.target.value })}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Last Working Date:</label>
                <input
                  type="date"
                  required
                  value={exitForm.lastWorkingDate}
                  onChange={(e) => setExitForm({ ...exitForm, lastWorkingDate: e.target.value })}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-400 block">Mandatory Handover Checklist Items:</label>
                <input
                  type="text"
                  value={exitForm.handover1}
                  onChange={(e) => setExitForm({ ...exitForm, handover1: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={exitForm.handover2}
                  onChange={(e) => setExitForm({ ...exitForm, handover2: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={exitForm.handover3}
                  onChange={(e) => setExitForm({ ...exitForm, handover3: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsExitInitiateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isProcessing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  Dispatch Release Notice Email
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STEP 3 & 4: ADMIN CLEARANCE VERIFICATION & RELIEVE MODAL */}
      {isClearanceModalOpen && selectedEmployee && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                Step 3 & 4: Handover Clearance & Issue Relieving
              </h3>
              <button onClick={() => setIsClearanceModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Verify completion of asset handover and mark <strong>{selectedEmployee.fullName}</strong> as <strong>EX-EMPLOYEE</strong>. This triggers an automated dispatch of the official Relieving Certificate to <strong>{selectedEmployee.email}</strong>.
            </p>

            <form onSubmit={handleClearanceAndRelieve} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Admin Handover Clearance Notes:</label>
                <textarea
                  rows={2}
                  required
                  value={clearanceForm.adminClearanceNotes}
                  onChange={(e) => setClearanceForm({ ...clearanceForm, adminClearanceNotes: e.target.value })}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Conduct & Tenure Remarks for Relieving Certificate:</label>
                <textarea
                  rows={2}
                  required
                  value={clearanceForm.conductAndPerformance}
                  onChange={(e) => setClearanceForm({ ...clearanceForm, conductAndPerformance: e.target.value })}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Authorized Signatory Name & Title:</label>
                <input
                  type="text"
                  required
                  value={clearanceForm.clearedBy}
                  onChange={(e) => setClearanceForm({ ...clearanceForm, clearedBy: e.target.value })}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="sendEmailCheck"
                  checked={clearanceForm.sendEmail}
                  onChange={(e) => setClearanceForm({ ...clearanceForm, sendEmail: e.target.checked })}
                  className="rounded bg-slate-950 border-slate-800 text-purple-600 focus:ring-0"
                />
                <label htmlFor="sendEmailCheck" className="text-slate-300 cursor-pointer">
                  Send official Relieving Certificate PDF & Letter via Email to {selectedEmployee.email}
                </label>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsClearanceModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold flex items-center gap-1.5 disabled:opacity-50 shadow-lg shadow-emerald-600/30"
                >
                  {isProcessing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Award className="w-3.5 h-3.5" />}
                  Verify & Mark Ex-Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT EMPLOYEE FORM MODAL */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-3xl rounded-2xl p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                {isAddModalOpen ? <UserPlus className="w-4 h-4 text-purple-400" /> : <Edit3 className="w-4 h-4 text-amber-400" />}
                {isAddModalOpen ? 'Add New Employee Record Manually' : `Modify Employee Record: ${formData.id || ''}`}
              </h3>
              <button 
                onClick={() => {
                  setIsAddModalOpen(false);
                  setIsEditModalOpen(false);
                }} 
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={isAddModalOpen ? handleSaveAdd : handleSaveEdit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName || ''}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Official Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.phone || ''}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Designation *</label>
                  <input
                    type="text"
                    required
                    value={formData.designation || ''}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Department</label>
                  <select
                    value={formData.department || 'Operations & Installation'}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value as any })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Operations & Installation">Operations & Installation</option>
                    <option value="Design & Planning">Design & Planning</option>
                    <option value="Sales & BD">Sales & BD</option>
                    <option value="Customer Support">Customer Support</option>
                    <option value="Finance & Accounts">Finance & Accounts</option>
                    <option value="Management">Management</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Date of Joining</label>
                  <input
                    type="date"
                    value={formData.dateOfJoining || ''}
                    onChange={(e) => setFormData({ ...formData, dateOfJoining: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Monthly Net Salary (100% In-Hand)</label>
                  <input
                    type="text"
                    value={formData.monthlySalary || ''}
                    onChange={(e) => setFormData({ ...formData, monthlySalary: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Reporting Manager</label>
                  <input
                    type="text"
                    value={formData.reportingManager || ''}
                    onChange={(e) => setFormData({ ...formData, reportingManager: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Work Location</label>
                  <input
                    type="text"
                    value={formData.workLocation || ''}
                    onChange={(e) => setFormData({ ...formData, workLocation: e.target.value })}
                    className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  />
                </div>
              </div>

              {/* Bank & Statutory Details */}
              <div className="pt-3 border-t border-slate-800 space-y-3">
                <span className="text-xs font-bold text-purple-400 uppercase tracking-wider block">Bank & Statutory Identification</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">PAN Card Number</label>
                    <input
                      type="text"
                      value={formData.panNumber || ''}
                      onChange={(e) => setFormData({ ...formData, panNumber: e.target.value.toUpperCase() })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Aadhaar Card Number</label>
                    <input
                      type="text"
                      value={formData.aadharNumber || ''}
                      onChange={(e) => setFormData({ ...formData, aadharNumber: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={formData.bankName || ''}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Bank Account Number</label>
                    <input
                      type="text"
                      value={formData.accountNumber || ''}
                      onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">IFSC Code</label>
                    <input
                      type="text"
                      value={formData.ifscCode || ''}
                      onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value.toUpperCase() })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Account Holder Name</label>
                    <input
                      type="text"
                      value={formData.accountHolderName || ''}
                      onChange={(e) => setFormData({ ...formData, accountHolderName: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Branch Name</label>
                    <input
                      type="text"
                      value={formData.branchName || ''}
                      onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Status</label>
                    <select
                      value={formData.status || 'active'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                    >
                      <option value="active">Active</option>
                      <option value="on_notice">On Notice</option>
                      <option value="ex_employee">Ex-Employee / Relieved</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Administrative Notes</label>
                <textarea
                  rows={2}
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setIsEditModalOpen(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold flex items-center gap-1.5 disabled:opacity-50 shadow-lg shadow-purple-600/30"
                >
                  {isProcessing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  {isAddModalOpen ? 'Save New Employee' : 'Update Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
