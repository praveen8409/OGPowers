import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Send, Mail, MessageCircle, Plus, Trash2, Edit2, Save, RefreshCw, CheckCircle2, 
  AlertCircle, Eye, Copy, ExternalLink, Sparkles, Zap, Building, Youtube, 
  Facebook, Globe, MapPin, Phone, Check, ArrowRight, Search, Filter,
  FileText, History, Layers, Link as LinkIcon, UserCheck, X, Share2, PhoneCall
} from 'lucide-react';
import { WelcomePackTemplate, KilowattPackItem, CustomerRequest } from '../types';
import { useSiteContext } from '../context/SiteContext';
import { initialWelcomePackTemplate } from '../data/siteData';

interface WelcomePackTabProps {
  onOpenCustomerInquiries?: () => void;
}

export default function WelcomePackTab({ onOpenCustomerInquiries }: WelcomePackTabProps) {
  const { 
    welcomePackTemplate, 
    updateWelcomePackTemplate, 
    resetWelcomePackTemplate, 
    sendWelcomePackEmail,
    logWelcomePackDispatch,
    generateWelcomePackWhatsAppText,
    createWelcomePackWhatsAppUrl,
    customerRequests
  } = useSiteContext();

  // Helper to ensure all fields exist safely
  const normalizeTemplate = (tpl?: Partial<WelcomePackTemplate>): WelcomePackTemplate => {
    const base = initialWelcomePackTemplate;
    const packs = Array.isArray(tpl?.kilowattPacks) && tpl.kilowattPacks.length > 0
      ? tpl.kilowattPacks
      : base.kilowattPacks;

    return {
      ...base,
      ...(tpl || {}),
      companyName: tpl?.companyName || tpl?.companyDetails?.englishName || base.companyName,
      hindiCompanyName: tpl?.hindiCompanyName || tpl?.companyDetails?.hindiName || base.hindiCompanyName || '',
      tagline: tpl?.tagline || tpl?.companyDetails?.tagline || base.tagline,
      hindiTagline: tpl?.hindiTagline || tpl?.companyDetails?.taglineHindi || base.hindiTagline || '',
      phone: tpl?.phone || tpl?.companyDetails?.primaryPhone || base.phone,
      altPhone: tpl?.altPhone || base.altPhone || '',
      whatsappNumber: tpl?.whatsappNumber || tpl?.companyDetails?.whatsappNumber || base.whatsappNumber,
      email: tpl?.email || tpl?.companyDetails?.email || base.email,
      officeAddress: tpl?.officeAddress || tpl?.companyDetails?.officeAddress || base.officeAddress,
      hindiOfficeAddress: tpl?.hindiOfficeAddress || tpl?.companyDetails?.officeAddressHindi || base.hindiOfficeAddress || '',
      gallerySectionUrl: tpl?.gallerySectionUrl || tpl?.companyLinks?.gallerySectionUrl || base.gallerySectionUrl || '/#portfolio',
      youtubeUrl: tpl?.youtubeUrl || tpl?.companyLinks?.youtubeUrl || base.youtubeUrl || 'https://youtube.com/@ogpowers',
      facebookUrl: tpl?.facebookUrl || tpl?.companyLinks?.facebookUrl || base.facebookUrl || 'https://facebook.com/ogpowers',
      websiteUrl: tpl?.websiteUrl || tpl?.companyLinks?.websiteUrl || base.websiteUrl || 'https://ogpowers.com',
      googleMapsLink: tpl?.googleMapsLink || tpl?.companyLinks?.googleMapsUrl || base.googleMapsLink || 'https://maps.google.com/?q=Khiryawan+Bazaar+Gaya+Bihar',
      introHindi: tpl?.introHindi || tpl?.bilingualIntro?.hindiIntro || base.introHindi || '',
      introEnglish: tpl?.introEnglish || tpl?.bilingualIntro?.englishIntro || base.introEnglish || '',
      kilowattPacks: packs.map(p => ({
        ...p,
        titleHindi: p.titleHindi || p.hindiTitle || p.title,
        priceRange: p.priceRange || p.priceEst || '',
        netPrice: p.netPrice || p.netCost || '',
        suitableForHindi: p.suitableForHindi || p.hindiSuitableFor || p.suitableFor || ''
      }))
    };
  };

  // Local draft state for editing
  const [templateDraft, setTemplateDraft] = useState<WelcomePackTemplate>(() => normalizeTemplate(welcomePackTemplate));
  const [activeSubTab, setActiveSubTab] = useState<'template' | 'kilowatts' | 'quick_send' | 'logs'>('quick_send');
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Preview Modal States
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewTab, setPreviewTab] = useState<'email' | 'whatsapp'>('email');
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  // New Kilowatt Pack Modal State
  const [showAddPackModal, setShowAddPackModal] = useState(false);
  const [editingPack, setEditingPack] = useState<KilowattPackItem | null>(null);
  const [packForm, setPackForm] = useState<Omit<KilowattPackItem, 'id'>>({
    kw: 3,
    title: '3 kW Residential Rooftop Solar System',
    titleHindi: '3 किलोवाट घरेलू रूफटॉप सोलर सिस्टम',
    priceRange: '₹1,90,000 - ₹2,10,000',
    subsidy: '₹78,000 Maximum Central DBT Subsidy',
    netPrice: '₹1,12,000 - ₹1,32,000 (Net Cost)',
    monthlySavings: '₹3,500 - ₹4,200 / month (360+ units)',
    spaceRequired: '~300 sq.ft shadow-free rooftop',
    suitableFor: 'Medium Homes (3-4 BHK), 1.5 Ton AC, Refrigerator, Submersible',
    suitableForHindi: 'मध्यम घर (3-4 कमरा), 1.5 टन एसी, फ्रिज, समर्सिबल पंप',
    isSelected: true
  });

  // Quick Dispatch Simulator State
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [leadSearchQuery, setLeadSearchQuery] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState<'all' | 'new' | 'sent'>('all');

  const [quickSendForm, setQuickSendForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    customerAddress: '',
    requestedCapacity: '3 kW Residential Rooftop',
    customNote: 'नमस्ते! आपके कॉल/पूछताछ के अनुसार हमने O.G. Powers का कम्पलीट सोलर वेलकम पैक और सब्सिडी डिटेल भेजा है।',
    channel: 'both' as 'whatsapp' | 'email' | 'both',
    selectedPackIds: (templateDraft.kilowattPacks || []).map(p => p.id)
  });
  const [quickSendLoading, setQuickSendLoading] = useState(false);
  const [quickSendResult, setQuickSendResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // History / Audit Trail State
  const [historySearchQuery, setHistorySearchQuery] = useState('');
  const [historyFilter, setHistoryFilter] = useState<'all' | 'sent' | 'unsent' | 'multiple'>('all');
  const [resendingLeadId, setResendingLeadId] = useState<string | null>(null);

  // Edit & Resend Modal State
  const [showEditResendModal, setShowEditResendModal] = useState(false);
  const [editingResendLead, setEditingResendLead] = useState<CustomerRequest | null>(null);
  const [resendForm, setResendForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    capacity: '',
    channel: 'both' as 'whatsapp' | 'email' | 'both',
    selectedPackIds: [] as string[],
    customNote: ''
  });
  const [resendLoading, setResendLoading] = useState(false);

  // Sync draft when global state updates
  useEffect(() => {
    if (welcomePackTemplate) {
      setTemplateDraft(normalizeTemplate(welcomePackTemplate));
    }
  }, [welcomePackTemplate]);

  // Filtered Leads for Quick Dispatch Search
  const filteredCustomerLeads = useMemo(() => {
    const query = leadSearchQuery.toLowerCase().trim();
    return customerRequests.filter(req => {
      // Text match
      const matchesSearch = !query || 
        (req.name && req.name.toLowerCase().includes(query)) ||
        (req.phone && req.phone.includes(query)) ||
        (req.email && req.email.toLowerCase().includes(query)) ||
        (req.address && req.address.toLowerCase().includes(query)) ||
        (req.source && req.source.toLowerCase().includes(query));

      // Filter match
      if (leadStatusFilter === 'new') {
        return matchesSearch && !req.welcomePackSent;
      }
      if (leadStatusFilter === 'sent') {
        return matchesSearch && !!req.welcomePackSent;
      }
      return matchesSearch;
    });
  }, [customerRequests, leadSearchQuery, leadStatusFilter]);

  // Filtered Leads for History Table
  const filteredHistoryLeads = useMemo(() => {
    const query = historySearchQuery.toLowerCase().trim();
    return customerRequests.filter(req => {
      const matchesSearch = !query || 
        (req.name && req.name.toLowerCase().includes(query)) ||
        (req.phone && req.phone.includes(query)) ||
        (req.email && req.email.toLowerCase().includes(query)) ||
        (req.source && req.source.toLowerCase().includes(query)) ||
        (req.capacity && req.capacity.toLowerCase().includes(query));

      if (historyFilter === 'sent') {
        return matchesSearch && !!req.welcomePackSent;
      }
      if (historyFilter === 'unsent') {
        return matchesSearch && !req.welcomePackSent;
      }
      if (historyFilter === 'multiple') {
        return matchesSearch && (req.welcomePackSentCount || 0) > 1;
      }
      return matchesSearch;
    });
  }, [customerRequests, historySearchQuery, historyFilter]);

  // Selected lead object helper
  const currentSelectedLead = useMemo(() => {
    return customerRequests.find(r => r.id === selectedLeadId) || null;
  }, [customerRequests, selectedLeadId]);

  // Select customer lead and auto-populate form
  const handleSelectCustomerLead = (lead: CustomerRequest) => {
    setSelectedLeadId(lead.id);
    const channel: 'whatsapp' | 'email' | 'both' = lead.email ? 'both' : 'whatsapp';
    const allPackIds = (templateDraft.kilowattPacks || []).map(p => p.id);
    
    setQuickSendForm({
      customerName: lead.name || '',
      customerPhone: lead.phone || '',
      customerEmail: lead.email || '',
      customerAddress: lead.address || '',
      requestedCapacity: lead.capacity || '3 kW Residential Rooftop',
      customNote: `नमस्ते ${lead.name} जी! आपके कॉल/पूछताछ (${lead.capacity || 'सोलर'}) के अनुसार हमने O.G. Powers का कम्पलीट सोलर वेलकम पैक और सरकारी सब्सिडी डिटेल भेजा है।`,
      channel: channel,
      selectedPackIds: allPackIds
    });

    setQuickSendResult({
      type: 'success',
      message: `Selected lead "${lead.name}". Details auto-populated from Customer Requests.`
    });
    setTimeout(() => setQuickSendResult(null), 3500);
  };

  const handleClearSelectedLead = () => {
    setSelectedLeadId(null);
    setQuickSendForm(prev => ({
      ...prev,
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      customerAddress: '',
      requestedCapacity: '3 kW Residential Rooftop',
      customNote: 'नमस्ते! आपके कॉल के अनुसार हमने O.G. Powers का कम्पलीट सोलर वेलकम पैक और सब्सिडी डिटेल भेजा है।',
      channel: 'both'
    }));
  };

  // Helper for Platform Source Badge & Icon
  const getPlatformSourceBadge = (source?: string) => {
    const s = (source || 'Website').toLowerCase();
    if (s.includes('whatsapp')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
          <MessageCircle className="w-3 h-3 fill-current" />
          <span>WhatsApp</span>
        </span>
      );
    }
    if (s.includes('youtube')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-300 border border-red-500/30">
          <Youtube className="w-3 h-3" />
          <span>YouTube</span>
        </span>
      );
    }
    if (s.includes('facebook') || s.includes('fb') || s.includes('meta')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
          <Facebook className="w-3 h-3" />
          <span>Facebook</span>
        </span>
      );
    }
    if (s.includes('phone') || s.includes('call') || s.includes('inbound')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
          <PhoneCall className="w-3 h-3" />
          <span>Phone Call</span>
        </span>
      );
    }
    if (s.includes('walk') || s.includes('office') || s.includes('branch')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
          <Building className="w-3 h-3" />
          <span>Office Walk-in</span>
        </span>
      );
    }
    if (s.includes('google') || s.includes('search')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
          <Globe className="w-3 h-3" />
          <span>Google Search</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
        <Globe className="w-3 h-3" />
        <span>{source || 'Website'}</span>
      </span>
    );
  };

  // Handle Save Template Changes
  const handleSaveAllChanges = async () => {
    setIsSaving(true);
    setSaveStatus(null);
    try {
      const res = await updateWelcomePackTemplate(templateDraft);
      if (res.success) {
        setSaveStatus({ type: 'success', message: 'Welcome Pack template & kilowatt packages saved and synced across all devices!' });
      } else {
        setSaveStatus({ type: 'error', message: res.message || 'Failed to save template.' });
      }
    } catch (err: any) {
      setSaveStatus({ type: 'error', message: err.message || 'Error saving template.' });
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveStatus(null), 4000);
    }
  };

  // Handle Reset to Defaults
  const handleResetDefaults = async () => {
    if (!window.confirm('Are you sure you want to restore official factory defaults for the Solar Welcome Pack? Any custom modifications will be reset.')) {
      return;
    }
    setIsSaving(true);
    try {
      const res = await resetWelcomePackTemplate();
      setTemplateDraft(normalizeTemplate(initialWelcomePackTemplate));
      setSaveStatus({ type: 'success', message: res.message });
    } catch (err: any) {
      setSaveStatus({ type: 'error', message: 'Failed to reset template.' });
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveStatus(null), 4000);
    }
  };

  // Kilowatt Pack Handlers
  const handleSavePack = (e: React.FormEvent) => {
    e.preventDefault();
    const currentPacks = templateDraft.kilowattPacks || [];
    if (editingPack) {
      // Update existing
      const updatedPacks = currentPacks.map(p => 
        p.id === editingPack.id ? { ...packForm, id: editingPack.id } : p
      );
      const updated = { ...templateDraft, kilowattPacks: updatedPacks };
      setTemplateDraft(updated);
      updateWelcomePackTemplate(updated);
      setEditingPack(null);
      setShowAddPackModal(false);
    } else {
      // Add new
      const newPack: KilowattPackItem = {
        ...packForm,
        id: `kw-${Date.now()}-${Math.floor(Math.random() * 1000)}`
      };
      const updatedPacks = [...currentPacks, newPack];
      const updated = { ...templateDraft, kilowattPacks: updatedPacks };
      setTemplateDraft(updated);
      updateWelcomePackTemplate(updated);
      setShowAddPackModal(false);
    }
  };

  const handleDeletePack = (id: string) => {
    if (!window.confirm('Delete this kilowatt package from the Welcome Pack template?')) return;
    const updatedPacks = (templateDraft.kilowattPacks || []).filter(p => p.id !== id);
    const updated = { ...templateDraft, kilowattPacks: updatedPacks };
    setTemplateDraft(updated);
    updateWelcomePackTemplate(updated);
  };

  const handleTogglePackDefaultSelection = (id: string) => {
    const updatedPacks = (templateDraft.kilowattPacks || []).map(p => 
      p.id === id ? { ...p, isSelected: !p.isSelected } : p
    );
    const updated = { ...templateDraft, kilowattPacks: updatedPacks };
    setTemplateDraft(updated);
    updateWelcomePackTemplate(updated);
  };

  // Quick Dispatch Handler
  const handleExecuteQuickDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSendForm.customerName.trim()) {
      setQuickSendResult({ type: 'error', message: 'Please enter customer name or select a lead.' });
      return;
    }
    if (!quickSendForm.customerPhone.trim()) {
      setQuickSendResult({ type: 'error', message: 'Please enter customer phone number for WhatsApp dispatch.' });
      return;
    }

    setQuickSendLoading(true);
    setQuickSendResult(null);

    try {
      const generatedMsg = generateWelcomePackWhatsAppText({
        customerName: quickSendForm.customerName,
        customerAddress: quickSendForm.customerAddress,
        requestedCapacity: quickSendForm.requestedCapacity,
        selectedPackIds: quickSendForm.selectedPackIds,
        customNote: quickSendForm.customNote
      });

      // 1. WhatsApp Dispatch
      if (quickSendForm.channel === 'whatsapp' || quickSendForm.channel === 'both') {
        const waUrl = createWelcomePackWhatsAppUrl(quickSendForm.customerPhone, generatedMsg);
        window.open(waUrl, '_blank');
      }

      // 2. Email Dispatch
      let emailError: string | null = null;
      if ((quickSendForm.channel === 'email' || quickSendForm.channel === 'both') && quickSendForm.customerEmail && quickSendForm.customerEmail.trim()) {
        const emailRes = await sendWelcomePackEmail({
          leadId: selectedLeadId || undefined,
          customerName: quickSendForm.customerName,
          customerEmail: quickSendForm.customerEmail.trim(),
          customerPhone: quickSendForm.customerPhone,
          customerAddress: quickSendForm.customerAddress,
          requestedCapacity: quickSendForm.requestedCapacity,
          selectedPackIds: quickSendForm.selectedPackIds,
          customNote: quickSendForm.customNote
        });

        if (!emailRes.success) {
          emailError = emailRes.message;
        }
      }

      // 3. Log Dispatch and Sync with Global Leads
      await logWelcomePackDispatch({
        leadId: selectedLeadId || undefined,
        customerName: quickSendForm.customerName,
        customerPhone: quickSendForm.customerPhone,
        customerEmail: quickSendForm.customerEmail || undefined,
        customerAddress: quickSendForm.customerAddress,
        requestedCapacity: quickSendForm.requestedCapacity,
        channel: quickSendForm.channel,
        selectedPackIds: quickSendForm.selectedPackIds,
        status: 'sent',
        notes: quickSendForm.customNote
      });

      if (emailError) {
        setQuickSendResult({ 
          type: 'error', 
          message: `WhatsApp opened, but email delivery encountered an issue: ${emailError}` 
        });
      } else {
        setQuickSendResult({
          type: 'success',
          message: `Welcome Pack dispatched successfully via ${quickSendForm.channel.toUpperCase()} to ${quickSendForm.customerName}! Records synced across all devices.`
        });
      }

      // Reset selection
      handleClearSelectedLead();
    } catch (err: any) {
      setQuickSendResult({ type: 'error', message: err.message || 'Dispatch error occurred.' });
    } finally {
      setQuickSendLoading(false);
    }
  };

  // Instant 1-Click Re-send Handler (Sends on BOTH WhatsApp and Email if email is available)
  const handleQuickResend = async (lead: CustomerRequest) => {
    setResendingLeadId(lead.id);
    try {
      const allPackIds = (templateDraft.kilowattPacks || []).map(p => p.id);
      const hasEmail = Boolean(lead.email && lead.email.trim());
      const dispatchChannel: 'both' | 'whatsapp' = hasEmail ? 'both' : 'whatsapp';

      const generatedMsg = generateWelcomePackWhatsAppText({
        customerName: lead.name,
        customerAddress: lead.address,
        requestedCapacity: lead.capacity || '3 kW Residential Rooftop',
        selectedPackIds: allPackIds,
        customNote: `नमस्ते ${lead.name} जी! आपके अनुरोध पर हमने O.G. Powers का सोलर वेलकम पैक और सब्सिडी विवरण पुनः भेजा है।`
      });

      // ALWAYS launch WhatsApp
      if (lead.phone) {
        const waUrl = createWelcomePackWhatsAppUrl(lead.phone, generatedMsg);
        window.open(waUrl, '_blank');
      }

      // ALWAYS send Email if email is present
      let emailError: string | null = null;
      if (hasEmail) {
        const emailRes = await sendWelcomePackEmail({
          leadId: lead.id,
          customerName: lead.name,
          customerEmail: lead.email!.trim(),
          customerPhone: lead.phone,
          customerAddress: lead.address,
          requestedCapacity: lead.capacity || '3 kW Residential Rooftop',
          selectedPackIds: allPackIds,
          customNote: `नमस्ते ${lead.name} जी! आपके अनुरोध पर O.G. Powers का सोलर वेलकम पैक पुनः भेजा गया है।`
        });

        if (!emailRes.success) {
          emailError = emailRes.message;
        }
      }

      // Log dispatch and sync state
      await logWelcomePackDispatch({
        leadId: lead.id,
        customerName: lead.name,
        customerPhone: lead.phone,
        customerEmail: lead.email || undefined,
        customerAddress: lead.address,
        requestedCapacity: lead.capacity,
        channel: dispatchChannel,
        selectedPackIds: allPackIds,
        status: 'sent',
        notes: `Resent Welcome Pack via ${dispatchChannel.toUpperCase()} (1-Click Re-send)`
      });

      if (emailError) {
        setSaveStatus({
          type: 'error',
          message: `WhatsApp opened, but email re-send had an issue: ${emailError}`
        });
      } else {
        setSaveStatus({
          type: 'success',
          message: `Welcome Pack re-sent successfully via ${hasEmail ? 'WhatsApp & Email (Both)' : 'WhatsApp'} to ${lead.name}!`
        });
      }
    } catch (err: any) {
      setSaveStatus({ type: 'error', message: err.message || 'Failed to resend.' });
    } finally {
      setResendingLeadId(null);
      setTimeout(() => setSaveStatus(null), 4500);
    }
  };

  // Open Edit & Re-send Modal
  const handleOpenEditResendModal = (lead: CustomerRequest) => {
    setEditingResendLead(lead);
    setResendForm({
      name: lead.name || '',
      phone: lead.phone || '',
      email: lead.email || '',
      address: lead.address || '',
      capacity: lead.capacity || '3 kW Residential Rooftop',
      channel: (lead.email ? 'both' : 'whatsapp') as 'both' | 'whatsapp' | 'email',
      selectedPackIds: (templateDraft.kilowattPacks || []).map(p => p.id),
      customNote: `नमस्ते ${lead.name} जी! आपके परामर्श के अनुसार हमने O.G. Powers का सोलर वेलकम पैक और सब्सिडी डिटेल भेजा है।`
    });
    setShowEditResendModal(true);
  };

  // Submit Edit & Re-send
  const handleExecuteEditResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingResendLead) return;
    if (!resendForm.name.trim() || !resendForm.phone.trim()) {
      alert('Please provide customer name and phone number.');
      return;
    }

    setResendLoading(true);
    try {
      const generatedMsg = generateWelcomePackWhatsAppText({
        customerName: resendForm.name,
        customerAddress: resendForm.address,
        requestedCapacity: resendForm.capacity,
        selectedPackIds: resendForm.selectedPackIds,
        customNote: resendForm.customNote
      });

      // 1. WhatsApp Dispatch (if channel is whatsapp or both)
      if (resendForm.channel === 'whatsapp' || resendForm.channel === 'both') {
        const waUrl = createWelcomePackWhatsAppUrl(resendForm.phone, generatedMsg);
        window.open(waUrl, '_blank');
      }

      // 2. Email Dispatch (if channel is email or both, and email exists)
      let emailError: string | null = null;
      if ((resendForm.channel === 'email' || resendForm.channel === 'both') && resendForm.email && resendForm.email.trim()) {
        const emailRes = await sendWelcomePackEmail({
          leadId: editingResendLead.id,
          customerName: resendForm.name,
          customerEmail: resendForm.email.trim(),
          customerPhone: resendForm.phone,
          customerAddress: resendForm.address,
          requestedCapacity: resendForm.capacity,
          selectedPackIds: resendForm.selectedPackIds,
          customNote: resendForm.customNote
        });

        if (!emailRes.success) {
          emailError = emailRes.message;
        }
      }

      // 3. Log Dispatch with updated details (which also updates CustomerRequest records in backend and local context!)
      await logWelcomePackDispatch({
        leadId: editingResendLead.id,
        customerName: resendForm.name,
        customerPhone: resendForm.phone,
        customerEmail: resendForm.email || undefined,
        customerAddress: resendForm.address,
        requestedCapacity: resendForm.capacity,
        channel: resendForm.channel,
        selectedPackIds: resendForm.selectedPackIds,
        status: 'sent',
        notes: resendForm.customNote
      });

      if (emailError) {
        setSaveStatus({
          type: 'error',
          message: `WhatsApp opened, but email encountered an issue: ${emailError}`
        });
      } else {
        setSaveStatus({
          type: 'success',
          message: `Welcome Pack dispatched with updated details via ${resendForm.channel.toUpperCase()} to ${resendForm.name}!`
        });
      }
      setShowEditResendModal(false);
      setEditingResendLead(null);
    } catch (err: any) {
      setSaveStatus({ type: 'error', message: err.message || 'Failed to dispatch with updated details.' });
    } finally {
      setResendLoading(false);
      setTimeout(() => setSaveStatus(null), 4500);
    }
  };

  // Generate dynamic WhatsApp preview string
  const currentWhatsAppText = generateWelcomePackWhatsAppText({
    customerName: 'Priyanshu Sharma (Sample Customer)',
    customerAddress: 'Gaya Bypass Road, Bihar',
    requestedCapacity: '3 kW Rooftop Solar',
    selectedPackIds: (templateDraft.kilowattPacks || []).filter(p => p.isSelected !== false).map(p => p.id),
    customNote: 'नमस्ते! आपके कॉल के अनुसार हमने O.G. Powers का कम्पलीट सोलर वेलकम पैक भेजा है।'
  });

  return (
    <div className="p-4 sm:p-6 space-y-6 text-slate-100 overflow-y-auto max-h-[82vh]">
      
      {/* SECTION HEADER & QUICK NAVIGATION */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30">
              <Zap className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-50 flex items-center gap-2 flex-wrap">
                Solar Welcome Pack Engine (Hindi + English)
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Multi-Device Synced
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Dispatch company credentials, gallery portfolio links, social handles & kilowatt package matrix in simple Hindi & English directly to incoming phone leads via WhatsApp & Email.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreviewModal(true)}
            className="px-3.5 py-2 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 text-xs font-bold border border-blue-400/40 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>Dual Live Preview (Email & WhatsApp)</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            disabled={isSaving}
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-semibold border border-white/10 flex items-center gap-1.5 cursor-pointer transition-colors"
            title="Restore default factory template content"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSaving ? 'animate-spin' : ''}`} />
            <span>Restore Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAllChanges}
            disabled={isSaving}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-glow-sun flex items-center gap-1.5 cursor-pointer transition-all"
          >
            {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {/* STATUS BANNER */}
      {saveStatus && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
            saveStatus.type === 'success' 
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
              : 'bg-red-500/20 text-red-300 border-red-500/40'
          }`}
        >
          {saveStatus.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          )}
          <span>{saveStatus.message}</span>
        </motion.div>
      )}

      {/* SUB-TABS NAVIGATION */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3 text-xs">
        <button
          type="button"
          onClick={() => setActiveSubTab('quick_send')}
          className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'quick_send'
              ? 'bg-amber-500 text-slate-950 shadow-glow-sun'
              : 'bg-white/5 text-slate-300 hover:bg-white/10'
          }`}
        >
          <Send className="w-3.5 h-3.5" />
          <span>Quick Dispatch Simulator & Lead Sender</span>
          <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-500/30 text-emerald-200 border border-emerald-400/40">
            Select Lead
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('logs')}
          className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'logs'
              ? 'bg-amber-500 text-slate-950 shadow-glow-sun'
              : 'bg-white/5 text-slate-300 hover:bg-white/10'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Welcome Pack Dispatch History & Lead Records</span>
          <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-black/40 text-amber-300">
            {customerRequests.filter(r => r.welcomePackSent).length}/{customerRequests.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('template')}
          className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'template'
              ? 'bg-amber-500 text-slate-950 shadow-glow-sun'
              : 'bg-white/5 text-slate-300 hover:bg-white/10'
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          <span>Bilingual Content & Links</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('kilowatts')}
          className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'kilowatts'
              ? 'bg-amber-500 text-slate-950 shadow-glow-sun'
              : 'bg-white/5 text-slate-300 hover:bg-white/10'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Kilowatt Packages & Subsidy Matrix</span>
          <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-black/40 text-amber-300">
            {(templateDraft.kilowattPacks || []).length}
          </span>
        </button>
      </div>

      {/* SUB-TAB 1: QUICK DISPATCH SIMULATOR & TEST SENDER */}
      {activeSubTab === 'quick_send' && (
        <div className="space-y-6">
          
          {/* STEP 1: SEARCH & SELECT FROM CUSTOMER REQUESTS */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#061530] via-[#0a2046] to-[#04122d] border border-blue-400/30 shadow-xl space-y-4">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-300 border border-blue-400/30 flex items-center justify-center">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-blue-300 flex items-center gap-2">
                    Step 1: Select Customer Lead from "Customer Requests"
                  </h4>
                  <p className="text-xs text-slate-300">
                    Search and pick an existing lead to auto-fill customer details, address, capacity, and phone number.
                  </p>
                </div>
              </div>

              {onOpenCustomerInquiries && (
                <button
                  type="button"
                  onClick={onOpenCustomerInquiries}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500 hover:text-slate-950 text-amber-300 text-xs font-bold border border-amber-400/40 flex items-center gap-1.5 cursor-pointer transition-all self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New Lead in Customer Requests First</span>
                </button>
              )}
            </div>

            {/* Search Input and Filter Pills */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-8 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={leadSearchQuery}
                  onChange={(e) => setLeadSearchQuery(e.target.value)}
                  placeholder="Search lead by name, phone (+91), city, email, or source..."
                  className="w-full bg-navy-950 border border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-400"
                />
                {leadSearchQuery && (
                  <button 
                    onClick={() => setLeadSearchQuery('')}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="md:col-span-4 flex items-center gap-1.5">
                {[
                  { id: 'all', label: 'All Leads' },
                  { id: 'new', label: 'Not Sent Yet' },
                  { id: 'sent', label: 'Already Sent' }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setLeadStatusFilter(f.id as any)}
                    className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer text-center ${
                      leadStatusFilter === f.id
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-navy-950/80 text-slate-300 border border-white/10 hover:bg-white/5'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Leads Selector Grid / List */}
            <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
              {filteredCustomerLeads.length === 0 ? (
                <div className="p-4 rounded-xl bg-navy-950/60 border border-white/10 text-center text-xs text-slate-400">
                  No matching customer leads found. {leadSearchQuery ? 'Try another search term or ' : ''}
                  <button 
                    type="button" 
                    onClick={onOpenCustomerInquiries} 
                    className="text-amber-300 underline font-semibold cursor-pointer ml-1"
                  >
                    create a new lead in Customer Requests tab
                  </button>.
                </div>
              ) : (
                filteredCustomerLeads.map((lead) => {
                  const isSelected = selectedLeadId === lead.id;
                  return (
                    <div
                      key={lead.id}
                      onClick={() => handleSelectCustomerLead(lead)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                        isSelected
                          ? 'bg-blue-500/25 border-blue-400 text-white shadow-md ring-1 ring-blue-400'
                          : 'bg-navy-950/70 border-white/10 hover:bg-navy-900 hover:border-amber-400/40 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                          isSelected ? 'bg-blue-500 text-white' : 'bg-white/10 text-amber-400'
                        }`}>
                          {lead.name ? lead.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-xs text-white">{lead.name}</span>
                            {getPlatformSourceBadge(lead.source)}
                            {lead.welcomePackSent ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                                <Check className="w-2.5 h-2.5 text-emerald-400" />
                                <span>Sent {lead.welcomePackSentCount || 1}x</span>
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-400/30">
                                Fresh Lead (Unsent)
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-0.5 flex-wrap font-mono">
                            <span>📞 +91 {lead.phone}</span>
                            {lead.email && <span>✉️ {lead.email}</span>}
                            <span>📍 {lead.address || 'Bihar'}</span>
                            <span className="text-amber-300 font-sans">⚡ {lead.capacity || 'Rooftop Solar'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectCustomerLead(lead);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-blue-500 text-white'
                              : 'bg-white/10 hover:bg-amber-500 hover:text-slate-950 text-slate-200'
                          }`}
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>{isSelected ? '✓ Selected' : 'Select Customer'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Selected Lead Highlight Card */}
            {currentSelectedLead && (
              <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-emerald-200">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-white">Active Lead: {currentSelectedLead.name}</span>
                      <span className="font-mono text-emerald-300">({currentSelectedLead.phone})</span>
                      {getPlatformSourceBadge(currentSelectedLead.source)}
                    </div>
                    <p className="text-[11px] text-emerald-300/80 mt-0.5">
                      Dispatching to this lead will automatically update their lead history and sync to all open admin dashboards.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClearSelectedLead}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-red-500/30 text-slate-300 hover:text-red-200 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors self-start sm:self-auto"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear Selection / Manual Entry</span>
                </button>
              </div>
            )}

          </div>

          {/* STEP 2: DISPATCH FORM */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#071A3B] via-[#09224E] to-[#04122C] border border-amber-400/40 shadow-xl space-y-4">
            <div className="border-b border-white/10 pb-3">
              <h4 className="font-bold text-sm text-amber-300 flex items-center gap-2">
                <Send className="w-4 h-4 text-amber-400" />
                Step 2: Dispatch Solar Welcome Pack (WhatsApp / Email)
              </h4>
              <p className="text-xs text-slate-300 mt-1">
                Review details and trigger bilingual WhatsApp message and/or official HTML email with all company credentials and live installation links.
              </p>
            </div>

            {quickSendResult && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
                  quickSendResult.type === 'success'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-red-500/20 text-red-300 border-red-500/40'
                }`}
              >
                {quickSendResult.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                )}
                <span>{quickSendResult.message}</span>
              </motion.div>
            )}

            <form onSubmit={handleExecuteQuickDispatch} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={quickSendForm.customerName}
                    onChange={(e) => setQuickSendForm({ ...quickSendForm, customerName: e.target.value })}
                    placeholder="e.g. Priyanshu Sharma"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-bold focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Customer Phone (WhatsApp) *</label>
                  <input
                    type="tel"
                    required
                    value={quickSendForm.customerPhone}
                    onChange={(e) => setQuickSendForm({ ...quickSendForm, customerPhone: e.target.value })}
                    placeholder="e.g. 9431208910"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-emerald-300 font-mono font-bold focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Customer Email (Optional)</label>
                  <input
                    type="email"
                    value={quickSendForm.customerEmail}
                    onChange={(e) => setQuickSendForm({ ...quickSendForm, customerEmail: e.target.value })}
                    placeholder="e.g. customer@gmail.com"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Customer Location / Address</label>
                  <input
                    type="text"
                    value={quickSendForm.customerAddress}
                    onChange={(e) => setQuickSendForm({ ...quickSendForm, customerAddress: e.target.value })}
                    placeholder="e.g. Gaya Bypass Road, Bihar"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Inquiry Solar Capacity</label>
                  <input
                    type="text"
                    value={quickSendForm.requestedCapacity}
                    onChange={(e) => setQuickSendForm({ ...quickSendForm, requestedCapacity: e.target.value })}
                    placeholder="e.g. 3 kW Residential Rooftop"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Dispatch Channel *</label>
                  <select
                    value={quickSendForm.channel}
                    onChange={(e) => setQuickSendForm({ ...quickSendForm, channel: e.target.value as any })}
                    className="w-full bg-navy-950 border border-amber-400/40 rounded-xl px-3.5 py-2.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400"
                  >
                    <option value="both">📲 WhatsApp + ✉️ Email (Both Channels)</option>
                    <option value="whatsapp">📲 WhatsApp Only (Instant 1-Click Launch)</option>
                    <option value="email">✉️ Official HTML Email Only</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Kilowatt Packages Selection Checkboxes */}
              <div className="p-3.5 rounded-xl bg-navy-900/80 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-amber-300 block">
                    Select Kilowatt Packages to Include in This Dispatch:
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const allPacks = templateDraft.kilowattPacks || [];
                      if (quickSendForm.selectedPackIds.length === allPacks.length) {
                        setQuickSendForm({ ...quickSendForm, selectedPackIds: [] });
                      } else {
                        setQuickSendForm({ ...quickSendForm, selectedPackIds: allPacks.map(p => p.id) });
                      }
                    }}
                    className="text-[11px] text-amber-400 hover:underline cursor-pointer"
                  >
                    {quickSendForm.selectedPackIds.length === (templateDraft.kilowattPacks || []).length ? 'Deselect All' : 'Select All Packages'}
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {(templateDraft.kilowattPacks || []).map((pack) => {
                    const isChecked = quickSendForm.selectedPackIds.includes(pack.id);
                    const titleText = pack.titleHindi || pack.hindiTitle || pack.title || '';
                    return (
                      <label
                        key={pack.id}
                        className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                          isChecked 
                            ? 'bg-amber-500/20 border-amber-400/50 text-amber-200 font-semibold' 
                            : 'bg-white/5 border-white/10 text-slate-400'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setQuickSendForm({ ...quickSendForm, selectedPackIds: [...quickSendForm.selectedPackIds, pack.id] });
                            } else {
                              setQuickSendForm({ ...quickSendForm, selectedPackIds: quickSendForm.selectedPackIds.filter(id => id !== pack.id) });
                            }
                          }}
                          className="w-3.5 h-3.5 rounded text-amber-500 bg-navy-950 border-white/20 focus:ring-0 cursor-pointer"
                        />
                        <span className="truncate">{pack.kw || pack.kilowatt || 0} kW ({titleText.slice(0, 10)}...)</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Custom Note / Call Greeting</label>
                <textarea
                  rows={2}
                  value={quickSendForm.customNote}
                  onChange={(e) => setQuickSendForm({ ...quickSendForm, customNote: e.target.value })}
                  placeholder="Personal greeting note discussed during the phone call..."
                  className="w-full bg-navy-950 border border-white/15 rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-[11px] text-slate-400">
                  ⚡ All company links (YouTube, Facebook, Website, Installation portfolio) will be automatically embedded.
                </p>

                <button
                  type="submit"
                  disabled={quickSendLoading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg flex items-center gap-2 cursor-pointer transition-all"
                >
                  {quickSendLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>Launch Welcome Pack Dispatch Now</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: DISPATCH HISTORY & AUDIT TRAIL */}
      {activeSubTab === 'logs' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-navy-950/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-sm text-amber-300 flex items-center gap-2">
                <History className="w-4 h-4" />
                Welcome Pack Dispatch History & Lead Records
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Track and re-send the Welcome Pack to each customer inquiry across WhatsApp and Email with real-time multi-device sync.
              </p>
            </div>

            {onOpenCustomerInquiries && (
              <button
                type="button"
                onClick={onOpenCustomerInquiries}
                className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-400/30 flex items-center gap-1.5 cursor-pointer"
              >
                <span>View Customer Requests Tab</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* History Search & Filter Toolbar */}
          <div className="p-3.5 rounded-2xl bg-navy-950 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={historySearchQuery}
                onChange={(e) => setHistorySearchQuery(e.target.value)}
                placeholder="Search history by name, phone, platform..."
                className="w-full bg-navy-900 border border-white/15 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              {[
                { id: 'all', label: 'All Leads' },
                { id: 'sent', label: 'Dispatched Only' },
                { id: 'unsent', label: 'Pending / Not Sent' },
                { id: 'multiple', label: 'Sent 2x+' }
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setHistoryFilter(st.id as any)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    historyFilter === st.id
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Table of Leads with Welcome Pack Sent Count */}
          <div className="p-4 rounded-2xl bg-navy-950/80 border border-white/10 overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-white/10 text-slate-400 text-[11px] font-mono uppercase">
                <tr>
                  <th className="pb-2.5">Customer & Source</th>
                  <th className="pb-2.5">Phone / Email</th>
                  <th className="pb-2.5">Inquiry Capacity</th>
                  <th className="pb-2.5">Pack Sent Status</th>
                  <th className="pb-2.5">Total Dispatches</th>
                  <th className="pb-2.5">Last Sent Time</th>
                  <th className="pb-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {filteredHistoryLeads.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-slate-400">
                      No matching records found.
                    </td>
                  </tr>
                ) : (
                  filteredHistoryLeads.map((req) => (
                    <tr key={req.id} className="hover:bg-white/5">
                      <td className="py-3">
                        <div className="font-bold text-slate-100">{req.name}</div>
                        <div className="mt-1">{getPlatformSourceBadge(req.source)}</div>
                      </td>
                      <td className="py-3 font-mono text-[11px]">
                        <div className="text-emerald-300 font-bold">+{req.phone}</div>
                        {req.email ? (
                          <div className="text-slate-400">{req.email}</div>
                        ) : (
                          <div className="text-slate-600 italic">No email</div>
                        )}
                      </td>
                      <td className="py-3 text-amber-300 font-semibold">{req.capacity || 'Rooftop Solar'}</td>
                      <td className="py-3">
                        {req.welcomePackSent ? (
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 inline-flex items-center gap-1">
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Delivered ({req.welcomePackChannel || req.lastWelcomePackChannel || 'whatsapp'})</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-[10px] bg-slate-800 text-slate-400 border border-white/10">
                            Not Sent Yet
                          </span>
                        )}
                      </td>
                      <td className="py-3 font-bold font-mono text-amber-300">
                        {req.welcomePackSentCount || (req.welcomePackSent ? 1 : 0)}x Dispatched
                      </td>
                      <td className="py-3 text-[11px] font-mono text-slate-400">
                        {req.lastWelcomePackSentAt || req.welcomePackSentAt 
                          ? new Date(req.lastWelcomePackSentAt || req.welcomePackSentAt || '').toLocaleString('en-IN', {
                              dateStyle: 'short',
                              timeStyle: 'short'
                            }) 
                          : '—'}
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Re-send Button */}
                          <button
                            type="button"
                            onClick={() => handleQuickResend(req)}
                            disabled={resendingLeadId === req.id}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600/30 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-500/40 text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                            title="Instant 1-Click Re-send via WhatsApp/Email"
                          >
                            {resendingLeadId === req.id ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Send className="w-3.5 h-3.5" />
                            )}
                            <span>Re-send</span>
                          </button>

                          {/* Edit & Re-send Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenEditResendModal(req)}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500 hover:text-slate-950 text-amber-300 border border-amber-400/40 text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
                            title="Edit customer details or custom notes before re-sending"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Edit & Re-send</span>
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

      {/* SUB-TAB 3: BILINGUAL CONTENT & LINKS */}
      {activeSubTab === 'template' && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#071A3B] via-[#09224E] to-[#04122C] border border-amber-400/30 shadow-xl space-y-4">
            <h4 className="font-bold text-sm text-amber-300 flex items-center gap-2 border-b border-white/10 pb-3">
              <Building className="w-4 h-4 text-amber-400" />
              Company Verification Profile & Official Contact Details
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Company Legal Name (English) *</label>
                <input
                  type="text"
                  value={templateDraft.companyName}
                  onChange={(e) => setTemplateDraft({ ...templateDraft, companyName: e.target.value })}
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 font-bold focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">कंपनी का नाम (हिंदी / देवनागरी) *</label>
                <input
                  type="text"
                  value={templateDraft.hindiCompanyName}
                  onChange={(e) => setTemplateDraft({ ...templateDraft, hindiCompanyName: e.target.value })}
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 font-bold focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Brand Tagline (English)</label>
                <input
                  type="text"
                  value={templateDraft.tagline}
                  onChange={(e) => setTemplateDraft({ ...templateDraft, tagline: e.target.value })}
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">कंपनी का नारा (हिंदी)</label>
                <input
                  type="text"
                  value={templateDraft.hindiTagline}
                  onChange={(e) => setTemplateDraft({ ...templateDraft, hindiTagline: e.target.value })}
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Primary Calling Helpline *</label>
                <input
                  type="text"
                  value={templateDraft.phone}
                  onChange={(e) => setTemplateDraft({ ...templateDraft, phone: e.target.value })}
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-amber-300 font-mono font-bold focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">WhatsApp Helpline Number (with country code)</label>
                <input
                  type="text"
                  value={templateDraft.whatsappNumber}
                  onChange={(e) => setTemplateDraft({ ...templateDraft, whatsappNumber: e.target.value })}
                  placeholder="e.g. 919905355016"
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-emerald-300 font-mono font-bold focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Official Company Email</label>
                <input
                  type="email"
                  value={templateDraft.email}
                  onChange={(e) => setTemplateDraft({ ...templateDraft, email: e.target.value })}
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Head Office Address (English)</label>
                <input
                  type="text"
                  value={templateDraft.officeAddress}
                  onChange={(e) => setTemplateDraft({ ...templateDraft, officeAddress: e.target.value })}
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">मुख्यालय पता (हिंदी)</label>
                <input
                  type="text"
                  value={templateDraft.hindiOfficeAddress}
                  onChange={(e) => setTemplateDraft({ ...templateDraft, hindiOfficeAddress: e.target.value })}
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* SOCIAL & PORTFOLIO LINKS */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#071A3B] via-[#09224E] to-[#04122C] border border-amber-400/30 shadow-xl space-y-4">
            <h4 className="font-bold text-sm text-amber-300 flex items-center gap-2 border-b border-white/10 pb-3">
              <LinkIcon className="w-4 h-4 text-amber-400" />
              Direct Installation Showcase & Social Media Verification Links
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Direct Installation Portfolio Gallery URL *</span>
                </label>
                <input
                  type="text"
                  value={templateDraft.gallerySectionUrl}
                  onChange={(e) => setTemplateDraft({ ...templateDraft, gallerySectionUrl: e.target.value })}
                  placeholder="https://ogpowers.com/#portfolio"
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <Youtube className="w-3.5 h-3.5 text-red-400" />
                  <span>YouTube Channel Video Showcase URL</span>
                </label>
                <input
                  type="text"
                  value={templateDraft.youtubeUrl}
                  onChange={(e) => setTemplateDraft({ ...templateDraft, youtubeUrl: e.target.value })}
                  placeholder="https://youtube.com/@ogpowers"
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <Facebook className="w-3.5 h-3.5 text-blue-400" />
                  <span>Facebook Page URL</span>
                </label>
                <input
                  type="text"
                  value={templateDraft.facebookUrl}
                  onChange={(e) => setTemplateDraft({ ...templateDraft, facebookUrl: e.target.value })}
                  placeholder="https://facebook.com/ogpowers"
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Official Website URL</span>
                </label>
                <input
                  type="text"
                  value={templateDraft.websiteUrl}
                  onChange={(e) => setTemplateDraft({ ...templateDraft, websiteUrl: e.target.value })}
                  placeholder="https://ogpowers.com"
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Google Maps Office Direction URL</span>
                </label>
                <input
                  type="text"
                  value={templateDraft.googleMapsLink}
                  onChange={(e) => setTemplateDraft({ ...templateDraft, googleMapsLink: e.target.value })}
                  placeholder="https://maps.google.com/?q=Khiryawan+Gaya"
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 font-mono"
                />
              </div>
            </div>
          </div>

          {/* BILINGUAL INTRO PARAGRAPHS */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#071A3B] via-[#09224E] to-[#04122C] border border-amber-400/30 shadow-xl space-y-4">
            <h4 className="font-bold text-sm text-amber-300 flex items-center gap-2 border-b border-white/10 pb-3">
              <FileText className="w-4 h-4 text-amber-400" />
              Bilingual Customer Greetings & Intro Paragraphs
            </h4>

            <div>
              <label className="block text-xs font-semibold text-amber-300 mb-1">
                हिंदी परिचय पैराग्राफ (Hindi Introduction for Customers) *
              </label>
              <textarea
                rows={3}
                value={templateDraft.introHindi}
                onChange={(e) => setTemplateDraft({ ...templateDraft, introHindi: e.target.value })}
                className="w-full bg-navy-950 border border-white/15 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-amber-400 leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                English Introduction Paragraph *
              </label>
              <textarea
                rows={3}
                value={templateDraft.introEnglish}
                onChange={(e) => setTemplateDraft({ ...templateDraft, introEnglish: e.target.value })}
                className="w-full bg-navy-950 border border-white/15 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-amber-400 leading-relaxed"
              />
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: KILOWATT PACKAGES & SUBSIDY MATRIX */}
      {activeSubTab === 'kilowatts' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-navy-950/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-sm text-amber-300 flex items-center gap-2">
                <Layers className="w-4 h-4" />
                Kilowatt Packages Matrix (1 kW to 25 kW Chakki Mill)
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                These packages appear in the Welcome Pack email table and WhatsApp formatted breakdown.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingPack(null);
                setPackForm({
                  kw: 5,
                  title: '5 kW Commercial / Heavy Residential Solar',
                  titleHindi: '5 किलोवाट हेवी कमर्शियल / घरेलू सोलर सिस्टम',
                  priceRange: '₹2,90,000 - ₹3,20,000',
                  subsidy: '₹78,000 Maximum Subsidy',
                  netPrice: '₹2,12,000 - ₹2,42,000',
                  monthlySavings: '₹6,000 - ₹7,500 / month',
                  spaceRequired: '~500 sq.ft shadow-free rooftop',
                  suitableFor: 'Large Homes, 2-3 ACs, Offices, Shops',
                  suitableForHindi: 'बड़ा घर, 2-3 एसी, दुकान, नर्सिंग होम',
                  isSelected: true
                });
                setShowAddPackModal(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-glow-sun flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom kW Package</span>
            </button>
          </div>

          {/* Kilowatt Packages Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(templateDraft.kilowattPacks || []).map((pack) => (
              <div
                key={pack.id}
                className={`p-4 rounded-2xl border transition-all ${
                  pack.isSelected !== false
                    ? 'bg-navy-950/90 border-amber-400/30'
                    : 'bg-navy-950/40 border-white/5 opacity-70'
                }`}
              >
                <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono font-bold text-xs border border-amber-400/30">
                        {pack.kw || pack.kilowatt || 0} kW System
                      </span>
                      <span className="font-bold text-sm text-slate-100">{pack.title}</span>
                    </div>
                    <p className="text-xs font-semibold text-amber-300/90 mt-1">
                      {pack.titleHindi || pack.hindiTitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTogglePackDefaultSelection(pack.id)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                        pack.isSelected !== false
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : 'bg-white/10 text-slate-400 border-white/10'
                      }`}
                      title="Toggle whether included by default in dispatches"
                    >
                      {pack.isSelected !== false ? 'Active' : 'Disabled'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingPack(pack);
                        setPackForm({
                          kw: pack.kw || pack.kilowatt || 1,
                          title: pack.title,
                          titleHindi: pack.titleHindi || pack.hindiTitle || '',
                          priceRange: pack.priceRange || pack.priceEst || '',
                          subsidy: pack.subsidy,
                          netPrice: pack.netPrice || pack.netCost || '',
                          monthlySavings: pack.monthlySavings,
                          spaceRequired: pack.spaceRequired,
                          suitableFor: pack.suitableFor,
                          suitableForHindi: pack.suitableForHindi || pack.hindiSuitableFor || '',
                          isSelected: pack.isSelected !== false
                        });
                        setShowAddPackModal(true);
                      }}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-xs cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeletePack(pack.id)}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white text-xs cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-3 font-mono">
                  <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                    <span className="text-[10px] text-slate-400 block font-sans">Est. Cost (अनुमानित लागत):</span>
                    <span className="text-slate-200 font-bold">{pack.priceRange || pack.priceEst}</span>
                  </div>
                  <div className="bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/20">
                    <span className="text-[10px] text-emerald-300 block font-sans">Govt Subsidy (सब्सिडी):</span>
                    <span className="text-emerald-400 font-bold">{pack.subsidy}</span>
                  </div>
                  <div className="bg-amber-500/10 p-2 rounded-xl border border-amber-500/20">
                    <span className="text-[10px] text-amber-300 block font-sans">Net Cost (शुद्ध खर्च):</span>
                    <span className="text-amber-400 font-bold">{pack.netPrice || pack.netCost}</span>
                  </div>
                  <div className="bg-blue-500/10 p-2 rounded-xl border border-blue-500/20">
                    <span className="text-[10px] text-blue-300 block font-sans">Monthly Savings (बचत):</span>
                    <span className="text-blue-300 font-bold">{pack.monthlySavings}</span>
                  </div>
                </div>

                <div className="pt-2 text-[11px] text-slate-400 space-y-1">
                  <p>
                    <strong className="text-slate-300">Space:</strong> {pack.spaceRequired}
                  </p>
                  <p>
                    <strong className="text-slate-300">Suitable For:</strong> {pack.suitableFor}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: EDIT & RE-SEND */}
      {showEditResendModal && editingResendLead && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="relative max-w-xl w-full bg-[#071A3B] border border-amber-400/40 rounded-3xl p-6 space-y-4 shadow-2xl text-slate-100 my-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
                  <Edit2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-amber-300 text-base">Edit Details & Re-send Welcome Pack</h4>
                  <p className="text-xs text-slate-400">Update phone, email, notes or packages for {editingResendLead.name}.</p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setShowEditResendModal(false);
                  setEditingResendLead(null);
                }} 
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteEditResend} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={resendForm.name}
                    onChange={(e) => setResendForm({ ...resendForm, name: e.target.value })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number (WhatsApp) *</label>
                  <input
                    type="tel"
                    required
                    value={resendForm.phone}
                    onChange={(e) => setResendForm({ ...resendForm, phone: e.target.value })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-emerald-300 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={resendForm.email}
                    onChange={(e) => setResendForm({ ...resendForm, email: e.target.value })}
                    placeholder="customer@gmail.com"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Dispatch Channel *</label>
                  <select
                    value={resendForm.channel}
                    onChange={(e) => setResendForm({ ...resendForm, channel: e.target.value as any })}
                    className="w-full bg-navy-950 border border-amber-400/40 rounded-xl px-3 py-2 text-xs text-amber-300 font-bold"
                  >
                    <option value="both">📲 WhatsApp + ✉️ Email (Both Channels)</option>
                    <option value="whatsapp">📲 WhatsApp Only (Instant Launch)</option>
                    <option value="email">✉️ Official HTML Email Only</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Address / Location</label>
                  <input
                    type="text"
                    value={resendForm.address}
                    onChange={(e) => setResendForm({ ...resendForm, address: e.target.value })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Solar Capacity</label>
                  <input
                    type="text"
                    value={resendForm.capacity}
                    onChange={(e) => setResendForm({ ...resendForm, capacity: e.target.value })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Custom Note / Greeting</label>
                <textarea
                  rows={2}
                  value={resendForm.customNote}
                  onChange={(e) => setResendForm({ ...resendForm, customNote: e.target.value })}
                  className="w-full bg-navy-950 border border-white/15 rounded-xl p-2.5 text-xs text-slate-100"
                />
              </div>

              {/* Package checkboxes */}
              <div className="p-3 rounded-xl bg-navy-900 border border-white/10 space-y-1.5">
                <label className="text-[11px] font-bold text-amber-300 block">Kilowatt Packages to Include:</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(templateDraft.kilowattPacks || []).map((pack) => {
                    const isChecked = resendForm.selectedPackIds.includes(pack.id);
                    return (
                      <label key={pack.id} className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setResendForm({ ...resendForm, selectedPackIds: [...resendForm.selectedPackIds, pack.id] });
                            } else {
                              setResendForm({ ...resendForm, selectedPackIds: resendForm.selectedPackIds.filter(id => id !== pack.id) });
                            }
                          }}
                          className="w-3.5 h-3.5 rounded text-amber-500 bg-navy-950 border-white/20"
                        />
                        <span>{pack.kw || pack.kilowatt} kW</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditResendModal(false);
                    setEditingResendLead(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resendLoading}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun flex items-center gap-1.5 cursor-pointer"
                >
                  {resendLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Send with Updated Details</span>
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      )}

      {/* MODAL: ADD / EDIT KILOWATT PACKAGE */}
      {showAddPackModal && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="relative max-w-xl w-full bg-[#071A3B] border border-amber-400/40 rounded-3xl p-6 space-y-4 shadow-2xl text-slate-100 my-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h4 className="font-bold text-amber-300 text-base flex items-center gap-2">
                <Layers className="w-5 h-5 text-amber-400" />
                {editingPack ? `Edit ${editingPack.kw || editingPack.kilowatt || ''} kW Solar Package` : 'Add New Kilowatt Package'}
              </h4>
              <button onClick={() => setShowAddPackModal(false)} className="text-slate-400 hover:text-white p-1 cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePack} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Kilowatt (kW) *</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={packForm.kw}
                    onChange={(e) => setPackForm({ ...packForm, kw: parseFloat(e.target.value) || 1 })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100 font-bold"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Package Title (English) *</label>
                  <input
                    type="text"
                    required
                    value={packForm.title}
                    onChange={(e) => setPackForm({ ...packForm, title: e.target.value })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Package Title (Hindi / देवनागरी) *</label>
                <input
                  type="text"
                  required
                  value={packForm.titleHindi}
                  onChange={(e) => setPackForm({ ...packForm, titleHindi: e.target.value })}
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100 font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Est. Cost (लागत)</label>
                  <input
                    type="text"
                    value={packForm.priceRange}
                    onChange={(e) => setPackForm({ ...packForm, priceRange: e.target.value })}
                    placeholder="e.g. ₹1,90,000 - ₹2,10,000"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Central DBT Subsidy</label>
                  <input
                    type="text"
                    value={packForm.subsidy}
                    onChange={(e) => setPackForm({ ...packForm, subsidy: e.target.value })}
                    placeholder="e.g. ₹78,000 Maximum Subsidy"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-emerald-300 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Net Cost (शुद्ध खर्च)</label>
                  <input
                    type="text"
                    value={packForm.netPrice}
                    onChange={(e) => setPackForm({ ...packForm, netPrice: e.target.value })}
                    placeholder="e.g. ₹1,12,000 - ₹1,32,000"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-amber-300 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Monthly Bill Savings</label>
                  <input
                    type="text"
                    value={packForm.monthlySavings}
                    onChange={(e) => setPackForm({ ...packForm, monthlySavings: e.target.value })}
                    placeholder="e.g. ₹3,500 / month (360+ units)"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Rooftop Space Required</label>
                  <input
                    type="text"
                    value={packForm.spaceRequired}
                    onChange={(e) => setPackForm({ ...packForm, spaceRequired: e.target.value })}
                    placeholder="e.g. ~300 sq.ft shadow-free rooftop"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Suitable For (English)</label>
                  <input
                    type="text"
                    value={packForm.suitableFor}
                    onChange={(e) => setPackForm({ ...packForm, suitableFor: e.target.value })}
                    placeholder="e.g. 3-4 BHK Homes, 1.5 Ton AC, Submersible"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Suitable For (Hindi / देवनागरी)</label>
                  <input
                    type="text"
                    value={packForm.suitableForHindi}
                    onChange={(e) => setPackForm({ ...packForm, suitableForHindi: e.target.value })}
                    placeholder="e.g. 3-4 कमरा, 1.5 टन एसी, समर्सिबल"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAddPackModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{editingPack ? 'Update Package' : 'Add Package'}</span>
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      )}

      {/* DUAL LIVE PREVIEW MODAL */}
      {showPreviewModal && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          <div className="relative max-w-4xl w-full bg-[#071A3B] border border-amber-400/40 rounded-3xl p-6 space-y-4 shadow-2xl text-slate-100 my-auto max-h-[90vh] flex flex-col">
            
            <div className="flex items-center justify-between border-b border-white/10 pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-amber-400" />
                <div>
                  <h4 className="font-bold text-amber-300 text-base">Solar Welcome Pack Live Dual Preview</h4>
                  <p className="text-xs text-slate-400">View exact format received by customer in WhatsApp and Email inbox.</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Switcher */}
                <div className="flex bg-navy-950 p-1 rounded-xl border border-white/15">
                  <button
                    onClick={() => setPreviewTab('email')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      previewTab === 'email' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email HTML Preview</span>
                  </button>
                  <button
                    onClick={() => setPreviewTab('whatsapp')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      previewTab === 'whatsapp' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    <span>WhatsApp Text Preview</span>
                  </button>
                </div>

                <button onClick={() => setShowPreviewModal(false)} className="text-slate-400 hover:text-white p-1 cursor-pointer">
                  ✕
                </button>
              </div>
            </div>

            {/* PREVIEW TAB 1: EMAIL CANVAS */}
            {previewTab === 'email' && (
              <div className="flex-1 overflow-y-auto rounded-2xl bg-[#030914] border border-white/15 p-4 sm:p-6 space-y-4 font-sans text-slate-800">
                <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
                  {/* Email Header */}
                  <div className="bg-[#071A3B] p-6 text-center text-white border-b-4 border-amber-500">
                    <div className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 font-mono text-[10px] uppercase font-bold tracking-wider mb-2">
                      ☀️ Solar Welcome Pack & Company Profile
                    </div>
                    <h2 className="text-xl font-bold text-white tracking-wide">{templateDraft.companyName}</h2>
                    <p className="text-sm font-semibold text-amber-400 mt-0.5">{templateDraft.hindiCompanyName}</p>
                    <p className="text-xs text-slate-300 mt-1">{templateDraft.tagline}</p>
                  </div>

                  {/* Email Body */}
                  <div className="p-6 space-y-5 text-xs leading-relaxed text-slate-700">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        🙏 नमस्ते Priyanshu Sharma जी (Hello Priyanshu Sharma),
                      </h3>
                      <p className="mt-2 text-slate-700 bg-amber-50/80 p-3 rounded-xl border border-amber-200">
                        {templateDraft.introHindi}
                      </p>
                      <p className="mt-2 text-slate-600">
                        {templateDraft.introEnglish}
                      </p>
                    </div>

                    {/* Direct Links Action Box */}
                    <div className="bg-slate-900 text-white rounded-xl p-4 space-y-2 border border-amber-400/30">
                      <span className="font-bold text-xs text-amber-400 block uppercase tracking-wider">
                        🌟 Official Company Links & Live Work Verification:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1">
                        <a href={templateDraft.gallerySectionUrl || '/#portfolio'} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 p-2 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-400/30 hover:bg-amber-500 hover:text-slate-950 font-bold">
                          <span>📸 Direct Installations Showcase</span>
                          <ExternalLink className="w-3 h-3 ml-auto" />
                        </a>
                        <a href={templateDraft.youtubeUrl || 'https://youtube.com/@ogpowers'} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 p-2 rounded-lg bg-red-500/20 text-red-300 border border-red-400/30 hover:bg-red-500 hover:text-white font-bold">
                          <span>🎥 YouTube Videos & Reviews</span>
                          <ExternalLink className="w-3 h-3 ml-auto" />
                        </a>
                        <a href={templateDraft.websiteUrl || '/'} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 p-2 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-400/30 hover:bg-blue-500 hover:text-white font-bold">
                          <span>🌐 Official Website</span>
                          <ExternalLink className="w-3 h-3 ml-auto" />
                        </a>
                        <a href={templateDraft.facebookUrl || 'https://facebook.com/ogpowers'} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 p-2 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 hover:bg-indigo-500 hover:text-white font-bold">
                          <span>📘 Facebook Page</span>
                          <ExternalLink className="w-3 h-3 ml-auto" />
                        </a>
                      </div>
                    </div>

                    {/* Kilowatt Matrix */}
                    <div className="space-y-2">
                      <span className="font-bold text-slate-900 text-xs block">
                        ⚡ Popular Solar Packages & PM Surya Ghar Subsidy Matrix:
                      </span>
                      <table className="w-full text-[11px] border border-slate-200 rounded-lg overflow-hidden">
                        <thead className="bg-slate-100 text-slate-800 font-bold">
                          <tr>
                            <th className="p-2 text-left">Capacity (क्षमता)</th>
                            <th className="p-2 text-left">Est. Cost</th>
                            <th className="p-2 text-left">Govt Subsidy</th>
                            <th className="p-2 text-left">Net Cost (शुद्ध)</th>
                            <th className="p-2 text-left">Savings/Mo</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {(templateDraft.kilowattPacks || []).filter(p => p.isSelected !== false).map((pack) => (
                            <tr key={pack.id}>
                              <td className="p-2 font-bold text-slate-900">{pack.kw || pack.kilowatt || 0} kW ({pack.titleHindi || pack.hindiTitle})</td>
                              <td className="p-2">{pack.priceRange || pack.priceEst}</td>
                              <td className="p-2 text-emerald-700 font-bold">{pack.subsidy}</td>
                              <td className="p-2 text-amber-700 font-bold">{pack.netPrice || pack.netCost}</td>
                              <td className="p-2 text-emerald-600">{pack.monthlySavings}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Why Choose Us */}
                    <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-1.5">
                      <span className="font-bold text-slate-900 text-xs block">
                        🏆 Why Choose O.G. Powers (INDIA) Pvt. Ltd.?
                      </span>
                      <ul className="list-disc list-inside text-[11px] text-slate-700 space-y-1">
                        <li>₹78,000 Direct DBT Bank Subsidy Assistance (PM Surya Ghar: Muft Bijli Yojana)</li>
                        <li>25-Year Performance Warranty on Tier-1 Bifacial Solar Panels</li>
                        <li>100% Free DISCOM Net-Metering & Bi-directional Meter Paperwork</li>
                        <li>Low-Interest 7% Solar Bank Loan & Easy EMI Facility (SBI, Canara, PNB)</li>
                        <li>25 kW - 30 HP Diesel-Free Heavy Duty Chakki Atta Mill Solar Drives</li>
                      </ul>
                    </div>

                    {/* Footer */}
                    <div className="border-t border-slate-200 pt-3 text-[11px] text-slate-500 space-y-1 text-center">
                      <p className="font-bold text-slate-800">{templateDraft.companyName} {templateDraft.hindiCompanyName ? `(${templateDraft.hindiCompanyName})` : ''}</p>
                      <p>Helpline: {templateDraft.phone} | WhatsApp: {templateDraft.whatsappNumber}</p>
                      <p>Email: {templateDraft.email} | Address: {templateDraft.officeAddress}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PREVIEW TAB 2: WHATSAPP FORMAT */}
            {previewTab === 'whatsapp' && (
              <div className="flex-1 overflow-y-auto rounded-2xl bg-[#0b141a] border border-white/15 p-4 sm:p-6 space-y-4 font-mono text-xs">
                <div className="flex items-center justify-between bg-emerald-950/60 p-3 rounded-xl border border-emerald-500/30">
                  <div className="flex items-center gap-2 text-emerald-300 font-bold">
                    <MessageCircle className="w-4 h-4 fill-current" />
                    <span>WhatsApp Formatted Output</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(currentWhatsAppText);
                        setCopiedWhatsApp(true);
                        setTimeout(() => setCopiedWhatsApp(false), 3000);
                      }}
                      className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      {copiedWhatsApp ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedWhatsApp ? 'Copied!' : 'Copy WhatsApp Text'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const url = createWelcomePackWhatsAppUrl(
                          templateDraft.whatsappNumber || '919905355016',
                          currentWhatsAppText
                        );
                        window.open(url, '_blank');
                      }}
                      className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Test WhatsApp</span>
                    </button>
                  </div>
                </div>

                <div className="bg-[#111b21] p-4 rounded-xl border border-white/10 text-emerald-200 whitespace-pre-wrap leading-relaxed select-all">
                  {currentWhatsAppText}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 shrink-0 border-t border-white/10">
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

    </div>
  );
}
