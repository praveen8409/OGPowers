import React, { useState, useMemo, useEffect } from 'react';
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  IndianRupee, 
  CheckCircle2, 
  Send, 
  Upload, 
  FileText, 
  X, 
  ChevronRight, 
  Sparkles, 
  ShieldCheck, 
  Search, 
  Building2, 
  Users, 
  Award, 
  Compass, 
  Zap, 
  Calendar, 
  Mail, 
  Phone, 
  AlertCircle,
  ExternalLink,
  ArrowRight,
  RefreshCw,
  FileCheck,
  CreditCard,
  Building,
  UserCheck,
  MessageSquare,
  Printer,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileBadge,
  HelpCircle,
  Lock,
  Check,
  Download
} from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { JobPosting, JobApplication, OfferLetterData, CandidateOnboardingData, RelievingLetterData } from '../types';

interface CareerPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSelectedJobId?: string;
  initialTab?: 'openings' | 'track' | 'offer_portal' | 'onboarding' | 'relieving' | 'why_us';
}

export const CareerPortalModal: React.FC<CareerPortalModalProps> = ({
  isOpen,
  onClose,
  initialSelectedJobId,
  initialTab = 'openings'
}) => {
  const { 
    companyConfig, 
    jobPostings, 
    jobApplications, 
    employees,
    applyForJob,
    lookupOfferLetter,
    respondToOfferLetter,
    submitCandidateOnboarding,
    sendCandidateHRMessage,
    acknowledgeEmployeeExit
  } = useSiteContext();

  const [activeTab, setActiveTab] = useState<'openings' | 'track' | 'offer_portal' | 'onboarding' | 'relieving' | 'why_us'>(initialTab);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Selected Job for Detail / Apply Modal
  const [activeJobForDetail, setActiveJobForDetail] = useState<JobPosting | null>(null);
  const [isApplying, setIsApplying] = useState<boolean>(false);
  const [selectedJobToApply, setSelectedJobToApply] = useState<JobPosting | null>(null);

  // Application Form State
  const [formData, setFormData] = useState({
    candidateName: '',
    email: '',
    phone: '',
    location: '',
    experienceYears: '1 - 3 Years',
    currentCompany: '',
    currentCtc: '',
    expectedCtc: '',
    noticePeriod: 'Immediate',
    linkedinUrl: '',
    portfolioUrl: '',
    coverLetter: '',
    agreedToTerms: true
  });

  const [resumeFile, setResumeFile] = useState<{ name: string; base64: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<JobApplication | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Status Tracking State
  const [trackingIdentifier, setTrackingIdentifier] = useState<string>('');
  const [trackedApplications, setTrackedApplications] = useState<JobApplication[] | null>(null);
  const [trackingSearched, setTrackingSearched] = useState<boolean>(false);

  // Offer Letter & Onboarding Portal States
  const [portalIdentifier, setPortalIdentifier] = useState<string>('');
  const [activeApplication, setActiveApplication] = useState<JobApplication | null>(null);
  const [isLookingUpPortal, setIsLookingUpPortal] = useState<boolean>(false);
  const [portalLookupError, setPortalLookupError] = useState<string>('');

  // Offer Response Form
  const [offerAction, setOfferAction] = useState<'accept' | 'reject' | null>(null);
  const [candidateDigitalSignature, setCandidateDigitalSignature] = useState<string>('');
  const [candidateRemarks, setCandidateRemarks] = useState<string>('');
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [isRespondingOffer, setIsRespondingOffer] = useState<boolean>(false);
  const [offerFeedbackMsg, setOfferFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Onboarding Form State
  const [onboardingForm, setOnboardingForm] = useState({
    fullName: '',
    dob: '',
    gender: 'Male',
    bloodGroup: 'O+',
    fatherOrSpouseName: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyRelation: 'Parent / Spouse',
    permanentAddress: '',
    currentAddress: '',
    // Bank Details
    bankName: '',
    accountNumber: '',
    confirmAccountNumber: '',
    ifscCode: '',
    accountHolderName: '',
    branchName: '',
    upiId: '',
    salaryAcknowledged: true,
    // Identification
    panNumber: '',
    aadharNumber: '',
    // Qualification
    highestDegree: 'B.Tech / Diploma / Graduate',
    specialization: '',
    collegeOrUniversity: '',
    passingYear: '',
    percentageOrCgpa: '',
    // Previous Experience
    hasPreviousExperience: false,
    previousCompany: '',
    previousDesignation: '',
    tenureMonths: '',
    lastDrawnMonthlySalary: '',
    reasonForLeaving: '',
    // Documents
    candidateSignatureName: ''
  });

  const [uploadedDocs, setUploadedDocs] = useState<{
    id: string;
    docType: 'pan_card' | 'aadhar_card' | 'qualification_degree' | 'relieving_letter' | 'bank_passbook' | 'experience_certificate' | 'other';
    title: string;
    fileName: string;
    fileData: string;
    uploadedAt: string;
    status: 'pending' | 'verified' | 'needs_correction' | 'rejected';
  }[]>([]);

  const [isOnboardingSubmitting, setIsOnboardingSubmitting] = useState<boolean>(false);
  const [onboardingSuccessMsg, setOnboardingSuccessMsg] = useState<string>('');

  // HR Candidate Messaging
  const [candidateMessageText, setCandidateMessageText] = useState<string>('');
  const [isSendingMessage, setIsSendingMessage] = useState<boolean>(false);

  // Relieving & Exit Portal States
  const [relievingIdentifier, setRelievingIdentifier] = useState<string>('');
  const [matchedRelievingEmployee, setMatchedRelievingEmployee] = useState<any | null>(null);
  const [relievingSearched, setRelievingSearched] = useState<boolean>(false);
  const [relievingSignName, setRelievingSignName] = useState<string>('');
  const [relievingRemarks, setRelievingRemarks] = useState<string>('');
  const [isSubmittingRelievingAck, setIsSubmittingRelievingAck] = useState<boolean>(false);
  const [relievingAckSuccess, setRelievingAckSuccess] = useState<string>('');
  const [relievingAckError, setRelievingAckError] = useState<string>('');

  useEffect(() => {
    if (initialSelectedJobId) {
      const match = jobPostings.find(j => j.id === initialSelectedJobId);
      if (match) {
        handleStartApply(match);
      }
    }
  }, [initialSelectedJobId, jobPostings]);

  // Filter active jobs
  const activeJobs = useMemo(() => {
    return jobPostings.filter(j => j.isActive !== false);
  }, [jobPostings]);

  // Unique departments list
  const departments = useMemo(() => {
    const deps = Array.from(new Set(activeJobs.map(j => j.department))).filter(Boolean);
    return ['All', ...deps];
  }, [activeJobs]);

  // Filtered jobs list
  const filteredJobs = useMemo(() => {
    return activeJobs.filter(j => {
      const matchDep = selectedDepartment === 'All' || j.department === selectedDepartment;
      const matchSearch = searchQuery.trim() === '' || 
        j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        j.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        j.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchDep && matchSearch;
    });
  }, [activeJobs, selectedDepartment, searchQuery]);

  // Synchronize active application if jobApplications context updates
  useEffect(() => {
    if (activeApplication) {
      const updated = jobApplications.find(a => a.id === activeApplication.id);
      if (updated) {
        setActiveApplication(updated);
      }
    }
  }, [jobApplications]);

  if (!isOpen) return null;

  const handleStartApply = (job?: JobPosting) => {
    if (job) {
      setSelectedJobToApply(job);
    } else {
      setSelectedJobToApply({
        id: 'general-solar-expert',
        title: 'General Clean Energy Application',
        department: 'General / Multiple',
        location: 'Gaya / Bihar',
        type: 'Full-Time',
        experience: 'Any Experience',
        openings: 5,
        salaryRange: 'Best in Solar Industry',
        description: 'Spontaneous application for clean energy careers at O.G. Powers.',
        responsibilities: ['Support ongoing solar rooftop and industrial engineering operations.'],
        requirements: ['Dedication to clean energy development and engineering excellence.'],
        perks: ['Industry competitive compensation and fast growth.'],
        isActive: true,
        postedDate: new Date().toISOString().split('T')[0]
      });
    }
    setActiveJobForDetail(null);
    setIsApplying(true);
    setSubmissionSuccess(null);
    setErrorMessage('');
  };

  const handleResumeFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setErrorMessage('Resume file size must be under 8MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setResumeFile({
        name: file.name,
        base64: reader.result as string
      });
      setErrorMessage('');
    };
    reader.onerror = () => {
      setErrorMessage('Failed to read resume file. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.candidateName || !formData.email || !formData.phone) {
      setErrorMessage('Full name, email address, and phone number are required.');
      return;
    }

    if (!formData.phone.replace(/\D/g, '').match(/^[6-9]\d{9}$/)) {
      setErrorMessage('Please enter a valid 10-digit Indian Mobile Number.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const res = await applyForJob({
        jobId: selectedJobToApply?.id || 'general-application',
        jobTitle: selectedJobToApply?.title || 'Clean Energy Specialist',
        department: selectedJobToApply?.department || 'Solar Operations',
        candidateName: formData.candidateName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        location: formData.location.trim() || 'Gaya / Bihar',
        experienceYears: formData.experienceYears,
        currentCompany: formData.currentCompany.trim(),
        currentCtc: formData.currentCtc.trim(),
        expectedCtc: formData.expectedCtc.trim(),
        noticePeriod: formData.noticePeriod,
        linkedinUrl: formData.linkedinUrl.trim(),
        portfolioUrl: formData.portfolioUrl.trim(),
        coverLetter: formData.coverLetter.trim(),
        resumeFileName: resumeFile?.name,
        resumeDataUrl: resumeFile?.base64
      });

      if (res.success && res.application) {
        setSubmissionSuccess(res.application);
      } else {
        setErrorMessage(res.message || 'Failed to submit application. Please try again.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Network error occurred while submitting.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTrackApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingIdentifier.trim()) return;

    const cleanInput = trackingIdentifier.trim().toLowerCase();
    const matches = jobApplications.filter(a => {
      if (a.id.toLowerCase() === cleanInput) return true;
      if (a.email && a.email.toLowerCase() === cleanInput) return true;
      if (a.phone && a.phone.replace(/\D/g, "") === cleanInput.replace(/\D/g, "")) return true;
      if (a.offerLetter && a.offerLetter.offerId.toLowerCase() === cleanInput) return true;
      return false;
    });

    setTrackedApplications(matches);
    setTrackingSearched(true);
  };

  const handlePortalLookup = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!portalIdentifier.trim()) {
      setPortalLookupError('Please enter your Offer Letter ID, Reference ID, or registered email.');
      return;
    }

    setIsLookingUpPortal(true);
    setPortalLookupError('');
    setOfferFeedbackMsg(null);

    const res = await lookupOfferLetter(portalIdentifier.trim());
    setIsLookingUpPortal(false);

    if (res.success && res.application) {
      setActiveApplication(res.application);
      // Pre-fill onboarding form if candidate exists
      if (res.application.onboarding) {
        const onb = res.application.onboarding;
        setOnboardingForm({
          fullName: onb.personalDetails?.fullName || res.application.candidateName,
          dob: onb.personalDetails?.dob || '',
          gender: onb.personalDetails?.gender || 'Male',
          bloodGroup: onb.personalDetails?.bloodGroup || 'O+',
          fatherOrSpouseName: onb.personalDetails?.fatherOrSpouseName || '',
          emergencyContactName: onb.personalDetails?.emergencyContactName || '',
          emergencyContactPhone: onb.personalDetails?.emergencyContactPhone || '',
          emergencyRelation: onb.personalDetails?.emergencyRelation || 'Parent / Spouse',
          permanentAddress: onb.personalDetails?.permanentAddress || res.application.location || '',
          currentAddress: onb.personalDetails?.currentAddress || res.application.location || '',
          bankName: onb.bankDetails?.bankName || '',
          accountNumber: onb.bankDetails?.accountNumber || '',
          confirmAccountNumber: onb.bankDetails?.accountNumber || '',
          ifscCode: onb.bankDetails?.ifscCode || '',
          accountHolderName: onb.bankDetails?.accountHolderName || res.application.candidateName,
          branchName: onb.bankDetails?.branchName || '',
          upiId: onb.bankDetails?.upiId || '',
          salaryAcknowledged: true,
          panNumber: onb.identification?.panNumber || '',
          aadharNumber: onb.identification?.aadharNumber || '',
          highestDegree: onb.qualification?.highestDegree || 'B.Tech / Diploma / Graduate',
          specialization: onb.qualification?.specialization || '',
          collegeOrUniversity: onb.qualification?.collegeOrUniversity || '',
          passingYear: onb.qualification?.passingYear || '',
          percentageOrCgpa: onb.qualification?.percentageOrCgpa || '',
          hasPreviousExperience: Boolean(onb.previousExperience?.hasPreviousExperience),
          previousCompany: onb.previousExperience?.previousCompany || res.application.currentCompany || '',
          previousDesignation: onb.previousExperience?.previousDesignation || '',
          tenureMonths: onb.previousExperience?.tenureMonths || '',
          lastDrawnMonthlySalary: onb.previousExperience?.lastDrawnMonthlySalary || '',
          reasonForLeaving: onb.previousExperience?.reasonForLeaving || '',
          candidateSignatureName: onb.candidateSignatureName || res.application.candidateName
        });
        setUploadedDocs(onb.documents || []);
      } else {
        setOnboardingForm(prev => ({
          ...prev,
          fullName: res.application!.candidateName,
          accountHolderName: res.application!.candidateName,
          candidateSignatureName: res.application!.candidateName,
          permanentAddress: res.application!.location || '',
          currentAddress: res.application!.location || '',
          previousCompany: res.application!.currentCompany || ''
        }));
      }
    } else {
      setPortalLookupError(res.error || 'No matching offer letter or candidate record found.');
      setActiveApplication(null);
    }
  };

  const handleRespondToOffer = async (responseType: 'accept' | 'reject') => {
    if (!activeApplication || !activeApplication.offerLetter) return;

    if (responseType === 'accept' && (!candidateDigitalSignature || candidateDigitalSignature.trim().length < 2)) {
      setOfferFeedbackMsg({ type: 'error', text: 'Please type your Full Legal Name as your digital signature to accept the offer.' });
      return;
    }

    if (responseType === 'reject' && (!rejectionReason || rejectionReason.trim().length < 3)) {
      setOfferFeedbackMsg({ type: 'error', text: 'Please provide a brief reason for declining the offer.' });
      return;
    }

    setIsRespondingOffer(true);
    setOfferFeedbackMsg(null);

    const res = await respondToOfferLetter({
      applicationId: activeApplication.id,
      offerId: activeApplication.offerLetter.offerId,
      response: responseType,
      rejectionReason: rejectionReason.trim(),
      candidateDigitalSignature: candidateDigitalSignature.trim(),
      candidateRemarks: candidateRemarks.trim()
    });

    setIsRespondingOffer(false);

    if (res.success && res.application) {
      setActiveApplication(res.application);
      setOfferFeedbackMsg({ type: 'success', text: res.message });
      if (responseType === 'accept') {
        setActiveTab('onboarding');
      }
    } else {
      setOfferFeedbackMsg({ type: 'error', text: res.message || 'Failed to submit response.' });
    }
  };

  const handleDocumentFileUpload = (
    docType: 'pan_card' | 'aadhar_card' | 'qualification_degree' | 'relieving_letter' | 'bank_passbook' | 'experience_certificate' | 'other',
    title: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('File size exceeds 10MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const newDoc = {
        id: `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        docType,
        title,
        fileName: file.name,
        fileData: reader.result as string,
        uploadedAt: new Date().toISOString(),
        status: 'pending' as const
      };

      setUploadedDocs(prev => {
        const filtered = prev.filter(d => d.docType !== docType);
        return [...filtered, newDoc];
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveDoc = (id: string) => {
    setUploadedDocs(prev => prev.filter(d => d.id !== id));
  };

  const handleSubmitOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeApplication) return;

    if (!onboardingForm.accountNumber || onboardingForm.accountNumber.trim() !== onboardingForm.confirmAccountNumber.trim()) {
      alert('Bank Account Number and Confirmation Account Number must match.');
      return;
    }

    if (!onboardingForm.ifscCode || onboardingForm.ifscCode.trim().length < 5) {
      alert('Please enter a valid Bank IFSC Code.');
      return;
    }

    if (!onboardingForm.panNumber || onboardingForm.panNumber.trim().length !== 10) {
      alert('Please enter a valid 10-character PAN Number (e.g. ABCDE1234F).');
      return;
    }

    if (!onboardingForm.aadharNumber || onboardingForm.aadharNumber.replace(/\D/g, '').length !== 12) {
      alert('Please enter a valid 12-digit Aadhaar Number.');
      return;
    }

    setIsOnboardingSubmitting(true);
    setOnboardingSuccessMsg('');

    const payload = {
      applicationId: activeApplication.id,
      personalDetails: {
        fullName: onboardingForm.fullName,
        dob: onboardingForm.dob,
        gender: onboardingForm.gender,
        bloodGroup: onboardingForm.bloodGroup,
        fatherOrSpouseName: onboardingForm.fatherOrSpouseName,
        emergencyContactName: onboardingForm.emergencyContactName,
        emergencyContactPhone: onboardingForm.emergencyContactPhone,
        emergencyRelation: onboardingForm.emergencyRelation,
        permanentAddress: onboardingForm.permanentAddress,
        currentAddress: onboardingForm.currentAddress
      },
      bankDetails: {
        bankName: onboardingForm.bankName,
        accountNumber: onboardingForm.accountNumber.trim(),
        ifscCode: onboardingForm.ifscCode.trim().toUpperCase(),
        accountHolderName: onboardingForm.accountHolderName,
        branchName: onboardingForm.branchName,
        upiId: onboardingForm.upiId,
        isVerified: false,
        salaryStructureAcknowledged: true
      },
      identification: {
        panNumber: onboardingForm.panNumber.trim().toUpperCase(),
        aadharNumber: onboardingForm.aadharNumber.trim()
      },
      qualification: {
        highestDegree: onboardingForm.highestDegree,
        specialization: onboardingForm.specialization,
        collegeOrUniversity: onboardingForm.collegeOrUniversity,
        passingYear: onboardingForm.passingYear,
        percentageOrCgpa: onboardingForm.percentageOrCgpa
      },
      previousExperience: {
        hasPreviousExperience: onboardingForm.hasPreviousExperience,
        previousCompany: onboardingForm.previousCompany,
        previousDesignation: onboardingForm.previousDesignation,
        tenureMonths: onboardingForm.tenureMonths,
        lastDrawnMonthlySalary: onboardingForm.lastDrawnMonthlySalary,
        reasonForLeaving: onboardingForm.reasonForLeaving
      },
      documents: uploadedDocs,
      candidateSignatureName: onboardingForm.candidateSignatureName
    };

    const res = await submitCandidateOnboarding(payload);
    setIsOnboardingSubmitting(false);

    if (res.success && res.application) {
      setActiveApplication(res.application);
      setOnboardingSuccessMsg('Your onboarding credentials and KYC documents have been successfully submitted for HR administrative verification.');
    } else {
      alert(res.message || 'Failed to submit onboarding details.');
    }
  };

  const handleSendHRMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeApplication || !candidateMessageText.trim()) return;

    setIsSendingMessage(true);
    const res = await sendCandidateHRMessage({
      applicationId: activeApplication.id,
      sender: 'candidate',
      senderName: activeApplication.candidateName,
      message: candidateMessageText.trim()
    });
    setIsSendingMessage(false);

    if (res.success) {
      setCandidateMessageText('');
    } else {
      alert(res.message || 'Failed to send message.');
    }
  };

  const handleRelievingSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = relievingIdentifier.trim().toLowerCase();
    if (!query) return;

    setRelievingSearched(true);
    setRelievingAckSuccess('');
    setRelievingAckError('');

    // Search in employees list first
    const matchedEmp = employees.find(emp => {
      const eName = (emp.fullName || (emp as any).name || '').toLowerCase();
      const eId = (emp.id || '').toLowerCase();
      const eMail = (emp.email || '').toLowerCase();
      const ePhone = (emp.phone || '').replace(/\D/g, '');
      const cleanQ = query.replace(/\D/g, '');
      const concernId = (emp.exitConcern?.concernId || '').toLowerCase();
      const relievingId = (emp.relievingLetter?.relievingId || (emp.relievingLetter as any)?.letterId || '').toLowerCase();

      return eId === query ||
        eName.includes(query) ||
        eMail === query ||
        (cleanQ.length > 4 && ePhone.includes(cleanQ)) ||
        concernId === query ||
        relievingId === query;
    });

    if (matchedEmp) {
      setMatchedRelievingEmployee({
        ...matchedEmp,
        name: matchedEmp.fullName || (matchedEmp as any).name || 'Employee',
        joiningDate: matchedEmp.dateOfJoining || (matchedEmp as any).joiningDate || ''
      });
      return;
    }

    // Also check jobApplications for relieved status or relieving letters
    const matchedApp = jobApplications.find(app => {
      const aName = (app.candidateName || '').toLowerCase();
      const aId = (app.id || '').toLowerCase();
      const aMail = (app.email || '').toLowerCase();
      const aPhone = (app.phone || '').replace(/\D/g, '');
      const cleanQ = query.replace(/\D/g, '');
      const relievingId = (app.relievingLetter?.relievingId || (app.relievingLetter as any)?.letterId || '').toLowerCase();

      return aId === query ||
        aName.includes(query) ||
        aMail === query ||
        (cleanQ.length > 4 && aPhone.includes(cleanQ)) ||
        relievingId === query;
    });

    if (matchedApp) {
      // Map to employee-like structure for display
      setMatchedRelievingEmployee({
        id: matchedApp.id,
        fullName: matchedApp.candidateName,
        name: matchedApp.candidateName,
        email: matchedApp.email,
        phone: matchedApp.phone,
        department: matchedApp.department || 'Operations & Installation',
        designation: matchedApp.jobTitle,
        status: matchedApp.status === 'relieved' ? 'ex_employee' : 'active',
        dateOfJoining: matchedApp.offerLetter?.joiningDate || matchedApp.appliedAt?.slice(0, 10),
        joiningDate: matchedApp.offerLetter?.joiningDate || matchedApp.appliedAt?.slice(0, 10),
        relievingLetter: matchedApp.relievingLetter
      } as any);
      return;
    }

    setMatchedRelievingEmployee(null);
  };

  const handleAcknowledgeRelievingExit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchedRelievingEmployee) return;
    if (!relievingSignName.trim()) {
      setRelievingAckError('Please type your full legal name as digital signature.');
      return;
    }

    setIsSubmittingRelievingAck(true);
    setRelievingAckError('');
    setRelievingAckSuccess('');

    try {
      const res = await acknowledgeEmployeeExit({
        identifier: matchedRelievingEmployee.id,
        candidateDigitalSignature: relievingSignName.trim(),
        candidateRemarks: relievingRemarks.trim()
      });

      if (res.success && res.employee) {
        setMatchedRelievingEmployee(res.employee);
        setRelievingAckSuccess('Exit release handover concern acknowledged successfully! HR has been notified for final clearance.');
      } else {
        setRelievingAckError(res.message || 'Failed to submit acknowledgement.');
      }
    } catch (err: any) {
      setRelievingAckError(err.message || 'Network error submitting acknowledgement.');
    } finally {
      setIsSubmittingRelievingAck(false);
    }
  };

  const getStatusBadge = (status: JobApplication['status']) => {
    switch (status) {
      case 'selected':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">✨ Selected for Role</span>;
      case 'offer_issued':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">📜 Offer Letter Issued</span>;
      case 'offer_accepted':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">🤝 Offer Accepted</span>;
      case 'offer_rejected':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">🚫 Offer Declined</span>;
      case 'onboarding_submitted':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40 flex items-center gap-1">📁 KYC & Bank Submitted</span>;
      case 'documents_verified':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-500/20 text-teal-300 border border-teal-500/40 flex items-center gap-1">🛡️ Documents Verified</span>;
      case 'active_employee':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1">⚡ Active Solar Team Member</span>;
      case 'relieved':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 flex items-center gap-1">📜 Relieving Certificate Issued</span>;
      case 'rejected':
      case 'not_selected':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-400 border border-slate-700 flex items-center gap-1">Application Closed</span>;
      case 'interview_scheduled':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40 flex items-center gap-1">📅 Interview Scheduled</span>;
      case 'under_review':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 flex items-center gap-1">⭐ Under Technical Review</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1">⏳ Under Review</span>;
    }
  };

  return (
    <div id="career-portal-modal" className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
                  O.G. Powers Career & Onboarding Desk
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hidden sm:inline-block">
                  Solar Energy Jobs
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Official Recruitment, Verified Job Offer Letters & KYC Onboarding
              </p>
            </div>
          </div>

          <button
            id="close-career-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-2.5 bg-slate-950 border-b border-slate-800/80 overflow-x-auto gap-2">
          <div className="flex items-center gap-1.5 min-w-max">
            <button
              id="tab-openings-btn"
              onClick={() => { setActiveTab('openings'); setIsApplying(false); }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === 'openings' && !isApplying
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Briefcase className="w-4 h-4 text-amber-400" />
              Open Positions ({activeJobs.length})
            </button>

            <button
              id="tab-offer-portal-btn"
              onClick={() => { setActiveTab('offer_portal'); setIsApplying(false); }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === 'offer_portal'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <FileCheck className="w-4 h-4 text-amber-400" />
              Verify & Accept Offer Letter
            </button>

            <button
              id="tab-onboarding-btn"
              onClick={() => { setActiveTab('onboarding'); setIsApplying(false); }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === 'onboarding'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <CreditCard className="w-4 h-4 text-purple-400" />
              Candidate Onboarding & Bank KYC
            </button>

            <button
              id="tab-track-btn"
              onClick={() => { setActiveTab('track'); setIsApplying(false); }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === 'track'
                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Search className="w-4 h-4 text-blue-400" />
              Track Application
            </button>

            <button
              id="tab-relieving-btn"
              onClick={() => { setActiveTab('relieving'); setIsApplying(false); }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === 'relieving'
                  ? 'bg-teal-500 text-slate-950 font-bold shadow-md shadow-teal-500/20'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <FileBadge className="w-4 h-4 text-teal-400" />
              Relieving & Exit Clearance
            </button>

            <button
              id="tab-whyus-btn"
              onClick={() => { setActiveTab('why_us'); setIsApplying(false); }}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === 'why_us'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Award className="w-4 h-4 text-emerald-400" />
              Life at O.G. Powers
            </button>
          </div>

          <button
            id="spontaneous-apply-btn"
            onClick={() => handleStartApply()}
            className="hidden lg:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 hover:brightness-110 shadow-md transition-all whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            General Application
          </button>
        </div>

        {/* Modal Main Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

          {/* VIEW 1: APPLICATION FORM */}
          {isApplying ? (
            <div id="job-apply-view" className="space-y-6 max-w-3xl mx-auto">
              <button
                onClick={() => setIsApplying(false)}
                className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:underline font-semibold"
              >
                ← Back to All Open Positions
              </button>

              {submissionSuccess ? (
                <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-2xl p-6 sm:p-8 text-center space-y-5">
                  <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Application Submitted Successfully
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-white mt-2">
                      Thank You, {submissionSuccess.candidateName}!
                    </h3>
                    <p className="text-sm text-slate-300 max-w-lg mx-auto mt-2">
                      Your application for <strong className="text-amber-400">{submissionSuccess.jobTitle}</strong> has been logged in our recruitment system.
                    </p>
                  </div>

                  <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 max-w-md mx-auto text-left space-y-2 text-xs text-slate-300">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                      <span className="text-slate-400">Application Reference ID:</span>
                      <span className="font-mono font-bold text-amber-400 text-sm">{submissionSuccess.id}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Candidate Email:</span>
                      <span className="text-slate-200 font-semibold">{submissionSuccess.email}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Contact Number:</span>
                      <span className="text-slate-200 font-semibold">+91 {submissionSuccess.phone}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Application Status:</span>
                      <span className="text-blue-400 font-semibold">Under Technical Review</span>
                    </div>
                  </div>

                  <div className="bg-blue-950/30 border border-blue-500/30 rounded-xl p-4 max-w-lg mx-auto text-xs text-blue-200 text-left space-y-1">
                    <p className="font-bold flex items-center gap-1.5 text-blue-300">
                      <Mail className="w-4 h-4" /> Automated Confirmation Email Dispatched
                    </p>
                    <p className="text-slate-300">
                      An official confirmation email containing your application details and recruitment stages has been sent to <strong>{submissionSuccess.email}</strong>.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 justify-center pt-2">
                    <button
                      onClick={() => { setIsApplying(false); setActiveTab('track'); setTrackingIdentifier(submissionSuccess.phone); }}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all shadow-md flex items-center gap-2"
                    >
                      <Search className="w-4 h-4" /> Track Status Live
                    </button>
                    <button
                      onClick={() => { setIsApplying(false); setActiveTab('openings'); }}
                      className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-all"
                    >
                      Browse Other Roles
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 sm:p-7 space-y-6">
                  <div className="bg-gradient-to-r from-slate-900 to-slate-850 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {selectedJobToApply?.department || 'Solar Division'}
                      </span>
                      <h3 className="text-lg font-bold text-white mt-1">
                        Applying for: {selectedJobToApply?.title || 'Solar Specialist'}
                      </h3>
                      <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-amber-400" /> {selectedJobToApply?.location || 'Gaya / Bihar'}
                        <span>•</span>
                        <Clock className="w-3.5 h-3.5 text-blue-400" /> {selectedJobToApply?.type || 'Full-Time'}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">
                      {selectedJobToApply?.salaryRange || 'Industry Competitive'}
                    </span>
                  </div>

                  {errorMessage && (
                    <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmitApplication} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          Full Legal Name <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.candidateName}
                          onChange={e => setFormData({ ...formData, candidateName: e.target.value })}
                          placeholder="e.g., Rohit Kumar Sharma"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          Email Address <span className="text-rose-400">*</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={e => setFormData({ ...formData, email: e.target.value })}
                          placeholder="name@example.com"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          WhatsApp / Contact Number <span className="text-rose-400">*</span>
                        </label>
                        <div className="flex">
                          <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-slate-700 bg-slate-800 text-slate-400 text-xs font-mono">
                            +91
                          </span>
                          <input
                            type="tel"
                            required
                            value={formData.phone}
                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                            placeholder="9876543210"
                            className="w-full px-3.5 py-2.5 rounded-r-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          Current Location (District / State)
                        </label>
                        <input
                          type="text"
                          value={formData.location}
                          onChange={e => setFormData({ ...formData, location: e.target.value })}
                          placeholder="e.g., Gaya, Patna, Ranchi"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          Experience Level
                        </label>
                        <select
                          value={formData.experienceYears}
                          onChange={e => setFormData({ ...formData, experienceYears: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500 transition-colors"
                        >
                          <option value="Fresher (0 - 1 Year)">Fresher (0 - 1 Year)</option>
                          <option value="1 - 3 Years">1 - 3 Years</option>
                          <option value="3 - 5 Years">3 - 5 Years</option>
                          <option value="5 - 8 Years">5 - 8 Years</option>
                          <option value="8+ Years (Senior Lead)">8+ Years (Senior Lead)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          Current Company / College
                        </label>
                        <input
                          type="text"
                          value={formData.currentCompany}
                          onChange={e => setFormData({ ...formData, currentCompany: e.target.value })}
                          placeholder="e.g., Solar EPC / Tech Institute"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          Notice Period
                        </label>
                        <select
                          value={formData.noticePeriod}
                          onChange={e => setFormData({ ...formData, noticePeriod: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                        >
                          <option value="Immediate / 0 - 7 Days">Immediate / 0 - 7 Days</option>
                          <option value="15 Days">15 Days</option>
                          <option value="30 Days">30 Days</option>
                          <option value="45 - 60 Days">45 - 60 Days</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          Current Salary (Monthly / Annual)
                        </label>
                        <input
                          type="text"
                          value={formData.currentCtc}
                          onChange={e => setFormData({ ...formData, currentCtc: e.target.value })}
                          placeholder="e.g., ₹ 25,000 / month"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          Expected In-Hand Salary
                        </label>
                        <input
                          type="text"
                          value={formData.expectedCtc}
                          onChange={e => setFormData({ ...formData, expectedCtc: e.target.value })}
                          placeholder="e.g., ₹ 35,000 / month"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          Upload Resume / CV (PDF, DOCX up to 8MB)
                        </label>
                        <div className="relative border-2 border-dashed border-slate-700 hover:border-amber-500 rounded-xl p-4 text-center cursor-pointer transition-colors bg-slate-900/50">
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={handleResumeFileUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          <div className="space-y-1">
                            <Upload className="w-5 h-5 text-amber-400 mx-auto" />
                            {resumeFile ? (
                              <p className="text-xs font-bold text-emerald-400 truncate max-w-xs mx-auto">
                                📎 {resumeFile.name}
                              </p>
                            ) : (
                              <>
                                <p className="text-xs font-semibold text-slate-300">Click to select resume file</p>
                                <p className="text-[10px] text-slate-500">PDF, DOCX max 8MB</p>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1.5">
                          Short Cover Note
                        </label>
                        <textarea
                          rows={3}
                          value={formData.coverLetter}
                          onChange={e => setFormData({ ...formData, coverLetter: e.target.value })}
                          placeholder="Tell us briefly about your technical strengths, solar installations experience, or motivation..."
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
                        />
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 pt-1">
                      <input
                        type="checkbox"
                        id="terms-check"
                        checked={formData.agreedToTerms}
                        onChange={e => setFormData({ ...formData, agreedToTerms: e.target.checked })}
                        className="mt-0.5 rounded text-amber-500 focus:ring-amber-500 bg-slate-900 border-slate-700"
                      />
                      <label htmlFor="terms-check" className="text-xs text-slate-400">
                        I confirm all details are authentic and authorize O.G. Powers HR to contact me regarding recruitment and onboarding.
                      </label>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => setIsApplying(false)}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={isSubmitting || !formData.agreedToTerms}
                        className="px-6 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2 disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" /> Submitting...
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" /> Submit Application
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          ) : activeTab === 'offer_portal' ? (

            /* VIEW 2: OFFER LETTER PORTAL & VERIFICATION */
            <div id="offer-verification-view" className="max-w-3xl mx-auto space-y-6">
              
              {/* Lookup Card */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Offer Letter Verification & Acceptance Portal</h3>
                    <p className="text-xs text-slate-400">Enter your Offer Letter Reference ID (e.g. OGP-OFFER-2026-...) or registered Email / Mobile.</p>
                  </div>
                </div>

                <form onSubmit={handlePortalLookup} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={portalIdentifier}
                    onChange={e => setPortalIdentifier(e.target.value)}
                    placeholder="Enter Offer Letter ID (OGP-OFFER-...) or Phone / Email"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500 font-mono"
                  />
                  <button
                    type="submit"
                    disabled={isLookingUpPortal}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5 shadow-md disabled:opacity-50"
                  >
                    {isLookingUpPortal ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                    Verify Offer
                  </button>
                </form>

                {portalLookupError && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{portalLookupError}</span>
                  </div>
                )}
              </div>

              {/* Active Offer Letter Display */}
              {activeApplication && activeApplication.offerLetter ? (
                <div className="space-y-6">
                  
                  {/* Feedback Message */}
                  {offerFeedbackMsg && (
                    <div className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
                      offerFeedbackMsg.type === 'success'
                        ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                        : 'bg-rose-950/60 border-rose-500/40 text-rose-200'
                    }`}>
                      {offerFeedbackMsg.type === 'success' ? <CheckCircle className="w-5 h-5 text-emerald-400" /> : <AlertCircle className="w-5 h-5 text-rose-400" />}
                      <span>{offerFeedbackMsg.text}</span>
                    </div>
                  )}

                  {/* Official Offer Document Box */}
                  <div className="bg-slate-950 border border-amber-500/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
                    
                    {/* Watermark / Stamp background */}
                    <div className="absolute top-8 right-8 pointer-events-none opacity-10">
                      <Zap className="w-64 h-64 text-amber-400" />
                    </div>

                    {/* Official Letterhead */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-slate-800 gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xl font-black tracking-tight text-white">O.G. POWERS</span>
                          <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">(INDIA) PVT. LTD.</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">Empanelled PM Surya Ghar Clean Energy Engineering Firm</p>
                        <p className="text-[10px] text-slate-500">CIN / Reg: Solar EPC • Gaya Head Office, Bihar</p>
                      </div>

                      <div className="text-left sm:text-right space-y-1">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                          <ShieldCheck className="w-3.5 h-3.5" /> Digitally Authorized Offer
                        </div>
                        <p className="text-xs font-mono text-amber-400 font-bold">Ref: {activeApplication.offerLetter.offerId}</p>
                        <p className="text-[11px] text-slate-400">Date: {activeApplication.offerLetter.issuedDate}</p>
                      </div>
                    </div>

                    {/* Candidate Salutation */}
                    <div className="space-y-1 text-xs sm:text-sm text-slate-300">
                      <p className="text-slate-400">To,</p>
                      <p className="text-base font-bold text-white">{activeApplication.candidateName}</p>
                      <p className="text-xs text-slate-400">{activeApplication.email} • +91 {activeApplication.phone}</p>
                      <p className="text-xs text-slate-400">{activeApplication.location}</p>
                    </div>

                    {/* Offer Subject */}
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3.5 text-xs text-amber-200">
                      <strong>Subject: Official Employment Offer for the position of "{activeApplication.offerLetter.designation}"</strong>
                    </div>

                    {/* Intro paragraph */}
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      We are pleased to extend this formal offer of employment with <strong>O.G. Powers (INDIA) Pvt. Ltd.</strong> following your successful technical assessment and interview evaluation. Your roles, compensation, and service terms are detailed below:
                    </p>

                    {/* Key Offer Details Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs bg-slate-900/90 p-4 sm:p-5 rounded-2xl border border-slate-800">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Designation / Role:</span>
                        <span className="font-bold text-white text-sm">{activeApplication.offerLetter.designation}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Department:</span>
                        <span className="font-bold text-white text-sm">{activeApplication.offerLetter.department}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Work Location:</span>
                        <span className="font-bold text-slate-200">{activeApplication.offerLetter.workLocation}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Date of Joining:</span>
                        <span className="font-bold text-emerald-400">{activeApplication.offerLetter.joiningDate}</span>
                      </div>
                      <div className="sm:col-span-2 p-3 rounded-xl bg-slate-950 border border-amber-500/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                        <div>
                          <span className="text-amber-400 font-bold block text-xs">Direct Monthly In-Hand Salary:</span>
                          <span className="text-xl font-black text-white">{activeApplication.offerLetter.monthlyInHandSalary}</span>
                          {activeApplication.offerLetter.annualCtc && (
                            <span className="text-xs text-slate-400 ml-2">({activeApplication.offerLetter.annualCtc})</span>
                          )}
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold">
                          Direct Net Bank Credit
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Probation Period:</span>
                        <span className="font-semibold text-slate-200">{activeApplication.offerLetter.probationPeriod || '3 Months'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Acceptance Deadline:</span>
                        <span className="font-bold text-rose-400">{activeApplication.offerLetter.acceptanceDeadline}</span>
                      </div>
                    </div>

                    {/* Explicit Salary & PF Disclaimer as mandated */}
                    <div className="bg-amber-950/30 border border-amber-500/40 rounded-xl p-4 text-xs text-amber-200/90 space-y-1.5">
                      <div className="flex items-center gap-2 font-bold text-amber-300">
                        <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                        <span>Disbursement & Compensation Structure Policy:</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed pl-6">
                        {activeApplication.offerLetter.salaryNotice || "Currently, O.G. Powers (INDIA) Pvt. Ltd. does not provide Provident Fund (PF) deductions. 100% of your agreed compensation will be credited directly as in-hand net salary into your verified bank account on the monthly payout cycle."}
                      </p>
                    </div>

                    {/* Terms & Conditions List */}
                    {activeApplication.offerLetter.termsAndConditions && activeApplication.offerLetter.termsAndConditions.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">Employment Terms & Conditions:</h4>
                        <ol className="list-decimal list-inside space-y-1 text-xs text-slate-300 pl-1 leading-relaxed">
                          {activeApplication.offerLetter.termsAndConditions.map((term, i) => (
                            <li key={i}>{term}</li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {/* Offer Status & Digital Signature Verification */}
                    <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 block">Digital Verification Hash:</span>
                        <span className="font-mono text-[10px] text-slate-400 bg-slate-900 px-2 py-1 rounded border border-slate-800 inline-block">
                          {activeApplication.offerLetter.verificationHash || 'VER-OGP-AUTHENTIC-2026'}
                        </span>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="font-bold text-white">For O.G. Powers (INDIA) Pvt. Ltd.</p>
                        <p className="text-slate-400 text-[11px]">{activeApplication.offerLetter.reportingManager || 'Authorized Signatory'}</p>
                        <span className="text-[10px] text-emerald-400 font-mono font-bold">✓ Digitally Signed & Stamped</span>
                      </div>
                    </div>

                    {/* ACTION PANEL: ACCEPT / REJECT OFFER */}
                    {activeApplication.offerLetter.status === 'pending' ? (
                      <div className="pt-6 border-t border-slate-800 space-y-4">
                        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-3">
                          <h4 className="text-xs font-bold text-white flex items-center gap-2">
                            <FileCheck className="w-4 h-4 text-amber-400" />
                            Candidate Decision & Formal Acceptance
                          </h4>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                                Your Full Legal Name (Digital Signature) <span className="text-rose-400">*</span>
                              </label>
                              <input
                                type="text"
                                value={candidateDigitalSignature}
                                onChange={e => setCandidateDigitalSignature(e.target.value)}
                                placeholder="Type your legal name to sign"
                                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500 font-semibold"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                                Optional Acceptance Remarks
                              </label>
                              <input
                                type="text"
                                value={candidateRemarks}
                                onChange={e => setCandidateRemarks(e.target.value)}
                                placeholder="e.g., Excited to join on 1st March"
                                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <button
                              type="button"
                              onClick={() => setOfferAction(offerAction === 'reject' ? null : 'reject')}
                              className="text-xs text-rose-400 hover:text-rose-300 font-semibold underline"
                            >
                              Need to decline this offer?
                            </button>

                            <button
                              type="button"
                              disabled={isRespondingOffer || !candidateDigitalSignature.trim()}
                              onClick={() => handleRespondToOffer('accept')}
                              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-2 disabled:opacity-50"
                            >
                              {isRespondingOffer ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                              Accept Job Offer & Proceed to KYC Onboarding
                            </button>
                          </div>

                          {offerAction === 'reject' && (
                            <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/30 space-y-3 animate-in fade-in">
                              <label className="block text-xs font-bold text-rose-300">
                                Reason for Declining Offer <span className="text-rose-400">*</span>
                              </label>
                              <textarea
                                rows={2}
                                value={rejectionReason}
                                onChange={e => setRejectionReason(e.target.value)}
                                placeholder="Please let us know your reason (e.g., relocation issue, alternate offer)..."
                                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-rose-500/40 text-white text-xs placeholder:text-slate-500 focus:outline-none"
                              />
                              <button
                                type="button"
                                disabled={isRespondingOffer || !rejectionReason.trim()}
                                onClick={() => handleRespondToOffer('reject')}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs disabled:opacity-50"
                              >
                                Confirm Rejection of Offer
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : activeApplication.offerLetter.status === 'accepted' ? (
                      <div className="pt-4 border-t border-slate-800 bg-emerald-950/30 p-4 rounded-2xl border border-emerald-500/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div>
                          <p className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" /> Offer Officially Accepted on {activeApplication.offerLetter.acceptedAt}
                          </p>
                          <p className="text-[11px] text-slate-300 mt-0.5">
                            Digitally Signed by: <strong>{activeApplication.offerLetter.candidateDigitalSignature}</strong>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveTab('onboarding')}
                          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-md"
                        >
                          <CreditCard className="w-4 h-4" /> Proceed to Bank & KYC Onboarding →
                        </button>
                      </div>
                    ) : (
                      <div className="pt-4 border-t border-slate-800 bg-rose-950/30 p-4 rounded-2xl border border-rose-500/30 text-xs text-rose-300">
                        <p className="font-bold">🚫 Offer Declined on {activeApplication.offerLetter.rejectedAt}</p>
                        <p className="text-slate-400 mt-1">Reason: {activeApplication.offerLetter.rejectionReason}</p>
                      </div>
                    )}
                  </div>

                  {/* Direct HR Messaging Drawer */}
                  <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-blue-400" />
                      <h4 className="text-xs font-bold text-white">Direct Communication with O.G. Powers HR</h4>
                    </div>

                    {/* Messages List */}
                    <div className="max-h-48 overflow-y-auto space-y-2.5 p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                      {activeApplication.hrMessages && activeApplication.hrMessages.length > 0 ? (
                        activeApplication.hrMessages.map(msg => (
                          <div
                            key={msg.id}
                            className={`p-2.5 rounded-xl max-w-[85%] ${
                              msg.sender === 'candidate'
                                ? 'ml-auto bg-amber-500/20 text-amber-200 border border-amber-500/30 text-right'
                                : 'mr-auto bg-slate-800 text-slate-200 border border-slate-700 text-left'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 mb-1">
                              <span className="font-bold text-slate-300">{msg.senderName}</span>
                              <span>{new Date(msg.sentAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <p className="leading-relaxed">{msg.message}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-center text-slate-500 py-3">No messages yet. You can ask any question regarding joining or salary to HR.</p>
                      )}
                    </div>

                    {/* Message input */}
                    <form onSubmit={handleSendHRMessage} className="flex gap-2">
                      <input
                        type="text"
                        value={candidateMessageText}
                        onChange={e => setCandidateMessageText(e.target.value)}
                        placeholder="Write a message to HR Recruitment Desk..."
                        className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                      />
                      <button
                        type="submit"
                        disabled={isSendingMessage || !candidateMessageText.trim()}
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs disabled:opacity-50 flex items-center gap-1.5"
                      >
                        {isSendingMessage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        Send
                      </button>
                    </form>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
                  <FileText className="w-10 h-10 text-slate-600 mx-auto" />
                  <h4 className="text-sm font-bold text-white">Enter Your Offer ID to View & Accept</h4>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Once selected, candidates receive an official Offer Letter ID via email (e.g. OGP-OFFER-2026-XXXX). Enter it above to review compensation terms, digitally sign, and proceed.
                  </p>
                </div>
              )}
            </div>
          ) : activeTab === 'onboarding' ? (

            /* VIEW 3: CANDIDATE ONBOARDING, BANK & KYC SUBMISSION */
            <div id="candidate-onboarding-view" className="max-w-3xl mx-auto space-y-6">
              
              {/* Lookup Card if no application active */}
              {!activeApplication ? (
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">Candidate Onboarding & Document Verification</h3>
                      <p className="text-xs text-slate-400">Please enter your Offer Letter ID or registered contact details to begin KYC onboarding.</p>
                    </div>
                  </div>

                  <form onSubmit={handlePortalLookup} className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={portalIdentifier}
                      onChange={e => setPortalIdentifier(e.target.value)}
                      placeholder="Enter Offer Letter ID or Phone / Email"
                      className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-purple-500 font-mono"
                    />
                    <button
                      type="submit"
                      disabled={isLookingUpPortal}
                      className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-md disabled:opacity-50"
                    >
                      {isLookingUpPortal ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                      Access Onboarding
                    </button>
                  </form>

                  {portalLookupError && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{portalLookupError}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">

                  {/* Header info banner */}
                  <div className="bg-slate-950 border border-purple-500/30 rounded-2xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                          KYC & Salary Disbursal Onboarding
                        </span>
                        {getStatusBadge(activeApplication.status)}
                      </div>
                      <h3 className="text-base font-bold text-white mt-1">
                        Candidate: {activeApplication.candidateName}
                      </h3>
                      <p className="text-xs text-slate-400">
                        Position: {activeApplication.offerLetter?.designation || activeApplication.jobTitle} • {activeApplication.email}
                      </p>
                    </div>

                    <div className="text-left sm:text-right text-xs">
                      <span className="text-slate-400 block">Offer Ref:</span>
                      <span className="font-mono text-amber-400 font-bold">{activeApplication.offerLetter?.offerId || activeApplication.id}</span>
                    </div>
                  </div>

                  {onboardingSuccessMsg && (
                    <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs font-semibold flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                      <span>{onboardingSuccessMsg}</span>
                    </div>
                  )}

                  {/* Onboarding Form */}
                  <form onSubmit={handleSubmitOnboarding} className="space-y-6 bg-slate-950/80 border border-slate-800 rounded-3xl p-5 sm:p-7">
                    
                    {/* SECTION 1: BANK DETAILS (MANDATORY FOR SALARY CREDIT) */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                        <CreditCard className="w-4 h-4 text-emerald-400" />
                        <h4 className="text-sm font-bold text-white">1. Bank Account Details (For Direct Monthly In-Hand Salary Credit)</h4>
                      </div>

                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs space-y-1">
                        <p className="font-bold flex items-center gap-1.5 text-amber-300">
                          <AlertTriangle className="w-3.5 h-3.5" /> Direct Net Salary Credit Notice:
                        </p>
                        <p className="text-slate-300">
                          O.G. Powers currently provides direct in-hand salary credit to this bank account (no PF deduction). Please ensure the Account Number and IFSC Code match your bank passbook/cheque.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Bank Name <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={onboardingForm.bankName}
                            onChange={e => setOnboardingForm({ ...onboardingForm, bankName: e.target.value })}
                            placeholder="e.g., State Bank of India, HDFC Bank, PNB"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Account Holder Legal Name <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={onboardingForm.accountHolderName}
                            onChange={e => setOnboardingForm({ ...onboardingForm, accountHolderName: e.target.value })}
                            placeholder="Name as per Bank Passbook"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Bank Account Number <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="password"
                            required
                            value={onboardingForm.accountNumber}
                            onChange={e => setOnboardingForm({ ...onboardingForm, accountNumber: e.target.value })}
                            placeholder="Enter Account Number"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Confirm Account Number <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={onboardingForm.confirmAccountNumber}
                            onChange={e => setOnboardingForm({ ...onboardingForm, confirmAccountNumber: e.target.value })}
                            placeholder="Re-enter Account Number"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Bank IFSC Code <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={onboardingForm.ifscCode}
                            onChange={e => setOnboardingForm({ ...onboardingForm, ifscCode: e.target.value.toUpperCase() })}
                            placeholder="e.g., SBIN0001234"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 uppercase font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Branch Name / City
                          </label>
                          <input
                            type="text"
                            value={onboardingForm.branchName}
                            onChange={e => setOnboardingForm({ ...onboardingForm, branchName: e.target.value })}
                            placeholder="e.g., Main Branch Gaya, Bihar"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            UPI ID (Optional for fast reimbursement)
                          </label>
                          <input
                            type="text"
                            value={onboardingForm.upiId}
                            onChange={e => setOnboardingForm({ ...onboardingForm, upiId: e.target.value })}
                            placeholder="e.g., yourname@oksbi"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    {/* SECTION 2: GOVERNMENT KYC IDENTIFICATION */}
                    <div className="space-y-4 pt-4 border-t border-slate-800">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                        <ShieldCheck className="w-4 h-4 text-blue-400" />
                        <h4 className="text-sm font-bold text-white">2. Statutory Identification & KYC Numbers</h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Permanent Account Number (PAN Card) <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={10}
                            value={onboardingForm.panNumber}
                            onChange={e => setOnboardingForm({ ...onboardingForm, panNumber: e.target.value.toUpperCase() })}
                            placeholder="e.g., ABCDE1234F"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500 uppercase font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Aadhaar Card Number (12 Digits) <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={14}
                            value={onboardingForm.aadharNumber}
                            onChange={e => setOnboardingForm({ ...onboardingForm, aadharNumber: e.target.value })}
                            placeholder="e.g., 1234 5678 9012"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    {/* SECTION 3: QUALIFICATIONS & PREVIOUS COMPANY RELIEVING */}
                    <div className="space-y-4 pt-4 border-t border-slate-800">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                        <Award className="w-4 h-4 text-amber-400" />
                        <h4 className="text-sm font-bold text-white">3. Qualifications & Previous Company Relieving</h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Highest Qualification
                          </label>
                          <input
                            type="text"
                            value={onboardingForm.highestDegree}
                            onChange={e => setOnboardingForm({ ...onboardingForm, highestDegree: e.target.value })}
                            placeholder="e.g., B.Tech / Diploma / ITI / Graduate"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            College / University
                          </label>
                          <input
                            type="text"
                            value={onboardingForm.collegeOrUniversity}
                            onChange={e => setOnboardingForm({ ...onboardingForm, collegeOrUniversity: e.target.value })}
                            placeholder="e.g., Magadh University / NIT Patna"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Passing Year
                          </label>
                          <input
                            type="text"
                            value={onboardingForm.passingYear}
                            onChange={e => setOnboardingForm({ ...onboardingForm, passingYear: e.target.value })}
                            placeholder="e.g., 2024"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                          />
                        </div>
                      </div>

                      {/* Previous Experience Toggle */}
                      <div className="pt-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={onboardingForm.hasPreviousExperience}
                            onChange={e => setOnboardingForm({ ...onboardingForm, hasPreviousExperience: e.target.checked })}
                            className="rounded text-amber-500 bg-slate-900 border-slate-700"
                          />
                          <span className="text-xs font-bold text-slate-200">
                            I have previous work experience & relieving document
                          </span>
                        </label>
                      </div>

                      {onboardingForm.hasPreviousExperience && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800 animate-in fade-in">
                          <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">
                              Previous Company Name
                            </label>
                            <input
                              type="text"
                              value={onboardingForm.previousCompany}
                              onChange={e => setOnboardingForm({ ...onboardingForm, previousCompany: e.target.value })}
                              placeholder="e.g., Solar Energy Services Pvt Ltd"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-300 mb-1">
                              Previous Designation
                            </label>
                            <input
                              type="text"
                              value={onboardingForm.previousDesignation}
                              onChange={e => setOnboardingForm({ ...onboardingForm, previousDesignation: e.target.value })}
                              placeholder="e.g., Solar Site Engineer"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* SECTION 4: DOCUMENT UPLOADS (PAN, AADHAAR, DEGREE, RELIEVING) */}
                    <div className="space-y-4 pt-4 border-t border-slate-800">
                      <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                        <Upload className="w-4 h-4 text-purple-400" />
                        <h4 className="text-sm font-bold text-white">4. Upload Scanned Copies / KYC Files</h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* PAN Card Upload */}
                        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white flex items-center gap-1.5">
                              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> PAN Card Copy
                            </span>
                            {uploadedDocs.some(d => d.docType === 'pan_card') && (
                              <span className="text-[10px] text-emerald-400 font-bold">✓ Attached</span>
                            )}
                          </div>
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={e => handleDocumentFileUpload('pan_card', 'PAN Card Scanned Copy', e)}
                            className="block w-full text-xs text-slate-400 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700 cursor-pointer"
                          />
                        </div>

                        {/* Aadhaar Card Upload */}
                        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white flex items-center gap-1.5">
                              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" /> Aadhaar Card Copy
                            </span>
                            {uploadedDocs.some(d => d.docType === 'aadhar_card') && (
                              <span className="text-[10px] text-emerald-400 font-bold">✓ Attached</span>
                            )}
                          </div>
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={e => handleDocumentFileUpload('aadhar_card', 'Aadhaar Card Front & Back', e)}
                            className="block w-full text-xs text-slate-400 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700 cursor-pointer"
                          />
                        </div>

                        {/* Bank Passbook / Cheque */}
                        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white flex items-center gap-1.5">
                              <CreditCard className="w-3.5 h-3.5 text-emerald-400" /> Bank Passbook / Cancelled Cheque
                            </span>
                            {uploadedDocs.some(d => d.docType === 'bank_passbook') && (
                              <span className="text-[10px] text-emerald-400 font-bold">✓ Attached</span>
                            )}
                          </div>
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={e => handleDocumentFileUpload('bank_passbook', 'Bank Passbook / Cheque Copy', e)}
                            className="block w-full text-xs text-slate-400 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700 cursor-pointer"
                          />
                        </div>

                        {/* Degree / Certificate */}
                        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white flex items-center gap-1.5">
                              <Award className="w-3.5 h-3.5 text-purple-400" /> Highest Degree Certificate
                            </span>
                            {uploadedDocs.some(d => d.docType === 'qualification_degree') && (
                              <span className="text-[10px] text-emerald-400 font-bold">✓ Attached</span>
                            )}
                          </div>
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={e => handleDocumentFileUpload('qualification_degree', 'Academic Degree Certificate', e)}
                            className="block w-full text-xs text-slate-400 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700 cursor-pointer"
                          />
                        </div>

                        {/* Previous Relieving Letter if applicable */}
                        {onboardingForm.hasPreviousExperience && (
                          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 sm:col-span-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                                <FileCheck className="w-3.5 h-3.5 text-indigo-400" /> Previous Company Relieving / Experience Letter
                              </span>
                              {uploadedDocs.some(d => d.docType === 'relieving_letter') && (
                                <span className="text-[10px] text-emerald-400 font-bold">✓ Attached</span>
                              )}
                            </div>
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              onChange={e => handleDocumentFileUpload('relieving_letter', 'Previous Company Relieving Letter', e)}
                              className="block w-full text-xs text-slate-400 file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700 cursor-pointer"
                            />
                          </div>
                        )}
                      </div>

                      {/* Uploaded Documents List */}
                      {uploadedDocs.length > 0 && (
                        <div className="space-y-2 pt-2">
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Attached Document Files:</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {uploadedDocs.map(doc => (
                              <div key={doc.id} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                                <div className="truncate mr-2">
                                  <p className="font-bold text-white truncate">{doc.title}</p>
                                  <p className="text-[10px] text-slate-400 truncate font-mono">📎 {doc.fileName}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveDoc(doc.id)}
                                  className="text-rose-400 hover:text-rose-300 p-1"
                                  title="Remove attachment"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* SECTION 5: CANDIDATE DECLARATION */}
                    <div className="space-y-3 pt-4 border-t border-slate-800">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-300 mb-1">
                            Digital Signature (Full Legal Name) <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={onboardingForm.candidateSignatureName}
                            onChange={e => setOnboardingForm({ ...onboardingForm, candidateSignatureName: e.target.value })}
                            placeholder="Type your legal name"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-purple-500"
                          />
                        </div>

                        <div className="flex items-center text-xs text-slate-400">
                          <p>
                            By submitting, you certify that all banking details, PAN, Aadhaar, and qualification records are genuine and belong to you.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                      <button
                        type="submit"
                        disabled={isOnboardingSubmitting}
                        className="px-6 py-3 rounded-xl font-bold text-xs bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white transition-all shadow-lg shadow-purple-500/20 flex items-center gap-2 disabled:opacity-50"
                      >
                        {isOnboardingSubmitting ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" /> Submitting Documents...
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-4 h-4" /> Submit Onboarding & KYC for HR Verification
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          ) : activeTab === 'track' ? (
            
            /* VIEW 4: TRACK APPLICATION LIVE */
            <div id="track-application-view" className="max-w-2xl mx-auto space-y-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center mx-auto">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white">Track Application & Recruitment Stages</h3>
                <p className="text-xs text-slate-400">
                  Enter your registered 10-digit Mobile Number, Email Address, or Application Reference ID
                </p>
              </div>

              <form onSubmit={handleTrackApplication} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={trackingIdentifier}
                  onChange={e => setTrackingIdentifier(e.target.value)}
                  placeholder="e.g., 9905355016 or app-17234... or email"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors flex items-center gap-2 shadow-md"
                >
                  <Search className="w-4 h-4" /> Track Status
                </button>
              </form>

              {trackingSearched && (
                <div className="space-y-4 pt-2">
                  {trackedApplications && trackedApplications.length > 0 ? (
                    trackedApplications.map(app => (
                      <div key={app.id} className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-slate-800 pb-3">
                          <div>
                            <span className="text-xs font-mono font-bold text-amber-400">{app.id}</span>
                            <h4 className="text-base font-bold text-white mt-0.5">{app.jobTitle}</h4>
                            <p className="text-xs text-slate-400">Applied on {new Date(app.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                          </div>
                          <div>{getStatusBadge(app.status)}</div>
                        </div>

                        {/* Interview Scheduled Alert */}
                        {app.status === 'interview_scheduled' && (
                          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs space-y-1.5">
                            <p className="font-bold flex items-center gap-1.5 text-amber-300">
                              <Calendar className="w-4 h-4" /> Interview Scheduled
                            </p>
                            <p><strong>Date & Time:</strong> {app.interviewDate || 'Please check email for schedule'}</p>
                            <p><strong>Mode:</strong> {app.interviewMode || 'In-Person (Gaya Head Office)'}</p>
                            {app.interviewNotes && <p><strong>Venue / Notes:</strong> {app.interviewNotes}</p>}
                          </div>
                        )}

                        {/* Offer Letter Alert */}
                        {app.offerLetter && (
                          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                            <div>
                              <p className="font-bold text-emerald-300 flex items-center gap-1.5">
                                <FileCheck className="w-4 h-4" /> Offer Letter: {app.offerLetter.offerId}
                              </p>
                              <p className="text-slate-300 mt-0.5">
                                In-Hand Salary: <strong>{app.offerLetter.monthlyInHandSalary}</strong> (Direct Bank Credit)
                              </p>
                            </div>
                            <button
                              onClick={() => {
                                setPortalIdentifier(app.offerLetter!.offerId);
                                setActiveApplication(app);
                                setActiveTab('offer_portal');
                              }}
                              className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md"
                            >
                              View & Sign Offer →
                            </button>
                          </div>
                        )}

                        {/* Status timeline */}
                        <div className="grid grid-cols-4 gap-2 pt-2 text-center text-[10px]">
                          <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                            1. Applied ✓
                          </div>
                          <div className={`p-2 rounded-lg font-bold ${
                            ['under_review', 'shortlisted', 'interview_scheduled', 'selected', 'offer_issued', 'offer_accepted', 'onboarding_submitted', 'documents_verified', 'active_employee'].includes(app.status)
                              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                              : 'bg-slate-900 text-slate-500 border border-slate-800'
                          }`}>
                            2. Shortlisted
                          </div>
                          <div className={`p-2 rounded-lg font-bold ${
                            ['interview_scheduled', 'selected', 'offer_issued', 'offer_accepted', 'onboarding_submitted', 'documents_verified', 'active_employee'].includes(app.status)
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-slate-900 text-slate-500 border border-slate-800'
                          }`}>
                            3. Interview
                          </div>
                          <div className={`p-2 rounded-lg font-bold ${
                            ['selected', 'offer_issued', 'offer_accepted', 'onboarding_submitted', 'documents_verified', 'active_employee'].includes(app.status)
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-slate-900 text-slate-500 border border-slate-800'
                          }`}>
                            4. Offer & KYC
                          </div>
                        </div>

                        {app.emailLogs && app.emailLogs.length > 0 && (
                          <div className="border-t border-slate-800 pt-3 text-[11px] text-slate-400 space-y-1">
                            <p className="font-semibold text-slate-300">Recent Notifications Dispatched:</p>
                            {app.emailLogs.slice(0, 2).map((log, i) => (
                              <p key={i} className="flex items-center gap-1.5 text-slate-400">
                                <Mail className="w-3.5 h-3.5 text-blue-400" />
                                <span>{log.subject} • {new Date(log.sentAt).toLocaleDateString('en-IN')}</span>
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400 space-y-2">
                      <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
                      <p className="font-bold text-slate-200">No application found for this identifier.</p>
                      <p>Please double check your 10-digit number or submit a fresh application.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : activeTab === 'relieving' ? (
            
            /* VIEW: EMPLOYEE RELEASE CONCERN & RELIEVING CERTIFICATE PORTAL */
            <div id="relieving-portal-view" className="max-w-3xl mx-auto space-y-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center justify-center mx-auto">
                  <FileBadge className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white">Employee Relieving & Release Clearance Desk</h3>
                <p className="text-xs text-slate-400">
                  Search by Employee ID (e.g. EMP-2024-001), Registered Phone, or Email to view Release Concern and download Relieving Certificate
                </p>
              </div>

              <form onSubmit={handleRelievingSearch} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={relievingIdentifier}
                  onChange={e => setRelievingIdentifier(e.target.value)}
                  placeholder="e.g. EMP-2024-001 or 9905355016 or email@..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs transition-colors flex items-center gap-2 shadow-md"
                >
                  <Search className="w-4 h-4" /> Search Record
                </button>
              </form>

              {relievingSearched && (
                <div className="space-y-6 pt-2">
                  {matchedRelievingEmployee ? (
                    <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-6">
                      
                      {/* Employee Header */}
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-800 pb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold text-teal-400">{matchedRelievingEmployee.id}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                              {matchedRelievingEmployee.department}
                            </span>
                          </div>
                          <h4 className="text-lg font-black text-white mt-1">{matchedRelievingEmployee.name}</h4>
                          <p className="text-xs text-slate-400">{matchedRelievingEmployee.designation} • Joined {matchedRelievingEmployee.joiningDate}</p>
                        </div>

                        <div>
                          {matchedRelievingEmployee.status === 'ex_employee' ? (
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                              <CheckCircle className="w-3.5 h-3.5 text-indigo-400" /> Relieved / Ex-Employee
                            </span>
                          ) : matchedRelievingEmployee.status === 'on_notice' ? (
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> On Exit Notice
                            </span>
                          ) : (
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Active Employee
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Exit Concern Section (If initiated) */}
                      {matchedRelievingEmployee.exitConcern && (
                        <div className="bg-slate-900/90 border border-amber-500/30 rounded-xl p-5 space-y-4">
                          <div className="flex items-center justify-between">
                            <h5 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                              <AlertCircle className="w-4 h-4" /> Exit Handover & Release Notice
                            </h5>
                            <span className="text-[10px] font-mono text-slate-400">{matchedRelievingEmployee.exitConcern.concernId}</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300 bg-slate-950 p-3 rounded-lg border border-slate-800">
                            <div>
                              <span className="text-slate-400">Reason for Exit:</span>
                              <p className="font-semibold text-white mt-0.5">{matchedRelievingEmployee.exitConcern.reasonForExit}</p>
                            </div>
                            <div>
                              <span className="text-slate-400">Last Working Date:</span>
                              <p className="font-semibold text-amber-300 mt-0.5">{matchedRelievingEmployee.exitConcern.lastWorkingDate}</p>
                            </div>
                          </div>

                          {matchedRelievingEmployee.exitConcern.handoverItems && matchedRelievingEmployee.exitConcern.handoverItems.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="text-[11px] font-bold text-slate-300">Mandatory Handover Obligations:</p>
                              <div className="space-y-1">
                                {matchedRelievingEmployee.exitConcern.handoverItems.map((item: string, i: number) => (
                                  <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                                    <Check className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                                    <span>{item}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Stage 2 Employee Acknowledgment Form */}
                          {!(matchedRelievingEmployee.exitConcern.candidateAcknowledgedAt || matchedRelievingEmployee.exitConcern.candidateDigitalSignature) ? (
                            <form onSubmit={handleAcknowledgeRelievingExit} className="border-t border-slate-800 pt-4 space-y-3">
                              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-200">
                                <p className="font-bold">Staff Action Required: Sign Handover Release Acknowledgment</p>
                                <p className="text-[11px] text-slate-300 mt-1">
                                  By providing your digital signature below, you agree to complete all company tool, drawing, and equipment handovers before your last working date.
                                </p>
                              </div>

                              {relievingAckError && (
                                <p className="text-xs text-rose-400">{relievingAckError}</p>
                              )}
                              {relievingAckSuccess && (
                                <p className="text-xs text-emerald-400">{relievingAckSuccess}</p>
                              )}

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                                    Digital Signature (Full Legal Name) <span className="text-rose-400">*</span>
                                  </label>
                                  <input
                                    type="text"
                                    required
                                    value={relievingSignName}
                                    onChange={e => setRelievingSignName(e.target.value)}
                                    placeholder="Type your full legal name"
                                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                                    Handover Remarks / Notes (Optional)
                                  </label>
                                  <input
                                    type="text"
                                    value={relievingRemarks}
                                    onChange={e => setRelievingRemarks(e.target.value)}
                                    placeholder="e.g. Tools and solar toolkit handed over to site lead"
                                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                                  />
                                </div>
                              </div>

                              <button
                                type="submit"
                                disabled={isSubmittingRelievingAck}
                                className="px-5 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50"
                              >
                                {isSubmittingRelievingAck ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
                                Sign & Acknowledge Handover Concern
                              </button>
                            </form>
                          ) : (
                            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-xs text-emerald-200 flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                              <div>
                                <p className="font-bold">Acknowledged by Employee: {matchedRelievingEmployee.exitConcern.candidateDigitalSignature}</p>
                                <p className="text-[10px] text-slate-400">Signed on {matchedRelievingEmployee.exitConcern.candidateAcknowledgedAt || matchedRelievingEmployee.exitConcern.acknowledgedAt || 'Verified'}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Official Relieving Certificate Preview & Print */}
                      {matchedRelievingEmployee.relievingLetter ? (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h5 className="text-xs font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                              <Award className="w-4 h-4" /> Official Relieving & Experience Certificate
                            </h5>
                            <button
                              onClick={() => window.print()}
                              className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition-colors"
                            >
                              <Printer className="w-3.5 h-3.5 text-amber-400" /> Print Certificate
                            </button>
                          </div>

                          <div className="bg-white text-slate-950 p-6 sm:p-8 rounded-2xl shadow-xl space-y-4 border border-slate-200 font-sans text-xs">
                            {/* Letterhead */}
                            <div className="flex justify-between items-start border-b-2 border-amber-500 pb-4">
                              <div>
                                <h3 className="text-lg font-black text-slate-900">{companyConfig.legalName || 'O.G. Powers (INDIA) Pvt. Ltd.'}</h3>
                                <p className="text-[11px] text-slate-600">{companyConfig.address || 'Gaya, Bihar & Jharkhand'}</p>
                                <p className="text-[10px] text-slate-500 font-mono">CIN / GST: {companyConfig.gstNumber || '10AAGCO3884L1Z7'}</p>
                              </div>
                              <div className="text-right">
                                <span className="px-2.5 py-1 rounded bg-teal-50 text-teal-800 border border-teal-200 font-bold text-[10px]">
                                  OFFICIAL RELIEVING LETTER
                                </span>
                                <p className="text-[10px] text-slate-500 mt-1 font-mono">{matchedRelievingEmployee.relievingLetter.relievingId || matchedRelievingEmployee.relievingLetter.letterId}</p>
                                <p className="text-[10px] text-slate-500">Date: {matchedRelievingEmployee.relievingLetter.issuedDate}</p>
                              </div>
                            </div>

                            {/* Letter Body */}
                            <div className="py-2 space-y-3 text-slate-800 leading-relaxed text-xs">
                              <p className="font-bold text-slate-900 text-sm">TO WHOMSOEVER IT MAY CONCERN</p>
                              <p>
                                This is to certify that <strong>{matchedRelievingEmployee.relievingLetter.employeeName}</strong> was employed with <strong>{companyConfig.legalName || 'O.G. Powers (INDIA) Pvt. Ltd.'}</strong> from <strong>{matchedRelievingEmployee.relievingLetter.joiningDate}</strong> to <strong>{matchedRelievingEmployee.relievingLetter.lastWorkingDate}</strong> as <strong>{matchedRelievingEmployee.relievingLetter.designation}</strong> in the <strong>{matchedRelievingEmployee.relievingLetter.department}</strong> department.
                              </p>
                              <p>
                                During their tenure, their conduct and performance were found to be <strong>{matchedRelievingEmployee.relievingLetter.conductAndPerformance || 'Satisfactory and Diligent'}</strong>. They have completed all handover obligations and have been officially relieved from all operational responsibilities.
                              </p>
                              <p>
                                We wish them the very best in all their future professional endeavors.
                              </p>
                            </div>

                            {/* Footer Signatures */}
                            <div className="pt-4 border-t border-slate-200 flex justify-between items-end">
                              <div>
                                <p className="text-[10px] text-slate-500 font-mono">Digital Hash: {matchedRelievingEmployee.relievingLetter.verificationHash}</p>
                                <p className="text-[9px] text-slate-400">Verifiable via O.G. Powers HR Portal</p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-slate-900">{matchedRelievingEmployee.relievingLetter.authorizedSignatory}</p>
                                <p className="text-[10px] text-slate-600">{matchedRelievingEmployee.relievingLetter.signatoryDesignation}</p>
                                <p className="text-[10px] text-amber-700 font-bold">{companyConfig.legalName || 'O.G. Powers (INDIA) Pvt. Ltd.'}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-400 text-center space-y-1">
                          <p className="font-semibold text-slate-300">Relieving Certificate Not Issued Yet</p>
                          <p className="text-[11px]">Once your exit clearance is verified by HR Admin, your certificate will appear here automatically.</p>
                        </div>
                      )}

                    </div>
                  ) : (
                    <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-6 text-center text-xs text-slate-400 space-y-2">
                      <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
                      <p className="font-bold text-slate-200">No staff or relieving record found for this identifier.</p>
                      <p>Please double-check your Employee ID (e.g. EMP-2024-001) or mobile number.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : activeTab === 'why_us' ? (
            
            /* VIEW 5: LIFE AT O.G. POWERS */
            <div id="why-us-view" className="space-y-6">
              <div className="bg-gradient-to-br from-amber-500/10 via-slate-900 to-slate-950 border border-amber-500/20 rounded-2xl p-6 sm:p-8 space-y-4">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  ⚡ Transforming Bihar Through Clean Solar Energy
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  Why Build Your Career with O.G. Powers?
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
                  We are on a mission to power over 50,000 homes, schools, hospitals, and industrial flour mills across Bihar and Jharkhand with zero-emission solar rooftops. As an empanelled partner under PM Surya Ghar Muft Bijli Yojana, we offer real hands-on technical exposure on live megawatt and rooftop installations.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-2 hover:border-amber-500/40 transition-colors">
                  <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                    <Zap className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-white">Government Project Exposure</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Direct on-field experience in PM Surya Ghar, Net-Metering DISCOM approvals, and 3-Phase Industrial Solar VFD flour mills.
                  </p>
                </div>

                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-2 hover:border-blue-500/40 transition-colors">
                  <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                    <Award className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-white">Competitive Salary & Incentives</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Direct monthly net salary with high-performing milestone commissions, site allowances, and annual appraisal.
                  </p>
                </div>

                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-2 hover:border-emerald-500/40 transition-colors">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-white">Mentorship & Solar Training</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Continuous learning from MNRE-certified solar engineers, inverter firmware diagnostics, and AutoCAD rooftop layout design.
                  </p>
                </div>

                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-2 hover:border-purple-500/40 transition-colors">
                  <div className="w-9 h-9 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-white">Job Stability & Safety</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Full safety equipment protocols, professional indemnity coverage, and a respectful, high-integrity company culture.
                  </p>
                </div>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                  <h4 className="text-sm font-bold text-white">Have questions regarding careers or joining?</h4>
                  <p className="text-xs text-slate-400">Reach out directly to our HR recruitment desk at Head Office Gaya.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href="tel:9905355016"
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-amber-400" /> +91 9905355016
                  </a>
                  <a
                    href="mailto:ogpowers.solar@gmail.com"
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md"
                  >
                    <Mail className="w-3.5 h-3.5" /> Email Recruitment
                  </a>
                </div>
              </div>
            </div>
          ) : (

            /* VIEW 6: OPEN POSITIONS LIST */
            <div id="openings-list-view" className="space-y-6">
              
              {/* Filter and Search Bar */}
              <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 bg-slate-950/50 p-3 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                  {departments.map(dep => (
                    <button
                      key={dep}
                      onClick={() => setSelectedDepartment(dep)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                        selectedDepartment === dep
                          ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {dep}
                    </button>
                  ))}
                </div>

                <div className="relative min-w-[220px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search roles, skills, locations..."
                    className="w-full pl-9 pr-4 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Jobs List */}
              <div className="space-y-4">
                {filteredJobs.length === 0 ? (
                  <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
                    <Briefcase className="w-10 h-10 text-slate-600 mx-auto" />
                    <h4 className="text-base font-bold text-white">No openings matching your filter</h4>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      We are always looking for passionate clean-energy talent. You can submit a general application anytime!
                    </p>
                    <button
                      onClick={() => handleStartApply()}
                      className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all shadow-md inline-flex items-center gap-1.5 mt-2"
                    >
                      <Send className="w-3.5 h-3.5" /> Submit General Application
                    </button>
                  </div>
                ) : (
                  filteredJobs.map(job => (
                    <div
                      key={job.id}
                      className="bg-slate-950/80 hover:bg-slate-900/90 border border-slate-800 hover:border-amber-500/40 rounded-2xl p-5 transition-all space-y-4 group"
                    >
                      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                              {job.department}
                            </span>
                            {job.isUrgent && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse">
                                🔥 Urgent Hiring
                              </span>
                            )}
                            <span className="text-[10px] text-slate-500 font-medium">
                              Posted {job.postedDate}
                            </span>
                          </div>

                          <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-amber-400 transition-colors">
                            {job.title}
                          </h3>
                        </div>

                        <div className="text-left sm:text-right">
                          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20 inline-block">
                            {job.salaryRange}
                          </span>
                          <p className="text-[11px] text-slate-400 mt-1">
                            {job.openings} {job.openings === 1 ? 'Opening' : 'Openings'}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                        <span className="inline-flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                          <MapPin className="w-3.5 h-3.5 text-amber-400" /> {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                          <Clock className="w-3.5 h-3.5 text-blue-400" /> {job.type}
                        </span>
                        <span className="inline-flex items-center gap-1 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                          <Briefcase className="w-3.5 h-3.5 text-emerald-400" /> {job.experience}
                        </span>
                      </div>

                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                        {job.description}
                      </p>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-850">
                        <button
                          onClick={() => setActiveJobForDetail(activeJobForDetail?.id === job.id ? null : job)}
                          className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                        >
                          {activeJobForDetail?.id === job.id ? 'Hide Details ▲' : 'View Full Job Requirements ▼'}
                        </button>

                        <button
                          onClick={() => handleStartApply(job)}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs transition-all shadow-md shadow-amber-500/10 flex items-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" /> Apply Now
                        </button>
                      </div>

                      {activeJobForDetail?.id === job.id && (
                        <div className="mt-4 pt-4 border-t border-slate-800 space-y-4 text-xs text-slate-300 bg-slate-900/50 p-4 rounded-xl animate-in fade-in duration-150">
                          {job.responsibilities && job.responsibilities.length > 0 && (
                            <div>
                              <h5 className="font-bold text-white mb-2 flex items-center gap-1.5 text-amber-400">
                                <CheckCircle2 className="w-4 h-4" /> Key Roles & Responsibilities:
                              </h5>
                              <ul className="list-disc list-inside space-y-1 text-slate-300 pl-1">
                                {job.responsibilities.map((r, idx) => (
                                  <li key={idx}>{r}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {job.requirements && job.requirements.length > 0 && (
                            <div>
                              <h5 className="font-bold text-white mb-2 flex items-center gap-1.5 text-blue-400">
                                <Award className="w-4 h-4" /> Eligibility & Skills Required:
                              </h5>
                              <ul className="list-disc list-inside space-y-1 text-slate-300 pl-1">
                                {job.requirements.map((req, idx) => (
                                  <li key={idx}>{req}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {job.perks && job.perks.length > 0 && (
                            <div>
                              <h5 className="font-bold text-white mb-2 flex items-center gap-1.5 text-emerald-400">
                                <Sparkles className="w-4 h-4" /> Benefits & Perks:
                              </h5>
                              <div className="flex flex-wrap gap-2">
                                {job.perks.map((p, idx) => (
                                  <span key={idx} className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2.5 py-1 rounded-lg text-[11px] font-medium">
                                    ✓ {p}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Contact Bar */}
        <div className="px-6 py-3 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-2">
          <div className="flex items-center gap-4">
            <span>📍 {companyConfig.address || 'Gaya, Bihar'}</span>
            <span>✉️ {companyConfig.email || 'ogpowers.solar@gmail.com'}</span>
          </div>
          <p className="text-[11px] text-slate-500">
            Official Recruitment & Onboarding System • {companyConfig.legalName || 'O. G. Powers (INDIA) Pvt. Ltd.'}
          </p>
        </div>

      </div>
    </div>
  );
};
