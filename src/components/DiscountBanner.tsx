import React, { useState } from 'react';
import { Tag, Sparkles, ArrowRight, X, Clock, Check } from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';

interface DiscountBannerProps {
  onOpenConsultation: () => void;
}

export default function DiscountBanner({ onOpenConsultation }: DiscountBannerProps) {
  const { discountOffers } = useSiteContext();
  const activeOffers = discountOffers.filter(o => o.isActive);
  const [closed, setClosed] = useState(() => {
    try {
      return sessionStorage.getItem('ogpowers_discount_banner_closed') === 'true';
    } catch {
      return false;
    }
  });
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  if (activeOffers.length === 0 || closed) return null;

  const handleClose = () => {
    setClosed(true);
    try {
      sessionStorage.setItem('ogpowers_discount_banner_closed', 'true');
    } catch (e) {
      console.warn('Session storage error:', e);
    }
  };

  const handleCopyCode = (e: React.MouseEvent, code: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  // Duplicate active offers array so the infinite marquee loop is seamless
  const marqueeItems = [...activeOffers, ...activeOffers, ...activeOffers];

  return (
    <div className="bg-gradient-to-r from-[#F58220] via-[#0072BC] to-[#00A651] text-white py-2 relative shadow-md overflow-hidden border-b border-white/20 select-none">
      {/* Subtle shine overlay */}
      <div className="absolute inset-0 bg-white/10 pointer-events-none" />

      {/* Close button for entire ticker banner */}
      <button
        onClick={handleClose}
        className="absolute right-2 top-1/2 -translate-y-1/2 z-20 p-1 rounded-full bg-slate-950/20 hover:bg-slate-950/40 text-slate-950 transition-colors cursor-pointer"
        title="Hide Offers Ticker"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      {/* Marquee Ticker Container */}
      <div className="overflow-hidden w-full pr-8">
        <div className="animate-marquee flex items-center gap-8 text-xs font-semibold">
          {marqueeItems.map((offer, index) => (
            <div
              key={`${offer.id}-${index}`}
              className="flex items-center gap-2.5 shrink-0 bg-slate-950/10 px-3.5 py-1 rounded-full border border-slate-950/20 backdrop-blur-sm"
            >
              {/* Badge */}
              <span className="px-2 py-0.5 rounded-full bg-slate-950 text-amber-300 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 shadow-sm shrink-0">
                <Sparkles className="w-3 h-3 text-amber-400 fill-amber-400" />
                <span>{offer.badgeText || 'Special Offer'}</span>
              </span>

              {/* Title & Amount */}
              <span className="font-bold text-slate-950 font-display">
                {offer.title}:
              </span>

              <span className="bg-slate-950 text-amber-300 px-2 py-0.5 rounded text-[11px] font-mono font-extrabold shadow-sm">
                {offer.discountAmount}
              </span>

              {/* Promo Code Copy Button */}
              {offer.code && (
                <button
                  onClick={(e) => handleCopyCode(e, offer.code!)}
                  className="px-2 py-0.5 rounded bg-slate-950 hover:bg-slate-900 text-amber-300 font-mono text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer shadow-sm"
                  title="Click to copy promo code"
                >
                  {copiedCode === offer.code ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>COPIED!</span>
                    </>
                  ) : (
                    <>
                      <Tag className="w-2.5 h-2.5" />
                      <span>CODE: {offer.code}</span>
                    </>
                  )}
                </button>
              )}

              {/* Validity */}
              {offer.validTill && (
                <span className="text-[10px] text-slate-900/90 font-medium hidden sm:inline-flex items-center gap-0.5">
                  <Clock className="w-2.5 h-2.5" />
                  <span>Valid till {offer.validTill}</span>
                </span>
              )}

              {/* Claim CTA */}
              <button
                onClick={onOpenConsultation}
                className="px-2.5 py-0.5 rounded bg-slate-950 hover:bg-slate-900 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer shadow-sm transition-transform hover:scale-105"
              >
                <span>Claim</span>
                <ArrowRight className="w-3 h-3 text-amber-400" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
