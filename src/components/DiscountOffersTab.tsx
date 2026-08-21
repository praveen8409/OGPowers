import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Tag, Plus, Edit, Trash2, CheckCircle2, XCircle, Calendar, 
  Sparkles, Power, Save, X, Eye, ShieldAlert, Award
} from 'lucide-react';
import { DiscountOffer } from '../types';

interface DiscountOffersTabProps {
  discountOffers: DiscountOffer[];
  addDiscountOffer: (offer: Omit<DiscountOffer, 'id'>) => void;
  updateDiscountOffer: (id: string, offer: Partial<DiscountOffer>) => void;
  deleteDiscountOffer: (id: string) => void;
  toggleDiscountOfferActive: (id: string) => void;
}

export default function DiscountOffersTab({
  discountOffers,
  addDiscountOffer,
  updateDiscountOffer,
  deleteDiscountOffer,
  toggleDiscountOfferActive
}: DiscountOffersTabProps) {
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingOffer, setEditingOffer] = useState<DiscountOffer | null>(null);

  // Form state for creating new offer
  const [newForm, setNewForm] = useState({
    title: '',
    code: 'SOLAR' + Math.floor(100 + Math.random() * 900),
    discountAmount: 'Flat ₹10,000 Off',
    badgeText: 'Special Festival Offer',
    validTill: '31st August 2026',
    description: '',
    isActive: true
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addDiscountOffer({
      title: newForm.title,
      code: newForm.code,
      discountAmount: newForm.discountAmount,
      badgeText: newForm.badgeText,
      validTill: newForm.validTill,
      description: newForm.description,
      isActive: newForm.isActive
    });
    setIsAddingNew(false);
    setNewForm({
      title: '',
      code: 'SOLAR' + Math.floor(100 + Math.random() * 900),
      discountAmount: 'Flat ₹10,000 Off',
      badgeText: 'Special Festival Offer',
      validTill: '31st August 2026',
      description: '',
      isActive: true
    });
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingOffer) {
      updateDiscountOffer(editingOffer.id, {
        title: editingOffer.title,
        code: editingOffer.code,
        discountAmount: editingOffer.discountAmount,
        badgeText: editingOffer.badgeText,
        validTill: editingOffer.validTill,
        description: editingOffer.description,
        isActive: editingOffer.isActive
      });
      setEditingOffer(null);
    }
  };

  const activeCount = discountOffers.filter(o => o.isActive).length;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-lg text-slate-100 flex items-center gap-2">
            <Tag className="w-5 h-5 text-amber-400" />
            Discount Offers & Promotional Campaigns
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Create, manage, enable, or disable special discount banners and promo codes displayed across the site.
          </p>
        </div>

        <button
          onClick={() => setIsAddingNew(true)}
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Offer</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-400 block uppercase">Total Discount Offers</span>
            <span className="text-xl font-bold text-slate-100 font-mono mt-0.5 block">{discountOffers.length}</span>
          </div>
          <Tag className="w-8 h-8 text-amber-400/40" />
        </div>

        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-emerald-300 block uppercase">Active & Live On Site</span>
            <span className="text-xl font-bold text-emerald-400 font-mono mt-0.5 block">{activeCount}</span>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-400/40" />
        </div>

        <div className="p-4 rounded-2xl bg-slate-500/10 border border-slate-500/20 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-slate-400 block uppercase">Disabled / Paused</span>
            <span className="text-xl font-bold text-slate-400 font-mono mt-0.5 block">{discountOffers.length - activeCount}</span>
          </div>
          <XCircle className="w-8 h-8 text-slate-400/40" />
        </div>
      </div>

      {/* CREATE OFFER MODAL */}
      {isAddingNew && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-2xl bg-navy-950 border border-amber-400/40 space-y-4 shadow-xl text-slate-100"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h4 className="font-bold text-amber-300 text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Add New Discount Campaign Offer
            </h4>
            <button onClick={() => setIsAddingNew(false)} className="text-xs text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Offer Title *</label>
                <input
                  type="text"
                  required
                  value={newForm.title}
                  onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
                  placeholder="e.g. PM Surya Ghar Festive Subsidy Bonus"
                  className="w-full bg-navy-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Discount Amount / Benefit *</label>
                <input
                  type="text"
                  required
                  value={newForm.discountAmount}
                  onChange={(e) => setNewForm({ ...newForm, discountAmount: e.target.value })}
                  placeholder="e.g. Flat ₹10,000 Extra Rebate"
                  className="w-full bg-navy-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Promo Code (Optional)</label>
                <input
                  type="text"
                  value={newForm.code}
                  onChange={(e) => setNewForm({ ...newForm, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. SURYA10K"
                  className="w-full bg-navy-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-amber-300 font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Badge Tag</label>
                <input
                  type="text"
                  value={newForm.badgeText}
                  onChange={(e) => setNewForm({ ...newForm, badgeText: e.target.value })}
                  placeholder="e.g. Limited Time Offer"
                  className="w-full bg-navy-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">Valid Till / Expiry Date</label>
                <input
                  type="text"
                  value={newForm.validTill}
                  onChange={(e) => setNewForm({ ...newForm, validTill: e.target.value })}
                  placeholder="e.g. 31st August 2026"
                  className="w-full bg-navy-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1">Offer Description & Conditions *</label>
              <textarea
                rows={2}
                required
                value={newForm.description}
                onChange={(e) => setNewForm({ ...newForm, description: e.target.value })}
                placeholder="e.g. Get additional ₹10,000 instant discount on 3 kW & 5 kW residential rooftop solar installations booked this month!"
                className="w-full bg-navy-900 border border-white/15 rounded-xl p-2.5 text-xs text-slate-100"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-200">
                <input
                  type="checkbox"
                  checked={newForm.isActive}
                  onChange={(e) => setNewForm({ ...newForm, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-amber-500 focus:ring-amber-400"
                />
                <span>Enable and Publish immediately on website</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun cursor-pointer"
                >
                  Save & Publish Offer
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      )}

      {/* EDIT OFFER MODAL */}
      {editingOffer && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="relative max-w-lg w-full bg-[#071A3B] border border-amber-400/40 rounded-3xl p-6 space-y-4 shadow-2xl text-slate-100 my-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h4 className="font-bold text-amber-300 text-base flex items-center gap-2">
                <Edit className="w-4 h-4" />
                Edit Discount Offer Campaign
              </h4>
              <button onClick={() => setEditingOffer(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Offer Title</label>
                <input
                  type="text"
                  required
                  value={editingOffer.title}
                  onChange={(e) => setEditingOffer({ ...editingOffer, title: e.target.value })}
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Discount Amount / Benefit</label>
                  <input
                    type="text"
                    required
                    value={editingOffer.discountAmount || ''}
                    onChange={(e) => setEditingOffer({ ...editingOffer, discountAmount: e.target.value })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Promo Code</label>
                  <input
                    type="text"
                    value={editingOffer.code || ''}
                    onChange={(e) => setEditingOffer({ ...editingOffer, code: e.target.value.toUpperCase() })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-amber-300 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Badge Label</label>
                  <input
                    type="text"
                    value={editingOffer.badgeText || ''}
                    onChange={(e) => setEditingOffer({ ...editingOffer, badgeText: e.target.value })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Valid Till / Expiry</label>
                  <input
                    type="text"
                    value={editingOffer.validTill || ''}
                    onChange={(e) => setEditingOffer({ ...editingOffer, validTill: e.target.value })}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Detailed Description</label>
                <textarea
                  rows={3}
                  required
                  value={editingOffer.description}
                  onChange={(e) => setEditingOffer({ ...editingOffer, description: e.target.value })}
                  className="w-full bg-navy-950 border border-white/15 rounded-xl p-3 text-xs text-slate-100"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-200">
                  <input
                    type="checkbox"
                    checked={editingOffer.isActive}
                    onChange={(e) => setEditingOffer({ ...editingOffer, isActive: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-500 focus:ring-amber-400"
                  />
                  <span>Active & Live on Website</span>
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingOffer(null)}
                    className="px-4 py-2 rounded-xl bg-white/10 text-xs text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </motion.div>
      )}

      {/* OFFERS LIST */}
      <div className="space-y-4">
        {discountOffers.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-white/5 border border-white/10 text-slate-400 text-xs">
            No discount offers found. Click "Create New Offer" to publish a discount campaign.
          </div>
        ) : (
          discountOffers.map((offer) => (
            <div
              key={offer.id}
              className={`p-5 rounded-2xl border transition-all space-y-3 shadow-lg ${
                offer.isActive
                  ? 'bg-navy-950/90 border-amber-400/40 shadow-amber-500/5'
                  : 'bg-navy-950/40 border-white/10 opacity-70'
              }`}
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className={`p-2 rounded-xl border ${
                    offer.isActive ? 'bg-amber-500/20 text-amber-400 border-amber-400/30' : 'bg-slate-500/20 text-slate-400 border-slate-500/30'
                  }`}>
                    <Tag className="w-4 h-4" />
                  </span>
                  <div>
                    <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
                      <span>{offer.title}</span>
                      {offer.badgeText && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/30">
                          {offer.badgeText}
                        </span>
                      )}
                    </h4>
                    {offer.discountAmount && (
                      <p className="text-xs font-bold text-amber-400 mt-0.5">
                        {offer.discountAmount}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Status toggle pill */}
                  <button
                    onClick={() => toggleDiscountOfferActive(offer.id)}
                    className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                      offer.isActive
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                        : 'bg-slate-500/20 text-slate-400 border border-slate-500/40 hover:bg-slate-500/30'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{offer.isActive ? 'LIVE / ENABLED' : 'DISABLED'}</span>
                  </button>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-300 leading-relaxed">
                {offer.description}
              </p>

              {/* Footer info & actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-white/5 text-xs text-slate-400">
                <div className="flex flex-wrap items-center gap-3">
                  {offer.code && (
                    <span className="font-mono bg-white/10 px-2.5 py-1 rounded-lg border border-white/15 text-amber-300 font-bold">
                      CODE: {offer.code}
                    </span>
                  )}
                  {offer.validTill && (
                    <span className="flex items-center gap-1 text-slate-300">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" />
                      <span>Valid till: {offer.validTill}</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingOffer(offer)}
                    className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-amber-500 hover:text-slate-950 text-slate-200 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    onClick={() => {
                      if (confirm(`Delete offer "${offer.title}"?`)) {
                        deleteDiscountOffer(offer.id);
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
