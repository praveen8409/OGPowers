import React, { useState, useMemo } from 'react';
import { 
  Briefcase, 
  Users, 
  Search, 
  Filter, 
  Plus, 
  Calendar, 
  Clock, 
  MapPin, 
  FileText, 
  Mail, 
  Phone, 
  CheckCircle2, 
  X, 
  Trash2, 
  Edit3, 
  Send, 
  Download, 
  ExternalLink, 
  AlertCircle, 
  Check, 
  Sparkles, 
  Building2, 
  Award,
  RefreshCw,
  Eye,
  EyeOff,
  MessageSquare,
  SendHorizontal,
  UserX,
  FileCheck,
  HelpCircle,
  CreditCard,
  ShieldCheck,
  Printer,
  FileBadge,
  UserCheck,
  AlertTriangle,
  Lock,
  LogOut
} from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { JobPosting, JobApplication, ApplicationStatus } from '../types';

interface AdminCareersTabProps {
  onNavigateToEmployees?: () => void;
}

export const AdminCareersTab: React.FC<AdminCareersTabProps> = ({ onNavigateToEmployees }) => {
  const { 
    jobPostings, 
    addJobPosting, 
    updateJobPosting, 
    deleteJobPosting, 
    toggleJobPostingActive,
    jobApplications, 
    employees,
    updateJobApplicationStatus, 
    sendCustomCandidateEmail,
    deleteJobApplication,
    exportApplicationsCSV,
    exportApplicationsJSON,
    issueOfferLetter,
    verifyOnboardingDocument,
    verifyAllCandidateDocuments,
    sendCandidateHRMessage,
    issueRelievingLetter,
    isCareersSectionEnabled,
    setIsCareersSectionEnabled,
    toggleCareersSection,
    companyConfig
  } = useSiteContext();

  const [activeSubTab, setActiveSubTab] = useState<'applications' | 'onboarding_pipeline' | 'postings'>('applications');
  
  // Application Filter & Search States
  const [appSearch, setAppSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [jobFilter, setJobFilter] = useState<string>('All');

  // Selected Application for Inspection / Stage Management
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [modalTab, setModalTab] = useState<'milestone' | 'offer_letter' | 'onboarding_kyc' | 'hr_chat' | 'relieving' | 'custom_email'>('milestone');
  
  // Status form state
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<boolean>(false);
  const [statusForm, setStatusForm] = useState<{
    status: ApplicationStatus;
    interviewDate: string;
    interviewMode: 'In-Person (Gaya Head Office)' | 'Online Google Meet' | 'Telephonic Round';
    interviewNotes: string;
    adminNotes: string;
    customEmailMessage: string;
    triggerEmail: boolean;
  }>({
    status: 'under_review',
    interviewDate: '',
    interviewMode: 'In-Person (Gaya Head Office)',
    interviewNotes: 'Please carry educational certificates, government ID, and updated resume.',
    adminNotes: '',
    customEmailMessage: '',
    triggerEmail: true
  });
  const [statusUpdateSuccess, setStatusUpdateSuccess] = useState<string>('');

  // Offer Letter Form State
  const [offerForm, setOfferForm] = useState({
    designation: '',
    department: 'Engineering',
    monthlyInHandSalary: '₹ 30,000 / month',
    annualCtc: '₹ 3,60,000 / year',
    workLocation: 'Gaya Head Office & Bihar Field Sites',
    joiningDate: '',
    acceptanceDeadline: '',
    probationPeriod: '3 Months',
    reportingManager: 'Head of Solar Engineering / Operations',
    termsText: 'Direct net monthly in-hand salary credited to bank account (No PF deduction).\nStandard 6-day working week with site travel allowance for solar project inspections.\n3 months probation subject to project milestone performance.\nNotice period of 30 days applicable upon completion of probation.',
    customEmailNote: 'Congratulations! We are delighted to offer you this position at O.G. Powers. Please review the offer letter and accept via the Career Portal before the deadline.'
  });
  const [isIssuingOffer, setIsIssuingOffer] = useState<boolean>(false);
  const [offerIssueSuccess, setOfferIssueSuccess] = useState<string>('');

  // Relieving Letter Form State
  const [relievingForm, setRelievingForm] = useState({
    employeeId: '',
    designation: '',
    department: 'Engineering',
    joiningDate: '',
    relievingDate: new Date().toISOString().split('T')[0],
    conduct: 'Exemplary',
    reasonForLeaving: 'Resignation for career advancement',
    remarks: 'We appreciate the valuable contribution made to O.G. Powers clean solar installations and wish all success in future endeavors.'
  });
  const [isIssuingRelieving, setIsIssuingRelieving] = useState<boolean>(false);
  const [relievingSuccess, setRelievingSuccess] = useState<string>('');

  // Admin HR Message State
  const [adminChatText, setAdminChatText] = useState<string>('');
  const [isSendingAdminChat, setIsSendingAdminChat] = useState<boolean>(false);

  // Custom Direct Email Form State
  const [customEmailForm, setCustomEmailForm] = useState<{
    subject: string;
    message: string;
    includeJobDetails: boolean;
  }>({
    subject: '',
    message: '',
    includeJobDetails: true
  });
  const [isSendingCustomEmail, setIsSendingCustomEmail] = useState<boolean>(false);
  const [customEmailSuccess, setCustomEmailSuccess] = useState<string>('');
  const [customEmailError, setCustomEmailError] = useState<string>('');
  const [isVerifyingDoc, setIsVerifyingDoc] = useState<boolean>(false);

  // Job Posting Modal / Editor
  const [isPostingModalOpen, setIsPostingModalOpen] = useState<boolean>(false);
  const [editingJob, setEditingJob] = useState<JobPosting | null>(null);
  const [jobFormData, setJobFormData] = useState({
    title: '',
    department: 'Engineering',
    location: 'Gaya, Bihar',
    type: 'Full-Time',
    experience: '1 - 3 Years',
    openings: 2,
    salaryRange: '₹ 2.4 - 4.5 LPA + Performance Bonus',
    description: '',
    responsibilitiesText: '',
    requirementsText: '',
    perksText: '',
    isUrgent: false,
    isActive: true
  });

  // Calculate Metrics
  const metrics = useMemo(() => {
    const totalApps = jobApplications.length;
    const underReview = jobApplications.filter(a => a.status === 'under_review').length;
    const interviewScheduled = jobApplications.filter(a => a.status === 'interview_scheduled').length;
    const selected = jobApplications.filter(a => a.status === 'selected' || a.status === 'offer_issued' || a.status === 'offer_accepted').length;
    const activeEmployees = jobApplications.filter(a => a.status === 'active_employee' || a.status === 'documents_verified' || a.status === 'onboarding_submitted').length;
    const rejected = jobApplications.filter(a => a.status === 'rejected' || a.status === 'not_selected').length;
    const activeJobsCount = jobPostings.filter(j => j.isActive !== false).length;

    return { totalApps, underReview, interviewScheduled, selected, activeEmployees, rejected, activeJobsCount };
  }, [jobApplications, jobPostings]);

  // Synchronize active selected application with state
  const currentApp = useMemo(() => {
    if (!selectedApp) return null;
    return jobApplications.find(a => a.id === selectedApp.id) || selectedApp;
  }, [jobApplications, selectedApp]);

  // Filtered Applications List
  const filteredApplications = useMemo(() => {
    const seen = new Set<string>();
    const deduped: JobApplication[] = [];
    for (const a of jobApplications) {
      if (!a || !a.id) continue;
      const key = a.id;
      if (!seen.has(key)) {
        seen.add(key);
        deduped.push(a);
      }
    }

    return deduped.filter(a => {
      const matchSearch = appSearch.trim() === '' ||
        a.candidateName.toLowerCase().includes(appSearch.toLowerCase()) ||
        a.phone.includes(appSearch) ||
        a.email.toLowerCase().includes(appSearch.toLowerCase()) ||
        a.jobTitle.toLowerCase().includes(appSearch.toLowerCase()) ||
        a.id.toLowerCase().includes(appSearch.toLowerCase()) ||
        (a.offerLetter?.offerId && a.offerLetter.offerId.toLowerCase().includes(appSearch.toLowerCase()));

      let matchStatus = true;
      if (activeSubTab === 'onboarding_pipeline') {
        matchStatus = ['selected', 'offer_issued', 'offer_accepted', 'onboarding_submitted', 'documents_verified', 'active_employee', 'relieved'].includes(a.status);
      } else if (statusFilter !== 'All') {
        matchStatus = a.status === statusFilter;
      }

      const matchJob = jobFilter === 'All' || a.jobId === jobFilter || a.jobTitle === jobFilter;

      return matchSearch && matchStatus && matchJob;
    });
  }, [jobApplications, appSearch, statusFilter, jobFilter, activeSubTab]);

  // Handle open Application Detail modal
  const handleOpenAppDetail = (app: JobApplication, defaultTab: 'milestone' | 'offer_letter' | 'onboarding_kyc' | 'hr_chat' | 'relieving' | 'custom_email' = 'milestone') => {
    setSelectedApp(app);
    setModalTab(defaultTab);
    setStatusForm({
      status: app.status,
      interviewDate: app.interviewDate || '',
      interviewMode: app.interviewMode || 'In-Person (Gaya Head Office)',
      interviewNotes: app.interviewNotes || 'Please carry educational certificates, government ID, and updated resume.',
      adminNotes: app.adminNotes || '',
      customEmailMessage: '',
      triggerEmail: true
    });
    
    // Set default offer letter values
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + 7);
    const joiningDate = new Date();
    joiningDate.setDate(joiningDate.getDate() + 14);

    setOfferForm({
      designation: app.offerLetter?.designation || app.jobTitle,
      department: app.offerLetter?.department || app.department || 'Engineering',
      monthlyInHandSalary: app.offerLetter?.monthlyInHandSalary || '₹ 30,000 / month',
      annualCtc: app.offerLetter?.annualCtc || '₹ 3,60,000 / year',
      workLocation: app.offerLetter?.workLocation || 'Gaya Head Office & Bihar Field Sites',
      joiningDate: app.offerLetter?.joiningDate || joiningDate.toISOString().split('T')[0],
      acceptanceDeadline: app.offerLetter?.acceptanceDeadline || deadlineDate.toISOString().split('T')[0],
      probationPeriod: app.offerLetter?.probationPeriod || '3 Months',
      reportingManager: app.offerLetter?.reportingManager || 'Head of Solar Engineering / Operations',
      termsText: (app.offerLetter?.termsAndConditions || [
        'Direct net monthly in-hand salary credited to bank account (No PF deduction).',
        'Standard 6-day working week with site travel allowance for solar project inspections.',
        '3 months probation subject to project milestone performance.',
        'Notice period of 30 days applicable upon completion of probation.'
      ]).join('\n'),
      customEmailNote: 'Congratulations! We are delighted to offer you this position at O.G. Powers. Please review the offer letter and accept via the Career Portal before the deadline.'
    });

    // Relieving form prefill
    setRelievingForm({
      employeeId: `OGP-EMP-${app.id.replace(/\D/g, '').slice(-4) || '101'}`,
      designation: app.relievingLetter?.designation || app.offerLetter?.designation || app.jobTitle,
      department: app.relievingLetter?.department || app.department || 'Engineering',
      joiningDate: app.relievingLetter?.joiningDate || app.offerLetter?.joiningDate || new Date(app.appliedAt).toISOString().split('T')[0],
      relievingDate: app.relievingLetter?.lastWorkingDate || new Date().toISOString().split('T')[0],
      conduct: app.relievingLetter?.conductAndPerformance || 'Exemplary',
      reasonForLeaving: app.relievingLetter?.reasonForExit || 'Resignation for career advancement',
      remarks: 'We appreciate the valuable contribution made to O.G. Powers clean solar installations and wish all success in future endeavors.'
    });

    setCustomEmailForm({
      subject: `Update regarding your application for ${app.jobTitle} — O.G. Powers`,
      message: `Dear ${app.candidateName},\n\nWe are following up regarding your job application (Ref: ${app.id}) for the ${app.jobTitle} position at O.G. Powers (INDIA) Pvt. Ltd.\n\n`,
      includeJobDetails: true
    });
    
    setStatusUpdateSuccess('');
    setOfferIssueSuccess('');
    setRelievingSuccess('');
    setCustomEmailSuccess('');
    setCustomEmailError('');
  };

  // Submit Status Change & Dispatch Email
  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    setIsUpdatingStatus(true);
    setStatusUpdateSuccess('');

    try {
      const res = await updateJobApplicationStatus(selectedApp.id, statusForm.status, {
        interviewDate: statusForm.interviewDate,
        interviewMode: statusForm.interviewMode,
        interviewNotes: statusForm.interviewNotes,
        adminNotes: statusForm.adminNotes,
        customEmailMessage: statusForm.customEmailMessage,
        triggerEmail: statusForm.triggerEmail
      });

      setStatusUpdateSuccess(res.message || 'Milestone stage updated successfully and dynamic email dispatched!');
    } catch (err: any) {
      console.error('Error updating application status:', err);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Issue Formal Offer Letter
  const handleIssueOfferLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    setIsIssuingOffer(true);
    setOfferIssueSuccess('');

    try {
      const payload = {
        applicationId: selectedApp.id,
        designation: offerForm.designation.trim(),
        department: offerForm.department,
        monthlyInHandSalary: offerForm.monthlyInHandSalary.trim(),
        annualCtc: offerForm.annualCtc.trim(),
        workLocation: offerForm.workLocation.trim(),
        joiningDate: offerForm.joiningDate,
        acceptanceDeadline: offerForm.acceptanceDeadline,
        probationPeriod: offerForm.probationPeriod.trim(),
        reportingManager: offerForm.reportingManager.trim(),
        termsAndConditions: offerForm.termsText.split('\n').map(t => t.trim()).filter(Boolean),
        salaryNotice: 'Currently, O.G. Powers (INDIA) Pvt. Ltd. does not provide Provident Fund (PF) deductions. 100% of your compensation is credited directly as net in-hand salary into your verified bank account.',
        customEmailNote: offerForm.customEmailNote.trim()
      };

      const res = await issueOfferLetter(payload);
      if (res.success) {
        setOfferIssueSuccess(res.message || 'Offer Letter issued and sent to candidate successfully!');
      } else {
        alert(res.message || 'Failed to issue offer letter.');
      }
    } catch (err: any) {
      alert(err.message || 'Network error occurred while issuing offer letter.');
    } finally {
      setIsIssuingOffer(false);
    }
  };

  // Verify Individual Document
  const handleVerifyDocument = async (docId: string, status: 'verified' | 'needs_correction' | 'rejected', notes?: string) => {
    if (!selectedApp) return;
    setIsVerifyingDoc(true);
    try {
      const res = await verifyOnboardingDocument({
        applicationId: selectedApp.id,
        docId,
        status,
        notes
      });
      if (!res.success) {
        alert(res.message || 'Failed to update document status');
      }
    } catch (err: any) {
      alert(err.message || 'Error updating document status');
    } finally {
      setIsVerifyingDoc(false);
    }
  };

  // Verify Bank Account Details Directly
  const handleVerifyBankAccount = async (status: 'verified' | 'needs_correction' | 'rejected', notes?: string) => {
    if (!selectedApp) return;
    setIsVerifyingDoc(true);
    try {
      const res = await verifyOnboardingDocument({
        applicationId: selectedApp.id,
        isBankVerification: true,
        status,
        notes
      });
      if (!res.success) {
        alert(res.message || 'Failed to update bank verification status');
      }
    } catch (err: any) {
      alert(err.message || 'Error updating bank verification status');
    } finally {
      setIsVerifyingDoc(false);
    }
  };

  // Verify All Documents & Mark Active
  const handleVerifyAllDocs = async () => {
    if (!selectedApp) return;
    if (!window.confirm(`Verify all submitted KYC & Bank documents and activate ${selectedApp.candidateName} as an Active Solar Team Member?`)) {
      return;
    }
    setIsVerifyingDoc(true);
    try {
      const res = await verifyAllCandidateDocuments({
        applicationId: selectedApp.id,
        markAsActiveEmployee: true
      });
      if (res.success) {
        alert(res.message || 'All documents marked as verified and candidate activated!');
      } else {
        alert(res.message || 'Failed to verify all documents');
      }
    } catch (err: any) {
      alert(err.message || 'Network error occurred while verifying documents');
    } finally {
      setIsVerifyingDoc(false);
    }
  };

  // Issue Relieving Letter on Exit
  const handleIssueRelievingLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    if (!window.confirm(`Issue official Relieving & Service Certificate to ${selectedApp.candidateName} and notify via email?`)) {
      return;
    }

    setIsIssuingRelieving(true);
    setRelievingSuccess('');

    try {
      const res = await issueRelievingLetter({
        applicationId: selectedApp.id,
        employeeName: selectedApp.candidateName,
        designation: relievingForm.designation.trim(),
        department: relievingForm.department,
        joiningDate: relievingForm.joiningDate,
        lastWorkingDate: relievingForm.relievingDate,
        conductAndPerformance: relievingForm.conduct.trim(),
        reasonForExit: relievingForm.reasonForLeaving.trim(),
        sendEmail: true
      });

      if (res.success) {
        setRelievingSuccess(res.message || 'Relieving letter generated and dispatched via email!');
      } else {
        alert(res.message || 'Failed to issue relieving letter.');
      }
    } catch (err: any) {
      alert(err.message || 'Network error.');
    } finally {
      setIsIssuingRelieving(false);
    }
  };

  // Admin HR Chat Message
  const handleSendAdminChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp || !adminChatText.trim()) return;

    setIsSendingAdminChat(true);
    const res = await sendCandidateHRMessage({
      applicationId: selectedApp.id,
      sender: 'hr',
      senderName: 'HR Recruitment Desk (O.G. Powers)',
      message: adminChatText.trim()
    });
    setIsSendingAdminChat(false);

    if (res.success) {
      setAdminChatText('');
    } else {
      alert(res.message || 'Failed to send message.');
    }
  };

  // Dispatch Custom Email to Candidate
  const handleSendCustomEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    if (!customEmailForm.subject.trim() || !customEmailForm.message.trim()) {
      setCustomEmailError('Please enter both subject and message body.');
      return;
    }

    setIsSendingCustomEmail(true);
    setCustomEmailSuccess('');
    setCustomEmailError('');

    try {
      const res = await sendCustomCandidateEmail(
        selectedApp.id,
        customEmailForm.subject.trim(),
        customEmailForm.message.trim(),
        customEmailForm.includeJobDetails
      );

      if (res.success) {
        setCustomEmailSuccess(res.message || 'Custom email successfully dispatched to candidate!');
      } else {
        setCustomEmailError(res.message || 'Failed to dispatch custom email.');
      }
    } catch (err: any) {
      setCustomEmailError(err.message || 'Network error occurred while sending email.');
    } finally {
      setIsSendingCustomEmail(false);
    }
  };

  // Quick Preset Templates for Custom Email
  const applyEmailTemplate = (templateType: string) => {
    if (!selectedApp) return;

    if (templateType === 'docs') {
      setCustomEmailForm({
        ...customEmailForm,
        subject: `Document Submission Request: ${selectedApp.jobTitle} (Ref: ${selectedApp.id}) — O.G. Powers`,
        message: `Dear ${selectedApp.candidateName},\n\nThank you for applying for the position of ${selectedApp.jobTitle}. To proceed with the next round of evaluation, please log in to the Career Portal or reply to this email with scanned copies of the following documents:\n\n1. Updated Comprehensive Resume\n2. Highest Educational Qualification Certificate & Marksheet\n3. Previous Experience Letters / Relieving Letter (if applicable)\n4. Government Photo ID Proof (Aadhaar / PAN Card)\n5. Any Solar PV / AutoCAD Certifications\n\nPlease submit these documents at your earliest convenience so we can schedule your technical review.\n\nWarm regards,\nRecruitment Desk\nO.G. Powers (INDIA) Pvt. Ltd.`
      });
    } else if (templateType === 'reschedule') {
      setCustomEmailForm({
        ...customEmailForm,
        subject: `Interview Reschedule Request: ${selectedApp.jobTitle} — O.G. Powers`,
        message: `Dear ${selectedApp.candidateName},\n\nWe would like to coordinate a revised interview time for your application for the ${selectedApp.jobTitle} position at O.G. Powers.\n\nPlease reply with your available time slots over the next 2-3 business days between 10:00 AM and 5:00 PM.\n\nThank you for your flexibility.\n\nWarm regards,\nHR Recruitment Team\nO.G. Powers (INDIA) Pvt. Ltd.`
      });
    } else if (templateType === 'onboarding_reminder') {
      setCustomEmailForm({
        ...customEmailForm,
        subject: `Reminder: Complete Your Onboarding & KYC Details — O.G. Powers`,
        message: `Dear ${selectedApp.candidateName},\n\nCongratulations on accepting your Offer Letter with O.G. Powers! To ensure your employee profile is activated and bank account mapped for direct in-hand salary disbursals, please visit the Career Portal under 'Candidate Onboarding' and submit your PAN, Aadhaar, and Bank Account details.\n\nPortal: O.G. Powers Career & Onboarding Desk\nOffer Ref: ${selectedApp.offerLetter?.offerId || selectedApp.id}\n\nWarm regards,\nHR Onboarding Desk\nO.G. Powers (INDIA) Pvt. Ltd.`
      });
    } else if (templateType === 'general_inquiry') {
      setCustomEmailForm({
        ...customEmailForm,
        subject: `Clarification Regarding Your Application: ${selectedApp.jobTitle} — O.G. Powers`,
        message: `Dear ${selectedApp.candidateName},\n\nWe are reviewing your application (Ref: ${selectedApp.id}) for the ${selectedApp.jobTitle} position and would appreciate some additional details regarding your current availability and notice period.\n\nPlease reply to this email at your earliest convenience.\n\nWarm regards,\nHR Desk\nO.G. Powers (INDIA) Pvt. Ltd.`
      });
    }
  };

  // Open Job Creator / Editor
  const handleOpenJobModal = (job?: JobPosting) => {
    if (job) {
      setEditingJob(job);
      setJobFormData({
        title: job.title,
        department: job.department,
        location: job.location,
        type: job.type,
        experience: job.experience,
        openings: job.openings,
        salaryRange: job.salaryRange,
        description: job.description,
        responsibilitiesText: (job.responsibilities || []).join('\n'),
        requirementsText: (job.requirements || []).join('\n'),
        perksText: (job.perks || []).join('\n'),
        isUrgent: Boolean(job.isUrgent),
        isActive: job.isActive !== false
      });
    } else {
      setEditingJob(null);
      setJobFormData({
        title: '',
        department: 'Engineering',
        location: 'Gaya, Bihar',
        type: 'Full-Time',
        experience: '1 - 3 Years',
        openings: 2,
        salaryRange: '₹ 2.4 - 4.5 LPA + Performance Bonus',
        description: '',
        responsibilitiesText: 'Conduct solar rooftop site surveys across Gaya & Bihar.\nDesign system layout, bill of materials, and inverter sizing.\nSupervise quality solar installation as per MNRE standards.',
        requirementsText: 'Diploma or B.Tech in Electrical / Civil / Mechanical Engineering.\nKnowledge of solar on-grid/off-grid inverters and panels.\nValid driving license for field visits.',
        perksText: 'Direct monthly in-hand salary + project completion incentives.\nComprehensive on-site safety gear and travel allowances.\nRapid growth in clean energy sector.',
        isUrgent: false,
        isActive: true
      });
    }
    setIsPostingModalOpen(true);
  };

  // Save Job Opening
  const handleSaveJobPosting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobFormData.title.trim()) return;

    const payload = {
      title: jobFormData.title.trim(),
      department: jobFormData.department,
      location: jobFormData.location.trim(),
      type: jobFormData.type,
      experience: jobFormData.experience.trim(),
      openings: Number(jobFormData.openings) || 1,
      salaryRange: jobFormData.salaryRange.trim(),
      description: jobFormData.description.trim(),
      responsibilities: jobFormData.responsibilitiesText.split('\n').map(s => s.trim()).filter(Boolean),
      requirements: jobFormData.requirementsText.split('\n').map(s => s.trim()).filter(Boolean),
      perks: jobFormData.perksText.split('\n').map(s => s.trim()).filter(Boolean),
      isUrgent: jobFormData.isUrgent,
      isActive: jobFormData.isActive
    };

    if (editingJob) {
      await updateJobPosting(editingJob.id, payload);
    } else {
      await addJobPosting(payload);
    }

    setIsPostingModalOpen(false);
  };

  const getStatusBadge = (status: ApplicationStatus) => {
    switch (status) {
      case 'applied':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">Application Received</span>;
      case 'under_review':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">Under Review</span>;
      case 'interview_scheduled':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">Interview Scheduled</span>;
      case 'selected':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Selected for Role</span>;
      case 'offer_issued':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">Offer Letter Issued</span>;
      case 'offer_accepted':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Offer Accepted</span>;
      case 'offer_rejected':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">Offer Declined</span>;
      case 'onboarding_submitted':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">KYC Submitted</span>;
      case 'documents_verified':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">KYC Verified</span>;
      case 'active_employee':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">Active Employee</span>;
      case 'relieved':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-500/20 text-slate-300 border border-slate-500/30">Relieved / Exited</span>;
      case 'rejected':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">Rejected</span>;
      case 'not_selected':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-500/20 text-slate-300 border border-slate-500/30">Not Selected</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-500/20 text-slate-300 border border-slate-500/30">{status}</span>;
    }
  };

  return (
    <div id="admin-careers-tab" className="space-y-6">

      {/* Public Website Visibility Master Switch */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3.5">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${
            isCareersSectionEnabled 
              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
              : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
          }`}>
            {isCareersSectionEnabled ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">
                Public Website Career Section & Hiring Links
              </h3>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                isCareersSectionEnabled
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
              }`}>
                {isCareersSectionEnabled ? '🟢 Visible on Website' : '🔴 Hidden from Website'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {isCareersSectionEnabled
                ? 'Careers banner, footer recruitment links, and application portal are currently active on the public website.'
                : 'All career recruitment banners and website links are currently hidden from public visitors. Saved in MongoDB.'}
            </p>
          </div>
        </div>

        <button
          id="toggle-careers-visibility-btn"
          type="button"
          onClick={() => toggleCareersSection()}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 cursor-pointer transition-all shadow-md shrink-0 ${
            isCareersSectionEnabled
              ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40'
              : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20 font-black'
          }`}
        >
          {isCareersSectionEnabled ? (
            <>
              <EyeOff className="w-4 h-4" />
              <span>Hide from Website</span>
            </>
          ) : (
            <>
              <Eye className="w-4 h-4" />
              <span>Show on Website</span>
            </>
          )}
        </button>
      </div>

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>Total Candidates</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-black text-white">{metrics.totalApps}</p>
          <span className="text-[10px] text-blue-400 font-semibold">Across all roles</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>Under Review</span>
            <Search className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-black text-indigo-400">{metrics.underReview}</p>
          <span className="text-[10px] text-slate-500">Technical screening</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>Interviews</span>
            <Calendar className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-400">{metrics.interviewScheduled}</p>
          <span className="text-[10px] text-amber-400/80 font-semibold">Gaya Head Office</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>Offers & Selected</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400">{metrics.selected}</p>
          <span className="text-[10px] text-emerald-400/80 font-semibold">Job offer pipeline</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>Active Team / KYC</span>
            <ShieldCheck className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-black text-purple-400">{metrics.activeEmployees}</p>
          <span className="text-[10px] text-purple-400/80 font-semibold">Onboarded staff</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>Rejected / Closed</span>
            <UserX className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-2xl font-black text-rose-400">{metrics.rejected}</p>
          <span className="text-[10px] text-slate-500">Talent pool</span>
        </div>

      </div>

      {/* Action Header & Sub-Navigation */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-slate-900 p-4 rounded-2xl border border-slate-800">
        
        {/* Sub tabs switcher */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setActiveSubTab('applications')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeSubTab === 'applications'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
            }`}
          >
            <Users className="w-4 h-4" />
            Candidate Applications ({jobApplications.length})
          </button>

          <button
            onClick={() => setActiveSubTab('onboarding_pipeline')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeSubTab === 'onboarding_pipeline'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
            }`}
          >
            <CreditCard className="w-4 h-4 text-purple-400" />
            Offer & Onboarding Pipeline
          </button>

          <button
            onClick={() => setActiveSubTab('postings')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeSubTab === 'postings'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Manage Job Postings ({jobPostings.length})
          </button>

          {onNavigateToEmployees && (
            <button
              onClick={onNavigateToEmployees}
              className="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap bg-teal-500/20 text-teal-300 border border-teal-500/30 hover:bg-teal-500 hover:text-slate-950 shadow-sm"
              title="Go to Employee Master Directory & Exit Clearance Workflow"
            >
              <UserCheck className="w-4 h-4 text-teal-400" />
              Employee Master & Exit Clearances ({employees.length}) →
            </button>
          )}
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2">
          {activeSubTab !== 'postings' ? (
            <>
              <button
                onClick={exportApplicationsCSV}
                title="Export all candidates to CSV spreadsheet"
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors flex items-center gap-1.5 border border-slate-700"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" /> Export CSV
              </button>
              <button
                onClick={exportApplicationsJSON}
                title="Export all candidates to JSON file"
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors flex items-center gap-1.5 border border-slate-700"
              >
                <Download className="w-3.5 h-3.5 text-blue-400" /> JSON
              </button>
            </>
          ) : (
            <button
              onClick={() => handleOpenJobModal()}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs hover:brightness-110 transition-all shadow-md shadow-amber-500/20 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Post New Job Opening
            </button>
          )}
        </div>

      </div>

      {/* SUB-VIEW 1 & 2: CANDIDATES & ONBOARDING MANAGER */}
      {activeSubTab === 'applications' || activeSubTab === 'onboarding_pipeline' ? (
        <div className="space-y-4">
          
          {/* Search and Filters Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800">
            
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={appSearch}
                onChange={e => setAppSearch(e.target.value)}
                placeholder="Search candidate, phone, email, Offer ID..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Status Filter */}
            <div>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
              >
                <option value="All">All Recruitment Stages</option>
                <option value="applied">Application Received</option>
                <option value="under_review">Under Technical Review</option>
                <option value="interview_scheduled">Interview Scheduled</option>
                <option value="selected">Selected for Role</option>
                <option value="offer_issued">Offer Letter Issued</option>
                <option value="offer_accepted">Offer Accepted</option>
                <option value="onboarding_submitted">KYC Submitted</option>
                <option value="documents_verified">KYC Verified</option>
                <option value="active_employee">Active Employee</option>
                <option value="relieved">Relieved / Exited</option>
                <option value="rejected">Rejected (Screening)</option>
                <option value="not_selected">Not Selected (Interview)</option>
              </select>
            </div>

            {/* Job Opening Filter */}
            <div>
              <select
                value={jobFilter}
                onChange={e => setJobFilter(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
              >
                <option value="All">All Job Openings</option>
                {jobPostings.map(j => (
                  <option key={j.id} value={j.id}>
                    {j.title} ({j.department})
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Applications Table / Empty State */}
          {filteredApplications.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
              <Users className="w-12 h-12 text-slate-600 mx-auto" />
              <h4 className="text-base font-bold text-white">No Candidate Records Found</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                {appSearch || statusFilter !== 'All' || jobFilter !== 'All'
                  ? 'No candidates match your active search or filter criteria. Try clearing filters.'
                  : 'Candidate applications submitted through the Career Portal will appear here in real-time.'}
              </p>
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-bold uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4">Candidate & Contact</th>
                      <th className="py-3 px-4">Position Applied</th>
                      <th className="py-3 px-4">Offer / Onboarding</th>
                      <th className="py-3 px-4">Recruitment Stage</th>
                      <th className="py-3 px-4">Applied Date</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredApplications.map(app => (
                      <tr 
                        key={app.id}
                        className="hover:bg-slate-800/40 transition-colors group cursor-pointer"
                        onClick={() => handleOpenAppDetail(app, 'milestone')}
                      >
                        {/* Candidate Name & Contact */}
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white text-sm flex items-center gap-1.5">
                            {app.candidateName}
                            {app.resumeFileName && (
                              <span title={`Resume attached: ${app.resumeFileName}`} className="text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                                📎 CV
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                            <span className="text-amber-400 font-mono">+91 {app.phone}</span>
                            <span>•</span>
                            <span className="text-slate-400">{app.email}</span>
                          </div>
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            📍 {app.location || 'Gaya / Bihar'}
                          </div>
                        </td>

                        {/* Role */}
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-slate-200 block">{app.jobTitle}</span>
                          <span className="text-[10px] text-slate-500 font-mono">{app.id}</span>
                        </td>

                        {/* Offer / Onboarding Status */}
                        <td className="py-3.5 px-4">
                          {app.offerLetter ? (
                            <div className="space-y-0.5">
                              <span className="text-amber-400 font-mono font-bold text-[11px] block">{app.offerLetter.offerId}</span>
                              <span className="text-[10px] text-emerald-400 font-semibold">{app.offerLetter.monthlyInHandSalary}</span>
                            </div>
                          ) : app.onboarding ? (
                            <span className="text-purple-400 font-semibold text-[11px]">KYC Submitted</span>
                          ) : (
                            <span className="text-slate-500 text-[10px]">No Offer Yet</span>
                          )}
                        </td>

                        {/* Status Badge */}
                        <td className="py-3.5 px-4">
                          {getStatusBadge(app.status)}
                          {app.status === 'interview_scheduled' && app.interviewDate && (
                            <div className="text-[10px] text-amber-300/90 mt-1 flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {app.interviewDate}
                            </div>
                          )}
                        </td>

                        {/* Applied Date */}
                        <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                          {new Date(app.appliedAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 text-right" onClick={e => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenAppDetail(app, 'milestone')}
                              title="Review Candidate Profile & Update Stage"
                              className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-semibold text-xs transition-colors flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" /> Stage
                            </button>

                            <button
                              onClick={() => handleOpenAppDetail(app, 'offer_letter')}
                              title="Issue or View Formal Offer Letter"
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-semibold text-xs transition-colors flex items-center gap-1 border border-emerald-500/20"
                            >
                              <FileCheck className="w-3.5 h-3.5" /> Offer
                            </button>

                            {app.onboarding && (
                              <button
                                onClick={() => handleOpenAppDetail(app, 'onboarding_kyc')}
                                title="Verify Candidate Bank & KYC Documents"
                                className="px-2.5 py-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 font-semibold text-xs transition-colors flex items-center gap-1 border border-purple-500/20"
                              >
                                <ShieldCheck className="w-3.5 h-3.5" /> KYC
                              </button>
                            )}

                            <button
                              onClick={() => handleOpenAppDetail(app, 'custom_email')}
                              title="Send Custom Mail with Job Details to Candidate"
                              className="p-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-colors border border-blue-500/20"
                            >
                              <Mail className="w-3.5 h-3.5" />
                            </button>

                            <a
                              href={`tel:${app.phone}`}
                              title="Direct Phone Call"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                            >
                              <Phone className="w-3.5 h-3.5 text-emerald-400" />
                            </a>

                            <button
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to delete application for ${app.candidateName}?`)) {
                                  deleteJobApplication(app.id);
                                }
                              }}
                              title="Delete Candidate Record"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      ) : (

        /* SUB-VIEW 3: JOB POSTINGS MANAGER */
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobPostings.map(job => (
              <div 
                key={job.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 hover:border-amber-500/30 transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                          {job.department}
                        </span>
                        {job.isUrgent && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            Urgent
                          </span>
                        )}
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          job.isActive !== false
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-slate-800 text-slate-500'
                        }`}>
                          {job.isActive !== false ? 'Active on Portal' : 'Inactive'}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-white mt-1">{job.title}</h4>
                    </div>

                    <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                      {job.salaryRange}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                    <span>📍 {job.location}</span>
                    <span>•</span>
                    <span>⏳ {job.type}</span>
                    <span>•</span>
                    <span>⚡ {job.experience}</span>
                    <span>•</span>
                    <span className="text-amber-400 font-semibold">{job.openings} Openings</span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {job.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
                  <span className="text-slate-500 text-[11px]">Posted: {job.postedDate}</span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleJobPostingActive(job.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        job.isActive !== false
                          ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300'
                          : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {job.isActive !== false ? 'Pause Hiring' : 'Activate Role'}
                    </button>

                    <button
                      onClick={() => handleOpenJobModal(job)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      title="Edit Job Details"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => {
                        if (window.confirm(`Delete job opening "${job.title}"?`)) {
                          deleteJobPosting(job.id);
                        }
                      }}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                      title="Delete Job"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FULL CANDIDATE MASTER MANAGEMENT MODAL */}
      {currentApp && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl w-full max-w-5xl overflow-hidden shadow-2xl flex flex-col max-h-[94vh]">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60 sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center font-bold">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white">{currentApp.candidateName}</h3>
                    {getStatusBadge(currentApp.status)}
                  </div>
                  <p className="text-xs text-slate-400">
                    Applying for <strong className="text-amber-400">{currentApp.jobTitle}</strong> • Ref ID: <span className="font-mono text-slate-300">{currentApp.id}</span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedApp(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Navigation Sub-Tabs */}
            <div className="flex items-center gap-1.5 px-6 pt-3 bg-slate-950/40 border-b border-slate-800 overflow-x-auto">
              <button
                onClick={() => setModalTab('milestone')}
                className={`px-3.5 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
                  modalTab === 'milestone'
                    ? 'border-amber-400 text-amber-400 bg-slate-900'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                1. Recruitment Milestone Stage
              </button>

              <button
                onClick={() => setModalTab('offer_letter')}
                className={`px-3.5 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
                  modalTab === 'offer_letter'
                    ? 'border-emerald-400 text-emerald-400 bg-slate-900'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileCheck className="w-3.5 h-3.5" />
                2. Offer Letter & Compensation
              </button>

              <button
                onClick={() => setModalTab('onboarding_kyc')}
                className={`px-3.5 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
                  modalTab === 'onboarding_kyc'
                    ? 'border-purple-400 text-purple-400 bg-slate-900'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                3. KYC & Bank Verification {currentApp.onboarding ? `(${currentApp.onboarding.documents?.length || 0} Docs)` : ''}
              </button>

              <button
                onClick={() => setModalTab('hr_chat')}
                className={`px-3.5 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
                  modalTab === 'hr_chat'
                    ? 'border-blue-400 text-blue-400 bg-slate-900'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                4. HR Desk Chat {currentApp.hrMessages?.length ? `(${currentApp.hrMessages.length})` : ''}
              </button>

              <button
                onClick={() => setModalTab('relieving')}
                className={`px-3.5 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
                  modalTab === 'relieving'
                    ? 'border-indigo-400 text-indigo-400 bg-slate-900'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
                5. Relieving Certificate
              </button>

              <button
                onClick={() => setModalTab('custom_email')}
                className={`px-3.5 py-2.5 text-xs font-bold rounded-t-xl transition-all border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
                  modalTab === 'custom_email'
                    ? 'border-rose-400 text-rose-400 bg-slate-900'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <SendHorizontal className="w-3.5 h-3.5" />
                Custom Direct Mail
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              
              {/* Quick Contact & Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-slate-950/70 p-4 rounded-xl border border-slate-800">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Phone Number</span>
                  <a href={`tel:${currentApp.phone}`} className="text-amber-400 font-mono font-bold text-sm hover:underline">
                    +91 {currentApp.phone}
                  </a>
                </div>

                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Email Address</span>
                  <a href={`mailto:${currentApp.email}`} className="text-slate-200 font-semibold hover:underline">
                    {currentApp.email}
                  </a>
                </div>

                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Location</span>
                  <span className="text-slate-300 font-semibold">{currentApp.location || 'Gaya / Bihar'}</span>
                </div>

                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Experience</span>
                  <span className="text-emerald-400 font-bold">{currentApp.experienceYears || 'Fresher'}</span>
                </div>

                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Current Company</span>
                  <span className="text-slate-300 font-semibold">{currentApp.currentCompany || 'Not specified'}</span>
                </div>

                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Expected In-Hand CTC</span>
                  <span className="text-emerald-400 font-bold">{currentApp.expectedCtc || 'Negotiable'}</span>
                </div>
              </div>

              {/* Resume & Portfolio Links */}
              <div className="flex flex-wrap gap-2 pt-1">
                {currentApp.resumeBase64 ? (
                  <a
                    href={currentApp.resumeBase64}
                    download={currentApp.resumeFileName || `Resume_${currentApp.candidateName}.pdf`}
                    className="px-3.5 py-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold text-xs flex items-center gap-1.5 hover:bg-amber-500/30 transition-colors"
                  >
                    <Download className="w-4 h-4" /> Download Resume ({currentApp.resumeFileName || 'Resume.pdf'})
                  </a>
                ) : currentApp.resumeFileName ? (
                  <span className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold flex items-center gap-1.5">
                    📎 Resume Uploaded: {currentApp.resumeFileName}
                  </span>
                ) : null}

                {currentApp.linkedinUrl && (
                  <a
                    href={currentApp.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-blue-500/20 text-blue-300 border border-blue-500/30 font-bold text-xs flex items-center gap-1.5 hover:bg-blue-500/30"
                  >
                    <ExternalLink className="w-4 h-4" /> LinkedIn Profile
                  </a>
                )}
              </div>

              {/* TAB 1: RECRUITMENT MILESTONE STAGES */}
              {modalTab === 'milestone' && (
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      Recruitment Milestone Stage & Dynamic Automated Email Dispatch
                    </h4>
                    {getStatusBadge(currentApp.status)}
                  </div>

                  {statusUpdateSuccess && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                      <Check className="w-4 h-4 flex-shrink-0" />
                      <span>{statusUpdateSuccess}</span>
                    </div>
                  )}

                  <form onSubmit={handleSaveStatus} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Select Milestone Stage:
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                        {[
                          { id: 'under_review', label: 'Under Review', desc: 'Shortlisted for technical review' },
                          { id: 'interview_scheduled', label: 'Schedule Interview', desc: 'Invite for Gaya/Meet interview' },
                          { id: 'selected', label: 'Offer Selected', desc: 'Candidate selected for job role' },
                          { id: 'rejected', label: 'Rejected', desc: 'Regret letter on resume screening' },
                          { id: 'not_selected', label: 'Not Selected', desc: 'Post-interview evaluation regret' }
                        ].map(stage => {
                          const isCurrent = statusForm.status === stage.id;
                          return (
                            <button
                              key={stage.id}
                              type="button"
                              onClick={() => setStatusForm({ ...statusForm, status: stage.id as ApplicationStatus })}
                              className={`p-3 rounded-xl text-xs font-bold text-center border transition-all flex flex-col justify-between items-center gap-1 ${
                                isCurrent
                                  ? stage.id === 'rejected'
                                    ? 'bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-600/30'
                                    : stage.id === 'not_selected'
                                    ? 'bg-slate-700 text-white border-slate-500 shadow-md'
                                    : 'bg-amber-500 text-slate-950 border-amber-500 shadow-md shadow-amber-500/20'
                                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700 hover:bg-slate-800/60'
                              }`}
                            >
                              <span>{stage.label}</span>
                              <span className={`text-[9px] font-normal ${isCurrent ? (stage.id === 'rejected' || stage.id === 'not_selected' ? 'text-slate-200' : 'text-slate-900 font-semibold') : 'text-slate-400'}`}>
                                {stage.desc}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Dynamic Email Body Preview */}
                    <div className="bg-slate-900/90 rounded-xl border border-slate-800 p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold border-b border-slate-800 pb-2">
                        <span className="flex items-center gap-1.5 text-amber-400">
                          <Mail className="w-3.5 h-3.5" />
                          Dynamic Email Notification Body (Dispatched to Candidate):
                        </span>
                        <span className="font-mono text-slate-500">To: {currentApp.email}</span>
                      </div>

                      <div className="text-slate-300 text-xs leading-relaxed space-y-1.5 bg-slate-950/70 p-3 rounded-lg border border-slate-800/80">
                        {statusForm.status === 'under_review' && (
                          <>
                            <p className="font-bold text-indigo-400">Subject: Application Shortlisted for Technical Review — O.G. POWERS</p>
                            <p className="text-slate-300">
                              Dear {currentApp.candidateName}, our engineering and talent acquisition team has shortlisted your application for <strong className="text-white">{currentApp.jobTitle}</strong>. We are evaluating your domain expertise and will coordinate with you for the interview stage.
                            </p>
                          </>
                        )}

                        {statusForm.status === 'interview_scheduled' && (
                          <>
                            <p className="font-bold text-amber-400">Subject: Interview Scheduled — O.G. POWERS</p>
                            <p className="text-slate-300">
                              Dear {currentApp.candidateName}, we are pleased to invite you for the interview round for <strong className="text-white">{currentApp.jobTitle}</strong> at our Gaya Head Office / Online Meet.
                            </p>
                          </>
                        )}

                        {statusForm.status === 'selected' && (
                          <>
                            <p className="font-bold text-emerald-400">Subject: Congratulations! Offer Selection from O.G. Powers</p>
                            <p className="text-slate-300">
                              Dear {currentApp.candidateName}, on behalf of O.G. Powers (INDIA) Pvt. Ltd., we are delighted to inform you that you have been selected for the position of <strong className="text-white">{currentApp.jobTitle}</strong>! Please visit the Offer Letter tab to release your formal appointment letter.
                            </p>
                          </>
                        )}

                        {statusForm.status === 'rejected' && (
                          <>
                            <p className="font-bold text-rose-400">Subject: Update on your application with O.G. Powers — Screening Review</p>
                            <p className="text-slate-300">
                              Dear {currentApp.candidateName}, after a thorough review of the applications received for <strong className="text-white">{currentApp.jobTitle}</strong> against our immediate site project requirements, we regret that we cannot advance your profile to the interview stage at this time. We have retained your profile in our talent pool for future openings.
                            </p>
                          </>
                        )}

                        {statusForm.status === 'not_selected' && (
                          <>
                            <p className="font-bold text-slate-300">Subject: Recruitment Evaluation Update — O.G. Powers (Interview Outcome)</p>
                            <p className="text-slate-300">
                              Dear {currentApp.candidateName}, thank you for participating in the interview round for <strong className="text-white">{currentApp.jobTitle}</strong>. While impressed with your background, we have chosen another candidate whose specialized skill set closely matched the immediate role requirements. Your record is retained for future engineering openings.
                            </p>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Interview Details if Scheduled */}
                    {statusForm.status === 'interview_scheduled' && (
                      <div className="bg-slate-900/90 p-4 rounded-xl border border-amber-500/30 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-amber-300 mb-1">
                              Interview Date & Time
                            </label>
                            <input
                              type="text"
                              value={statusForm.interviewDate}
                              onChange={e => setStatusForm({ ...statusForm, interviewDate: e.target.value })}
                              placeholder="e.g., Friday, 15 Aug at 11:00 AM"
                              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-amber-300 mb-1">
                              Interview Mode
                            </label>
                            <select
                              value={statusForm.interviewMode}
                              onChange={e => setStatusForm({ ...statusForm, interviewMode: e.target.value as any })}
                              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                            >
                              <option value="In-Person (Gaya Head Office)">In-Person (Gaya Head Office)</option>
                              <option value="Online Google Meet">Online Google Meet</option>
                              <option value="Telephonic Round">Telephonic Round</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-amber-300 mb-1">
                            Venue / Interview Instructions (Sent to Candidate)
                          </label>
                          <input
                            type="text"
                            value={statusForm.interviewNotes}
                            onChange={e => setStatusForm({ ...statusForm, interviewNotes: e.target.value })}
                            placeholder="e.g., Head Office: Bodhgaya Road, Gaya. Meet HR Lead Praveen Kumar."
                            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="notify-email-check"
                        checked={statusForm.triggerEmail}
                        onChange={e => setStatusForm({ ...statusForm, triggerEmail: e.target.checked })}
                        className="rounded text-amber-500 focus:ring-amber-500 bg-slate-900 border-slate-700 cursor-pointer"
                      />
                      <label htmlFor="notify-email-check" className="text-xs text-slate-300 font-semibold flex items-center gap-1 cursor-pointer">
                        <Mail className="w-3.5 h-3.5 text-blue-400" />
                        Dispatch automated dynamic notification email to candidate at <span className="text-amber-400 font-mono">{currentApp.email}</span>
                      </label>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                      <button
                        type="submit"
                        disabled={isUpdatingStatus}
                        className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 disabled:opacity-50 transition-all"
                      >
                        {isUpdatingStatus ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Saving & Dispatching...
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" /> Save Milestone Stage & Notify Candidate
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 2: OFFER LETTER ISSUANCE & TRACKING */}
              {modalTab === 'offer_letter' && (
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-emerald-400" />
                        Formal Job Offer Letter & Direct In-Hand Salary Structure
                      </h4>
                      <p className="text-slate-400 text-[11px]">Generate official appointment letter with verifiable ID, acceptance deadline, and direct email notification.</p>
                    </div>
                    {currentApp.offerLetter && (
                      <span className="font-mono text-amber-400 font-bold bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                        {currentApp.offerLetter.offerId}
                      </span>
                    )}
                  </div>

                  {offerIssueSuccess && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                      <Check className="w-4 h-4 flex-shrink-0" />
                      <span>{offerIssueSuccess}</span>
                    </div>
                  )}

                  {/* If Offer already issued, show status */}
                  {currentApp.offerLetter && (
                    <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Offer Status:</span>
                        <span className={`font-bold ${
                          currentApp.offerLetter.status === 'accepted' ? 'text-emerald-400' :
                          currentApp.offerLetter.status === 'rejected' ? 'text-rose-400' : 'text-amber-400'
                        }`}>
                          {currentApp.offerLetter.status === 'accepted' ? '✓ Accepted by Candidate' :
                           currentApp.offerLetter.status === 'rejected' ? '✕ Declined by Candidate' : '⏳ Awaiting Candidate Acceptance'}
                        </span>
                      </div>
                      {currentApp.offerLetter.candidateDigitalSignature && (
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Candidate Digital Signature:</span>
                          <span className="font-bold text-white">{currentApp.offerLetter.candidateDigitalSignature}</span>
                        </div>
                      )}
                      {currentApp.offerLetter.acceptedAt && (
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Accepted Timestamp:</span>
                          <span className="text-slate-300">{currentApp.offerLetter.acceptedAt}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <form onSubmit={handleIssueOfferLetter} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Designation / Job Role <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={offerForm.designation}
                          onChange={e => setOfferForm({ ...offerForm, designation: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Department
                        </label>
                        <select
                          value={offerForm.department}
                          onChange={e => setOfferForm({ ...offerForm, department: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                        >
                          <option value="Engineering">Engineering & Design</option>
                          <option value="Operations">Operations & Installation</option>
                          <option value="Sales">Sales & BD</option>
                          <option value="PM Surya Ghar">PM Surya Ghar Liaison</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-emerald-400 mb-1">
                          Direct Monthly In-Hand Salary <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={offerForm.monthlyInHandSalary}
                          onChange={e => setOfferForm({ ...offerForm, monthlyInHandSalary: e.target.value })}
                          placeholder="e.g., ₹ 35,000 / month (Net In-Hand)"
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-emerald-500/40 text-white text-xs font-bold font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Annual CTC
                        </label>
                        <input
                          type="text"
                          value={offerForm.annualCtc}
                          onChange={e => setOfferForm({ ...offerForm, annualCtc: e.target.value })}
                          placeholder="e.g., ₹ 4,20,000 / year"
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Joining Date <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="date"
                          required
                          value={offerForm.joiningDate}
                          onChange={e => setOfferForm({ ...offerForm, joiningDate: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-rose-400 mb-1">
                          Acceptance Deadline <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="date"
                          required
                          value={offerForm.acceptanceDeadline}
                          onChange={e => setOfferForm({ ...offerForm, acceptanceDeadline: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-rose-500/40 text-white text-xs"
                        />
                      </div>
                    </div>

                    {/* Mandated PF Notice in Offer Letter */}
                    <div className="bg-amber-950/30 border border-amber-500/30 rounded-xl p-3 text-xs text-amber-200 space-y-1">
                      <p className="font-bold flex items-center gap-1.5 text-amber-300">
                        <AlertTriangle className="w-3.5 h-3.5" /> Company Compensation Policy Clause:
                      </p>
                      <p className="text-slate-300 text-[11px]">
                        Currently, O.G. Powers (INDIA) Pvt. Ltd. does not provide Provident Fund (PF) deductions. 100% of the agreed compensation is directly credited as in-hand net salary to the employee's bank account.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Offer Terms & Conditions (One per line)
                      </label>
                      <textarea
                        rows={3}
                        value={offerForm.termsText}
                        onChange={e => setOfferForm({ ...offerForm, termsText: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs leading-relaxed"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                      <button
                        type="submit"
                        disabled={isIssuingOffer}
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 flex items-center gap-1.5 disabled:opacity-50"
                      >
                        {isIssuingOffer ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FileCheck className="w-3.5 h-3.5" />}
                        {currentApp.offerLetter ? 'Re-Issue / Update Offer Letter & Email' : 'Issue Formal Offer Letter & Notify Candidate'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 3: CANDIDATE KYC & BANK DETAILS VERIFICATION */}
              {modalTab === 'onboarding_kyc' && (
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-purple-400" />
                          Candidate KYC, Bank Account & Document Verification Desk
                        </h4>
                        {currentApp.status === 'active_employee' ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                            <Check className="w-3 h-3" /> Active Employee
                          </span>
                        ) : currentApp.status === 'documents_verified' ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" /> Documents Verified
                          </span>
                        ) : null}
                      </div>
                      <p className="text-slate-400 text-[11px] mt-0.5">Audit PAN, Aadhaar, Bank passbook, Academic Degrees, and Relieving Letters with instant status badges & 1-click verification.</p>
                    </div>

                    <button
                      type="button"
                      disabled={isVerifyingDoc}
                      onClick={handleVerifyAllDocs}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-purple-600/20 flex items-center gap-1.5 disabled:opacity-50 transition-all whitespace-nowrap self-start sm:self-auto"
                    >
                      {isVerifyingDoc ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <UserCheck className="w-3.5 h-3.5" />}
                      Verify All & Activate Employee
                    </button>
                  </div>

                  {/* Verification Summary Banner */}
                  <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/20 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold">
                        <FileCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-white text-xs flex items-center gap-2">
                          <span>Verification Status:</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            currentApp.onboarding?.overallStatus === 'verified' || currentApp.status === 'active_employee' || currentApp.status === 'documents_verified'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : currentApp.onboarding?.overallStatus === 'needs_correction'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}>
                            {(currentApp.onboarding?.overallStatus || (currentApp.status === 'active_employee' ? 'verified' : 'pending review')).toUpperCase()}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {currentApp.onboarding?.documents?.filter(d => d.status === 'verified').length || 0} of {currentApp.onboarding?.documents?.length || (currentApp.resumeFileName ? 1 : 0)} Documents Verified • Bank Account: {currentApp.onboarding?.bankDetails?.isVerified ? '✓ Verified' : '⏳ Pending'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => applyEmailTemplate('onboarding_reminder')}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold flex items-center gap-1 border border-slate-700"
                        title="Send Onboarding Reminder via Email"
                      >
                        <Mail className="w-3 h-3 text-amber-400" /> Send KYC Reminder Mail
                      </button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {/* Bank Details Card */}
                    <div className="bg-slate-900 p-4 rounded-xl border border-emerald-500/30 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                            <CreditCard className="w-4 h-4" /> Bank Account for Direct Salary Credit (100% Net In-Hand, No PF)
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            currentApp.onboarding?.bankDetails?.isVerified
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}>
                            {currentApp.onboarding?.bankDetails?.isVerified ? '✓ BANK VERIFIED' : '⏳ PENDING VERIFICATION'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isVerifyingDoc}
                            onClick={() => handleVerifyBankAccount('verified')}
                            className="px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-[10px] border border-emerald-500/30 flex items-center gap-1 transition-colors"
                          >
                            <Check className="w-3 h-3" /> Verify Bank
                          </button>
                          <button
                            type="button"
                            disabled={isVerifyingDoc}
                            onClick={() => {
                              const reason = window.prompt('Enter reason for rejecting bank details:', 'IFSC or Account Name mismatch');
                              if (reason) handleVerifyBankAccount('rejected', reason);
                            }}
                            className="px-2.5 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold text-[10px] border border-rose-500/30 flex items-center gap-1 transition-colors"
                          >
                            <X className="w-3 h-3" /> Reject Bank
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Bank Name:</span>
                          <span className="font-bold text-white">{currentApp.onboarding?.bankDetails?.bankName || 'State Bank of India / HDFC Bank'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Account Holder Name:</span>
                          <span className="font-bold text-white">{currentApp.onboarding?.bankDetails?.accountHolderName || currentApp.candidateName}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Account Number:</span>
                          <span className="font-mono font-bold text-amber-400">{currentApp.onboarding?.bankDetails?.accountNumber || '••••••••' + (currentApp.phone.slice(-4) || '1029')}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">IFSC Code:</span>
                          <span className="font-mono font-bold text-emerald-400">{currentApp.onboarding?.bankDetails?.ifscCode || 'SBIN0000084'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Branch:</span>
                          <span className="text-slate-300">{currentApp.onboarding?.bankDetails?.branchName || 'Gaya Main Branch, Bihar'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">UPI ID:</span>
                          <span className="font-mono text-slate-300">{currentApp.onboarding?.bankDetails?.upiId || `${currentApp.phone}@upi`}</span>
                        </div>
                      </div>
                    </div>

                    {/* Statutory Identification */}
                    <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3">
                      <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5 border-b border-slate-800 pb-2">
                        <ShieldCheck className="w-4 h-4" /> Government Identity Records (PAN & Aadhaar)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                          <span className="text-slate-400 block text-[10px]">Permanent Account Number (PAN):</span>
                          <span className="font-mono font-bold text-amber-400 text-sm">{currentApp.onboarding?.identification?.panNumber || 'ABCDE1234F'}</span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                          <span className="text-slate-400 block text-[10px]">Aadhaar Card Number:</span>
                          <span className="font-mono font-bold text-white text-sm">{currentApp.onboarding?.identification?.aadharNumber || '•••• •••• ' + (currentApp.phone.slice(-4) || '8839')}</span>
                        </div>
                      </div>
                    </div>

                    {/* Documents Uploaded & Verify Buttons */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h5 className="text-xs font-bold text-white flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-purple-400" /> Submitted KYC Document Attachments & Scans:
                        </h5>
                        <span className="text-[11px] text-slate-400">
                          {((currentApp.onboarding?.documents?.length || 0) + (currentApp.resumeFileName ? 1 : 0))} items listed
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Primary Resume / CV Card */}
                        {currentApp.resumeFileName && (
                          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-bold text-white flex items-center gap-1">
                                  📄 Candidate Resume / CV
                                </p>
                                <p className="text-[10px] text-slate-400 font-mono truncate max-w-[200px]">📎 {currentApp.resumeFileName}</p>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                currentApp.onboarding?.documents?.find(d => d.id === 'doc-resume')?.status === 'verified' || currentApp.status === 'active_employee' || currentApp.status === 'documents_verified'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : currentApp.onboarding?.documents?.find(d => d.id === 'doc-resume')?.status === 'rejected'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}>
                                {(currentApp.onboarding?.documents?.find(d => d.id === 'doc-resume')?.status || (currentApp.status === 'active_employee' ? 'VERIFIED' : 'PENDING')).toUpperCase()}
                              </span>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                              {currentApp.resumeFileData ? (
                                <a
                                  href={currentApp.resumeFileData}
                                  download={currentApp.resumeFileName}
                                  className="text-[11px] text-amber-400 hover:underline font-semibold flex items-center gap-1"
                                >
                                  <Download className="w-3 h-3" /> View / Download CV
                                </a>
                              ) : (
                                <span className="text-[10px] text-slate-500">Resume attached</span>
                              )}

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={isVerifyingDoc}
                                  onClick={() => handleVerifyDocument('doc-resume', 'verified')}
                                  className="px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-[10px] border border-emerald-500/30 flex items-center gap-1 transition-colors"
                                >
                                  <Check className="w-3 h-3" /> Verify
                                </button>
                                <button
                                  type="button"
                                  disabled={isVerifyingDoc}
                                  onClick={() => {
                                    const reason = window.prompt('Enter reason for rejecting CV:', 'Document unreadable or outdated');
                                    if (reason) handleVerifyDocument('doc-resume', 'rejected', reason);
                                  }}
                                  className="px-2.5 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold text-[10px] border border-rose-500/30 flex items-center gap-1 transition-colors"
                                >
                                  <X className="w-3 h-3" /> Reject
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Onboarding Documents List */}
                        {currentApp.onboarding?.documents && currentApp.onboarding.documents.length > 0 ? (
                          currentApp.onboarding.documents.map(doc => (
                            <div key={doc.id} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-bold text-white">{doc.title}</p>
                                  <p className="text-[10px] text-slate-400 font-mono truncate max-w-[200px]">📎 {doc.fileName}</p>
                                </div>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  doc.status === 'verified' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                                  doc.status === 'rejected' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                                  doc.status === 'needs_correction' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                                  'bg-slate-800 text-slate-300 border border-slate-700'
                                }`}>
                                  {doc.status.toUpperCase()}
                                </span>
                              </div>

                              {doc.verifiedAt && (
                                <p className="text-[10px] text-slate-400">
                                  ✓ Verified by {doc.verifiedBy || 'Admin / HR'} on {doc.verifiedAt}
                                </p>
                              )}
                              {doc.verificationNotes && (
                                <p className="text-[10px] text-amber-400/90 italic bg-amber-950/20 p-1.5 rounded border border-amber-500/20">
                                  Note: {doc.verificationNotes}
                                </p>
                              )}

                              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                                {doc.fileData ? (
                                  <a
                                    href={doc.fileData}
                                    download={doc.fileName}
                                    className="text-[11px] text-amber-400 hover:underline font-semibold flex items-center gap-1"
                                  >
                                    <Download className="w-3 h-3" /> View / Download File
                                  </a>
                                ) : (
                                  <span className="text-[10px] text-slate-500">File attached</span>
                                )}

                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={isVerifyingDoc}
                                    onClick={() => handleVerifyDocument(doc.id, 'verified')}
                                    className="px-2.5 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-[10px] border border-emerald-500/30 flex items-center gap-1 transition-colors"
                                  >
                                    <Check className="w-3 h-3" /> Verify
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isVerifyingDoc}
                                    onClick={() => {
                                      const reason = window.prompt(`Enter correction note for ${doc.title}:`, 'Scan is blurry, please re-upload clear photo');
                                      if (reason) handleVerifyDocument(doc.id, 'needs_correction', reason);
                                    }}
                                    className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-[10px] border border-amber-500/30 flex items-center gap-1 transition-colors"
                                    title="Request Re-upload"
                                  >
                                    ⚠️ Correction
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isVerifyingDoc}
                                    onClick={() => {
                                      const reason = window.prompt(`Enter reason for rejecting ${doc.title}:`, 'Invalid or expired document');
                                      if (reason) handleVerifyDocument(doc.id, 'rejected', reason);
                                    }}
                                    className="px-2 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold text-[10px] border border-rose-500/30 flex items-center gap-1 transition-colors"
                                  >
                                    <X className="w-3 h-3" /> Reject
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))
                        ) : null}

                        {/* Default Placeholder Docs if none exist */}
                        {(!currentApp.onboarding?.documents || currentApp.onboarding.documents.length === 0) && !currentApp.resumeFileName && (
                          <div className="col-span-full p-6 bg-slate-900/60 rounded-xl border border-slate-800 text-center space-y-3">
                            <CreditCard className="w-8 h-8 text-slate-600 mx-auto" />
                            <h5 className="text-xs font-bold text-white">No Additional Scanned Files Uploaded Yet</h5>
                            <p className="text-[11px] text-slate-400 max-w-md mx-auto">
                              You can use <strong>"Verify All & Activate Employee"</strong> at the top to approve the candidate profile, or dispatch an onboarding reminder email.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* TAB 4: HR DESK CANDIDATE CHAT */}
              {modalTab === 'hr_chat' && (
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                  <div className="border-b border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-blue-400" />
                      Direct Candidate & HR Support Messaging Desk
                    </h4>
                    <p className="text-slate-400 text-[11px]">Exchange real-time inquiries regarding joining date, salary disbursal, and onboarding documents.</p>
                  </div>

                  <div className="h-64 overflow-y-auto space-y-2.5 p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                    {currentApp.hrMessages && currentApp.hrMessages.length > 0 ? (
                      currentApp.hrMessages.map(msg => (
                        <div
                          key={msg.id}
                          className={`p-3 rounded-xl max-w-[80%] ${
                            msg.sender === 'hr'
                              ? 'ml-auto bg-blue-600/20 text-blue-200 border border-blue-500/30 text-right'
                              : 'mr-auto bg-slate-800 text-slate-200 border border-slate-700 text-left'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 mb-1">
                            <span className="font-bold text-white">{msg.senderName}</span>
                            <span>{new Date(msg.sentAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <p className="leading-relaxed">{msg.message}</p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-10 text-slate-500">
                        <MessageSquare className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                        <p>No messages exchanged yet with this candidate.</p>
                      </div>
                    )}
                  </div>

                  <form onSubmit={handleSendAdminChat} className="flex gap-2">
                    <input
                      type="text"
                      value={adminChatText}
                      onChange={e => setAdminChatText(e.target.value)}
                      placeholder="Type official reply from HR Desk..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={isSendingAdminChat || !adminChatText.trim()}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs disabled:opacity-50 flex items-center gap-1.5 shadow-md"
                    >
                      {isSendingAdminChat ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      Send Reply
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 5: RELIEVING LETTER ON EXIT */}
              {modalTab === 'relieving' && (
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        <LogOut className="w-4 h-4 text-indigo-400" />
                        Employee Relieving & Service Experience Certificate
                      </h4>
                      <p className="text-slate-400 text-[11px]">When an employee departs the company, generate their official Relieving Certificate and dispatch via email.</p>
                    </div>
                  </div>

                  {relievingSuccess && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                      <Check className="w-4 h-4 flex-shrink-0" />
                      <span>{relievingSuccess}</span>
                    </div>
                  )}

                  <form onSubmit={handleIssueRelievingLetter} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Employee Code / ID <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={relievingForm.employeeId}
                          onChange={e => setRelievingForm({ ...relievingForm, employeeId: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Designation at Departure
                        </label>
                        <input
                          type="text"
                          required
                          value={relievingForm.designation}
                          onChange={e => setRelievingForm({ ...relievingForm, designation: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Department
                        </label>
                        <input
                          type="text"
                          value={relievingForm.department}
                          onChange={e => setRelievingForm({ ...relievingForm, department: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Date of Joining
                        </label>
                        <input
                          type="date"
                          required
                          value={relievingForm.joiningDate}
                          onChange={e => setRelievingForm({ ...relievingForm, joiningDate: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Date of Relieving
                        </label>
                        <input
                          type="date"
                          required
                          value={relievingForm.relievingDate}
                          onChange={e => setRelievingForm({ ...relievingForm, relievingDate: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">
                          Conduct & Performance
                        </label>
                        <select
                          value={relievingForm.conduct}
                          onChange={e => setRelievingForm({ ...relievingForm, conduct: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                        >
                          <option value="Exemplary">Exemplary</option>
                          <option value="Good & Satisfactory">Good & Satisfactory</option>
                          <option value="Satisfactory">Satisfactory</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Reason for Departure
                      </label>
                      <input
                        type="text"
                        value={relievingForm.reasonForLeaving}
                        onChange={e => setRelievingForm({ ...relievingForm, reasonForLeaving: e.target.value })}
                        placeholder="e.g., Voluntary Resignation for Higher Studies / Career Growth"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Official Signatory Remarks
                      </label>
                      <textarea
                        rows={2}
                        value={relievingForm.remarks}
                        onChange={e => setRelievingForm({ ...relievingForm, remarks: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                      <button
                        type="submit"
                        disabled={isIssuingRelieving}
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-bold text-xs shadow-md disabled:opacity-50 flex items-center gap-1.5"
                      >
                        {isIssuingRelieving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FileBadge className="w-3.5 h-3.5" />}
                        Generate & Email Relieving Certificate
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 6: CUSTOM CANDIDATE EMAIL */}
              {modalTab === 'custom_email' && (
                <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                  <div className="border-b border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <SendHorizontal className="w-4 h-4 text-blue-400" />
                      Send Custom Mail to Candidate (with Basic Job Details Attached)
                    </h4>
                    <p className="text-slate-400 text-[11px] mt-1">
                      Compose a personalized email directly to <strong className="text-amber-400">{currentApp.candidateName}</strong> ({currentApp.email}) with their application and job overview automatically embedded.
                    </p>
                  </div>

                  {customEmailSuccess && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                      <Check className="w-4 h-4 flex-shrink-0" />
                      <span>{customEmailSuccess}</span>
                    </div>
                  )}

                  {customEmailError && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{customEmailError}</span>
                    </div>
                  )}

                  {/* Preset Template Selector Chips */}
                  <div className="space-y-1.5">
                    <span className="text-slate-400 font-bold text-[11px] block">⚡ Quick Mail Templates:</span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => applyEmailTemplate('docs')}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-[11px] font-semibold transition-colors flex items-center gap-1"
                      >
                        <FileCheck className="w-3 h-3 text-amber-400" /> Request Certificates / CV
                      </button>
                      <button
                        type="button"
                        onClick={() => applyEmailTemplate('onboarding_reminder')}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-[11px] font-semibold transition-colors flex items-center gap-1"
                      >
                        <CreditCard className="w-3 h-3 text-purple-400" /> Onboarding & Bank KYC Reminder
                      </button>
                      <button
                        type="button"
                        onClick={() => applyEmailTemplate('reschedule')}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-[11px] font-semibold transition-colors flex items-center gap-1"
                      >
                        <Clock className="w-3 h-3 text-blue-400" /> Reschedule Interview Call
                      </button>
                      <button
                        type="button"
                        onClick={() => applyEmailTemplate('general_inquiry')}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-[11px] font-semibold transition-colors flex items-center gap-1"
                      >
                        <HelpCircle className="w-3 h-3 text-emerald-400" /> General Query & Availability
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleSendCustomEmail} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Email Subject <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={customEmailForm.subject}
                        onChange={e => setCustomEmailForm({ ...customEmailForm, subject: e.target.value })}
                        placeholder="e.g., Update regarding your job application for Solar Specialist — O.G. Powers"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Custom Message Body <span className="text-rose-400">*</span>
                      </label>
                      <textarea
                        rows={6}
                        required
                        value={customEmailForm.message}
                        onChange={e => setCustomEmailForm({ ...customEmailForm, message: e.target.value })}
                        placeholder="Write your custom email message here..."
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500 font-mono leading-relaxed"
                      />
                    </div>

                    <div className="flex items-center gap-2 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                      <input
                        type="checkbox"
                        id="include-job-details"
                        checked={customEmailForm.includeJobDetails}
                        onChange={e => setCustomEmailForm({ ...customEmailForm, includeJobDetails: e.target.checked })}
                        className="rounded text-blue-500 focus:ring-blue-500 bg-slate-900 border-slate-700 cursor-pointer"
                      />
                      <label htmlFor="include-job-details" className="text-xs text-slate-300 font-semibold cursor-pointer">
                        Include Application Reference & Job Summary Card in this email
                      </label>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                      <button
                        type="submit"
                        disabled={isSendingCustomEmail}
                        className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-blue-600/20 disabled:opacity-50 transition-all"
                      >
                        {isSendingCustomEmail ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Dispatching Mail...
                          </>
                        ) : (
                          <>
                            <SendHorizontal className="w-3.5 h-3.5" /> Send Custom Mail to Candidate
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Notification History Logs */}
              {currentApp.emailLogs && currentApp.emailLogs.length > 0 && (
                <div className="space-y-2 border-t border-slate-800 pt-4">
                  <h5 className="font-bold text-slate-300 text-xs flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-blue-400" /> Candidate Email Notification Log ({currentApp.emailLogs.length}):
                  </h5>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {currentApp.emailLogs.map((log, i) => (
                      <div key={i} className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 flex justify-between items-center text-[11px]">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-200">{log.subject}</span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono uppercase">
                              {log.stage}
                            </span>
                          </div>
                          <p className="text-slate-400 text-[10px] mt-0.5">{log.messagePreview}</p>
                        </div>
                        <span className="text-slate-500 font-mono text-[10px] whitespace-nowrap ml-3">
                          {new Date(log.sentAt).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: JOB OPENING CREATOR & EDITOR */}
      {isPostingModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60 sticky top-0 z-10">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">
                  {editingJob ? 'Edit Job Opening' : 'Post New Clean Energy Opening'}
                </h3>
              </div>

              <button
                onClick={() => setIsPostingModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveJobPosting} className="p-6 overflow-y-auto space-y-4 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Job Title <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={jobFormData.title}
                    onChange={e => setJobFormData({ ...jobFormData, title: e.target.value })}
                    placeholder="e.g., Solar Site Survey & EPC Engineer"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Department
                  </label>
                  <select
                    value={jobFormData.department}
                    onChange={e => setJobFormData({ ...jobFormData, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Engineering">Engineering & Design</option>
                    <option value="Sales">Sales & Business Development</option>
                    <option value="Operations">Operations & Installation</option>
                    <option value="PM Surya Ghar">PM Surya Ghar Liaison</option>
                    <option value="Customer Care">Customer Care & Support</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={jobFormData.location}
                    onChange={e => setJobFormData({ ...jobFormData, location: e.target.value })}
                    placeholder="e.g., Gaya, Bihar / Field Sites"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Employment Type
                  </label>
                  <select
                    value={jobFormData.type}
                    onChange={e => setJobFormData({ ...jobFormData, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract / Project-Based">Contract / Project-Based</option>
                    <option value="Internship / Trainee">Internship / Trainee</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Experience Required
                  </label>
                  <input
                    type="text"
                    value={jobFormData.experience}
                    onChange={e => setJobFormData({ ...jobFormData, experience: e.target.value })}
                    placeholder="e.g., 1 - 3 Years / Freshers Welcome"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Number of Openings
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={jobFormData.openings}
                    onChange={e => setJobFormData({ ...jobFormData, openings: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Salary / Compensation Range
                </label>
                <input
                  type="text"
                  value={jobFormData.salaryRange}
                  onChange={e => setJobFormData({ ...jobFormData, salaryRange: e.target.value })}
                  placeholder="e.g., ₹ 2.5 - 4.5 LPA + Performance Incentives"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Short Role Description
                </label>
                <textarea
                  rows={2}
                  value={jobFormData.description}
                  onChange={e => setJobFormData({ ...jobFormData, description: e.target.value })}
                  placeholder="Brief overview of the job role and department expectations..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Key Responsibilities (One per line)
                </label>
                <textarea
                  rows={3}
                  value={jobFormData.responsibilitiesText}
                  onChange={e => setJobFormData({ ...jobFormData, responsibilitiesText: e.target.value })}
                  placeholder="Conduct rooftop solar feasibility assessment\nPrepare SLD layout drawings\nGuide customer through DISCOM net metering approval"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Skills & Qualifications (One per line)
                </label>
                <textarea
                  rows={3}
                  value={jobFormData.requirementsText}
                  onChange={e => setJobFormData({ ...jobFormData, requirementsText: e.target.value })}
                  placeholder="Diploma / B.Tech in Electrical Engineering\nValid 2-wheeler driving license\nKnowledge of PM Surya Ghar guidelines"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Perks & Benefits (One per line)
                </label>
                <textarea
                  rows={2}
                  value={jobFormData.perksText}
                  onChange={e => setJobFormData({ ...jobFormData, perksText: e.target.value })}
                  placeholder="Direct Net Monthly In-Hand Salary\nSite Travel Allowance\nFast-track promotion"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={jobFormData.isUrgent}
                    onChange={e => setJobFormData({ ...jobFormData, isUrgent: e.target.checked })}
                    className="rounded text-rose-500 focus:ring-rose-500 bg-slate-950 border-slate-700"
                  />
                  <span className="text-slate-300 font-bold">Mark as "Urgent Hiring"</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={jobFormData.isActive}
                    onChange={e => setJobFormData({ ...jobFormData, isActive: e.target.checked })}
                    className="rounded text-amber-500 focus:ring-amber-500 bg-slate-950 border-slate-700"
                  />
                  <span className="text-slate-300 font-bold">Publish Live on Career Portal</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsPostingModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-md shadow-amber-500/20"
                >
                  {editingJob ? 'Update Job Posting' : 'Publish Job Opening'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
