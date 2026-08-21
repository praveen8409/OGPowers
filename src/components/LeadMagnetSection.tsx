import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileText,
  Download,
  CheckCircle2,
  Building2,
  Home,
  Zap,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Send,
  X,
  PhoneCall,
  MapPin,
  Check,
  BookOpen,
  Award,
  Factory
} from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { LeadMagnet } from '../types';

const getMagnetIcon = (category: string, iconName?: string) => {
  if (iconName === 'Home') return Home;
  if (iconName === 'Factory') return Factory;
  if (iconName === 'Zap') return Zap;
  if (iconName === 'BookOpen') return BookOpen;
  if (iconName === 'FileText') return FileText;
  if (iconName === 'Building2') return Building2;

  if (category === 'residential') return Home;
  if (category === 'commercial') return Factory;
  if (category === 'agricultural') return Zap;
  return FileText;
};

export default function LeadMagnetSection() {
  const { leadMagnets, addCustomerRequest, companyConfig } = useSiteContext();
  const [selectedMagnet, setSelectedMagnet] = useState<LeadMagnet | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'residential' | 'commercial' | 'agricultural'>('all');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    monthlyBill: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [submittedMagnet, setSubmittedMagnet] = useState<LeadMagnet | null>(null);

  const activeMagnets = (leadMagnets || []).filter(m => m.isActive !== false);

  const filteredMagnets = activeTab === 'all'
    ? activeMagnets
    : activeMagnets.filter(m => m.category === activeTab);

  const handleOpenModal = (magnet: LeadMagnet) => {
    setSelectedMagnet(magnet);
    setDownloadSuccess(false);
    setFormData({
      name: '',
      phone: '',
      email: '',
      address: '',
      monthlyBill: '',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim() || !selectedMagnet) return;

    setIsSubmitting(true);

    // Save lead into customer requests database
    addCustomerRequest({
      name: formData.name,
      phone: formData.phone,
      email: formData.email ? formData.email.trim().toLowerCase() : undefined,
      address: formData.address || 'Not Provided',
      monthlyBill: formData.monthlyBill || 'Not Provided',
      message: `Downloaded Lead Magnet: ${selectedMagnet.title} (${selectedMagnet.badge})`,
      source: `Lead Magnet: ${selectedMagnet.title}`
    });

    setTimeout(() => {
      setIsSubmitting(false);
      setDownloadSuccess(true);
      setSubmittedMagnet(selectedMagnet);

      // Auto trigger simulated PDF download
      const element = document.createElement('a');
      const fileContent = `
===================================================================
OG POWERS SOLAR ENERGY - EXCLUSIVE KNOWLEDGE GUIDE
Title: ${selectedMagnet.title}
Target Audience: ${selectedMagnet.badge}
===================================================================

Dear ${formData.name},

Thank you for requesting this guide from OG Powers Solar Solutions.

KEY TAKEAWAYS & HIGHLIGHTS:
${selectedMagnet.highlights.map((h, i) => `${i + 1}. ${h}`).join('\n')}

EXPERT TAKEAWAYS:
${selectedMagnet.keyTakeaways.map((k, i) => `• ${k}`).join('\n')}

NEED PERSONALIZED SOLAR CONSULTATION?
Call/WhatsApp OG Powers Solar Experts: ${companyConfig.phones?.[0] || '+91-9905355016'}
Address: ${companyConfig.address}
Website: www.ogpowers.com
      `;
      const blob = new Blob([fileContent], { type: 'text/plain' });
      element.href = URL.createObjectURL(blob);
      element.download = selectedMagnet.pdfTitle.replace('.pdf', '.txt');
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }, 600);
  };

  const handleWhatsAppShare = () => {
    if (!submittedMagnet) return;
    const cleanPhone = companyConfig.whatsappNumber.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(
      `Hello OG Powers, I just requested the free guide: "${submittedMagnet.title}". Please send me the detailed PDF and solar proposal on WhatsApp.\n\nMy Name: ${formData.name}\nPhone: ${formData.phone}\nLocation: ${formData.address || 'N/A'}`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
  };

  return (
    <section id="free-guides" className="scroll-mt-28 py-20 bg-[#050E24] relative overflow-hidden border-t border-white/5">
      {/* Background Decorative Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-amber-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[300px] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Title */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span>Free Expert Solar Guides & Checklists</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-100 tracking-tight leading-tight">
            Download Industry-Specific <br />
            <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200 bg-clip-text text-transparent">
              Solar Blueprints & Guides
            </span>
          </h2>
          <p className="mt-4 text-slate-300 text-base sm:text-lg leading-relaxed">
            Get actionable insights, government subsidy rules, bank EMI calculation formulas, and tax saving strategies tailored specifically for your property type.
          </p>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
            {[
              { id: 'all', label: 'All Segments' },
              { id: 'residential', label: 'Homes & Societies' },
              { id: 'commercial', label: 'Commercial & Factories' },
              { id: 'agricultural', label: 'Flour Mills & Agriculture' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Lead Magnet Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filteredMagnets.map(magnet => {
            const Icon = getMagnetIcon(magnet.category, magnet.iconName);
            const badgeColorClass = magnet.badgeColor || (
              magnet.category === 'residential' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
              magnet.category === 'commercial' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
              'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
            );
            return (
              <motion.div
                key={magnet.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass-card rounded-2xl overflow-hidden border border-white/10 bg-[#071A3B]/60 flex flex-col justify-between hover:border-amber-400/40 transition-all duration-300 group shadow-xl"
              >
                <div>
                  {/* Image Banner */}
                  <div className="relative h-48 overflow-hidden bg-slate-900">
                    <img
                      src={magnet.coverImage}
                      alt={magnet.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#071A3B] via-transparent to-black/40" />

                    {/* Segment Badge */}
                    <div className="absolute top-3 left-3">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-md ${badgeColorClass}`}>
                        <Icon className="w-3.5 h-3.5" />
                        {magnet.badge}
                      </span>
                    </div>

                    {/* File Info */}
                    <div className="absolute bottom-3 right-3 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-[11px] text-slate-300 font-medium">
                      {magnet.fileSize} • {magnet.pages} Pages
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-100 group-hover:text-amber-400 transition-colors leading-snug">
                      {magnet.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-300 line-clamp-3 leading-relaxed">
                      {magnet.subtitle}
                    </p>

                    {/* Bullet Highlights */}
                    <div className="mt-5 space-y-2 pt-4 border-t border-white/10">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400/90">
                        What's Included:
                      </p>
                      {magnet.highlights.map((h, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Action CTA */}
                <div className="p-6 pt-0 mt-4">
                  <button
                    onClick={() => handleOpenModal(magnet)}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-sm shadow-md shadow-amber-500/20 hover:shadow-amber-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer group/btn"
                  >
                    <Download className="w-4 h-4 text-slate-950 group-hover/btn:-translate-y-0.5 transition-transform" />
                    <span>Get Free Guide (Instant PDF)</span>
                    <ArrowRight className="w-4 h-4 ml-auto text-slate-950/70 group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Lead Capture Modal */}
      <AnimatePresence>
        {selectedMagnet && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-lg glass-card bg-[#071A3B] border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedMagnet(null)}
                className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>

              {!downloadSuccess ? (
                <>
                  {/* Modal Header */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        {selectedMagnet.badge}
                      </span>
                      <h3 className="text-lg font-bold text-slate-100 leading-snug">
                        {selectedMagnet.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 mb-6 bg-slate-900/50 p-3 rounded-xl border border-white/5">
                    Please provide your details below to receive the free <strong>{selectedMagnet.pdfTitle}</strong> guide instantly via PDF download and WhatsApp.
                  </p>

                  {/* Form */}
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-200 mb-1">
                        Full Name <span className="text-amber-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rajesh Kumar"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-slate-100 text-sm focus:outline-none focus:border-amber-400 transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-200 mb-1">
                          Phone / WhatsApp <span className="text-amber-400">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="e.g. 9876543210"
                          value={formData.phone}
                          onChange={e => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-slate-100 text-sm focus:outline-none focus:border-amber-400 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-200 mb-1">
                          Email Address (Optional)
                        </label>
                        <input
                          type="email"
                          placeholder="e.g. rajesh@gmail.com"
                          value={formData.email}
                          onChange={e => setFormData({ ...formData, email: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-slate-100 text-sm focus:outline-none focus:border-amber-400 transition-colors font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-200 mb-1">
                          Location / District
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Patna, Bihar"
                          value={formData.address}
                          onChange={e => setFormData({ ...formData, address: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-slate-100 text-sm focus:outline-none focus:border-amber-400 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-200 mb-1">
                          Avg. Monthly Power Bill
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. ₹3,500 / month"
                          value={formData.monthlyBill}
                          onChange={e => setFormData({ ...formData, monthlyBill: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-slate-100 text-sm focus:outline-none focus:border-amber-400 transition-colors"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 px-4 mt-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-extrabold text-sm shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <span>Preparing Your Download...</span>
                      ) : (
                        <>
                          <Download className="w-4 h-4 text-slate-950" />
                          <span>Download Free PDF Guide Now</span>
                        </>
                      )}
                    </button>

                    <p className="text-[11px] text-slate-400 text-center mt-2 flex items-center justify-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                      <span>Zero Spam Guarantee. Your information is 100% confidential.</span>
                    </p>
                  </form>
                </>
              ) : (
                /* Success Screen */
                <div className="text-center py-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto mb-4">
                    <Check className="w-8 h-8" />
                  </div>

                  <h3 className="text-2xl font-extrabold text-slate-100">
                    Guide Download Started!
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-300">
                    Thank you, <strong>{formData.name}</strong>. Your copy of <strong>{submittedMagnet?.pdfTitle}</strong> has been generated and saved.
                  </p>

                  <div className="mt-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-left">
                    <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">
                      Instant Delivery via WhatsApp:
                    </p>
                    <p className="text-xs text-slate-200 mb-3">
                      Would you like our solar team to send this guide directly to your WhatsApp number ({formData.phone}) along with a free feasibility estimate?
                    </p>
                    <button
                      onClick={handleWhatsAppShare}
                      className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
                    >
                      <Send className="w-4 h-4 text-white" />
                      <span>Get Guide & Proposal on WhatsApp</span>
                    </button>
                  </div>

                  <button
                    onClick={() => setSelectedMagnet(null)}
                    className="mt-6 text-xs text-slate-400 hover:text-slate-200 underline cursor-pointer"
                  >
                    Close & Return to Website
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
