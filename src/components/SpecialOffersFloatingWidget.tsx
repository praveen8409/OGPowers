import React, { useState, useEffect } from 'react';
import { useSiteContext } from '../context/SiteContext';
import { ShowcaseOffer } from '../types';
import { Sparkles, Clock, Gift, X, MessageSquare, ArrowRight, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const SpecialOffersFloatingWidget: React.FC = () => {
  const { showcaseOffers, isSpecialOffersSectionEnabled, companyConfig } = useSiteContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(() => {
    try {
      return sessionStorage.getItem('ogpowers_offers_widget_minimized') === 'true';
    } catch {
      return false;
    }
  });
  const [isDismissed, setIsDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('ogpowers_offers_widget_dismissed') === 'true';
    } catch {
      return false;
    }
  });

  // Filter only active special offers
  const activeOffers = showcaseOffers.filter(
    item => item.isActive !== false && item.type === 'special_offer'
  );

  // If section disabled or no active special offers or completely dismissed, do not render
  if (!isSpecialOffersSectionEnabled || activeOffers.length === 0 || isDismissed) {
    return null;
  }

  const handleOpenModal = () => {
    setIsOpen(true);
  };

  const handleMinimize = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextState = !isMinimized;
    setIsMinimized(nextState);
    try {
      sessionStorage.setItem('ogpowers_offers_widget_minimized', String(nextState));
    } catch (err) {
      console.warn('Storage error:', err);
    }
  };

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDismissed(true);
    try {
      sessionStorage.setItem('ogpowers_offers_widget_dismissed', 'true');
    } catch (err) {
      console.warn('Storage error:', err);
    }
  };

  const handleWhatsAppClaim = (offer: ShowcaseOffer) => {
    const text = encodeURIComponent(
      `Hi ${companyConfig.shortName || 'O.G. Powers'}, I saw your Special Offer: "${offer.title}". I would like to claim this offer & check eligibility!`
    );
    const phone = companyConfig.whatsappNumber || '919430000000';
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  const handleScrollToSection = () => {
    setIsOpen(false);
    const el = document.getElementById('special-offers-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Non-intrusive Floating Pill / Badge */}
      <div className="fixed bottom-20 left-4 sm:bottom-6 sm:left-6 z-40 select-none flex items-center gap-1.5">
        {isMinimized ? (
          // Minimized Tiny Gift Button
          <motion.button
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setIsMinimized(false);
              try {
                sessionStorage.setItem('ogpowers_offers_widget_minimized', 'false');
              } catch {}
            }}
            className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 text-slate-950 flex items-center justify-center shadow-lg border border-amber-300/80 cursor-pointer group hover:shadow-amber-500/30"
            title="View Special Offers"
          >
            <Gift className="w-5 h-5 text-slate-950" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-navy-950 border border-amber-400 text-amber-300 text-[9px] font-black rounded-full flex items-center justify-center">
              {activeOffers.length}
            </span>
          </motion.button>
        ) : (
          // Expanded Sleek Pill with subtle controls
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="relative flex items-center bg-[#071A3B]/90 hover:bg-[#071A3B] border border-amber-400/40 hover:border-amber-400/80 backdrop-blur-md rounded-full shadow-xl p-1 transition-all group"
          >
            <button
              onClick={handleOpenModal}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1 text-left cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center shadow-sm shrink-0 font-bold">
                <Gift className="w-3.5 h-3.5" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-amber-300 leading-tight">
                    Special Offers
                  </span>
                  <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 text-[9px] font-black border border-amber-400/30">
                    {activeOffers.length} Active
                  </span>
                </div>
                <span className="text-[10px] text-slate-300 font-medium">
                  Tap to view discounts & subsidies
                </span>
              </div>
            </button>

            {/* Quick Actions (Minimize & Dismiss) */}
            <div className="flex items-center gap-0.5 border-l border-white/15 pl-1 pr-1.5">
              <button
                onClick={handleMinimize}
                className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Minimize offers badge"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleDismiss}
                className="p-1 rounded-full text-slate-400 hover:text-red-400 hover:bg-white/10 transition-colors cursor-pointer"
                title="Close offers badge"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* SPECIAL OFFERS POPUP OVERLAY MODAL */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-navy-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', duration: 0.35 }}
              className="relative w-full max-w-2xl bg-navy-900 border border-amber-400/30 rounded-3xl shadow-2xl overflow-hidden text-slate-100 my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header Banner */}
              <div className="relative bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 p-4 sm:p-5 text-navy-950 flex items-center justify-between border-b border-amber-300/30">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-navy-950 text-amber-400 flex items-center justify-center shadow-lg border border-amber-300/40">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <span className="inline-block text-[10px] font-black uppercase tracking-widest text-navy-900/80">
                      Exclusive Savings & Rebates
                    </span>
                    <h3 className="text-lg sm:text-xl font-display font-extrabold text-navy-950 leading-tight">
                      Active Solar Offers & Schemes
                    </h3>
                  </div>
                </div>

                <button
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 rounded-full bg-navy-950/20 hover:bg-navy-950 text-navy-950 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  title="Close popup"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Offers List Container */}
              <div className="p-4 sm:p-5 space-y-3.5 max-h-[60vh] overflow-y-auto custom-scrollbar">
                {activeOffers.map((offer, idx) => (
                  <div
                    key={offer.id || idx}
                    className="group p-4 rounded-2xl bg-navy-950/80 border border-white/10 hover:border-amber-400/50 transition-all shadow-md flex flex-col sm:flex-row gap-4 items-start sm:items-center"
                  >
                    {/* Offer Image */}
                    {offer.imageUrl && (
                      <div className="relative w-full sm:w-28 h-24 sm:h-24 rounded-xl overflow-hidden shrink-0 border border-white/10 bg-black/40">
                        <img
                          src={offer.imageUrl}
                          alt={offer.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {offer.discountOrCapacity && (
                          <div className="absolute top-1 left-1 bg-amber-500 text-navy-950 font-black text-[9px] px-1.5 py-0.5 rounded shadow-md">
                            {offer.discountOrCapacity}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Offer Text Details */}
                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30 text-[10px] font-bold">
                          {offer.badgeText || 'Special Offer'}
                        </span>

                        {(offer.offerDeadline || offer.locationOrValidTill) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10 text-[10px] font-medium">
                            <Clock className="w-3 h-3 text-amber-400" />
                            <span>Valid till: <strong>{offer.offerDeadline || offer.locationOrValidTill}</strong></span>
                          </span>
                        )}
                      </div>

                      <h4 className="font-bold text-sm text-slate-100 group-hover:text-amber-300 transition-colors">
                        {offer.title}
                      </h4>

                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                        {offer.description}
                      </p>

                      <div className="pt-1 flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => handleWhatsAppClaim(offer)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5 fill-current" />
                          <span>Claim on WhatsApp</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Modal Footer */}
              <div className="p-3.5 sm:p-4 bg-navy-950 border-t border-white/10 flex items-center justify-between flex-wrap gap-2 text-xs">
                <span className="text-slate-400 text-[11px]">
                  <strong>{activeOffers.length}</strong> official solar subsidies & discounts available.
                </span>

                <button
                  onClick={handleScrollToSection}
                  className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-amber-500 text-slate-200 hover:text-navy-950 font-bold border border-white/15 hover:border-amber-400 transition-all flex items-center gap-1.5 cursor-pointer ml-auto text-xs"
                >
                  <span>Explore Full Catalog</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
