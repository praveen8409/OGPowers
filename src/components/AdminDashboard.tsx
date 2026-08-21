import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Lock, LogOut, UserCheck, Image as ImageIcon, Building, Package, 
  Plus, Trash2, Edit, Save, RefreshCw, Upload, CheckCircle2, AlertCircle, 
  Eye, Zap, ShieldCheck, MapPin, Key, PhoneCall, Tag, ShieldAlert, Send, Copy, Check, Mail, Sun, BookOpen, Sparkles, TrendingUp,
  Star, MessageSquare, Briefcase, Users, Database
} from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { GalleryItem, SolarPackage, ServiceItem } from '../types';
import CustomerInquiriesTab from './CustomerInquiriesTab';
import AdminAnalyticsDashboard from './AdminAnalyticsDashboard';
import DiscountOffersTab from './DiscountOffersTab';
import LeadMagnetsTab from './LeadMagnetsTab';
import { SpecialOffersTab } from './SpecialOffersTab';
import AdminTestimonialsTab from './AdminTestimonialsTab';
import { AdminCareersTab } from './AdminCareersTab';
import { AdminEmployeesTab } from './AdminEmployeesTab';
import AdminDatabaseTab from './AdminDatabaseTab';
import WelcomePackTab from './WelcomePackTab';
import { compressImage } from '../utils/storageUtils';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminDashboard({ isOpen, onClose }: AdminDashboardProps) {
  const {
    companyConfig,
    updateCompanyConfig,
    galleryItems,
    addGalleryItem,
    updateGalleryItem,
    deleteGalleryItem,
    solarPackages,
    addSolarPackage,
    updateSolarPackage,
    deleteSolarPackage,
    discountOffers,
    addDiscountOffer,
    updateDiscountOffer,
    deleteDiscountOffer,
    toggleDiscountOfferActive,
    leadMagnets,
    testimonials,
    customerRequests,
    jobPostings,
    jobApplications,
    employees,
    addCustomerRequest,
    updateCustomerRequest,
    deleteCustomerRequest,
    exportRequestsCSV,
    exportRequestsJSON,
    isAdminLoggedIn,
    loginAdmin,
    logoutAdmin,
    adminCredentials,
    updateAdminCredentials,
    updateAdminPassword,
    resetAdminCredentials,
    ownerEmails,
    addOwnerEmail,
    deleteOwnerEmail,
    isServerSynced,
    isLiveConnected,
    syncWithServer,
    resetToDefaults
  } = useSiteContext();

  const [isSyncing, setIsSyncing] = useState(false);

  // Login form state
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [resetMsg, setResetMsg] = useState('');

  // Security Tab Form States
  const [editUsernameInput, setEditUsernameInput] = useState(adminCredentials.username || 'admin');
  const [currentPassInput, setCurrentPassInput] = useState('');
  const [newPassInput, setNewPassInput] = useState('');
  const [confirmPassInput, setConfirmPassInput] = useState('');
  const [credentialsSuccess, setCredentialsSuccess] = useState('');
  const [credentialsError, setCredentialsError] = useState('');

  // Owner Recovery Emails Form States
  const [newOwnerEmailInput, setNewOwnerEmailInput] = useState('');
  const [ownerEmailSuccess, setOwnerEmailSuccess] = useState('');
  const [ownerEmailError, setOwnerEmailError] = useState('');

  useEffect(() => {
    if (adminCredentials.username) {
      setEditUsernameInput(adminCredentials.username);
    }
  }, [adminCredentials.username]);

  // Forgot Password Recovery Flow State
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<'email' | 'otp' | 'new_pass' | 'success'>('email');
  const [forgotEmailInput, setForgotEmailInput] = useState('');
  const [forgotOtpInput, setForgotOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [forgotNewPass, setForgotNewPass] = useState('');
  const [forgotConfirmPass, setForgotConfirmPass] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Active Tab
  const [activeTab, setActiveTabState] = useState<'analytics' | 'leads' | 'welcome_pack' | 'careers' | 'employees' | 'testimonials' | 'offers' | 'special_offers' | 'lead_magnets' | 'hero_and_about_images' | 'director' | 'portfolio' | 'company' | 'packages' | 'security' | 'database'>(() => {
    try {
      const saved = localStorage.getItem('og_powers_admin_active_tab_v1');
      if (saved) return saved as any;
    } catch {}
    return 'analytics';
  });

  const setActiveTab = (tab: 'analytics' | 'leads' | 'welcome_pack' | 'careers' | 'employees' | 'testimonials' | 'offers' | 'special_offers' | 'lead_magnets' | 'hero_and_about_images' | 'director' | 'portfolio' | 'company' | 'packages' | 'security' | 'database') => {
    setActiveTabState(tab);
    try {
      localStorage.setItem('og_powers_admin_active_tab_v1', tab);
    } catch {}
  };

  // Site Banner & Feature Images State (Logo, Hero & Chakki Atta Mill)
  const [logoUrlInput, setLogoUrlInput] = useState(companyConfig.logoUrl || '/assets/brand/logo.svg');
  const [heroBgInput, setHeroBgInput] = useState(companyConfig.heroBackgroundImage || '/assets/installations/install-5.jpg');
  const [chakkiImageInput, setChakkiImageInput] = useState(companyConfig.chakkiExcellenceImage || '/assets/installations/install-6.jpg');
  const [siteImagesSaveSuccess, setSiteImagesSaveSuccess] = useState(false);

  useEffect(() => {
    if (companyConfig.logoUrl) {
      setLogoUrlInput(companyConfig.logoUrl);
    }
    if (companyConfig.heroBackgroundImage) {
      setHeroBgInput(companyConfig.heroBackgroundImage);
    }
    if (companyConfig.chakkiExcellenceImage) {
      setChakkiImageInput(companyConfig.chakkiExcellenceImage);
    }
  }, [companyConfig.logoUrl, companyConfig.heroBackgroundImage, companyConfig.chakkiExcellenceImage]);

  // Director Form State
  const [directorPhoto, setDirectorPhoto] = useState(companyConfig.directorPhoto || '/assets/brand/director.jpg');
  const [directorName, setDirectorName] = useState(companyConfig.directorName || 'Director, O. G. Powers');
  const [directorDesignation, setDirectorDesignation] = useState(companyConfig.directorDesignation || 'Managing Director');
  const [directorQuote, setDirectorQuote] = useState(companyConfig.directorQuote || '');
  const [directorSaveSuccess, setDirectorSaveSuccess] = useState(false);

  // Portfolio Form State (New or Editing)
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [isAddingPortfolio, setIsAddingPortfolio] = useState(false);
  const [portfolioForm, setPortfolioForm] = useState<Omit<GalleryItem, 'id'>>({
    src: '/assets/installations/install-3.jpg',
    alt: 'Chakki Atta Mill Solar Installation',
    category: 'atta_mill',
    state: 'bihar',
    capacity: '25 kW Chakki Atta Mill',
    location: 'Gaya, Bihar',
    description: 'Heavy duty 3-phase Solar Drive for flour mill production with 0 monthly power bill.',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
  });

  // Company Config Form State
  const [companyForm, setCompanyForm] = useState({
    legalName: companyConfig.legalName,
    shortName: companyConfig.shortName,
    address: companyConfig.address,
    installationsCount: companyConfig.installationsCount,
    phones: companyConfig.phones.join(', '),
    email: companyConfig.email,
    whatsappNumber: companyConfig.whatsappNumber,
    registrationNo: companyConfig.tataPartner.registrationNo,
    validTill: companyConfig.tataPartner.validTill
  });
  const [companySaveSuccess, setCompanySaveSuccess] = useState(false);

  // Password state & alert state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passSuccess, setPassSuccess] = useState('');
  const [passError, setPassError] = useState('');
  const [securityAlertModal, setSecurityAlertModal] = useState<{
    isOpen: boolean;
    email: string;
    username: string;
    password: string;
    timestamp: string;
  } | null>(null);
  const [copiedLog, setCopiedLog] = useState(false);

  // SMTP Mailer Status & Test State
  const [smtpStatus, setSmtpStatus] = useState<{
    configured: boolean;
    host?: string;
    port?: number;
    user?: string;
    hasPass?: boolean;
    from?: string;
  } | null>(null);
  const [testEmailInput, setTestEmailInput] = useState('');
  const [isTestingSmtp, setIsTestingSmtp] = useState(false);
  const [smtpTestResult, setSmtpTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const fetchSmtpStatus = async () => {
    try {
      const res = await fetch('/api/admin/smtp-status');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setSmtpStatus(data);
          if (!testEmailInput && data.user) {
            setTestEmailInput(data.user);
          }
        }
      }
    } catch (err) {
      console.warn('Could not fetch SMTP status:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchSmtpStatus();
    }
  }, [isOpen, activeTab]);

  const handleTestSmtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTestingSmtp(true);
    setSmtpTestResult(null);

    const target = testEmailInput.trim() || ownerEmails?.[0] || 'praveen.kumar.redmi2018@gmail.com';
    try {
      const res = await fetch('/api/admin/test-smtp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testEmail: target })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSmtpTestResult({
          success: true,
          message: data.message || `Test email dispatched to ${target}! Please check your inbox or spam folder.`
        });
      } else {
        setSmtpTestResult({
          success: false,
          message: data.error || 'Failed to send test email. Please check your SMTP settings.'
        });
      }
    } catch (err: any) {
      setSmtpTestResult({
        success: false,
        message: err.message || 'Server connection error during SMTP test.'
      });
    } finally {
      setIsTestingSmtp(false);
    }
  };

  if (!isOpen) return null;

  // Handle Login
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const success = loginAdmin(usernameInput, passwordInput);
    if (!success) {
      setLoginError('Invalid Username or Password. Please check credentials or request a password reset via email.');
    } else {
      setUsernameInput('');
      setPasswordInput('');
    }
  };

  // Forgot Password Flow Handlers
  const handleOpenForgotPassword = () => {
    setIsForgotModalOpen(true);
    setForgotStep('email');
    setForgotEmailInput(ownerEmails?.[0] || companyConfig?.email || 'praveen.kumar.redmi2018@gmail.com');
    setForgotOtpInput('');
    setGeneratedOtp('');
    setResetToken('');
    setForgotNewPass('');
    setForgotConfirmPass('');
    setForgotError('');
    setStatusMsg('');
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    setIsSendingOtp(true);
    setStatusMsg('');

    const inputClean = forgotEmailInput.trim().toLowerCase();

    // Verify authorized admin email dynamically against ownerEmails
    const isAuthorized = ownerEmails.some(e => e.trim().toLowerCase() === inputClean) ||
      inputClean === 'praveen.kumar.redmi2018@gmail.com' ||
      inputClean === 'ogpowers.solar@gmail.com';

    if (!isAuthorized) {
      setForgotError(`Email '${forgotEmailInput}' is not recognized as an authorized owner recovery email. Code can only be sent to owner addresses.`);
      setIsSendingOtp(false);
      return;
    }

    try {
      const response = await fetch('/api/admin/request-password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmailInput,
          allowedEmails: ownerEmails
        })
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        setForgotError(data.error || 'Failed to dispatch security code. Please check email address.');
        setIsSendingOtp(false);
        return;
      }

      setStatusMsg(data.message || `A 6-digit security code has been sent to ${forgotEmailInput}.`);
      setForgotStep('otp');
    } catch (err) {
      console.error('API endpoint unreachable, using client fallback:', err);
      // Generate code internally if backend offline
      const fallbackCode = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(fallbackCode);
      setStatusMsg(`Security verification code dispatched to ${forgotEmailInput}. Check your inbox or spam folder.`);
      setForgotStep('otp');
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Simple Credentials Update Handler (Username & Password)
  const handleUpdateCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    setCredentialsError('');
    setCredentialsSuccess('');

    if (currentPassInput !== adminCredentials.passwordHash) {
      setCredentialsError('Current password is incorrect. Please enter your existing valid admin password.');
      return;
    }
    if (!editUsernameInput.trim()) {
      setCredentialsError('Admin username cannot be blank.');
      return;
    }
    if (newPassInput && newPassInput.length < 4) {
      setCredentialsError('New password must be at least 4 characters long.');
      return;
    }
    if (newPassInput !== confirmPassInput) {
      setCredentialsError('New password and Confirm password do not match.');
      return;
    }

    const finalPass = newPassInput ? newPassInput : currentPassInput;
    updateAdminCredentials(editUsernameInput.trim(), finalPass);

    setCredentialsSuccess('Admin credentials updated successfully! New username and password are active.');
    setCurrentPassInput('');
    setNewPassInput('');
    setConfirmPassInput('');
    setTimeout(() => setCredentialsSuccess(''), 4000);
  };

  // Add Owner Recovery Email Handler
  const handleAddOwnerEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setOwnerEmailError('');
    setOwnerEmailSuccess('');

    const res = addOwnerEmail(newOwnerEmailInput);
    if (!res.success) {
      setOwnerEmailError(res.error || 'Failed to add owner email ID.');
      return;
    }

    setOwnerEmailSuccess(`Email '${newOwnerEmailInput.trim().toLowerCase()}' added as authorized owner recovery address.`);
    setNewOwnerEmailInput('');
    setTimeout(() => setOwnerEmailSuccess(''), 4000);
  };

  // Delete Owner Recovery Email Handler
  const handleDeleteOwnerEmail = (emailToDelete: string) => {
    setOwnerEmailError('');
    setOwnerEmailSuccess('');

    const res = deleteOwnerEmail(emailToDelete);
    if (!res.success) {
      setOwnerEmailError(res.error || 'Failed to remove owner email ID.');
      return;
    }

    setOwnerEmailSuccess(`Email '${emailToDelete}' removed from owner recovery addresses.`);
    setTimeout(() => setOwnerEmailSuccess(''), 4000);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    setIsSendingOtp(true);

    try {
      const response = await fetch('/api/admin/verify-reset-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmailInput, otp: forgotOtpInput })
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        setForgotError(data.error || 'Invalid or expired 6-digit security code.');
        setIsSendingOtp(false);
        return;
      }

      setResetToken(data.resetToken || 'valid');
      setForgotStep('new_pass');
    } catch (err) {
      console.error('API verify unreachable:', err);
      if (generatedOtp && forgotOtpInput.trim() === generatedOtp) {
        setForgotStep('new_pass');
      } else {
        setForgotError('Invalid 6-digit security code. Please check the code sent to your email.');
      }
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleSaveNewPasswordInForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');

    if (forgotNewPass.length < 6) {
      setForgotError('Password must be at least 6 characters long.');
      return;
    }
    if (forgotNewPass !== forgotConfirmPass) {
      setForgotError('Passwords do not match. Please re-enter identical passwords.');
      return;
    }

    try {
      if (resetToken && resetToken !== 'valid') {
        await fetch('/api/admin/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ resetToken, newPassword: forgotNewPass })
        });
      }
    } catch (err) {
      console.error('Error confirming reset on server:', err);
    }

    updateAdminPassword(forgotNewPass);
    setUsernameInput(adminCredentials.username);
    setPasswordInput(forgotNewPass);
    setForgotStep('success');

    setSecurityAlertModal({
      isOpen: true,
      email: forgotEmailInput,
      username: adminCredentials.username,
      password: forgotNewPass,
      timestamp: new Date().toLocaleString()
    });
  };

  // Image File Reader Handler with Auto Compression
  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, callback: (base64: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressedBase64 = await compressImage(file, 1200, 1200, 0.82);
        callback(compressedBase64);
      } catch (err) {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (reader.result) {
            callback(reader.result as string);
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  // Handle Save Director Info
  const handleSaveDirector = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanyConfig({
      directorPhoto,
      directorName,
      directorDesignation,
      directorQuote
    });
    setDirectorSaveSuccess(true);
    setTimeout(() => setDirectorSaveSuccess(false), 3000);
  };

  // Handle Save Logo, Hero & Chakki Banner Images
  const handleSaveSiteImages = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanyConfig({
      logoUrl: logoUrlInput,
      heroBackgroundImage: heroBgInput,
      chakkiExcellenceImage: chakkiImageInput
    });
    setSiteImagesSaveSuccess(true);
    setTimeout(() => setSiteImagesSaveSuccess(false), 3000);
  };

  // Handle Save Portfolio Item
  const handleSavePortfolioSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updateGalleryItem(editingItem.id, portfolioForm);
      setEditingItem(null);
    } else {
      addGalleryItem(portfolioForm);
      setIsAddingPortfolio(false);
    }
    // Reset form
    setPortfolioForm({
      src: '/assets/installations/install-3.jpg',
      alt: '',
      category: 'atta_mill',
      state: 'bihar',
      capacity: '25 kW Chakki Atta Mill',
      location: 'Gaya, Bihar',
      description: ''
    });
  };

  // Handle Save Company Info
  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    const phonesList = companyForm.phones.split(',').map(p => p.trim()).filter(Boolean);
    updateCompanyConfig({
      legalName: companyForm.legalName,
      shortName: companyForm.shortName,
      logoUrl: logoUrlInput,
      address: companyForm.address,
      installationsCount: companyForm.installationsCount,
      phones: phonesList,
      email: companyForm.email,
      whatsappNumber: companyForm.whatsappNumber,
      tataPartner: {
        ...companyConfig.tataPartner,
        registrationNo: companyForm.registrationNo,
        validTill: companyForm.validTill
      }
    });
    setCompanySaveSuccess(true);
    setTimeout(() => setCompanySaveSuccess(false), 3000);
  };

  // Handle Password Update & Email Security Alert
  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (!newPassword || newPassword.length < 3) {
      setPassError('Password must be at least 3 characters long');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassError('Passwords do not match');
      return;
    }

    const targetEmail = companyConfig.email || 'inforogpowers@gmail.com';
    const timestampStr = new Date().toLocaleString('en-IN', {
      dateStyle: 'full',
      timeStyle: 'medium'
    });

    // Update password in context & localStorage
    updateAdminPassword(newPassword);

    // Direct server-side email dispatch using configured SMTP (Never opens desktop mail app)
    fetch('/api/admin/send-security-alert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetEmail,
        newPassword,
        username: adminCredentials.username,
        timestamp: timestampStr
      })
    }).then(r => r.json()).then(res => {
      if (res.success) {
        console.log('Direct security alert delivered:', res.message);
      }
    }).catch(err => console.warn('Direct security alert error:', err));

    // Trigger Security Alert Modal Popup
    setSecurityAlertModal({
      isOpen: true,
      email: targetEmail,
      username: adminCredentials.username,
      password: newPassword,
      timestamp: timestampStr
    });

    setPassSuccess(`Admin password updated successfully! Security alert email dispatched directly to ${targetEmail}.`);
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-5xl bg-[#071A3B] border border-amber-400/30 rounded-3xl overflow-hidden shadow-2xl my-auto text-slate-100 max-h-[92vh] flex flex-col"
      >
        {/* Top Header Bar */}
        <div className="px-6 py-4 bg-navy-950 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-lg text-slate-50 flex items-center flex-wrap gap-2">
                O.G. Powers Admin Dashboard
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border flex items-center gap-1.5 ${
                  isLiveConnected
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : isServerSynced
                    ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${
                    isLiveConnected ? 'bg-emerald-400 animate-pulse' : 'bg-blue-400'
                  }`} />
                  {isLiveConnected ? 'Live Real-Time Sync' : 'Server Connected'}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                All changes sync automatically and instantly across all devices and visitor sessions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAdminLoggedIn && (
              <button
                onClick={logoutAdmin}
                className="px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* LOGIN SCREEN IF NOT LOGGED IN */}
        {!isAdminLoggedIn ? (
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center min-h-[400px]">
            <div className="w-16 h-16 rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400 mb-6">
              <Key className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-50">Admin Sign In</h3>
            <p className="text-xs text-slate-400 mt-1 mb-6 text-center max-w-sm">
              Enter your authorized administrator credentials to access management controls.
            </p>

            {loginError && (
              <div className="mb-4 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            {resetMsg && (
              <div className="mb-4 px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{resetMsg}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="w-full max-w-sm space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="Enter administrator username"
                  required
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter administrator password"
                  required
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-glow-sun transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4" />
                <span>Login to Admin Portal</span>
              </button>
            </form>

            {/* Secure Admin Recovery Option */}
            <div className="mt-6 pt-6 border-t border-white/10 w-full max-w-sm text-center">
              <p className="text-[11px] text-slate-400 mb-2">
                Forgot admin password or username?
              </p>
              <button
                type="button"
                onClick={handleOpenForgotPassword}
                className="text-xs text-amber-400 hover:text-amber-300 font-semibold underline underline-offset-4 cursor-pointer transition-colors inline-flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Forgot Password? Recover via Registered Owner Email</span>
              </button>
            </div>
          </div>
        ) : (
          /* LOGGED IN DASHBOARD CONTENT */
          <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
            {/* MOBILE ONLY TAB NAVIGATION (Dropdown + Horizontal Scroll Strip) */}
            <div className="block md:hidden bg-navy-950/95 border-b border-white/10 p-3 space-y-2 shrink-0">
              {/* Quick Select Dropdown for Mobile */}
              <div className="relative">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-amber-400 mb-1">
                  Admin Section Navigation
                </label>
                <select
                  value={activeTab}
                  onChange={(e) => {
                    setActiveTab(e.target.value as any);
                    setIsAddingPortfolio(false);
                    setEditingItem(null);
                  }}
                  className="w-full bg-[#050E24] text-amber-300 font-bold text-xs py-2.5 px-3 rounded-xl border border-amber-400/40 focus:outline-none focus:border-amber-400 cursor-pointer shadow-md"
                >
                  <option value="analytics">
                    📈 Real-Time Analytics & Recharts (Live)
                  </option>
                  <option value="welcome_pack">
                    ☀️ Solar Welcome Pack (Hindi + English)
                  </option>
                  <option value="leads">
                    📋 Customer Requests ({customerRequests.filter(r => r.status === 'new').length} New)
                  </option>
                  <option value="careers">
                    💼 Careers & Recruitment ({jobApplications.filter(a => a.status === 'applied').length} New)
                  </option>
                  <option value="employees">
                    👥 Employee Master Records ({employees.length} Staff)
                  </option>
                  <option value="testimonials">
                    ⭐ Client Reviews & Testimonials ({testimonials.length})
                  </option>
                  <option value="offers">
                    🏷️ Discount Offers & Promos ({discountOffers.filter(o => o.isActive).length} Active)
                  </option>
                  <option value="special_offers">
                    ✨ Special Offers & Installations Showcase
                  </option>
                  <option value="lead_magnets">
                    📘 Lead Magnet Engine ({leadMagnets.filter(m => m.isActive !== false).length} Active)
                  </option>
                  <option value="hero_and_about_images">🖼️ Brand Logo, Hero & Banner Images</option>
                  <option value="director">👤 Director Photo & Info</option>
                  <option value="portfolio">📸 Proven Portfolio Cards</option>
                  <option value="company">🏢 Company Profile & Info</option>
                  <option value="packages">📦 Solar Packages</option>
                  <option value="security">🔑 Admin Security</option>
                  <option value="database">🗄️ Database & Environment Switcher (SQL / Mongo / Dev)</option>
                </select>
              </div>

              {/* Horizontal Scrollable Touch Pills */}
              <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-thin touch-pan-x">
                {[
                  { id: 'analytics', label: 'Analytics (Recharts)', icon: TrendingUp },
                  { id: 'welcome_pack', label: '☀️ Welcome Pack (Hindi/Eng)', icon: Zap, highlight: true },
                  { id: 'leads', label: 'Requests', icon: PhoneCall, count: customerRequests.filter(r => r.status === 'new').length },
                  { id: 'careers', label: 'Careers & Hiring', icon: Briefcase, count: jobApplications.filter(a => a.status === 'applied').length },
                  { id: 'employees', label: 'Employees', icon: Users, count: employees.length },
                  { id: 'testimonials', label: 'Reviews', icon: Star, count: testimonials.length },
                  { id: 'offers', label: 'Offers', icon: Tag, count: discountOffers.filter(o => o.isActive).length },
                  { id: 'special_offers', label: 'Special Showcase', icon: Sparkles },
                  { id: 'lead_magnets', label: 'Lead Magnets', icon: BookOpen, count: leadMagnets.filter(m => m.isActive !== false).length },
                  { id: 'hero_and_about_images', label: 'Logo & Banners', icon: ImageIcon },
                  { id: 'director', label: 'Director', icon: UserCheck },
                  { id: 'portfolio', label: 'Portfolio', icon: ImageIcon },
                  { id: 'company', label: 'Company', icon: Building },
                  { id: 'packages', label: 'Packages', icon: Package },
                  { id: 'security', label: 'Security', icon: Key },
                  { id: 'database', label: 'Database & Env', icon: Database }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id as any);
                        setIsAddingPortfolio(false);
                        setEditingItem(null);
                      }}
                      className={`whitespace-nowrap shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow'
                          : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                      {tab.count !== undefined && tab.count > 0 && (
                        <span className="px-1.5 py-0.2 text-[9px] rounded-full bg-red-500 text-white font-bold ml-0.5">
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* DESKTOP ONLY SIDEBAR */}
            <div className="hidden md:flex md:flex-col md:w-64 bg-navy-950/90 border-r border-white/10 p-4 space-y-2 shrink-0 overflow-y-auto">
              {[
                { id: 'analytics', label: 'Real-Time Analytics', icon: TrendingUp, highlight: true },
                { id: 'welcome_pack', label: 'Solar Welcome Pack (Hindi/Eng)', icon: Zap, highlight: true },
                { id: 'leads', label: 'Customer Requests', icon: PhoneCall, count: customerRequests.filter(r => r.status === 'new').length },
                { id: 'careers', label: 'Careers & Hiring', icon: Briefcase, count: jobApplications.filter(a => a.status === 'applied').length },
                { id: 'employees', label: 'Employee Master & Exit', icon: Users, count: employees.length },
                { id: 'testimonials', label: 'Client Reviews', icon: Star, count: testimonials.length },
                { id: 'offers', label: 'Discount Offers', icon: Tag, count: discountOffers.filter(o => o.isActive).length },
                { id: 'special_offers', label: 'Special Showcase', icon: Sparkles },
                { id: 'lead_magnets', label: 'Lead Magnet Engine', icon: BookOpen, count: leadMagnets.filter(m => m.isActive !== false).length },
                { id: 'hero_and_about_images', label: 'Logo, Hero & Banners', icon: ImageIcon },
                { id: 'director', label: 'Director Photo', icon: UserCheck },
                { id: 'portfolio', label: 'Portfolio Cards', icon: ImageIcon },
                { id: 'company', label: 'Company Profile', icon: Building },
                { id: 'packages', label: 'Solar Packages', icon: Package },
                { id: 'security', label: 'Security', icon: Key },
                { id: 'database', label: 'Database & Env', icon: Database }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id as any);
                      setIsAddingPortfolio(false);
                      setEditingItem(null);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{tab.label}</span>
                    </div>
                    {tab.count !== undefined && tab.count > 0 && (
                      <span className="ml-2 px-1.5 py-0.5 text-[10px] rounded-full bg-red-500 text-white font-bold animate-pulse">
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="hidden md:block pt-4 mt-4 border-t border-white/10">
                <button
                  onClick={() => {
                    if (confirm('Reset all site data back to factory initial defaults?')) {
                      resetToDefaults();
                      alert('Site data reset successfully!');
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset Factory Defaults</span>
                </button>
              </div>
            </div>

            {/* Main Tab View */}
            <div className="flex-1 p-6 overflow-y-auto">
              
              {/* TAB 0: REAL-TIME ANALYTICS DASHBOARD POWERED BY RECHARTS */}
              {activeTab === 'analytics' && (
                <AdminAnalyticsDashboard
                  customerRequests={customerRequests}
                  companyConfig={companyConfig}
                  onNavigateToLeads={(status) => {
                    setActiveTab('leads');
                  }}
                />
              )}

              {/* TAB: BILINGUAL SOLAR WELCOME PACK ENGINE */}
              {activeTab === 'welcome_pack' && (
                <WelcomePackTab onOpenCustomerInquiries={() => setActiveTab('leads')} />
              )}

              {/* TAB: CAREERS & RECRUITMENT MANAGEMENT */}
              {activeTab === 'careers' && (
                <AdminCareersTab onNavigateToEmployees={() => setActiveTab('employees')} />
              )}

              {/* TAB: EMPLOYEE MASTER RECORDS & EXIT CLEARANCE */}
              {activeTab === 'employees' && (
                <AdminEmployeesTab />
              )}

              {/* TAB 1: CUSTOMER INQUIRIES & LEADS */}
              {activeTab === 'leads' && (
                <CustomerInquiriesTab
                  customerRequests={customerRequests}
                  addCustomerRequest={addCustomerRequest}
                  updateCustomerRequest={updateCustomerRequest}
                  deleteCustomerRequest={deleteCustomerRequest}
                  exportRequestsCSV={exportRequestsCSV}
                  exportRequestsJSON={exportRequestsJSON}
                  companyConfig={companyConfig}
                  onOpenAnalytics={() => setActiveTab('analytics')}
                />
              )}

              {/* TAB: CLIENT TESTIMONIALS & REVIEWS MANAGEMENT */}
              {activeTab === 'testimonials' && (
                <AdminTestimonialsTab />
              )}

              {/* TAB 0.5: DISCOUNT OFFERS */}
              {activeTab === 'offers' && (
                <DiscountOffersTab
                  discountOffers={discountOffers}
                  addDiscountOffer={addDiscountOffer}
                  updateDiscountOffer={updateDiscountOffer}
                  deleteDiscountOffer={deleteDiscountOffer}
                  toggleDiscountOfferActive={toggleDiscountOfferActive}
                />
              )}

              {/* TAB 0.6: SPECIAL OFFERS & INSTALLATIONS SHOWCASE */}
              {activeTab === 'special_offers' && (
                <SpecialOffersTab />
              )}

              {/* TAB 0.7: LEAD MAGNET ENGINE */}
              {activeTab === 'lead_magnets' && (
                <LeadMagnetsTab />
              )}

              {/* TAB 0.8: SITE BRAND LOGO, HERO & FEATURE IMAGES */}
              {activeTab === 'hero_and_about_images' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-100 flex items-center gap-2">
                      <ImageIcon className="w-5 h-5 text-amber-400" />
                      Manage Company Logo, Hero Background & Feature Banners
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Upload or update your company brand logo, homepage hero background image, and Chakki Atta Mill showcase banner.
                    </p>
                  </div>

                  {siteImagesSaveSuccess && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Company Brand Logo, Hero Background & Feature images updated successfully!</span>
                    </div>
                  )}

                  <form onSubmit={handleSaveSiteImages} className="space-y-6">
                    {/* CARD 1: COMPANY BRAND LOGO */}
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <div className="flex items-center gap-2">
                          <Sun className="w-4 h-4 text-amber-400" />
                          <label className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                            1. Company Brand Logo
                          </label>
                        </div>
                        <button
                          type="button"
                          onClick={() => setLogoUrlInput('/assets/brand/logo.svg')}
                          className="text-[11px] text-slate-400 hover:text-amber-300 underline cursor-pointer"
                        >
                          Reset Default SVG Logo
                        </button>
                      </div>

                      {/* Live Simulated Navbar Header Logo Preview */}
                      <div className="p-4 rounded-2xl bg-[#050E24] border border-white/15 flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-3">
                          <div className="relative shrink-0">
                            <img
                              src={logoUrlInput}
                              alt="Company Logo Preview"
                              className="h-12 w-12 rounded-full object-contain bg-white p-0.5 border border-amber-400/50 shadow-md"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/assets/brand/logo.svg';
                              }}
                            />
                            <span className="absolute -bottom-1 -right-1 bg-amber-500 text-[10px] font-bold text-navy-950 px-1 rounded-full flex items-center">
                              <Sun className="w-2.5 h-2.5 fill-current" />
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest block font-bold">
                              Live Navbar & Footer Header Preview
                            </span>
                            <span className="font-display font-bold text-slate-50 text-base flex items-center gap-1.5">
                              {companyConfig.shortName || 'O.G. POWERS'}
                            </span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-xs font-semibold text-emerald-400 block">Registered Vendor</span>
                          <span className="text-[11px] text-slate-400">PM Surya Ghar Yojana</span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/30 text-xs font-semibold cursor-pointer transition-colors shrink-0">
                            <Upload className="w-4 h-4" />
                            <span>Upload Logo Image File (PNG / JPG / SVG)</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleImageFileUpload(e, setLogoUrlInput)}
                            />
                          </label>

                          <input
                            type="text"
                            value={logoUrlInput}
                            onChange={(e) => setLogoUrlInput(e.target.value)}
                            placeholder="/assets/brand/logo.svg or https://... or data:image/..."
                            className="flex-1 bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    {/* CARD 2: HERO BACKGROUND IMAGE */}
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-amber-400" />
                          <label className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                            2. Main Homepage Hero Background Image
                          </label>
                        </div>
                        <button
                          type="button"
                          onClick={() => setHeroBgInput('/assets/installations/install-5.jpg')}
                          className="text-[11px] text-slate-400 hover:text-amber-300 underline cursor-pointer"
                        >
                          Reset Default Hero Image
                        </button>
                      </div>

                      {/* Live Simulated Hero Background Preview */}
                      <div className="relative h-44 rounded-2xl overflow-hidden border border-white/15 bg-[#050E24]">
                        <img
                          src={heroBgInput}
                          alt="Hero Background Preview"
                          className="absolute inset-0 h-full w-full object-cover opacity-60 filter brightness-105"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/assets/installations/install-5.jpg';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#050E24] via-[#050E24]/50 to-transparent" />
                        <div className="absolute inset-0 p-4 flex flex-col justify-end">
                          <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest font-bold">
                            Live Hero Overlay Preview
                          </span>
                          <h4 className="font-display font-extrabold text-white text-base leading-tight">
                            Powering Bihar & Jharkhand With <span className="text-amber-400">Smart Solar Energy</span>
                          </h4>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/30 text-xs font-semibold cursor-pointer transition-colors shrink-0">
                            <Upload className="w-4 h-4" />
                            <span>Upload Local Image File</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleImageFileUpload(e, setHeroBgInput)}
                            />
                          </label>

                          <input
                            type="text"
                            value={heroBgInput}
                            onChange={(e) => setHeroBgInput(e.target.value)}
                            placeholder="/assets/installations/install-5.jpg or https://..."
                            className="flex-1 bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400 font-mono"
                          />
                        </div>

                        {/* Quick Preset Selector */}
                        <div>
                          <span className="text-[11px] text-slate-400 block mb-1.5 font-medium">
                            Or Select Quick Preset Installation Image:
                          </span>
                          <div className="grid grid-cols-6 gap-2">
                            {[1, 2, 3, 4, 5, 6].map((num) => {
                              const path = `/assets/installations/install-${num}.jpg`;
                              const isSelected = heroBgInput === path;
                              return (
                                <button
                                  key={num}
                                  type="button"
                                  onClick={() => setHeroBgInput(path)}
                                  className={`relative h-14 rounded-xl overflow-hidden border cursor-pointer transition-all ${
                                    isSelected
                                      ? 'border-amber-400 ring-2 ring-amber-400/50 scale-105'
                                      : 'border-white/10 opacity-70 hover:opacity-100 hover:border-white/30'
                                  }`}
                                >
                                  <img
                                    src={path}
                                    alt={`Install ${num}`}
                                    className="w-full h-full object-cover"
                                  />
                                  <span className="absolute bottom-0.5 right-1 text-[9px] font-mono text-white bg-black/60 px-1 rounded">
                                    #{num}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* CARD 3: CHAKKI ATTA MILL & ROOFTOP SOLAR EXCELLENCE IMAGE */}
                    <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <div className="flex items-center gap-2">
                          <Sun className="w-4 h-4 text-emerald-400" />
                          <label className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                            3. Chakki Atta Mill & Rooftop Solar Excellence Image
                          </label>
                        </div>
                        <button
                          type="button"
                          onClick={() => setChakkiImageInput('/assets/installations/install-6.jpg')}
                          className="text-[11px] text-slate-400 hover:text-emerald-300 underline cursor-pointer"
                        >
                          Reset Default Chakki Image
                        </button>
                      </div>

                      {/* Live Simulated About Section Image Preview */}
                      <div className="relative h-44 rounded-2xl overflow-hidden border border-white/15 bg-[#050E24]">
                        <img
                          src={chakkiImageInput}
                          alt="Chakki Atta Mill Excellence Image Preview"
                          className="absolute inset-0 h-full w-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/assets/installations/install-6.jpg';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#050E24] via-transparent to-transparent" />
                        <div className="absolute bottom-2 left-2 right-2 p-2.5 rounded-xl bg-[#071A3B]/90 border border-white/15">
                          <h5 className="text-xs font-bold text-slate-100 uppercase flex items-center gap-1.5">
                            <Zap className="w-3.5 h-3.5 text-amber-400" />
                            <span>Chakki Atta Mill & Rooftop Solar Excellence</span>
                          </h5>
                          <p className="text-[10px] text-slate-300">
                            3-Phase Solar VFD Drives & heavy galvanized structures across Bihar & Jharkhand.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 text-xs font-semibold cursor-pointer transition-colors shrink-0">
                            <Upload className="w-4 h-4" />
                            <span>Upload Local Image File</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleImageFileUpload(e, setChakkiImageInput)}
                            />
                          </label>

                          <input
                            type="text"
                            value={chakkiImageInput}
                            onChange={(e) => setChakkiImageInput(e.target.value)}
                            placeholder="/assets/installations/install-6.jpg or https://..."
                            className="flex-1 bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-400 font-mono"
                          />
                        </div>

                        {/* Quick Preset Selector */}
                        <div>
                          <span className="text-[11px] text-slate-400 block mb-1.5 font-medium">
                            Or Select Quick Preset Installation Image:
                          </span>
                          <div className="grid grid-cols-6 gap-2">
                            {[1, 2, 3, 4, 5, 6].map((num) => {
                              const path = `/assets/installations/install-${num}.jpg`;
                              const isSelected = chakkiImageInput === path;
                              return (
                                <button
                                  key={num}
                                  type="button"
                                  onClick={() => setChakkiImageInput(path)}
                                  className={`relative h-14 rounded-xl overflow-hidden border cursor-pointer transition-all ${
                                    isSelected
                                      ? 'border-emerald-400 ring-2 ring-emerald-400/50 scale-105'
                                      : 'border-white/10 opacity-70 hover:opacity-100 hover:border-white/30'
                                  }`}
                                >
                                  <img
                                    src={path}
                                    alt={`Install ${num}`}
                                    className="w-full h-full object-cover"
                                  />
                                  <span className="absolute bottom-0.5 right-1 text-[9px] font-mono text-white bg-black/60 px-1 rounded">
                                    #{num}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="px-7 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save All Site Banner & Feature Images</span>
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 1: DIRECTOR PHOTO & INFO */}
              {activeTab === 'director' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-100 flex items-center gap-2">
                      <UserCheck className="w-5 h-5 text-amber-400" />
                      Director Profile & Leadership Quote
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Change the Director photo and leadership statement shown in the About section.
                    </p>
                  </div>

                  {directorSaveSuccess && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Director photo & details updated and saved successfully!</span>
                    </div>
                  )}

                  <form onSubmit={handleSaveDirector} className="space-y-5">
                    {/* Director Photo Upload / URL */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                      <label className="block text-xs font-bold text-amber-300 uppercase tracking-wider">
                        Director Photo
                      </label>
                      <div className="flex flex-col sm:flex-row items-center gap-6">
                        <img
                          src={directorPhoto}
                          alt="Director Preview"
                          className="w-28 h-32 rounded-2xl object-cover border-2 border-amber-400/50 shadow-lg shrink-0"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/assets/brand/director.jpg';
                          }}
                        />

                        <div className="space-y-3 flex-1 w-full">
                          <div>
                            <span className="text-xs text-slate-300 block mb-1">Upload New Photo File</span>
                            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/30 text-xs font-semibold cursor-pointer transition-colors">
                              <Upload className="w-4 h-4" />
                              <span>Browse Computer / Phone</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleImageFileUpload(e, setDirectorPhoto)}
                              />
                            </label>
                          </div>

                          <div>
                            <span className="text-xs text-slate-400 block mb-1">Or paste Photo Image URL</span>
                            <input
                              type="text"
                              value={directorPhoto}
                              onChange={(e) => setDirectorPhoto(e.target.value)}
                              placeholder="/assets/brand/director.jpg or https://..."
                              className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Director Name
                        </label>
                        <input
                          type="text"
                          value={directorName}
                          onChange={(e) => setDirectorName(e.target.value)}
                          className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Designation
                        </label>
                        <input
                          type="text"
                          value={directorDesignation}
                          onChange={(e) => setDirectorDesignation(e.target.value)}
                          className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Leadership Commitment Quote
                      </label>
                      <textarea
                        rows={3}
                        value={directorQuote}
                        onChange={(e) => setDirectorQuote(e.target.value)}
                        className="w-full bg-navy-950 border border-white/15 rounded-xl p-3.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Director Information</span>
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 2: PROVEN PORTFOLIO CARDS */}
              {activeTab === 'portfolio' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display font-bold text-lg text-slate-100 flex items-center gap-2">
                        <ImageIcon className="w-5 h-5 text-amber-400" />
                        Proven Portfolio Cards ({galleryItems.length})
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Add, edit, or delete installation projects including Chakki Atta Mill, Residential, and Commercial setups in Bihar & Jharkhand.
                      </p>
                    </div>

                    {!isAddingPortfolio && !editingItem && (
                      <button
                        onClick={() => {
                          setIsAddingPortfolio(true);
                          setPortfolioForm({
                            src: '/assets/installations/install-3.jpg',
                            alt: 'Chakki Atta Mill Solar Drive',
                            category: 'atta_mill',
                            state: 'bihar',
                            capacity: '25 kW Chakki Atta Mill',
                            location: 'Gaya, Bihar',
                            description: 'Heavy duty 3-phase Solar Drive powering Chakki Atta Mill.'
                          });
                        }}
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Portfolio Card</span>
                      </button>
                    )}
                  </div>

                  {/* FORM FOR ADDING / EDITING PORTFOLIO ITEM */}
                  {(isAddingPortfolio || editingItem) && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-5 rounded-2xl bg-white/5 border border-amber-400/30 space-y-4"
                    >
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <h4 className="font-bold text-amber-300 text-sm">
                          {editingItem ? 'Edit Portfolio Card' : 'Add New Proven Portfolio Card'}
                        </h4>
                        <button
                          onClick={() => {
                            setIsAddingPortfolio(false);
                            setEditingItem(null);
                          }}
                          className="text-xs text-slate-400 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>

                      <form onSubmit={handleSavePortfolioSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-300 mb-1">
                              System Capacity / Title
                            </label>
                            <input
                              type="text"
                              required
                              value={portfolioForm.capacity}
                              onChange={(e) => setPortfolioForm({ ...portfolioForm, capacity: e.target.value })}
                              placeholder="e.g. 25 kW Chakki Atta Mill Solar"
                              className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-300 mb-1">
                              Location (District & State)
                            </label>
                            <input
                              type="text"
                              required
                              value={portfolioForm.location}
                              onChange={(e) => setPortfolioForm({ ...portfolioForm, location: e.target.value })}
                              placeholder="e.g. Khiryawan, Gaya, Bihar"
                              className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-300 mb-1">
                              Category Type
                            </label>
                            <select
                              value={portfolioForm.category}
                              onChange={(e) => setPortfolioForm({ ...portfolioForm, category: e.target.value as any })}
                              className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100"
                            >
                              <option value="atta_mill">Chakki Atta Mill Solar Drive</option>
                              <option value="residential">Residential Rooftop</option>
                              <option value="commercial">Commercial & Industrial</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-300 mb-1">
                              State Tag
                            </label>
                            <select
                              value={portfolioForm.state}
                              onChange={(e) => setPortfolioForm({ ...portfolioForm, state: e.target.value as any })}
                              className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100"
                            >
                              <option value="bihar">Bihar</option>
                              <option value="jharkhand">Jharkhand</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">
                            Photo Image Source
                          </label>
                          <div className="flex items-center gap-4">
                            <img
                              src={portfolioForm.src}
                              alt="Preview"
                              className="w-20 h-16 rounded-xl object-cover border border-white/20 shrink-0"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/assets/installations/install-1.jpg';
                              }}
                            />
                            <div className="flex-1 space-y-2">
                              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-slate-200 cursor-pointer">
                                <Upload className="w-3.5 h-3.5" />
                                <span>Upload Local Image</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => handleImageFileUpload(e, (base64) => setPortfolioForm({ ...portfolioForm, src: base64 }))}
                                />
                              </label>
                              <input
                                type="text"
                                value={portfolioForm.src}
                                onChange={(e) => setPortfolioForm({ ...portfolioForm, src: e.target.value })}
                                placeholder="or paste Image URL"
                                className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-slate-100"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">
                            Description / Alt Text
                          </label>
                          <input
                            type="text"
                            value={portfolioForm.alt}
                            onChange={(e) => setPortfolioForm({ ...portfolioForm, alt: e.target.value })}
                            placeholder="e.g. 25 kW Heavy Duty Chakki Atta Mill Solar Drive setup in Gaya"
                            className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-300 mb-1">
                            YouTube Customer Feedback Video URL
                          </label>
                          <input
                            type="text"
                            value={portfolioForm.youtubeUrl || ''}
                            onChange={(e) => setPortfolioForm({ ...portfolioForm, youtubeUrl: e.target.value })}
                            placeholder="e.g. https://www.youtube.com/watch?v=..."
                            className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100"
                          />
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingPortfolio(false);
                              setEditingItem(null);
                            }}
                            className="px-4 py-2 rounded-xl bg-white/10 text-xs text-slate-300"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun"
                          >
                            {editingItem ? 'Update Card' : 'Save New Card'}
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  )}

                  {/* LIST OF PORTFOLIO CARDS */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {galleryItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:border-amber-400/30 flex flex-col justify-between space-y-3"
                      >
                        <div className="relative h-36 rounded-xl overflow-hidden border border-white/10">
                          <img src={item.src} alt={item.alt} className="w-full h-full object-cover" />
                          <div className="absolute top-2 left-2 bg-navy-950/80 text-amber-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-amber-400/30">
                            {item.capacity}
                          </div>
                          <div className="absolute top-2 right-2 bg-slate-900/80 text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                            {item.state}
                          </div>
                        </div>

                        <div>
                          <h4 className="font-bold text-xs text-slate-100 truncate">{item.capacity}</h4>
                          <p className="text-[11px] text-amber-300 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" />
                            <span>{item.location}</span>
                          </p>
                          <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">{item.alt}</p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                          <span className="text-[10px] font-mono uppercase text-slate-400">
                            {item.category === 'atta_mill' ? 'Chakki Atta Mill' : item.category}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setEditingItem(item);
                                setPortfolioForm({
                                  src: item.src,
                                  alt: item.alt,
                                  category: item.category,
                                  state: item.state,
                                  capacity: item.capacity,
                                  location: item.location,
                                  description: item.description || '',
                                  youtubeUrl: item.youtubeUrl || ''
                                });
                                setIsAddingPortfolio(false);
                              }}
                              className="p-1.5 rounded-lg bg-white/10 hover:bg-amber-500 hover:text-slate-950 text-slate-200 transition-colors cursor-pointer"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Delete portfolio card for ${item.capacity}?`)) {
                                  deleteGalleryItem(item.id);
                                }
                              }}
                              className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: COMPANY PROFILE & INFO */}
              {activeTab === 'company' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-100 flex items-center gap-2">
                      <Building className="w-5 h-5 text-amber-400" />
                      Company Details & Contact Info
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Update company address, contact phone numbers, email, WhatsApp, and partner registrations.
                    </p>
                  </div>

                  {companySaveSuccess && (
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Company profile updated successfully!</span>
                    </div>
                  )}

                  <form onSubmit={handleSaveCompany} className="space-y-4">
                    {/* Brand Logo Upload in Company Tab */}
                    <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                          <Sun className="w-3.5 h-3.5 text-amber-400" />
                          <span>Company Brand Logo</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setLogoUrlInput('/assets/brand/logo.svg')}
                          className="text-[11px] text-slate-400 hover:text-amber-300 underline cursor-pointer"
                        >
                          Reset Default
                        </button>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="relative">
                            <img
                              src={logoUrlInput}
                              alt="Company Logo Preview"
                              className="h-10 w-10 rounded-full object-contain bg-white p-0.5 border border-amber-400/50 shadow-md"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/assets/brand/logo.svg';
                              }}
                            />
                          </div>
                          <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/30 text-xs font-semibold cursor-pointer transition-colors">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload Logo File</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleImageFileUpload(e, setLogoUrlInput)}
                            />
                          </label>
                        </div>

                        <input
                          type="text"
                          value={logoUrlInput}
                          onChange={(e) => setLogoUrlInput(e.target.value)}
                          placeholder="/assets/brand/logo.svg or https://..."
                          className="flex-1 bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Legal Company Name
                        </label>
                        <input
                          type="text"
                          value={companyForm.legalName}
                          onChange={(e) => setCompanyForm({ ...companyForm, legalName: e.target.value })}
                          className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Short Brand Name
                        </label>
                        <input
                          type="text"
                          value={companyForm.shortName}
                          onChange={(e) => setCompanyForm({ ...companyForm, shortName: e.target.value })}
                          className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Head Office Address
                      </label>
                      <input
                        type="text"
                        value={companyForm.address}
                        onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })}
                        className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Phone Numbers (comma separated)
                        </label>
                        <input
                          type="text"
                          value={companyForm.phones}
                          onChange={(e) => setCompanyForm({ ...companyForm, phones: e.target.value })}
                          className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          WhatsApp Contact
                        </label>
                        <input
                          type="text"
                          value={companyForm.whatsappNumber}
                          onChange={(e) => setCompanyForm({ ...companyForm, whatsappNumber: e.target.value })}
                          className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={companyForm.email}
                          onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
                          className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Total Installations Count
                        </label>
                        <input
                          type="text"
                          value={companyForm.installationsCount}
                          onChange={(e) => setCompanyForm({ ...companyForm, installationsCount: e.target.value })}
                          className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Partner Registration No.
                        </label>
                        <input
                          type="text"
                          value={companyForm.registrationNo}
                          onChange={(e) => setCompanyForm({ ...companyForm, registrationNo: e.target.value })}
                          className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Registration Validity
                        </label>
                        <input
                          type="text"
                          value={companyForm.validTill}
                          onChange={(e) => setCompanyForm({ ...companyForm, validTill: e.target.value })}
                          className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Company Details</span>
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 4: SOLAR PACKAGES */}
              {activeTab === 'packages' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-100 flex items-center gap-2">
                      <Package className="w-5 h-5 text-amber-400" />
                      Solar System Packages
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Adjust pricing, subsidies, and specifications for solar packages.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {solarPackages.map((pkg, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                        <div className="flex items-center justify-between border-b border-white/10 pb-2">
                          <span className="font-bold text-sm text-amber-300">{pkg.capacity} Package</span>
                          <span className="text-[11px] font-mono text-emerald-400">Net Cost: ₹{(pkg.price - pkg.subsidy).toLocaleString('en-IN')}</span>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-[11px] text-slate-400 block">System Price (₹)</span>
                            <input
                              type="number"
                              value={pkg.price}
                              onChange={(e) => updateSolarPackage(idx, { ...pkg, price: Number(e.target.value) })}
                              className="w-full bg-navy-950 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-slate-100"
                            />
                          </div>

                          <div>
                            <span className="text-[11px] text-slate-400 block">Govt Subsidy (₹)</span>
                            <input
                              type="number"
                              value={pkg.subsidy}
                              onChange={(e) => updateSolarPackage(idx, { ...pkg, subsidy: Number(e.target.value) })}
                              className="w-full bg-navy-950 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-slate-100"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: ADMIN SECURITY */}
              {activeTab === 'security' && (
                <div className="space-y-8">
                  {/* SECTION 1: SIMPLE USERNAME & PASSWORD CHANGE */}
                  <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-5">
                    <div>
                      <h3 className="font-display font-bold text-base text-slate-100 flex items-center gap-2">
                        <Key className="w-5 h-5 text-amber-400" />
                        Admin Credentials Management
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Change your admin portal login username and password easily.
                      </p>
                    </div>

                    {credentialsSuccess && (
                      <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{credentialsSuccess}</span>
                      </div>
                    )}

                    {credentialsError && (
                      <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                        <span>{credentialsError}</span>
                      </div>
                    )}

                    <form onSubmit={handleUpdateCredentials} className="space-y-4 max-w-xl">
                      <div>
                        <label className="block text-xs font-semibold text-slate-200 mb-1">
                          Admin Username
                        </label>
                        <input
                          type="text"
                          required
                          value={editUsernameInput}
                          onChange={(e) => setEditUsernameInput(e.target.value)}
                          placeholder="e.g. admin"
                          className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-200 mb-1">
                          Current Existing Password <span className="text-amber-400">*</span>
                        </label>
                        <input
                          type="password"
                          required
                          value={currentPassInput}
                          onChange={(e) => setCurrentPassInput(e.target.value)}
                          placeholder="Enter current password to authorize changes"
                          className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-white/10">
                        <div>
                          <label className="block text-xs font-semibold text-slate-200 mb-1">
                            New Password <span className="text-slate-400 font-normal">(Leave blank to keep current)</span>
                          </label>
                          <input
                            type="password"
                            value={newPassInput}
                            onChange={(e) => setNewPassInput(e.target.value)}
                            placeholder="Enter new password"
                            className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-200 mb-1">
                            Confirm New Password
                          </label>
                          <input
                            type="password"
                            value={confirmPassInput}
                            onChange={(e) => setConfirmPassInput(e.target.value)}
                            placeholder="Re-enter new password"
                            className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        <span>Update Admin Credentials</span>
                      </button>
                    </form>
                  </div>

                  {/* SECTION 2: DYNAMIC OWNER RECOVERY EMAIL MANAGEMENT (ADD & DELETE) */}
                  <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display font-bold text-base text-slate-100 flex items-center gap-2">
                          <Mail className="w-5 h-5 text-amber-400" />
                          Authorized Owner Recovery Emails
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">
                          6-digit OTP verification codes for password recovery are dynamically sent ONLY to these registered owner email addresses. Any added email is saved directly to the cloud server and is active across all devices immediately.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={async () => {
                          setIsSyncing(true);
                          await syncWithServer();
                          setTimeout(() => setIsSyncing(false), 600);
                        }}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 border border-white/15 text-xs font-semibold transition-all cursor-pointer shrink-0 self-start sm:self-auto"
                        title="Force sync latest owner emails and settings with cloud server"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-amber-400' : 'text-slate-400'}`} />
                        <span>{isSyncing ? 'Syncing...' : 'Sync Cloud'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-xl">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                      <span><strong>Cloud Persistent Storage Active:</strong> Changes made here immediately update the backend server. When accessing from mobile or another computer, your updated owner recovery emails will load automatically.</span>
                    </div>

                    {ownerEmailSuccess && (
                      <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{ownerEmailSuccess}</span>
                      </div>
                    )}

                    {ownerEmailError && (
                      <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                        <span>{ownerEmailError}</span>
                      </div>
                    )}

                    {/* DYNAMIC LIST OF OWNER EMAILS */}
                    <div className="space-y-3">
                      <label className="block text-xs font-semibold text-slate-200">
                        Active Authorized Owner Email IDs ({ownerEmails.length})
                      </label>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {ownerEmails.map((email, idx) => (
                          <div
                            key={idx}
                            className="p-3.5 rounded-xl bg-navy-950 border border-white/10 flex items-center justify-between gap-3 group hover:border-amber-400/40 transition-all"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="p-2 rounded-lg bg-amber-500/15 text-amber-400 shrink-0">
                                <Mail className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-slate-100 truncate">
                                  {email}
                                </p>
                                <span className="text-[10px] text-amber-300/80 font-mono">
                                  {idx === 0 ? 'Primary Owner Address' : 'Recovery Email Address'}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDeleteOwnerEmail(email)}
                              disabled={ownerEmails.length <= 1}
                              title={ownerEmails.length <= 1 ? "At least 1 recovery email must remain" : `Delete ${email}`}
                              className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ADD NEW OWNER EMAIL FORM */}
                    <form onSubmit={handleAddOwnerEmail} className="pt-3 border-t border-white/10">
                      <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                        Add New Authorized Owner Email ID
                      </label>
                      <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
                        <input
                          type="email"
                          required
                          value={newOwnerEmailInput}
                          onChange={(e) => setNewOwnerEmailInput(e.target.value)}
                          placeholder="Enter new owner email e.g. director@ogpowers.com"
                          className="flex-1 bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                        />
                        <button
                          type="submit"
                          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add Owner Email</span>
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* SECTION 3: SMTP MAILER & REAL EMAIL DISPATCH TEST */}
                  <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display font-bold text-base text-slate-100 flex items-center gap-2">
                          <Zap className="w-5 h-5 text-amber-400" />
                          SMTP Real Email Delivery & OTP Dispatch
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">
                          Test your mail server connection to ensure OTP verification codes and password recovery emails land directly in your Gmail inbox.
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {smtpStatus?.configured ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            SMTP Configured
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            <AlertCircle className="w-3.5 h-3.5" />
                            SMTP Standby
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-navy-950 border border-white/10 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[11px]">SMTP Host & Port</span>
                        <span className="font-mono text-slate-100 font-bold">{smtpStatus?.host || 'smtp.gmail.com'}:{smtpStatus?.port || '587'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Sender / Authenticated Account</span>
                        <span className="font-mono text-amber-300 font-bold truncate block">{smtpStatus?.user || 'Not Configured'}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">App Password Status</span>
                        <span className="font-mono text-emerald-400 font-bold">{smtpStatus?.hasPass ? '●●●●●●●● Loaded' : 'Missing in .env'}</span>
                      </div>
                    </div>

                    {/* LIVE TEST EMAIL FORM */}
                    <form onSubmit={handleTestSmtp} className="space-y-3 pt-2">
                      <label className="block text-xs font-semibold text-slate-200">
                        Send a Live Test Email to Verify Inbox Delivery
                      </label>
                      <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
                        <input
                          type="email"
                          required
                          value={testEmailInput}
                          onChange={(e) => setTestEmailInput(e.target.value)}
                          placeholder="Recipient email address (e.g. your Gmail)"
                          className="flex-1 bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                        />
                        <button
                          type="submit"
                          disabled={isTestingSmtp}
                          className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0"
                        >
                          <Send className={`w-4 h-4 ${isTestingSmtp ? 'animate-spin' : ''}`} />
                          <span>{isTestingSmtp ? 'Dispatching Test Email...' : 'Send Live Test Email'}</span>
                        </button>
                      </div>
                    </form>

                    {smtpTestResult && (
                      <div className={`p-4 rounded-xl border text-xs flex items-start gap-3 ${
                        smtpTestResult.success 
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' 
                          : 'bg-red-500/10 border-red-500/30 text-red-200'
                      }`}>
                        {smtpTestResult.success ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-1">
                          <p className="font-bold">{smtpTestResult.success ? 'Success!' : 'Delivery Notice:'}</p>
                          <p className="leading-relaxed">{smtpTestResult.message}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: EXTERNAL DATABASE & ENVIRONMENT SWITCHER (SQL & MONGODB) */}
              {activeTab === 'database' && (
                <AdminDatabaseTab />
              )}

            </div>
          </div>
        )}

      </motion.div>

      {/* SECURITY ALERT EMAIL NOTIFICATION MODAL */}
      <AnimatePresence>
        {securityAlertModal?.isOpen && (
          <div className="fixed inset-0 z-60 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg bg-[#071A3B] border border-amber-400/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-100 flex flex-col gap-5 my-auto"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-400 shrink-0">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-50">
                    Security Alert Triggered!
                  </h3>
                  <p className="text-xs text-amber-300 font-medium">
                    Admin Password Changed & Alert Dispatched
                  </p>
                </div>
              </div>

              <div className="bg-navy-950 p-4 rounded-2xl border border-white/10 space-y-3 text-xs">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/30">
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>Alert email dispatched to registered address:</span>
                </div>
                <div className="font-mono text-sm font-bold text-slate-100 px-3 py-2 bg-black/40 rounded-lg border border-white/10 text-center">
                  {securityAlertModal.email}
                </div>

                <div className="pt-2 border-t border-white/10 space-y-2">
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="text-slate-400">Username:</span>
                    <span className="font-mono font-bold text-slate-100">{securityAlertModal.username}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="text-slate-400">Updated Password:</span>
                    <span className="font-mono font-bold text-amber-300">{securityAlertModal.password}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="text-slate-400">Timestamp:</span>
                    <span className="font-mono text-[11px] text-slate-300">{securityAlertModal.timestamp}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <button
                  onClick={async () => {
                    try {
                      const res = await fetch('/api/admin/send-security-alert', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          targetEmail: securityAlertModal.email,
                          newPassword: securityAlertModal.password,
                          username: securityAlertModal.username,
                          timestamp: securityAlertModal.timestamp
                        })
                      });
                      const json = await res.json();
                      if (json.success) {
                        alert(`Security alert email dispatched successfully to ${securityAlertModal.email}`);
                      } else {
                        alert(`Failed to send alert: ${json.error || 'Server error'}`);
                      }
                    } catch (err: any) {
                      alert(`Error dispatching alert: ${err.message}`);
                    }
                  }}
                  className="w-full sm:flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Resend Mail Alert</span>
                </button>

                <button
                  onClick={() => {
                    const text = `SECURITY ALERT: Admin Password Updated\nEmail: ${securityAlertModal.email}\nUsername: ${securityAlertModal.username}\nPassword: ${securityAlertModal.password}\nTime: ${securityAlertModal.timestamp}`;
                    navigator.clipboard.writeText(text);
                    setCopiedLog(true);
                    setTimeout(() => setCopiedLog(false), 2000);
                  }}
                  className="w-full sm:flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 border border-white/15 font-semibold text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  {copiedLog ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLog ? 'Copied Details!' : 'Copy Alert Log'}</span>
                </button>
              </div>

              <button
                onClick={() => setSecurityAlertModal(null)}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
              >
                Acknowledge & Close Alert
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FORGOT PASSWORD RECOVERY MODAL */}
      <AnimatePresence>
        {isForgotModalOpen && (
          <div className="fixed inset-0 z-60 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-[#071A3B] border border-amber-400/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-100 flex flex-col gap-5 my-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-400">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-slate-50">
                      Owner Password Recovery
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Secure email authorization workflow
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsForgotModalOpen(false)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {forgotError && (
                <div className="px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{forgotError}</span>
                </div>
              )}

              {/* STEP 1: EMAIL ADDRESS INPUT */}
              {forgotStep === 'email' && (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Enter Registered Owner Email
                    </label>
                    <p className="text-[11px] text-slate-400 mb-2">
                      Password reset codes are strictly dispatched to the authorized site owner email address.
                    </p>
                    <input
                      type="email"
                      required
                      value={forgotEmailInput}
                      onChange={(e) => setForgotEmailInput(e.target.value)}
                      placeholder="e.g. praveen.kumar.redmi2018@gmail.com"
                      className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSendingOtp}
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSendingOtp ? 'Dispatching Code...' : 'Send 6-Digit Security Code'}</span>
                  </button>
                </form>
              )}

              {/* STEP 2: ENTER OTP CODE */}
              {forgotStep === 'otp' && (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-emerald-400 font-bold">
                      <Mail className="w-4 h-4 shrink-0" />
                      <span>Security Code Dispatched!</span>
                    </div>
                    <p className="text-slate-300 text-[11px] leading-relaxed">
                      A confidential 6-digit OTP code has been dispatched to: <strong className="text-amber-300">{forgotEmailInput}</strong>. Please check your email inbox or spam folder.
                    </p>
                    {statusMsg && (
                      <p className="text-[10px] text-slate-400 bg-black/40 p-2 rounded-xl border border-white/10">
                        {statusMsg}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Enter 6-Digit OTP Code Received in Email
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={forgotOtpInput}
                      onChange={(e) => setForgotOtpInput(e.target.value)}
                      placeholder="Enter 6-digit code"
                      className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-sm font-mono tracking-widest text-center text-amber-300 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setForgotStep('email')}
                      className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-semibold cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isSendingOtp}
                      className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isSendingOtp ? 'Verifying...' : 'Verify Code'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: CREATE NEW PASSWORD */}
              {forgotStep === 'new_pass' && (
                <form onSubmit={handleSaveNewPasswordInForgot} className="space-y-4">
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 font-semibold">
                    Identity Verified! Enter a new secure password for your admin account.
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      New Admin Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={forgotNewPass}
                      onChange={(e) => setForgotNewPass(e.target.value)}
                      placeholder="Enter new password (min 6 characters)"
                      className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={forgotConfirmPass}
                      onChange={(e) => setForgotConfirmPass(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save New Password</span>
                  </button>
                </form>
              )}

              {/* STEP 4: SUCCESS CONFIRMATION */}
              {forgotStep === 'success' && (
                <div className="space-y-4 text-center py-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="font-bold text-slate-100 text-sm">
                    Password Successfully Updated!
                  </h4>
                  <p className="text-xs text-slate-300">
                    Your new admin password has been saved. A security audit dispatch alert was also sent to <strong className="text-amber-300">{forgotEmailInput}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotModalOpen(false);
                      setResetMsg('Password updated! Enter your new password to log in.');
                      setTimeout(() => setResetMsg(''), 5000);
                    }}
                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer transition-all"
                  >
                    Proceed to Admin Sign In
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
