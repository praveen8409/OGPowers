import React, { useState } from 'react';
import { useSiteContext } from '../context/SiteContext';
import { ShowcaseOffer } from '../types';
import { Sparkles, Tag, CheckCircle2, MapPin, Calendar, Clock, ExternalLink, Play, MessageSquare, Eye, X, ChevronRight, ShieldCheck } from 'lucide-react';

export const SpecialOffersSection: React.FC = () => {
  const { showcaseOffers, isSpecialOffersSectionEnabled, showcaseDisplayMode, companyConfig } = useSiteContext();
  const [activeFilter, setActiveFilter] = useState<'all' | 'special_offer' | 'successful_installation'>('all');
  const [selectedItem, setSelectedItem] = useState<ShowcaseOffer | null>(null);

  // If section disabled in Admin Dashboard, do not render on public website
  if (!isSpecialOffersSectionEnabled) {
    return null;
  }

  // Filter active items based on showcaseDisplayMode configuration from Admin
  const activeOffers = showcaseOffers.filter(item => {
    if (item.isActive === false) return false;
    if (showcaseDisplayMode === 'offers_only') return item.type === 'special_offer';
    if (showcaseDisplayMode === 'installations_only') return item.type === 'successful_installation';
    return true;
  });

  if (activeOffers.length === 0) {
    return null;
  }

  const filteredItems = activeOffers.filter(item => {
    if (activeFilter === 'all') return true;
    return item.type === activeFilter;
  });

  const specialOffersCount = activeOffers.filter(i => i.type === 'special_offer').length;
  const installationsCount = activeOffers.filter(i => i.type === 'successful_installation').length;

  const handleWhatsAppInquiry = (item: ShowcaseOffer) => {
    const text = encodeURIComponent(`Hi ${companyConfig.shortName || 'OG Powers'}, I saw your ${item.type === 'special_offer' ? 'Special Offer' : 'Successful Installation'}: "${item.title}". I would like more details and pricing.`);
    const phone = companyConfig.whatsappNumber || '919430000000';
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  return (
    <section id="special-offers-section" className="py-20 relative bg-navy-950/80 border-y border-white/10 overflow-hidden">
      {/* Background Lighting Effect */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-amber-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[200px] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {showcaseDisplayMode === 'offers_only'
                ? 'Exclusive Special Offers'
                : showcaseDisplayMode === 'installations_only'
                ? 'Proven Solar Installations'
                : 'Special Offers & Proven Results'}
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold text-slate-100 tracking-tight">
            {showcaseDisplayMode === 'offers_only' ? (
              <>
                Exclusive <span className="text-amber-400 underline decoration-amber-500/40 underline-offset-8">Special Offers & Schemes</span>
              </>
            ) : showcaseDisplayMode === 'installations_only' ? (
              <>
                Proven <span className="text-amber-400 underline decoration-amber-500/40 underline-offset-8">Successful Installations</span>
              </>
            ) : (
              <>
                Special Offers & <span className="text-amber-400 underline decoration-amber-500/40 underline-offset-8">Successful Installations</span>
              </>
            )}
          </h2>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {showcaseDisplayMode === 'offers_only'
              ? 'Check out our latest running festival discount offers, central government PM Surya Ghar subsidy rebates, and special rural solar packages.'
              : showcaseDisplayMode === 'installations_only'
              ? 'Explore real commercial Atta Mill VFD solar drives, residential rooftop solar plants, and hospital installations commissioned across Bihar and Jharkhand.'
              : 'Check out our latest running festival discounts, subsidized solar schemes, and real rooftop & Chakki Atta Mill installations completed across Bihar and Jharkhand.'}
          </p>

          {/* Filter Pills (only show if 'both' mode is active) */}
          {showcaseDisplayMode === 'both' && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeFilter === 'all'
                    ? 'bg-amber-500 text-slate-950 shadow-glow-sun'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                }`}
              >
                <span>All Showcase Items</span>
                <span className={`px-1.5 py-0.5 text-[10px] rounded-full ${
                  activeFilter === 'all' ? 'bg-slate-950 text-amber-300' : 'bg-white/10 text-slate-300'
                }`}>
                  {activeOffers.length}
                </span>
              </button>

              <button
                onClick={() => setActiveFilter('special_offer')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeFilter === 'special_offer'
                    ? 'bg-amber-500 text-slate-950 shadow-glow-sun'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                }`}
              >
                <Tag className="w-3.5 h-3.5 text-amber-400" />
                <span>Special Offers</span>
                <span className={`px-1.5 py-0.5 text-[10px] rounded-full ${
                  activeFilter === 'special_offer' ? 'bg-slate-950 text-amber-300' : 'bg-white/10 text-slate-300'
                }`}>
                  {specialOffersCount}
                </span>
              </button>

              <button
                onClick={() => setActiveFilter('successful_installation')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeFilter === 'successful_installation'
                    ? 'bg-amber-500 text-slate-950 shadow-glow-sun'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Successful Installations</span>
                <span className={`px-1.5 py-0.5 text-[10px] rounded-full ${
                  activeFilter === 'successful_installation' ? 'bg-slate-950 text-amber-300' : 'bg-white/10 text-slate-300'
                }`}>
                  {installationsCount}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredItems.map((item) => {
            const isOffer = item.type === 'special_offer';

            return (
              <div
                key={item.id}
                className="group rounded-3xl bg-navy-900/90 border border-white/10 overflow-hidden shadow-xl hover:border-amber-400/50 hover:shadow-2xl hover:shadow-amber-500/10 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Photo Banner Container */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-navy-950">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/assets/installations/install-3.jpg';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/20 to-transparent" />

                    {/* Top Type Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-2 flex-wrap">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 shadow-md ${
                        isOffer
                          ? 'bg-amber-500 text-slate-950 shadow-amber-500/30'
                          : 'bg-emerald-500 text-slate-950 shadow-emerald-500/30'
                      }`}>
                        {isOffer ? <Tag className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
                        <span>{isOffer ? 'Special Offer' : 'Successful Installation'}</span>
                      </span>

                      {item.badgeText && (
                        <span className="px-2.5 py-1 rounded-full bg-navy-950/80 backdrop-blur-md text-amber-300 border border-amber-400/30 text-[10px] font-bold">
                          {item.badgeText}
                        </span>
                      )}
                    </div>

                    {/* Enlarge Photo Button Overlay */}
                    <button
                      onClick={() => setSelectedItem(item)}
                      className="absolute bottom-3 right-3 p-2 rounded-xl bg-navy-950/80 hover:bg-amber-500 hover:text-slate-950 text-slate-200 border border-white/20 transition-all cursor-pointer shadow-lg"
                      title="Enlarge Photo"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    {/* Capacity or Discount Badge Overlay */}
                    {item.discountOrCapacity && (
                      <div className="absolute bottom-3 left-3">
                        <span className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 font-black text-xs shadow-lg">
                          {item.discountOrCapacity}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="p-5 sm:p-6 space-y-3">
                    <h3 className="font-display font-bold text-lg text-slate-100 group-hover:text-amber-400 transition-colors line-clamp-2">
                      {item.title}
                    </h3>

                    {/* Highlighted Deadline for Special Offers OR Installation Date for Successful Installations */}
                    {isOffer ? (
                      (item.offerDeadline || item.locationOrValidTill) && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/50 font-bold text-xs shadow-sm shadow-amber-500/10">
                          <Clock className="w-3.5 h-3.5 text-amber-400 animate-pulse shrink-0" />
                          <span>Deadline: <strong className="text-white font-extrabold">{item.offerDeadline || item.locationOrValidTill}</strong></span>
                        </div>
                      )
                    ) : (
                      <div className="space-y-1.5">
                        {(item.installationDate || item.createdAt) && (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 font-bold text-xs shadow-sm shadow-emerald-500/10">
                            <Calendar className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>Installed On: <strong className="text-white font-extrabold">{item.installationDate || 'Recent'}</strong></span>
                          </div>
                        )}
                        {(item.location || item.locationOrValidTill) && (
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 pt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span>{item.location || item.locationOrValidTill}</span>
                          </div>
                        )}
                      </div>
                    )}

                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="p-5 pt-0 border-t border-white/5 mt-auto flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleWhatsAppInquiry(item)}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Inquire via WhatsApp</span>
                  </button>

                  {item.youtubeUrl && (
                    <a
                      href={item.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 text-xs font-bold transition-all cursor-pointer flex items-center justify-center"
                      title="Watch Customer Review Video"
                    >
                      <Play className="w-4 h-4 fill-current text-red-400" />
                    </a>
                  )}

                  <button
                    onClick={() => setSelectedItem(item)}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-xs transition-all cursor-pointer"
                    title="View Full Details"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* LIGHTBOX MODAL */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/90 backdrop-blur-md animate-fade-in">
          <div className="relative max-w-3xl w-full bg-navy-900 border border-amber-500/30 rounded-3xl overflow-hidden shadow-2xl space-y-0 max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-navy-950/80">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                  selectedItem.type === 'special_offer'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-emerald-500 text-slate-950'
                }`}>
                  {selectedItem.type === 'special_offer' ? 'Special Offer' : 'Successful Installation'}
                </span>
                {selectedItem.badgeText && (
                  <span className="text-xs font-bold text-amber-300">
                    {selectedItem.badgeText}
                  </span>
                )}
              </div>

              <button
                onClick={() => setSelectedItem(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
              <div className="relative rounded-2xl overflow-hidden bg-navy-950 max-h-[400px]">
                <img
                  src={selectedItem.imageUrl}
                  alt={selectedItem.title}
                  className="w-full h-full object-contain max-h-[400px] mx-auto"
                />
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-extrabold text-xl sm:text-2xl text-slate-100">
                  {selectedItem.title}
                </h3>

                {selectedItem.discountOrCapacity && (
                  <div className="inline-block px-3 py-1 rounded-xl bg-amber-400 text-slate-950 font-black text-xs">
                    {selectedItem.discountOrCapacity}
                  </div>
                )}

                {selectedItem.type === 'special_offer' ? (
                  (selectedItem.offerDeadline || selectedItem.locationOrValidTill) && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/50 font-bold text-xs shadow-sm">
                      <Clock className="w-4 h-4 text-amber-400 animate-pulse shrink-0" />
                      <span>Offer Deadline: <strong className="text-white font-extrabold">{selectedItem.offerDeadline || selectedItem.locationOrValidTill}</strong></span>
                    </div>
                  )
                ) : (
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {(selectedItem.installationDate || selectedItem.createdAt) && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 font-bold text-xs shadow-sm">
                        <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Installed On: <strong className="text-white font-extrabold">{selectedItem.installationDate || 'Recent'}</strong></span>
                      </div>
                    )}
                    {(selectedItem.location || selectedItem.locationOrValidTill) && (
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                        <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>{selectedItem.location || selectedItem.locationOrValidTill}</span>
                      </div>
                    )}
                  </div>
                )}

                <p className="text-sm text-slate-300 leading-relaxed pt-2">
                  {selectedItem.description}
                </p>
              </div>
            </div>

            {/* Modal Actions Footer */}
            <div className="p-4 sm:p-5 border-t border-white/10 bg-navy-950/80 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => handleWhatsAppInquiry(selectedItem)}
                className="flex-1 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Claim Offer / Get Direct Quote via WhatsApp</span>
              </button>

              {selectedItem.youtubeUrl && (
                <a
                  href={selectedItem.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 text-red-400 fill-current" />
                  <span>Watch Video</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
