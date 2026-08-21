import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Phone, Mail, MessageCircle, Download, Search, Filter, Calendar, 
  Clock, Plus, Trash2, Edit, Save, CheckCircle2, AlertCircle, 
  FileSpreadsheet, FileJson, User, MapPin, Zap, X, PhoneCall, Send, ArrowUpRight,
  Settings2, Eye, RefreshCw, Sparkles, Check, TrendingUp, Bell, Volume2, VolumeX,
  Share2, Radio, Smartphone, ExternalLink, Globe, Layers, Youtube, Facebook, ShieldCheck
} from 'lucide-react';
import { CustomerRequest, CompanyConfig } from '../types';
import { useSiteContext } from '../context/SiteContext';
import { playNotificationChime, formatLeadWhatsAppMessage, createWhatsAppLeadUrl } from '../utils/notificationSound';

interface CustomerInquiriesTabProps {
  customerRequests: CustomerRequest[];
  addCustomerRequest: (req: Omit<CustomerRequest, 'id' | 'createdAt' | 'status'> & Partial<CustomerRequest>) => CustomerRequest;
  updateCustomerRequest: (id: string, updated: Partial<CustomerRequest>) => void;
  deleteCustomerRequest: (id: string) => void;
  exportRequestsCSV: () => void;
  exportRequestsJSON: () => void;
  companyConfig: CompanyConfig;
  onOpenAnalytics?: () => void;
}

