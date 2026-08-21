import React, { useEffect, useState } from 'react';
import { 
  BellRing, X, PhoneCall, MessageCircle, ArrowUpRight, 
  MapPin, Zap, Clock, ShieldCheck, Sparkles, Volume2, Users, CheckCircle2, Share2
} from 'lucide-react';
import { CustomerRequest, CompanyConfig } from '../types';
import { 
  formatLeadWhatsAppMessage, 
  formatBatchLeadsWhatsAppMessage, 
  createWhatsAppLeadUrl, 
  playNotificationChime 
} from '../utils/notificationSound';

interface LeadAlertToastProps {
  lead: CustomerRequest | null;
  missedLeads?: CustomerRequest[];
  companyConfig: CompanyConfig;
  adminWhatsAppNumber?: string;
  onDismiss: () => void;
  onOpenAdminLeads?: () => void;
  onMarkAllAsSeen?: () => void;
}

export const LeadAlertToast: React.FC<LeadAlertToastProps> = ({
  lead,
  missedLeads = [],
  companyConfig,
  adminWhatsAppNumber,
  onDismiss,
  onOpenAdminLeads,
  onMarkAllAsSeen
}) => {
  const [progress, setProgress] = useState(100);
  const [isPaused, setIsPaused] = useState(false);

  const effectiveLeads = missedLeads.length > 0 ? missedLeads : (lead ? [lead] : []);
  const isMultiple = effectiveLeads.length > 1;
  const currentLead = lead || effectiveLeads[0];

  // Auto-dismiss countdown timer (longer for multiple missed leads: 20s, single: 14s)
  useEffect(() => {
    if (!currentLead && effectiveLeads.length === 0) return;
    setProgress(100);

    const duration = isMultiple ? 20000 : 14000;
    const intervalTime = 100;
    const step = (intervalTime / duration) * 100;

    const timer = setInterval(() => {
      if (!isPaused) {
        setProgress(prev => {
          if (prev <= step) {
            clearInterval(timer);
            onDismiss();
            return 0;
          }
          return prev - step;
        });
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [currentLead, effectiveLeads.length, isMultiple, isPaused, onDismiss]);

  if (!currentLead && effectiveLeads.length === 0) return null;

  const targetAdminWhatsApp = adminWhatsAppNumber || companyConfig.whatsappNumber || '917070707481';

  // URLs for single or batch
  const singleAdminMsg = currentLead ? formatLeadWhatsAppMessage(currentLead, companyConfig.legalName) : '';
  const batchAdminMsg = isMultiple ? formatBatchLeadsWhatsAppMessage(effectiveLeads, companyConfig.legalName) : singleAdminMsg;
  const adminWhatsAppUrl = createWhatsAppLeadUrl(targetAdminWhatsApp, isMultiple ? batchAdminMsg : singleAdminMsg);

  // Customer Direct Welcome WhatsApp
  const customerDirectMsg = currentLead 
    ? `Hello ${currentLead.name || 'Sir/Ma\'am'},\n\nThank you for reaching out to *${companyConfig.legalName || 'O.G. Powers (INDIA) Pvt. Ltd.'}* regarding rooftop solar installation (${currentLead.capacity || 'Solar Solution'}).\n\nOur certified solar technician has received your inquiry for *${currentLead.address || 'your premises'}* and is ready to assist you with free rooftop survey, load calculation & PM Surya Ghar subsidy approval.\n\nBest Regards,\nO.G. Powers Team\n📞 +91 ${companyConfig.phones?.[0] || '7070707481'}`
    : '';
  const customerWhatsAppUrl = currentLead ? createWhatsAppLeadUrl(currentLead.phone, customerDirectMsg) : '';

  return (
    <div 
      className="fixed top-5 right-4 sm:right-6 z-[99999] max-w-md w-[calc(100vw-32px)] sm:w-full animate-in fade-in slide-in-from-top-4 duration-300 pointer-events-auto"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative rounded-2xl bg-gradient-to-b from-[#091838]/95 to-[#040e24]/95 backdrop-blur-xl border-2 border-amber-400/80 shadow-[0_20px_60px_-15px_rgba(245,158,11,0.5)] overflow-hidden text-slate-100 p-4 sm:p-5">
        {/* Glowing Ambient Top Accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-emerald-400 to-amber-500 animate-pulse" />

        {/* Progress Bar (Countdown) */}
        <div 
          className="absolute bottom-0 left-0 h-1 bg-amber-400/80 transition-all ease-linear"
          style={{ width: `${progress}%` }}
        />

        {/* Header Row */}
        <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-400 flex items-center justify-center font-bold shadow-lg shadow-amber-500/10">
                {isMultiple ? (
                  <Users className="w-5 h-5 animate-bounce text-amber-400" />
                ) : (
                  <BellRing className="w-4 h-4 animate-bounce text-amber-400" />
                )}
              </div>
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400" />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full bg-red-500/25 text-red-200 border border-red-500/40 animate-pulse flex items-center gap-1">
                  <span>⚡</span>
                  {isMultiple ? `${effectiveLeads.length} Missed Inquiries` : 'New Consultation Request'}
                </span>
                <span className="text-[10px] text-amber-300 font-bold bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                  Admin Alert
                </span>
              </div>
              <p className="text-xs text-slate-200 font-semibold mt-0.5">
                {isMultiple 
                  ? `${effectiveLeads.length} consultation requests received while logged out`
                  : 'Customer requested rooftop survey & subsidy details'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => playNotificationChime()}
              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-white/10 transition-colors"
              title="Test Melodic Audio Chime"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                if (onMarkAllAsSeen) onMarkAllAsSeen();
                onDismiss();
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Dismiss alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Section: Multiple Leads Digest OR Single Lead Card */}
        {isMultiple ? (
          <div className="mt-3 space-y-2 text-xs">
            <div className="bg-white/5 p-2.5 rounded-xl border border-white/10 max-h-44 overflow-y-auto space-y-2 divide-y divide-white/5">
              {effectiveLeads.slice(0, 3).map((l, i) => (
                <div key={l.id || i} className={`pt-2 first:pt-0 flex items-center justify-between gap-2`}>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-100 truncate text-xs">{l.name || 'Customer'}</span>
                      <span className="text-[10px] text-emerald-400 font-mono font-semibold">{l.capacity || '3 kW'}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate flex items-center gap-1">
                      <MapPin className="w-2.5 h-2.5 text-amber-400" />
                      {l.address || 'Bihar'} • <span className="font-mono text-slate-300">+{l.phone}</span>
                    </p>
                  </div>
                  <a
                    href={`tel:${l.phone}`}
                    className="p-1.5 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-400/30 shrink-0"
                    title={`Call ${l.name}`}
                  >
                    <PhoneCall className="w-3 h-3" />
                  </a>
                </div>
              ))}
              {effectiveLeads.length > 3 && (
                <div className="pt-2 text-center text-[10px] font-bold text-amber-300">
                  + {effectiveLeads.length - 3} more new consultation requests waiting
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-3 space-y-2 text-xs">
            {/* Customer Name & Phone */}
            <div className="flex items-center justify-between gap-2 flex-wrap bg-white/5 p-2.5 rounded-xl border border-white/5">
              <div className="min-w-0 flex-1">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">Customer</span>
                <h5 className="font-display font-bold text-sm text-slate-100 truncate">
                  {currentLead.name}
                </h5>
              </div>

              <a
                href={`tel:${currentLead.phone}`}
                className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-mono font-bold flex items-center gap-1 border border-amber-400/30 transition-colors"
                title="Click to Call Customer"
              >
                <PhoneCall className="w-3 h-3 text-amber-400" />
                <span>+91 {currentLead.phone}</span>
              </a>
            </div>

            {/* Location & Requirement */}
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <MapPin className="w-2.5 h-2.5 text-amber-400" /> Location
                </span>
                <p className="font-semibold text-slate-200 truncate mt-0.5">
                  {currentLead.address || 'Bihar / Jharkhand'}
                </p>
              </div>

              <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Zap className="w-2.5 h-2.5 text-emerald-400" /> Solar Requirement
                </span>
                <p className="font-semibold text-emerald-300 truncate mt-0.5">
                  {currentLead.capacity || currentLead.monthlyBill || '3 kW System'}
                </p>
              </div>
            </div>

            {currentLead.message && (
              <div className="bg-black/30 p-2 rounded-xl border border-white/5 text-[11px] text-slate-300 line-clamp-2 italic">
                "{currentLead.message}"
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-3.5 pt-2.5 border-t border-white/10 flex flex-col gap-2">
          {/* Primary Actions: Send to WhatsApp */}
          <div className="grid grid-cols-2 gap-2">
            <a
              href={adminWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-950 transition-all text-center"
              title="Forward breakdown to Admin WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5 text-white" />
              <span>{isMultiple ? 'WhatsApp Batch Digest' : 'Admin WhatsApp'}</span>
            </a>

            {isMultiple ? (
              <button
                onClick={() => {
                  if (onMarkAllAsSeen) onMarkAllAsSeen();
                  onDismiss();
                }}
                className="px-3 py-2 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 text-blue-200 border border-blue-400/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-all text-center cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-300" />
                <span>Mark All Read</span>
              </button>
            ) : (
              <a
                href={customerWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl bg-teal-600/30 hover:bg-teal-600/50 text-teal-200 border border-teal-400/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-all text-center"
                title="Send instant welcome message to customer"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-300" />
                <span>Chat Customer</span>
              </a>
            )}
          </div>

          {onOpenAdminLeads && (
            <button
              onClick={() => {
                if (onMarkAllAsSeen) onMarkAllAsSeen();
                onDismiss();
                onOpenAdminLeads();
              }}
              className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-white/10"
            >
              <span>Review All Inquiries in Admin Portal</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-amber-400" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeadAlertToast;