export default function CustomerInquiriesTab({
  customerRequests,
  addCustomerRequest,
  updateCustomerRequest,
  deleteCustomerRequest,
  exportRequestsCSV,
  exportRequestsJSON,
  companyConfig,
  onOpenAnalytics
}: CustomerInquiriesTabProps) {
  const { 
    autoThankYouEmailSettings, 
    updateAutoThankYouEmailSettings, 
    sendManualThankYouEmail,
    adminAlertSettings,
    updateAdminAlertSettings,
    triggerLeadAlert,
    triggerWhatsAppLeadAlert,
    requestPushNotificationPermission,
    isLiveConnected,
    adminSeenLeadIds,
    markLeadAsSeen,
    markAllLeadsAsSeen,
    unreadLeadsCount,
    checkAndNotifyMissedLeads,
    welcomePackTemplate,
    sendWelcomePackEmail,
    logWelcomePackDispatch,
    generateWelcomePackWhatsAppText,
    createWelcomePackWhatsAppUrl
  } = useSiteContext();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [datePreset, setDatePreset] = useState<'all' | 'today' | 'yesterday' | 'week' | 'month' | 'custom'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [editingRequest, setEditingRequest] = useState<CustomerRequest | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [showAlertSettingsModal, setShowAlertSettingsModal] = useState(false);
  const [alertSettingsMsg, setAlertSettingsMsg] = useState<string | null>(null);

  // Platform Presets Definition
  const PLATFORM_PRESETS = [
    { id: 'whatsapp', label: 'WhatsApp', full: 'WhatsApp Direct Inbound', icon: MessageCircle, color: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10' },
    { id: 'youtube', label: 'YouTube', full: 'YouTube Channel Video Link', icon: Youtube, color: 'text-red-400 border-red-500/40 bg-red-500/10' },
    { id: 'facebook', label: 'Facebook', full: 'Facebook & Meta Ads', icon: Facebook, color: 'text-blue-400 border-blue-500/40 bg-blue-500/10' },
    { id: 'website', label: 'Company Website', full: 'Company Website (Consultation Form)', icon: Globe, color: 'text-cyan-400 border-cyan-500/40 bg-cyan-500/10' },
    { id: 'phone', label: 'Phone Call', full: 'Direct Inbound Phone Call', icon: PhoneCall, color: 'text-amber-400 border-amber-500/40 bg-amber-500/10' },
    { id: 'walkin', label: 'Office Walk-in', full: 'Office Branch Walk-in Visit', icon: MapPin, color: 'text-purple-400 border-purple-500/40 bg-purple-500/10' },
  ];

  // Helper to render platform source badges
  const getSourceBadge = (source?: string) => {
    const src = (source || 'Website').toLowerCase();
    if (src.includes('whatsapp')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
          <MessageCircle className="w-3 h-3 fill-current" />
          <span>WhatsApp</span>
        </span>
      );
    }
    if (src.includes('youtube')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-300 border border-red-500/30">
          <Youtube className="w-3 h-3" />
          <span>YouTube</span>
        </span>
      );
    }
    if (src.includes('facebook') || src.includes('meta')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-600/20 text-blue-300 border border-blue-500/30">
          <Facebook className="w-3 h-3" />
          <span>Facebook</span>
        </span>
      );
    }
    if (src.includes('call') || src.includes('phone')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
          <PhoneCall className="w-3 h-3" />
          <span>Phone Call</span>
        </span>
      );
    }
    if (src.includes('walk') || src.includes('office') || src.includes('visit')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
          <MapPin className="w-3 h-3" />
          <span>Office Walk-in</span>
        </span>
      );
    }
    if (src.includes('google') || src.includes('search') || src.includes('map')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
          <Search className="w-3 h-3" />
          <span>Google Search</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
        <Globe className="w-3 h-3" />
        <span>{source || 'Company Website'}</span>
      </span>
    );
  };

  // Automated Email Configuration & Preview States
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [testEmailAddress, setTestEmailAddress] = useState(companyConfig.email || 'ogpowers.solar@gmail.com');
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [emailStatusMsg, setEmailStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [sendingLeadEmailId, setSendingLeadEmailId] = useState<string | null>(null);

  // Solar Welcome Pack Quick Dispatch Modal State
  const [leadWelcomePackModal, setLeadWelcomePackModal] = useState<CustomerRequest | null>(null);
  const [wpSelectedChannel, setWpSelectedChannel] = useState<'both' | 'whatsapp' | 'email'>('both');
  const [wpSelectedPacks, setWpSelectedPacks] = useState<string[]>([]);
  const [wpCustomNote, setWpCustomNote] = useState('');
  const [wpIsSending, setWpIsSending] = useState(false);
  const [wpSuccessToast, setWpSuccessToast] = useState<string | null>(null);

  // Local config form state for editing email template
  const [configForm, setConfigForm] = useState({
    subject: autoThankYouEmailSettings?.subject || "Solar Consultation Confirmed — Thank You from O.G. Powers (INDIA) Pvt. Ltd.",
    customMessage: autoThankYouEmailSettings?.customMessage || "Thank you for scheduling your solar consultation with O.G. Powers. Our certified solar engineering team has received your details and is preparing your rooftop solar feasibility assessment.",
    includeSubsidyGuide: autoThankYouEmailSettings?.includeSubsidyGuide !== false,
    includeContactDetails: autoThankYouEmailSettings?.includeContactDetails !== false
  });

  // New Lead Form State
  const [newForm, setNewForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    monthlyBill: '',
    capacity: '3 kW Rooftop Solar',
    message: '',
    status: 'new' as CustomerRequest['status'],
    adminNotes: '',
    callbackDate: new Date().toISOString().slice(0, 10),
    source: 'Manual Admin Entry (Call / Walk-in)',
    dispatchEmailNow: false,
    sendWelcomePackOnCreate: true,
    welcomePackChannelOnCreate: 'both' as 'both' | 'whatsapp' | 'email'
  });

  // Handle saving email template settings
  const handleSaveEmailConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updateAutoThankYouEmailSettings(configForm);
    setShowConfigModal(false);
    setEmailStatusMsg({
      type: 'success',
      text: 'Automated Thank You Email template settings updated and saved!'
    });
    setTimeout(() => setEmailStatusMsg(null), 4000);
  };

  // Handle Quick Toggle
  const handleToggleAutoEmail = () => {
    const nextState = !autoThankYouEmailSettings.enabled;
    updateAutoThankYouEmailSettings({ enabled: nextState });
    setEmailStatusMsg({
      type: 'success',
      text: `Automated Thank You Email is now ${nextState ? 'ENABLED (active for new customer submissions)' : 'PAUSED (no automated emails will be sent)'}.`
    });
    setTimeout(() => setEmailStatusMsg(null), 4000);
  };

  // Handle Sending a Test Email
  const handleSendTestEmail = async () => {
    if (!testEmailAddress || !testEmailAddress.includes('@')) {
      setEmailStatusMsg({ type: 'error', text: 'Please enter a valid email address for the test dispatch.' });
      return;
    }

    setIsSendingTest(true);
    setEmailStatusMsg(null);

    try {
      const res = await fetch('/api/admin/send-thank-you-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testEmailAddress,
          name: 'Sample Customer (Admin Test)',
          phone: companyConfig.phones?.[0] || '9905355016',
          address: companyConfig.address || 'Gaya, Bihar',
          capacity: '3 kW Rooftop Solar (PM Surya Ghar Subsidy)',
          monthlyBill: '₹3,500 / month',
          message: 'Sample test consultation submission to verify template layout and deliverability.',
          customSubject: autoThankYouEmailSettings.subject,
          customMessage: autoThankYouEmailSettings.customMessage
        })
      });

      const data = await res.json();
      if (data.success) {
        setEmailStatusMsg({
          type: 'success',
          text: `Test Thank You email dispatched successfully to ${testEmailAddress}!`
        });
      } else {
        setEmailStatusMsg({
          type: 'error',
          text: data.error || 'Failed to dispatch test email. Please verify SMTP settings in Admin Security.'
        });
      }
    } catch (err: any) {
      setEmailStatusMsg({
        type: 'error',
        text: err.message || 'Network error while sending test email.'
      });
    } finally {
      setIsSendingTest(false);
    }
  };

  // Handle dispatching manual Thank You email to an existing lead
  const handleDispatchLeadThankYou = async (req: CustomerRequest) => {
    const targetEmail = (req.email || '').trim().toLowerCase();
    
    if (!targetEmail || !targetEmail.includes('@')) {
      setEmailStatusMsg({
        type: 'error',
        text: `No email address registered for ${req.name}. Click 'Edit Lead' to add their email address.`
      });
      setTimeout(() => setEmailStatusMsg(null), 5000);
      return;
    }

    setSendingLeadEmailId(req.id);
    try {
      const result = await sendManualThankYouEmail(req.id, targetEmail);
      if (result.success) {
        setEmailStatusMsg({
          type: 'success',
          text: `Thank You & Subsidy Guide email successfully delivered to ${targetEmail}!`
        });
        setTimeout(() => setEmailStatusMsg(null), 5000);
      } else {
        setEmailStatusMsg({
          type: 'error',
          text: `Could not send email: ${result.message}`
        });
        setTimeout(() => setEmailStatusMsg(null), 6000);
      }
    } catch (err: any) {
      setEmailStatusMsg({
        type: 'error',
        text: `Failed to dispatch Thank You email: ${err.message}`
      });
      setTimeout(() => setEmailStatusMsg(null), 6000);
    } finally {
      setSendingLeadEmailId(null);
    }
  };

  // Filtered requests logic
  const filteredRequests = customerRequests.filter(req => {
    // 1. Status Filter
    const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
    
    // 2. Search Term Filter
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      !term ||
      (req.name || '').toLowerCase().includes(term) ||
      (req.phone || '').toLowerCase().includes(term) ||
      (req.address || '').toLowerCase().includes(term) ||
      (req.capacity || '').toLowerCase().includes(term) ||
      (req.source || '').toLowerCase().includes(term) ||
      (req.adminNotes || '').toLowerCase().includes(term);

    // 3. Date Range Filter
    let matchesDate = true;
    if (datePreset !== 'all' || startDate || endDate) {
      const reqDate = new Date(req.createdAt);
      const now = new Date();

      if (datePreset === 'today') {
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        matchesDate = reqDate >= startOfToday;
      } else if (datePreset === 'yesterday') {
        const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        const endOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 23, 59, 59, 999);
        matchesDate = reqDate >= startOfYesterday && reqDate <= endOfYesterday;
      } else if (datePreset === 'week') {
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        matchesDate = reqDate >= sevenDaysAgo;
      } else if (datePreset === 'month') {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        matchesDate = reqDate >= startOfMonth;
      } else if (datePreset === 'custom' || startDate || endDate) {
        if (startDate) {
          const start = new Date(startDate);
          start.setHours(0, 0, 0, 0);
          if (reqDate < start) matchesDate = false;
        }
        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          if (reqDate > end) matchesDate = false;
        }
      }
    }

    // 4. Source Platform Filter
    let matchesSource = true;
    if (sourceFilter !== 'all') {
      const s = (req.source || '').toLowerCase();
      if (sourceFilter === 'whatsapp') matchesSource = s.includes('whatsapp');
      else if (sourceFilter === 'youtube') matchesSource = s.includes('youtube');
      else if (sourceFilter === 'facebook') matchesSource = s.includes('facebook') || s.includes('meta');
      else if (sourceFilter === 'phone') matchesSource = s.includes('call') || s.includes('phone');
      else if (sourceFilter === 'walkin') matchesSource = s.includes('walk') || s.includes('office') || s.includes('visit');
      else if (sourceFilter === 'website') matchesSource = s.includes('website') || s.includes('calculator') || s.includes('form') || (!s.includes('whatsapp') && !s.includes('youtube') && !s.includes('facebook') && !s.includes('call') && !s.includes('walk'));
    }

    return matchesStatus && matchesSearch && matchesDate && matchesSource;
  });

  // Counts
  const totalCount = customerRequests.length;
  const newCount = customerRequests.filter(r => r.status === 'new').length;
  const scheduledCount = customerRequests.filter(r => r.status === 'site_visit_scheduled').length;
  const quoteSentCount = customerRequests.filter(r => r.status === 'quote_sent').length;
  const completedCount = customerRequests.filter(r => r.status === 'completed').length;

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasEmail = Boolean(newForm.email && newForm.email.includes('@'));
    const chosenChannel = newForm.welcomePackChannelOnCreate === 'email' && !hasEmail 
      ? 'whatsapp' 
      : newForm.welcomePackChannelOnCreate;

    const initialPackSent = newForm.sendWelcomePackOnCreate;

    const created = addCustomerRequest({
      name: newForm.name,
      phone: newForm.phone,
      email: hasEmail ? newForm.email.trim().toLowerCase() : undefined,
      address: newForm.address,
      monthlyBill: newForm.monthlyBill,
      capacity: newForm.capacity,
      message: newForm.message,
      status: newForm.status,
      adminNotes: newForm.adminNotes,
      callbackDate: newForm.callbackDate,
      source: newForm.source,
      welcomePackSent: initialPackSent,
      welcomePackSentAt: initialPackSent ? new Date().toISOString() : undefined,
      welcomePackSentCount: initialPackSent ? 1 : 0,
      welcomePackChannel: initialPackSent ? chosenChannel : undefined
    });

    if (newForm.sendWelcomePackOnCreate) {
      // 1. Dispatch WhatsApp if chosen
      if (chosenChannel === 'whatsapp' || chosenChannel === 'both') {
        const text = generateWelcomePackWhatsAppText({
          customerName: newForm.name,
          phone: newForm.phone,
          email: hasEmail ? newForm.email : undefined,
          address: newForm.address,
          capacity: newForm.capacity,
          customNote: 'नमस्ते! आपके कॉल के अनुसार हमने O.G. Powers का कम्पलीट सोलर वेलकम पैक और सब्सिडी डिटेल भेजा है।'
        });
        const url = createWelcomePackWhatsAppUrl(newForm.phone, text);
        window.open(url, '_blank');
      }

      // 2. Dispatch Email if email provided and chosen
      if ((chosenChannel === 'email' || chosenChannel === 'both') && hasEmail) {
        sendWelcomePackEmail({
          leadId: created.id,
          customerEmail: newForm.email.trim().toLowerCase(),
          customerName: newForm.name,
          customerPhone: newForm.phone,
          customerAddress: newForm.address,
          requestedCapacity: newForm.capacity,
          selectedPackIds: (welcomePackTemplate.kilowattPacks || []).map(p => p.id),
          customNote: 'नमस्ते! आपके कॉल के अनुसार हमने O.G. Powers का कम्पलीट सोलर वेलकम पैक और सब्सिडी डिटेल भेजा है।'
        }).catch(err => {
          console.warn('Welcome pack email dispatch failed:', err);
        });
      }

      // 3. Log Welcome Pack
      logWelcomePackDispatch({
        leadId: created.id,
        customerName: newForm.name,
        customerPhone: newForm.phone,
        customerEmail: hasEmail ? newForm.email.trim().toLowerCase() : undefined,
        customerAddress: newForm.address,
        requestedCapacity: newForm.capacity,
        channel: chosenChannel,
        selectedPackIds: (welcomePackTemplate.kilowattPacks || []).map(p => p.id),
        notes: `Auto-dispatched upon manual lead creation (${newForm.source})`
      });

      setWpSuccessToast(`☀️ Welcome Pack initiated for ${newForm.name} via ${chosenChannel.toUpperCase()}!`);
      setTimeout(() => setWpSuccessToast(null), 5000);
    } else if (newForm.dispatchEmailNow && hasEmail) {
      sendManualThankYouEmail(created.id, newForm.email.trim().toLowerCase()).catch(err => {
        console.warn('Auto dispatch on lead creation failed:', err);
      });
    }

    setIsAddingNew(false);
    setNewForm({
      name: '',
      phone: '',
      email: '',
      address: '',
      monthlyBill: '',
      capacity: '3 kW Rooftop Solar',
      message: '',
      status: 'new',
      adminNotes: '',
      callbackDate: new Date().toISOString().slice(0, 10),
      source: 'WhatsApp Direct Inbound',
      dispatchEmailNow: false,
      sendWelcomePackOnCreate: true,
      welcomePackChannelOnCreate: 'both'
    });
  };

  // Open Welcome Pack modal for specific lead
  const openWelcomePackForLead = (req: CustomerRequest) => {
    setLeadWelcomePackModal(req);
    const initialSelected = welcomePackTemplate.kilowattPacks
      .filter(p => p.isSelected !== false)
      .map(p => p.id);
    setWpSelectedPacks(initialSelected);
    setWpSelectedChannel(req.email && req.email.includes('@') ? 'both' : 'whatsapp');
    setWpCustomNote(
      req.welcomePackSent
        ? `नमस्ते ${req.name} जी! जैसा कि हमने बातचीत की, यहाँ O.G. Powers का अपडेटेड सोलर वेलकम पैक और कस्टमाइज्ड कोटेशन है।`
        : `नमस्ते ${req.name} जी! O.G. Powers (INDIA) Pvt. Ltd. में संपर्क करने के लिए धन्यवाद। यहाँ हमारी कंपनी की पूरी जानकारी, सफल प्रोजेक्ट्स और सोलर पैकेजेस हैं।`
    );
  };

  // Dispatch Welcome Pack for specific lead
  const handleDispatchWelcomePackForLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadWelcomePackModal) return;

    const req = leadWelcomePackModal;
    const hasEmail = Boolean(req.email && req.email.includes('@'));
    const channel = (wpSelectedChannel === 'email' || wpSelectedChannel === 'both') && !hasEmail
      ? 'whatsapp'
      : wpSelectedChannel;

    setWpIsSending(true);

    try {
      // 1. WhatsApp Dispatch
      if (channel === 'whatsapp' || channel === 'both') {
        const text = generateWelcomePackWhatsAppText({
          customerName: req.name,
          phone: req.phone,
          email: hasEmail ? req.email : undefined,
          address: req.address,
          capacity: req.capacity,
          customNote: wpCustomNote,
          selectedPackIds: wpSelectedPacks
        });
        const url = createWelcomePackWhatsAppUrl(req.phone, text);
        window.open(url, '_blank');
      }

      // 2. Email Dispatch
      let emailFailed = false;
      if ((channel === 'email' || channel === 'both') && hasEmail) {
        const emailRes = await sendWelcomePackEmail({
          leadId: req.id,
          customerEmail: req.email!.trim().toLowerCase(),
          customerName: req.name,
          customerPhone: req.phone,
          customerAddress: req.address,
          requestedCapacity: req.capacity,
          customNote: wpCustomNote,
          selectedPackIds: wpSelectedPacks
        });
        if (!emailRes.success) {
          emailFailed = true;
        }
      }

      // 3. Log Dispatch
      await logWelcomePackDispatch({
        leadId: req.id,
        customerName: req.name,
        customerPhone: req.phone,
        customerEmail: hasEmail ? req.email!.trim().toLowerCase() : undefined,
        customerAddress: req.address,
        requestedCapacity: req.capacity,
        channel: channel,
        selectedPackIds: wpSelectedPacks,
        status: 'sent',
        notes: wpCustomNote
      });

      // 4. Update Lead Record
      const newCount = (req.welcomePackSentCount || 0) + 1;
      updateCustomerRequest(req.id, {
        welcomePackSent: true,
        welcomePackSentAt: new Date().toISOString(),
        welcomePackSentCount: newCount,
        welcomePackChannel: channel
      });

      setWpSuccessToast(emailFailed 
        ? `☀️ WhatsApp opened! (Note: email encountered an issue)`
        : `☀️ Solar Welcome Pack successfully dispatched via ${channel.toUpperCase()} to ${req.name} (${newCount}x total sent)!`
      );
      setTimeout(() => setWpSuccessToast(null), 5000);
      setLeadWelcomePackModal(null);
    } catch (err: any) {
      setEmailStatusMsg({
        type: 'error',
        text: `Dispatch error: ${err.message || 'Unknown error'}`
      });
      setTimeout(() => setEmailStatusMsg(null), 6000);
    } finally {
      setWpIsSending(false);
    }
  };

  const handleUpdateLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRequest) {
      updateCustomerRequest(editingRequest.id, {
        name: editingRequest.name,
        phone: editingRequest.phone,
        email: editingRequest.email ? editingRequest.email.trim().toLowerCase() : undefined,
        address: editingRequest.address,
        monthlyBill: editingRequest.monthlyBill,
        capacity: editingRequest.capacity,
        message: editingRequest.message,
        status: editingRequest.status,
        adminNotes: editingRequest.adminNotes,
        callbackDate: editingRequest.callbackDate,
        source: editingRequest.source
      });
      setEditingRequest(null);
    }
  };

  const sendWhatsAppMsg = (req: CustomerRequest) => {
    const cleanPhone = req.phone.replace(/[^0-9]/g, '');
    const formattedPhone = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;
    const text = `Hello ${req.name}, greetings from ${companyConfig.legalName}!%0A%0AWe received your solar request for *${req.capacity || 'Rooftop Solar'}* at *${req.address || 'Bihar/Jharkhand'}*.%0A%0AOur certified engineer is ready to assist you with free rooftop survey, PM Surya Ghar subsidy filing, and net metering. When would be a good time to speak?`;
    window.open(`https://wa.me/${formattedPhone}?text=${text}`, '_blank');
  };

  const sendEmailMsg = async (req: CustomerRequest) => {
    const targetEmail = (req.email || '').trim().toLowerCase();
    if (!targetEmail || !targetEmail.includes('@')) {
      setEmailStatusMsg({
        type: 'error',
        text: `No email address registered for ${req.name}. Click 'Edit Lead' to add their email address.`
      });
      setTimeout(() => setEmailStatusMsg(null), 5000);
      return;
    }

    setSendingLeadEmailId(req.id);
    try {
      const res = await fetch('/api/admin/send-quote-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: req.id,
          email: targetEmail,
          name: req.name,
          phone: req.phone,
          address: req.address,
          capacity: req.capacity,
          monthlyBill: req.monthlyBill
        })
      });
      const data = await res.json();
      if (data.success) {
        setEmailStatusMsg({
          type: 'success',
          text: `Official Solar Quotation successfully delivered to ${targetEmail}!`
        });
        setTimeout(() => setEmailStatusMsg(null), 5000);
      } else {
        setEmailStatusMsg({
          type: 'error',
          text: `Failed to send quote email: ${data.error || 'Mailer error'}`
        });
        setTimeout(() => setEmailStatusMsg(null), 6000);
      }
    } catch (err: any) {
      setEmailStatusMsg({
        type: 'error',
        text: `Network error dispatching quote: ${err.message}`
      });
      setTimeout(() => setEmailStatusMsg(null), 6000);
    } finally {
      setSendingLeadEmailId(null);
    }
  };

  const getStatusBadge = (status: CustomerRequest['status']) => {
    switch (status) {
      case 'new':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-500/20 text-red-300 border border-red-500/30 animate-pulse">New Inquiry</span>;
      case 'contacted':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30">Contacted / Called</span>;
      case 'site_visit_scheduled':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">Site Visit Scheduled</span>;
      case 'quote_sent':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">Quote Sent</span>;
      case 'completed':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Installed / Closed</span>;
      case 'cancelled':
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-500/20 text-slate-400 border border-slate-500/30">Cancelled</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-500/20 text-slate-300">Pending</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header & KPI Summary Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-lg text-slate-100 flex items-center gap-2">
            <PhoneCall className="w-5 h-5 text-amber-400" />
            Customer Inquiries & Leads Management
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Auto-collected leads from website site visit forms, solar calculator, and consultation modals.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {unreadLeadsCount > 0 && (
            <button
              onClick={() => {
                markAllLeadsAsSeen();
                setAlertSettingsMsg(`All ${unreadLeadsCount} unread consultation leads marked as read!`);
                setTimeout(() => setAlertSettingsMsg(null), 4000);
              }}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md border border-blue-400/40 flex items-center gap-1.5 transition-all cursor-pointer animate-pulse"
              title="Mark all pending leads as acknowledged / seen"
            >
              <CheckCircle2 className="w-4 h-4 text-blue-200" />
              <span>Mark All Read ({unreadLeadsCount})</span>
            </button>
          )}

          {onOpenAnalytics && (
            <button
              onClick={onOpenAnalytics}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md border border-blue-400/30 flex items-center gap-1.5 transition-all cursor-pointer"
              title="Open Real-Time Leads Analytics with Recharts"
            >
              <TrendingUp className="w-4 h-4 text-amber-300" />
              <span>Real-Time Analytics</span>
            </button>
          )}

          <button
            onClick={() => {
              const sampleLead = addCustomerRequest({
                name: 'Praveen Kumar (Live Test Lead)',
                phone: '7070707481',
                email: 'praveen.kumar.redmi2018@gmail.com',
                address: 'Bodh Gaya / Gaya District, Bihar',
                capacity: '3 kW Rooftop Solar (PM Surya Ghar)',
                monthlyBill: '₹3,200 / month',
                message: 'Live test inquiry: verifying real-time toast alert, sound chime, and instant WhatsApp details forwarding.',
                source: 'Live Alert Simulator',
                status: 'new'
              });
              setAlertSettingsMsg('Live consultation inquiry created! Check the sound chime, browser alert, and WhatsApp trigger.');
              setTimeout(() => setAlertSettingsMsg(null), 5000);
            }}
            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs border border-purple-400/40 shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
            title="Simulate a real-time incoming consultation request to test sound chime, toast notification, and WhatsApp dispatch"
          >
            <Radio className="w-4 h-4 text-purple-200 animate-pulse" />
            <span>Simulate Live Lead</span>
          </button>

          <button
            onClick={() => {
              checkAndNotifyMissedLeads();
              setAlertSettingsMsg('Triggered missed lead check & digest!');
              setTimeout(() => setAlertSettingsMsg(null), 4000);
            }}
            className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold text-xs border border-amber-400/40 flex items-center gap-1.5 transition-all cursor-pointer"
            title="Re-run missed leads notification check"
          >
            <Bell className="w-4 h-4 text-amber-400" />
            <span>Check Missed Leads</span>
          </button>

          <button
            onClick={() => setIsAddingNew(true)}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Manual Lead</span>
          </button>

          <button
            onClick={exportRequestsCSV}
            title="Export all customer leads to CSV spreadsheet"
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs border border-emerald-400/30 flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={exportRequestsJSON}
            title="Export raw JSON dataset"
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold border border-white/15 flex items-center gap-1 cursor-pointer"
          >
            <FileJson className="w-4 h-4" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* REAL-TIME LEAD ALERTS & WHATSAPP DISPATCH CONTROL BAR */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[#071b3d] via-[#0c2854] to-[#04122d] border border-emerald-400/30 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/10">
              <Bell className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
                  Real-Time Lead Alerts & Instant WhatsApp Dispatch
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                </h4>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  {isLiveConnected ? 'REAL-TIME SSE LIVE' : 'SYNCED WITH SERVER'}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                When a customer submits any consultation request, receive immediate browser audio chimes, visual toast notifications, and automatically format & forward the complete lead dossier to admin WhatsApp (<span className="text-emerald-300 font-bold font-mono">+{adminAlertSettings?.adminWhatsAppNumber || '917070707481'}</span>).
              </p>
            </div>
          </div>

          {/* Quick Action & Configuration Buttons */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
            {/* Audio Chime Toggle & Test */}
            <button
              onClick={() => {
                const nextState = !adminAlertSettings?.soundAlertsEnabled;
                updateAdminAlertSettings({ soundAlertsEnabled: nextState });
                if (nextState) playNotificationChime();
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                adminAlertSettings?.soundAlertsEnabled
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                  : 'bg-white/10 text-slate-400 border border-white/10'
              }`}
              title={adminAlertSettings?.soundAlertsEnabled ? 'Sound alert is ON (click to mute)' : 'Sound alert is OFF (click to enable)'}
            >
              {adminAlertSettings?.soundAlertsEnabled ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4" />}
              <span>{adminAlertSettings?.soundAlertsEnabled ? 'Sound Chime: ON' : 'Sound: OFF'}</span>
            </button>

            {/* Browser Push Notifications Permission Trigger */}
            <button
              onClick={async () => {
                const perm = await requestPushNotificationPermission();
                if (perm === 'granted') {
                  setAlertSettingsMsg('Browser Notification permission granted! You will receive system alerts on new consultation submissions.');
                } else if (perm === 'denied') {
                  setAlertSettingsMsg('Browser Notification permission was denied in your browser settings.');
                }
                setTimeout(() => setAlertSettingsMsg(null), 4000);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                adminAlertSettings?.browserNotificationsEnabled
                  ? 'bg-blue-500/20 text-blue-300 border border-blue-400/40'
                  : 'bg-white/10 text-slate-300 border border-white/10 hover:bg-white/20'
              }`}
              title="Enable native desktop/mobile browser push notifications"
            >
              <Smartphone className="w-4 h-4 text-blue-400" />
              <span>{adminAlertSettings?.browserNotificationsEnabled ? 'Desktop Alerts: ON' : 'Enable Desktop Alerts'}</span>
            </button>

            {/* WhatsApp Auto-Forward Toggle */}
            <button
              onClick={() => {
                const nextState = !adminAlertSettings?.autoOpenWhatsAppOnSubmission;
                updateAdminAlertSettings({ autoOpenWhatsAppOnSubmission: nextState });
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                adminAlertSettings?.autoOpenWhatsAppOnSubmission
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                  : 'bg-white/10 text-slate-300 border border-white/10 hover:bg-white/20'
              }`}
              title="Automatically open WhatsApp when a new consultation request is received"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>{adminAlertSettings?.autoOpenWhatsAppOnSubmission ? 'Auto-WhatsApp: ON' : 'Auto-WhatsApp: OFF'}</span>
            </button>

            {/* Alert Settings Modal Opener */}
            <button
              onClick={() => setShowAlertSettingsModal(true)}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold border border-white/15 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Settings2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Configure WhatsApp Number</span>
            </button>
          </div>
        </div>

        {/* Quick Test Chime and Number Info Bar */}
        <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3 text-slate-300 flex-wrap">
            <span className="text-slate-400 font-mono text-[11px]">Forwarding Target:</span>
            <span className="text-emerald-400 font-mono font-bold flex items-center gap-1 bg-emerald-500/10 px-2.5 py-0.5 rounded-lg border border-emerald-500/30">
              <MessageCircle className="w-3 h-3 fill-current" />
              +{adminAlertSettings?.adminWhatsAppNumber || '917070707481'}
            </span>
            <button
              onClick={() => playNotificationChime()}
              className="text-[11px] text-amber-300 hover:text-amber-200 underline flex items-center gap-1 cursor-pointer font-mono"
            >
              <Volume2 className="w-3 h-3" />
              <span>Preview Audio Chime</span>
            </button>
          </div>

          <div className="text-[11px] text-slate-400 font-mono">
            Lead Delivery: <span className="text-emerald-300 font-semibold">Web Audio + Toast + WhatsApp Dispatch</span>
          </div>
        </div>

        {/* Status Notification */}
        {alertSettingsMsg && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 rounded-xl text-xs font-medium flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{alertSettingsMsg}</span>
          </motion.div>
        )}
      </div>

      {/* MODAL: CONFIGURE WHATSAPP & ALERT SETTINGS */}
      {showAlertSettingsModal && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="relative max-w-lg w-full bg-[#071A3B] border border-emerald-400/40 rounded-3xl p-6 space-y-4 shadow-2xl text-slate-100 my-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 fill-current" />
                </div>
                <div>
                  <h4 className="font-bold text-emerald-300 text-base">Admin Alert & WhatsApp Settings</h4>
                  <p className="text-xs text-slate-400">Configure phone numbers and automatic triggers for new consultation leads.</p>
                </div>
              </div>
              <button onClick={() => setShowAlertSettingsModal(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Admin WhatsApp Receiving Number (with country code) *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={adminAlertSettings?.adminWhatsAppNumber || '917070707481'}
                    onChange={(e) => updateAdminAlertSettings({ adminWhatsAppNumber: e.target.value.replace(/[^0-9]/g, '') })}
                    placeholder="e.g. 917070707481"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-mono font-bold focus:outline-none focus:border-emerald-400"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  This WhatsApp number will automatically receive the formatted customer name, phone, address, electricity bill, and solar capacity requirements.
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <label className="flex items-center gap-3 p-3 rounded-xl bg-navy-900/60 border border-white/10 cursor-pointer hover:bg-navy-900">
                  <input
                    type="checkbox"
                    checked={adminAlertSettings?.autoOpenWhatsAppOnSubmission !== false}
                    onChange={(e) => updateAdminAlertSettings({ autoOpenWhatsAppOnSubmission: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-500 bg-navy-950 border-white/20 focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-200 block">Auto-Open WhatsApp On New Lead Submission</span>
                    <span className="text-[10px] text-slate-400">Instantly launch WhatsApp with complete lead details ready to dispatch</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-navy-900/60 border border-white/10 cursor-pointer hover:bg-navy-900">
                  <input
                    type="checkbox"
                    checked={adminAlertSettings?.soundAlertsEnabled !== false}
                    onChange={(e) => updateAdminAlertSettings({ soundAlertsEnabled: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-500 bg-navy-950 border-white/20 focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-200 block">Play Melodic Audio Chime</span>
                    <span className="text-[10px] text-slate-400">Synthesized Web Audio alert sounds in real-time when consultation is filed</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-navy-900/60 border border-white/10 cursor-pointer hover:bg-navy-900">
                  <input
                    type="checkbox"
                    checked={adminAlertSettings?.browserNotificationsEnabled !== false}
                    onChange={(e) => updateAdminAlertSettings({ browserNotificationsEnabled: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-500 bg-navy-950 border-white/20 focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-200 block">Native Desktop / Browser Notifications</span>
                    <span className="text-[10px] text-slate-400">Display OS notification banners even if admin dashboard is minimized</span>
                  </div>
                </label>
              </div>

              <div className="flex justify-between items-center gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => playNotificationChime()}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-slate-200 font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>Test Sound</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAlertSettingsModal(false)}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Done</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* AUTOMATED THANK YOU EMAIL AUTOMATION CENTER */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[#06183a] via-[#0b244d] to-[#04122c] border border-amber-400/30 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
              autoThankYouEmailSettings.enabled 
                ? 'bg-amber-500/20 text-amber-300 border-amber-400/40 shadow-glow-sun' 
                : 'bg-slate-800/60 text-slate-400 border-white/10'
            }`}>
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
                  Automated Customer "Thank You" Email
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                </h4>
                {autoThankYouEmailSettings.enabled ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                    ACTIVE & DISPATCHING
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-500/20 text-slate-400 border border-slate-500/30">
                    PAUSED
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                Instantly dispatches a branded solar consultation confirmation and PM Surya Ghar subsidy guide to the customer's email upon submitting any consultation or site inspection form.
              </p>
            </div>
          </div>

          {/* Quick Toggle & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
            {/* Toggle Switch */}
            <button
              onClick={handleToggleAutoEmail}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-md ${
                autoThankYouEmailSettings.enabled
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200 border border-white/15'
              }`}
              title={autoThankYouEmailSettings.enabled ? 'Click to pause automated thank you emails' : 'Click to activate automated thank you emails'}
            >
              <div className={`w-3 h-3 rounded-full ${autoThankYouEmailSettings.enabled ? 'bg-slate-950' : 'bg-slate-400'}`}></div>
              <span>{autoThankYouEmailSettings.enabled ? 'Auto-Email: ON' : 'Auto-Email: OFF'}</span>
            </button>

            {/* Configure Button */}
            <button
              onClick={() => {
                setConfigForm({
                  subject: autoThankYouEmailSettings.subject,
                  customMessage: autoThankYouEmailSettings.customMessage,
                  includeSubsidyGuide: autoThankYouEmailSettings.includeSubsidyGuide !== false,
                  includeContactDetails: autoThankYouEmailSettings.includeContactDetails !== false
                });
                setShowConfigModal(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold border border-white/15 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Settings2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Customize Template</span>
            </button>

            {/* Preview Button */}
            <button
              onClick={() => setShowPreviewModal(true)}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold border border-white/15 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-blue-400" />
              <span>Live Preview</span>
            </button>
          </div>
        </div>

        {/* Quick Test Dispatch Row */}
        <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="text-slate-400 font-mono text-[11px]">Test Dispatch:</span>
            <input
              type="email"
              value={testEmailAddress}
              onChange={(e) => setTestEmailAddress(e.target.value)}
              placeholder="admin-email@example.com"
              className="bg-navy-950/80 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-slate-100 w-56 font-mono focus:outline-none focus:border-amber-400"
            />
            <button
              onClick={handleSendTestEmail}
              disabled={isSendingTest}
              className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
            >
              {isSendingTest ? (
                <>
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="w-3 h-3" />
                  <span>Send Sample Email</span>
                </>
              )}
            </button>
          </div>

          <div className="text-[11px] text-slate-400 font-mono">
            Sender: <span className="text-amber-300 font-semibold">{companyConfig.email || 'ogpowers.solar@gmail.com'}</span>
          </div>
        </div>

        {/* Status Notification */}
        {emailStatusMsg && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
              emailStatusMsg.type === 'success'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-red-500/20 text-red-300 border border-red-500/30'
            }`}
          >
            {emailStatusMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            )}
            <span>{emailStatusMsg.text}</span>
          </motion.div>
        )}
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">Total Inquiries</span>
          <span className="text-xl font-bold text-slate-100 font-mono mt-0.5 block">{totalCount}</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20">
          <span className="text-[10px] font-mono text-red-300 block uppercase">New / Unprocessed</span>
          <span className="text-xl font-bold text-red-400 font-mono mt-0.5 block">{newCount}</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-purple-500/10 border border-purple-500/20">
          <span className="text-[10px] font-mono text-purple-300 block uppercase">Site Visits Scheduled</span>
          <span className="text-xl font-bold text-purple-300 font-mono mt-0.5 block">{scheduledCount}</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20">
          <span className="text-[10px] font-mono text-amber-300 block uppercase">Quotes Sent</span>
          <span className="text-xl font-bold text-amber-400 font-mono mt-0.5 block">{quoteSentCount}</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <span className="text-[10px] font-mono text-emerald-300 block uppercase">Installed / Completed</span>
          <span className="text-xl font-bold text-emerald-400 font-mono mt-0.5 block">{completedCount}</span>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="p-4 rounded-2xl bg-navy-950 border border-white/10 space-y-3">
        
        {/* Row 1: Status Filters & Search Input */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
          {/* Status Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto">
            <span className="text-[11px] font-mono text-slate-400 uppercase mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-amber-400" />
              <span>Status:</span>
            </span>
            {[
              { id: 'all', label: 'All' },
              { id: 'new', label: 'New' },
              { id: 'contacted', label: 'Contacted' },
              { id: 'site_visit_scheduled', label: 'Site Visit' },
              { id: 'quote_sent', label: 'Quote Sent' },
              { id: 'completed', label: 'Completed' }
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  statusFilter === st.id
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, phone, location..."
              className="w-full bg-navy-900 border border-white/15 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* Row 2: Date Filters & Custom Date Range Pickers */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 pt-3 border-t border-white/10">
          
          {/* Date Presets */}
          <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto">
            <span className="text-[11px] font-mono text-slate-400 uppercase mr-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <span>Date Filter:</span>
            </span>
            {[
              { id: 'all', label: 'All Time' },
              { id: 'today', label: 'Today' },
              { id: 'yesterday', label: 'Yesterday' },
              { id: 'week', label: 'This Week' },
              { id: 'month', label: 'This Month' },
              { id: 'custom', label: 'Custom Range' }
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setDatePreset(p.id as any);
                  if (p.id !== 'custom') {
                    setStartDate('');
                    setEndDate('');
                  }
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  datePreset === p.id
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Date Inputs for Custom or Range Selection */}
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto text-xs">
            <div className="flex items-center gap-1.5 bg-navy-900 px-2.5 py-1 rounded-xl border border-white/15">
              <span className="text-[10px] font-mono text-slate-400 uppercase">From:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setDatePreset('custom');
                }}
                className="bg-transparent text-slate-100 text-xs focus:outline-none font-mono"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-navy-900 px-2.5 py-1 rounded-xl border border-white/15">
              <span className="text-[10px] font-mono text-slate-400 uppercase">To:</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setDatePreset('custom');
                }}
                className="bg-transparent text-slate-100 text-xs focus:outline-none font-mono"
              />
            </div>

            {(startDate || endDate || datePreset !== 'all' || statusFilter !== 'all' || sourceFilter !== 'all' || searchTerm) && (
              <button
                onClick={() => {
                  setDatePreset('all');
                  setStartDate('');
                  setEndDate('');
                  setStatusFilter('all');
                  setSourceFilter('all');
                  setSearchTerm('');
                }}
                className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs flex items-center gap-1 cursor-pointer transition-colors"
                title="Reset all filters"
              >
                <X className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 3: Platform Source Filter Bar */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 pt-3 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-1.5 w-full">
            <span className="text-[11px] font-mono text-slate-400 uppercase mr-1 flex items-center gap-1">
              <Share2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Platform Source:</span>
            </span>
            {[
              { id: 'all', label: 'All Sources', icon: Filter },
              { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
              { id: 'youtube', label: 'YouTube', icon: Youtube },
              { id: 'facebook', label: 'Facebook / Ads', icon: Facebook },
              { id: 'website', label: 'Company Website', icon: Globe },
              { id: 'phone', label: 'Phone Call', icon: PhoneCall },
              { id: 'walkin', label: 'Office Walk-in', icon: MapPin },
            ].map((src) => {
              const Icon = src.icon;
              return (
                <button
                  key={src.id}
                  onClick={() => setSourceFilter(src.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    sourceFilter === src.id
                      ? 'bg-cyan-500 text-slate-950 font-bold shadow-md'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{src.label}</span>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* MODAL: CONFIGURE THANK YOU EMAIL TEMPLATE */}
      {showConfigModal && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="relative max-w-2xl w-full bg-[#071A3B] border border-amber-400/40 rounded-3xl p-6 space-y-4 shadow-2xl text-slate-100 my-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
                  <Settings2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-amber-300 text-base">Customize Automated Thank You Email</h4>
                  <p className="text-xs text-slate-400">Configure the automated confirmation email dispatched to inquiring customers.</p>
                </div>
              </div>
              <button onClick={() => setShowConfigModal(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEmailConfig} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Email Subject Line *
                </label>
                <input
                  type="text"
                  required
                  value={configForm.subject}
                  onChange={(e) => setConfigForm({ ...configForm, subject: e.target.value })}
                  placeholder="e.g. Solar Consultation Confirmed — Thank You from O.G. Powers (INDIA) Pvt. Ltd."
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Custom Welcome & Feasibility Note *
                </label>
                <textarea
                  rows={4}
                  required
                  value={configForm.customMessage}
                  onChange={(e) => setConfigForm({ ...configForm, customMessage: e.target.value })}
                  placeholder="Personalized message explaining site survey, subsidy guidelines, and engineering inspection..."
                  className="w-full bg-navy-950 border border-white/15 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  This greeting note appears prominently at the top of the automated email before the inquiry summary.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <label className="flex items-center gap-3 p-3 rounded-xl bg-navy-900/60 border border-white/10 cursor-pointer hover:bg-navy-900">
                  <input
                    type="checkbox"
                    checked={configForm.includeSubsidyGuide}
                    onChange={(e) => setConfigForm({ ...configForm, includeSubsidyGuide: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-500 bg-navy-950 border-white/20 focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-200 block">PM Surya Ghar Subsidy Guide</span>
                    <span className="text-[10px] text-slate-400">Embed government subsidy matrix table (up to ₹78,000)</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-navy-900/60 border border-white/10 cursor-pointer hover:bg-navy-900">
                  <input
                    type="checkbox"
                    checked={configForm.includeContactDetails}
                    onChange={(e) => setConfigForm({ ...configForm, includeContactDetails: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-500 bg-navy-950 border-white/20 focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-200 block">Direct Contact & Helpline Block</span>
                    <span className="text-[10px] text-slate-400">Include office phone numbers, WhatsApp, and email links</span>
                  </div>
                </label>
              </div>

              <div className="flex justify-between items-center gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setShowConfigModal(false);
                    setShowPreviewModal(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-slate-200 font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-blue-400" />
                  <span>Preview Email</span>
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowConfigModal(false)}
                    className="px-4 py-2 rounded-xl bg-white/10 text-xs text-slate-300 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Settings</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </motion.div>
      )}

      {/* MODAL: LIVE PREVIEW OF THANK YOU EMAIL */}
      {showPreviewModal && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="relative max-w-3xl w-full bg-[#0a192f] border border-amber-400/40 rounded-3xl p-6 space-y-4 shadow-2xl text-slate-100 my-auto max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-amber-400" />
                <div>
                  <h4 className="font-bold text-amber-300 text-base">Customer Email Template Preview</h4>
                  <p className="text-xs text-slate-400">This is exactly what the customer receives in their inbox upon booking a solar consultation.</p>
                </div>
              </div>
              <button onClick={() => setShowPreviewModal(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Email Canvas Mockup */}
            <div className="flex-1 overflow-y-auto rounded-2xl bg-[#030914] border border-white/15 p-4 sm:p-6 space-y-4 font-sans text-slate-800">
              
              <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
                {/* Header */}
                <div className="bg-[#071A3B] p-6 text-center text-white border-b-4 border-amber-500">
                  <div className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 font-mono text-[10px] uppercase font-bold tracking-wider mb-2">
                    Official Solar Consultation
                  </div>
                  <h2 className="text-xl font-bold text-white tracking-wide">{companyConfig.legalName}</h2>
                  <p className="text-xs text-slate-300 mt-1">{companyConfig.subTagline}</p>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4 text-xs leading-relaxed text-slate-700">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Dear Priyanshu Sharma,</h3>
                    <p className="mt-2 text-slate-600">
                      {autoThankYouEmailSettings.customMessage || "Thank you for scheduling your solar consultation with O.G. Powers. Our certified solar engineering team has received your details and is preparing your rooftop solar feasibility assessment."}
                    </p>
                  </div>

                  {/* Consultation Summary Box */}
                  <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-2">
                    <span className="font-bold text-[11px] text-amber-900 uppercase tracking-wider block">
                      Consultation Request Details:
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div><span className="text-slate-500">Requested Capacity:</span> <strong className="text-slate-900 block">3 kW Rooftop Solar</strong></div>
                      <div><span className="text-slate-500">Location:</span> <strong className="text-slate-900 block">Gaya Bypass Road, Bihar</strong></div>
                      <div><span className="text-slate-500">Monthly Bill:</span> <strong className="text-slate-900 block">₹3,500 / month</strong></div>
                      <div><span className="text-slate-500">Phone:</span> <strong className="text-slate-900 block">+91 9431208910</strong></div>
                    </div>
                  </div>

                  {/* Subsidy Matrix */}
                  {autoThankYouEmailSettings.includeSubsidyGuide !== false && (
                    <div className="space-y-1.5 pt-1">
                      <span className="font-bold text-slate-900 text-xs block">PM Surya Ghar: Muft Bijli Yojana Central Govt Subsidy:</span>
                      <table className="w-full text-[11px] border border-slate-200 rounded-lg overflow-hidden">
                        <thead className="bg-slate-100 text-slate-700 font-semibold">
                          <tr>
                            <th className="p-2 text-left">Capacity</th>
                            <th className="p-2 text-left">Govt Subsidy</th>
                            <th className="p-2 text-left">Monthly Units</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          <tr><td className="p-2 font-medium">1 kW Rooftop</td><td className="p-2 text-emerald-700 font-bold">₹30,000</td><td className="p-2">~120 Units</td></tr>
                          <tr><td className="p-2 font-medium">2 kW Rooftop</td><td className="p-2 text-emerald-700 font-bold">₹60,000</td><td className="p-2">~240 Units</td></tr>
                          <tr><td className="p-2 font-medium">3 kW+ Rooftop</td><td className="p-2 text-emerald-700 font-bold">₹78,000 (Max)</td><td className="p-2">~360+ Units</td></tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Next Steps */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
                    <span className="font-bold text-slate-800 text-xs block">What Happens Next?</span>
                    <ol className="list-decimal list-inside text-[11px] text-slate-600 space-y-0.5">
                      <li>Our technical manager will call to confirm roof shadow conditions.</li>
                      <li>We arrange a free on-site shadow analysis & precision 3D CAD design.</li>
                      <li>We manage 100% DISCOM net-metering & PM Surya Ghar portal paperwork.</li>
                    </ol>
                  </div>

                  {/* Contact Footer */}
                  {autoThankYouEmailSettings.includeContactDetails !== false && (
                    <div className="border-t border-slate-200 pt-3 text-[11px] text-slate-500 space-y-1 text-center">
                      <p className="font-bold text-slate-800">{companyConfig.legalName}</p>
                      <p>Helpline: {companyConfig.phones?.[0] || '9905355016'} | WhatsApp: {companyConfig.whatsappNumber || companyConfig.phones?.[0] || '9905355016'}</p>
                      <p>Email: {companyConfig.email} | Address: {companyConfig.address}</p>
                    </div>
                  )}
                </div>
              </div>

            </div>

            <div className="flex justify-end gap-2 pt-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* MODAL / DRAWER: ADD MANUAL LEAD */}
      {isAddingNew && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-2xl bg-navy-950 border border-amber-400/40 space-y-4 shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h4 className="font-bold text-amber-300 text-sm flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Manual Customer Lead
            </h4>
            <button onClick={() => setIsAddingNew(false)} className="text-xs text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleCreateLead} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Customer Name *</label>
                <input
                  type="text"
                  required
                  value={newForm.name}
                  onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                  placeholder="e.g. Priyanshu Sharma"
                  className="w-full bg-navy-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={newForm.phone}
                  onChange={(e) => setNewForm({ ...newForm, phone: e.target.value })}
                  placeholder="e.g. 9431208910"
                  className="w-full bg-navy-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Email Address</label>
                <input
                  type="email"
                  value={newForm.email}
                  onChange={(e) => setNewForm({ ...newForm, email: e.target.value })}
                  placeholder="e.g. customer@gmail.com"
                  className="w-full bg-navy-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Address / Location *</label>
                <input
                  type="text"
                  required
                  value={newForm.address}
                  onChange={(e) => setNewForm({ ...newForm, address: e.target.value })}
                  placeholder="e.g. Gaya Bypass Road, Bihar"
                  className="w-full bg-navy-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Capacity / System</label>
                <input
                  type="text"
                  value={newForm.capacity}
                  onChange={(e) => setNewForm({ ...newForm, capacity: e.target.value })}
                  placeholder="e.g. 25 kW Chakki Atta Mill Solar Drive"
                  className="w-full bg-navy-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Monthly Bill</label>
                <input
                  type="text"
                  value={newForm.monthlyBill}
                  onChange={(e) => setNewForm({ ...newForm, monthlyBill: e.target.value })}
                  placeholder="e.g. ₹18,000 / month"
                  className="w-full bg-navy-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Status Process State</label>
                <select
                  value={newForm.status}
                  onChange={(e) => setNewForm({ ...newForm, status: e.target.value as any })}
                  className="w-full bg-navy-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100 font-bold"
                >
                  <option value="new">🔴 New Inquiry</option>
                  <option value="contacted">🔵 Contacted / Called</option>
                  <option value="site_visit_scheduled">🟣 Site Visit Scheduled</option>
                  <option value="quote_sent">🟡 Quote Sent</option>
                  <option value="completed">🟢 Completed / Installed</option>
                  <option value="cancelled">⚪ Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Callback Scheduled Date</label>
                <input
                  type="date"
                  value={newForm.callbackDate}
                  onChange={(e) => setNewForm({ ...newForm, callbackDate: e.target.value })}
                  className="w-full bg-navy-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>
            </div>

            {/* Lead Platform Source with Quick Presets */}
            <div className="p-3.5 rounded-2xl bg-navy-900/90 border border-white/10 space-y-2">
              <label className="block text-[11px] font-semibold text-slate-200 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Lead Source / Platform Origin</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Select preset or type custom</span>
              </label>

              {/* Preset Buttons */}
              <div className="flex flex-wrap gap-1.5">
                {PLATFORM_PRESETS.map((p) => {
                  const Icon = p.icon;
                  const isSelected = newForm.source.toLowerCase().includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setNewForm({ ...newForm, source: p.full })}
                      className={`px-2.5 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-sm'
                          : `${p.color} hover:brightness-125`
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{p.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Editable Field */}
              <input
                type="text"
                value={newForm.source}
                onChange={(e) => setNewForm({ ...newForm, source: e.target.value })}
                placeholder="e.g. WhatsApp Direct Inbound / YouTube Channel"
                className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100 font-medium"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">Internal Process Notes / Call History</label>
              <textarea
                rows={2}
                value={newForm.adminNotes}
                onChange={(e) => setNewForm({ ...newForm, adminNotes: e.target.value })}
                placeholder="e.g. Spoke with customer. Wants quote for 30 HP Flour mill VFD solar drive. Callback tomorrow at 11 AM."
                className="w-full bg-navy-900 border border-white/15 rounded-xl p-2.5 text-xs text-slate-100"
              />
            </div>

            {/* Auto Dispatch Checkbox */}
            {newForm.email && (
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newForm.dispatchEmailNow}
                  onChange={(e) => setNewForm({ ...newForm, dispatchEmailNow: e.target.checked })}
                  className="w-4 h-4 rounded text-amber-500 bg-navy-950 border-white/20 focus:ring-0 cursor-pointer"
                />
                <span className="text-xs text-amber-200 font-semibold">
                  Instantly dispatch automated Thank You & Subsidy Guide email to {newForm.email} on creation
                </span>
              </label>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Lead</span>
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* MODAL: EDIT LEAD */}
      {editingRequest && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="relative max-w-xl w-full bg-[#071A3B] border border-amber-400/40 rounded-3xl p-6 space-y-4 shadow-2xl text-slate-100 my-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h4 className="font-bold text-amber-300 text-base flex items-center gap-2">
                <Edit className="w-4 h-4" />
                Edit Customer Inquiry Request #{editingRequest.id}
              </h4>
              <button onClick={() => setEditingRequest(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateLeadSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={editingRequest.name}
                    onChange={(e) => setEditingRequest({ ...editingRequest, name: e.target.value })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={editingRequest.phone}
                    onChange={(e) => setEditingRequest({ ...editingRequest, phone: e.target.value })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={editingRequest.email || ''}
                    onChange={(e) => setEditingRequest({ ...editingRequest, email: e.target.value })}
                    placeholder="customer@gmail.com"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Address / District</label>
                <input
                  type="text"
                  required
                  value={editingRequest.address}
                  onChange={(e) => setEditingRequest({ ...editingRequest, address: e.target.value })}
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Requested Capacity</label>
                  <input
                    type="text"
                    value={editingRequest.capacity || ''}
                    onChange={(e) => setEditingRequest({ ...editingRequest, capacity: e.target.value })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Monthly Electricity Bill</label>
                  <input
                    type="text"
                    value={editingRequest.monthlyBill || ''}
                    onChange={(e) => setEditingRequest({ ...editingRequest, monthlyBill: e.target.value })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Process Status State</label>
                  <select
                    value={editingRequest.status}
                    onChange={(e) => setEditingRequest({ ...editingRequest, status: e.target.value as any })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100 font-bold"
                  >
                    <option value="new">🔴 New Inquiry</option>
                    <option value="contacted">🔵 Contacted / Called</option>
                    <option value="site_visit_scheduled">🟣 Site Visit Scheduled</option>
                    <option value="quote_sent">🟡 Quote Sent</option>
                    <option value="completed">🟢 Completed / Installed</option>
                    <option value="cancelled">⚪ Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Callback Schedule Date</label>
                  <input
                    type="date"
                    value={editingRequest.callbackDate || ''}
                    onChange={(e) => setEditingRequest({ ...editingRequest, callbackDate: e.target.value })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>

              {/* Edit Lead Source / Platform */}
              <div className="p-3 rounded-2xl bg-navy-900/90 border border-white/10 space-y-2">
                <label className="block text-xs font-semibold text-slate-200 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Lead Source / Platform Origin</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Select preset or edit</span>
                </label>

                <div className="flex flex-wrap gap-1.5">
                  {PLATFORM_PRESETS.map((p) => {
                    const Icon = p.icon;
                    const isSelected = (editingRequest.source || '').toLowerCase().includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setEditingRequest({ ...editingRequest, source: p.full })}
                        className={`px-2.5 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-sm'
                            : `${p.color} hover:brightness-125`
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        <span>{p.label}</span>
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={editingRequest.source || ''}
                  onChange={(e) => setEditingRequest({ ...editingRequest, source: e.target.value })}
                  placeholder="e.g. WhatsApp Direct Inbound"
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-300 mb-1">Internal Process Notes & Callback Log</label>
                <textarea
                  rows={3}
                  value={editingRequest.adminNotes || ''}
                  onChange={(e) => setEditingRequest({ ...editingRequest, adminNotes: e.target.value })}
                  placeholder="Record callback discussions, site survey appointment details, or DISCOM net metering updates..."
                  className="w-full bg-navy-950 border border-white/15 rounded-xl p-3 text-xs text-slate-100"
                />
              </div>

              {/* Thank You Email Dispatch Status in Edit Modal */}
              <div className="p-3 rounded-xl bg-navy-900/80 border border-white/10 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-amber-400" />
                  <div>
                    <span className="text-slate-300 font-semibold block">Thank You Email Status:</span>
                    <span className="text-[11px] text-slate-400">
                      {editingRequest.thankYouEmailSent ? (
                        <span className="text-emerald-300 flex items-center gap-1 font-semibold">
                          <Check className="w-3 h-3 text-emerald-400" /> Delivered on {new Date(editingRequest.thankYouEmailSentAt || '').toLocaleDateString()}
                        </span>
                      ) : (
                        'Not sent to customer yet'
                      )}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDispatchLeadThankYou(editingRequest)}
                  disabled={sendingLeadEmailId === editingRequest.id}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500 hover:text-slate-950 text-amber-300 text-xs font-bold border border-amber-400/30 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  {sendingLeadEmailId === editingRequest.id ? (
                    <RefreshCw className="w-3 h-3 animate-spin" />
                  ) : (
                    <Send className="w-3 h-3" />
                  )}
                  <span>{editingRequest.thankYouEmailSent ? 'Resend Thank You Email' : 'Send Thank You Email'}</span>
                </button>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingRequest(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun flex items-center gap-1 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Lead Changes</span>
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      )}

      {/* LEADS LIST / CARDS */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-white/5 border border-white/10 text-slate-400 text-xs">
            No customer inquiries found matching search query or status filter.
          </div>
        ) : (
          filteredRequests.map((req) => (
            <div
              key={req.id}
              className="p-5 rounded-2xl bg-navy-950/90 border border-white/10 hover:border-amber-400/30 transition-all space-y-4 shadow-lg"
            >
              {/* Row 1: Header (Name, Phone, Email, Status, Date) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0 font-bold text-sm">
                    {req.name ? req.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-sm text-slate-100">{req.name}</h4>
                      {getStatusBadge(req.status)}
                      {!adminSeenLeadIds.has(req.id) && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-500/20 text-red-300 border border-red-500/40 animate-pulse flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                          <span>Unread / Missed</span>
                        </span>
                      )}
                      {req.thankYouEmailSent ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>Auto-Email Sent</span>
                        </span>
                      ) : req.email ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-300 border border-blue-500/20">
                          Email on file
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-3 mt-1 flex-wrap text-xs">
                      <p className="font-mono text-amber-300 flex items-center gap-1.5">
                        <Phone className="w-3 h-3" />
                        <a href={`tel:${req.phone}`} className="hover:underline font-bold">
                          +91 {req.phone}
                        </a>
                      </p>
                      {req.email && (
                        <p className="font-mono text-slate-300 flex items-center gap-1.5">
                          <Mail className="w-3 h-3 text-amber-400" />
                          <a href={`mailto:${req.email}`} className="hover:underline text-slate-300">
                            {req.email}
                          </a>
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-[11px] text-slate-400 flex-wrap">
                  {getSourceBadge(req.source)}
                  <span className="font-mono bg-white/5 px-2.5 py-1 rounded-lg border border-white/10">
                    {new Date(req.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              </div>

              {/* Row 2: Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-white/5 p-3.5 rounded-xl border border-white/5">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 block uppercase">Address / District</span>
                  <span className="font-semibold text-slate-200 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">{req.address || 'Gaya / Bihar'}</span>
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-mono text-slate-400 block uppercase">Requested Capacity</span>
                  <span className="font-semibold text-amber-300 flex items-center gap-1 mt-0.5">
                    <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{req.capacity || 'N/A'}</span>
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-mono text-slate-400 block uppercase">Monthly Power Bill</span>
                  <span className="font-semibold text-slate-200 mt-0.5 block">
                    {req.monthlyBill || 'N/A'}
                  </span>
                </div>
              </div>

              {/* Customer Message / Note if any */}
              {req.message && (
                <div className="text-xs text-slate-300 bg-navy-900/60 p-3 rounded-xl border border-white/5">
                  <span className="font-semibold text-slate-100 block mb-0.5">Customer Message:</span>
                  <p className="italic text-slate-300/90">"{req.message}"</p>
                </div>
              )}

              {/* Row 3: Admin Callback & Process Control Bar */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-navy-900/90 p-3 rounded-xl border border-white/10">
                
                {/* Status Quick Select */}
                <div className="md:col-span-3">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Update Status</label>
                  <select
                    value={req.status}
                    onChange={(e) => updateCustomerRequest(req.id, { status: e.target.value as any })}
                    className="w-full bg-navy-950 border border-amber-400/30 rounded-lg px-2.5 py-1 text-xs text-amber-300 font-bold"
                  >
                    <option value="new">🔴 New Inquiry</option>
                    <option value="contacted">🔵 Contacted / Called</option>
                    <option value="site_visit_scheduled">🟣 Site Visit Scheduled</option>
                    <option value="quote_sent">🟡 Quote Sent</option>
                    <option value="completed">🟢 Completed / Installed</option>
                    <option value="cancelled">⚪ Cancelled</option>
                  </select>
                </div>

                {/* Callback Date */}
                <div className="md:col-span-3">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-amber-400" />
                    <span>Callback Schedule</span>
                  </label>
                  <input
                    type="date"
                    value={req.callbackDate || ''}
                    onChange={(e) => updateCustomerRequest(req.id, { callbackDate: e.target.value })}
                    className="w-full bg-navy-950 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-slate-100 font-mono"
                  />
                </div>

                {/* Internal Notes Quick Field */}
                <div className="md:col-span-6">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">
                    Call Log & Admin Process Notes
                  </label>
                  <input
                    type="text"
                    value={req.adminNotes || ''}
                    onChange={(e) => updateCustomerRequest(req.id, { adminNotes: e.target.value })}
                    placeholder="Type callback note or DISCOM update & press blur..."
                    className="w-full bg-navy-950 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-slate-200"
                  />
                </div>
              </div>

              {/* Row 4: Action Buttons (WhatsApp, Mail, Thank You Email Dispatch, Edit, Delete) */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-white/5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => sendWhatsAppMsg(req)}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md transition-colors cursor-pointer"
                    title="Send solar quote message directly to customer's WhatsApp"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    <span>Customer WhatsApp</span>
                  </button>

                  <button
                    onClick={() => triggerWhatsAppLeadAlert(req)}
                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all cursor-pointer border border-emerald-400/40"
                    title={`Forward complete lead dossier to Admin WhatsApp (+${adminAlertSettings?.adminWhatsAppNumber || '917070707481'})`}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Forward to Admin WhatsApp</span>
                  </button>

                  {/* Solar Welcome Pack Trigger Button */}
                  <button
                    onClick={() => openWelcomePackForLead(req)}
                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer border border-amber-300"
                    title="Send or Customize Bilingual Solar Welcome Pack (WhatsApp & HTML Email)"
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>Solar Welcome Pack</span>
                  </button>

                  <button
                    onClick={() => sendEmailMsg(req)}
                    className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send Email Quote</span>
                  </button>

                  {/* Automated Thank You Email Trigger Button */}
                  <button
                    onClick={() => handleDispatchLeadThankYou(req)}
                    disabled={sendingLeadEmailId === req.id}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      req.thankYouEmailSent
                        ? 'bg-white/10 hover:bg-white/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500/20 hover:bg-amber-500 hover:text-slate-950 text-amber-300 border border-amber-400/40 shadow-sm'
                    }`}
                    title={req.thankYouEmailSent ? `Resend Thank You Email (Last sent ${new Date(req.thankYouEmailSentAt || '').toLocaleDateString()})` : 'Dispatch Thank You & Subsidy Guide Email now'}
                  >
                    {sendingLeadEmailId === req.id ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>{req.thankYouEmailSent ? 'Resend Thank You Email' : 'Send Thank You Email'}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {!adminSeenLeadIds.has(req.id) && (
                    <button
                      onClick={() => {
                        markLeadAsSeen(req.id);
                        setAlertSettingsMsg(`Marked lead #${req.id} (${req.name}) as read.`);
                        setTimeout(() => setAlertSettingsMsg(null), 3000);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 text-blue-200 border border-blue-400/40 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      title="Mark this inquiry as seen/read"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-300" />
                      <span>Mark Read</span>
                    </button>
                  )}

                  <button
                    onClick={() => setEditingRequest(req)}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit Lead</span>
                  </button>

                  <button
                    onClick={() => {
                      if (confirm(`Delete inquiry request from ${req.name}?`)) {
                        deleteCustomerRequest(req.id);
                      }
                    }}
                    className="p-1.5 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
}
