import React, { useState } from 'react';
import { useSiteContext } from '../context/SiteContext';
import { ShowcaseOffer } from '../types';
import { Sparkles, Plus, Edit, Trash2, Tag, CheckCircle2, ShieldCheck, Calendar, Clock, MapPin, Eye, EyeOff, Upload, Image as ImageIcon, Play, CheckCircle, AlertTriangle, Save, X, ToggleLeft, ToggleRight } from 'lucide-react';
import { handleImageFileUpload } from '../utils/storageUtils';

export const SpecialOffersTab: React.FC = () => {
  const {
    showcaseOffers,
    isSpecialOffersSectionEnabled,
    setIsSpecialOffersSectionEnabled,
    showcaseDisplayMode,
    setShowcaseDisplayMode,
    addShowcaseOffer,
    updateShowcaseOffer,
    deleteShowcaseOffer,
    toggleShowcaseOfferActive
  } = useSiteContext();

  const [isAdding, setIsAdding] = useState(false);
  const [editingItem, setEditingItem] = useState<ShowcaseOffer | null>(null);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  const [formState, setFormState] = useState<Omit<ShowcaseOffer, 'id'>>({
    type: 'special_offer',
    title: '',
    badgeText: 'Limited Time Offer',
    discountOrCapacity: 'Flat ₹10,000 Off',
    offerDeadline: '31st August 2026',
    installationDate: '12th May 2025',
    location: 'Gaya, Bihar',
    locationOrValidTill: 'Valid till 31st August 2026',
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&q=80&w=800',
    youtubeUrl: '',
    ctaText: 'Claim Offer Now',
    isActive: true
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormState({
      type: 'special_offer',
      title: '',
      badgeText: 'Limited Period Offer',
      discountOrCapacity: 'Flat ₹10,000 Off',
      offerDeadline: '31st August 2026',
      installationDate: '12th May 2025',
      location: 'Gaya, Bihar',
      locationOrValidTill: 'Valid till 31st August 2026',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&q=80&w=800',
      youtubeUrl: '',
      ctaText: 'Claim Offer',
      isActive: true
    });
    setIsAdding(true);
  };

  const handleOpenEdit = (item: ShowcaseOffer) => {
    setEditingItem(item);
    setFormState({
      type: item.type,
      title: item.title,
      badgeText: item.badgeText || '',
      discountOrCapacity: item.discountOrCapacity || '',
      offerDeadline: item.offerDeadline || (item.type === 'special_offer' ? item.locationOrValidTill || '' : ''),
      installationDate: item.installationDate || (item.type === 'successful_installation' ? 'Recent' : ''),
      location: item.location || (item.type === 'successful_installation' ? item.locationOrValidTill || '' : ''),
      locationOrValidTill: item.locationOrValidTill || '',
      description: item.description,
      imageUrl: item.imageUrl,
      youtubeUrl: item.youtubeUrl || '',
      ctaText: item.ctaText || '',
      isActive: item.isActive
    });
    setIsAdding(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.description.trim()) {
      alert('Please fill in both the Title and Description.');
      return;
    }

    if (editingItem) {
      await updateShowcaseOffer(editingItem.id, formState);
      setSaveSuccessMsg('Showcase item updated successfully!');
    } else {
      await addShowcaseOffer(formState);
      setSaveSuccessMsg('New Showcase Photo/Offer added successfully!');
    }

    setIsAdding(false);
    setEditingItem(null);
    setTimeout(() => setSaveSuccessMsg(''), 4000);
  };

  const handleDelete = (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      deleteShowcaseOffer(id);
      setSaveSuccessMsg('Item deleted successfully.');
      setTimeout(() => setSaveSuccessMsg(''), 3000);
    }
  };

  const totalItems = showcaseOffers.length;
  const activeOffersCount = showcaseOffers.filter(i => i.type === 'special_offer' && i.isActive).length;
  const activeInstallsCount = showcaseOffers.filter(i => i.type === 'successful_installation' && i.isActive).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-xl text-slate-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>Special Offers & Successful Installations Showcase</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage photo cards, running discount offers, and real project installations shown on the website homepage.
          </p>
        </div>

        {!isAdding && (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Offer / Photo</span>
          </button>
        )}
      </div>

      {saveSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* MASTER SECTION TOGGLE SWITCH BANNER */}
      <div className={`p-5 rounded-2xl border transition-all ${
        isSpecialOffersSectionEnabled
          ? 'bg-amber-500/10 border-amber-500/30 text-slate-100'
          : 'bg-red-500/10 border-red-500/30 text-slate-100'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                isSpecialOffersSectionEnabled
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-red-500 text-white'
              }`}>
                {isSpecialOffersSectionEnabled ? 'Section LIVE on Website' : 'Section DISABLED & Hidden'}
              </span>
              <span className="text-xs font-bold text-slate-200">
                Master Section Visibility Control
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              When toggled <strong className="text-white">ON</strong>, the Special Offers & Successful Installations photo showcase section is displayed on the public website home page. When toggled <strong className="text-white">OFF</strong>, the entire section is hidden from website visitors.
            </p>
          </div>

          <button
            onClick={() => setIsSpecialOffersSectionEnabled(!isSpecialOffersSectionEnabled)}
            className={`px-5 py-3 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center gap-3 shadow-lg ${
              isSpecialOffersSectionEnabled
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                : 'bg-red-500 hover:bg-red-400 text-white shadow-red-500/20'
            }`}
          >
            {isSpecialOffersSectionEnabled ? (
              <>
                <ToggleRight className="w-6 h-6 text-slate-950" />
                <span>Disable & Hide Section</span>
              </>
            ) : (
              <>
                <ToggleLeft className="w-6 h-6 text-white" />
                <span>Enable & Show Section</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* DISPLAY CONTENT MODE SELECTOR */}
      <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-amber-400" />
              <span>Website Showcase Display Mode</span>
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Select whether to display only special offer promos, or both special offers and commissioned project installations on the website homepage.
            </p>
          </div>
          <span className="px-3 py-1 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-bold">
            Current Mode: {showcaseDisplayMode === 'offers_only' ? '🏷️ Only Special Offers' : showcaseDisplayMode === 'installations_only' ? '🛠️ Only Installations' : '🌟 Both Offers & Installations'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <button
            type="button"
            onClick={() => setShowcaseDisplayMode('offers_only')}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
              showcaseDisplayMode === 'offers_only'
                ? 'bg-amber-500/20 border-amber-400 text-slate-100 shadow-glow-sun'
                : 'bg-navy-950/60 border-white/10 hover:bg-white/5 text-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold flex items-center gap-1.5 text-amber-300">
                <Tag className="w-4 h-4 text-amber-400" />
                <span>Only Special Offers</span>
              </span>
              {showcaseDisplayMode === 'offers_only' && <CheckCircle className="w-4 h-4 text-amber-400" />}
            </div>
            <p className="text-[11px] text-slate-300 leading-snug">
              Displays running festival discounts, subsidies, and promo deals. Hides installation project cards.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setShowcaseDisplayMode('both')}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
              showcaseDisplayMode === 'both'
                ? 'bg-amber-500/20 border-amber-400 text-slate-100 shadow-glow-sun'
                : 'bg-navy-950/60 border-white/10 hover:bg-white/5 text-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold flex items-center gap-1.5 text-amber-300">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Both Offers & Installations</span>
              </span>
              {showcaseDisplayMode === 'both' && <CheckCircle className="w-4 h-4 text-amber-400" />}
            </div>
            <p className="text-[11px] text-slate-300 leading-snug">
              Displays both promotional special offers and real commissioned rooftop & Atta Mill installations.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setShowcaseDisplayMode('installations_only')}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-1.5 ${
              showcaseDisplayMode === 'installations_only'
                ? 'bg-emerald-500/20 border-emerald-400 text-slate-100 shadow-glow-sun'
                : 'bg-navy-950/60 border-white/10 hover:bg-white/5 text-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold flex items-center gap-1.5 text-emerald-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Only Successful Installations</span>
              </span>
              {showcaseDisplayMode === 'installations_only' && <CheckCircle className="w-4 h-4 text-emerald-400" />}
            </div>
            <p className="text-[11px] text-slate-300 leading-snug">
              Displays real installed solar project photos and video reviews. Hides promo discount cards.
            </p>
          </button>
        </div>
      </div>

      {/* KPI STATS COUNTERS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
          <span className="text-2xl font-black text-amber-400 block">{totalItems}</span>
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Total Items</span>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
          <span className="text-2xl font-black text-amber-300 block">{activeOffersCount}</span>
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Active Offers</span>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
          <span className="text-2xl font-black text-emerald-400 block">{activeInstallsCount}</span>
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Active Projects</span>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
          <span className={`text-sm font-bold px-2 py-1 rounded-lg inline-block mt-1 ${
            isSpecialOffersSectionEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
          }`}>
            {isSpecialOffersSectionEnabled ? 'LIVE' : 'HIDDEN'}
          </span>
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block mt-1">Website Visibility</span>
        </div>
      </div>

      {/* ADD / EDIT FORM MODAL */}
      {isAdding && (
        <div className="p-6 rounded-2xl bg-navy-900 border border-amber-500/30 space-y-5 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h4 className="font-display font-bold text-base text-amber-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>{editingItem ? 'Edit Showcase Photo / Offer' : 'Add New Special Offer or Successful Installation Photo'}</span>
            </h4>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setEditingItem(null);
              }}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Type Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Item Category Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormState({ ...formState, type: 'special_offer' })}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      formState.type === 'special_offer'
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-extrabold'
                        : 'bg-navy-950 text-slate-300 border-white/10 hover:bg-white/5'
                    }`}
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Special Offer</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormState({ ...formState, type: 'successful_installation' })}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      formState.type === 'successful_installation'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-extrabold'
                        : 'bg-navy-950 text-slate-300 border-white/10 hover:bg-white/5'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Successful Installation</span>
                  </button>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Title / Headline *
                </label>
                <input
                  type="text"
                  required
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  placeholder={formState.type === 'special_offer' ? 'e.g. PM Surya Ghar ₹78,000 Subsidy + Extra ₹10,000 Rebate' : 'e.g. 25 kW Heavy-Duty Chakki Atta Mill Solar Drive'}
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Badge Text */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Badge Tag (e.g. "Monsoon Special")
                </label>
                <input
                  type="text"
                  value={formState.badgeText || ''}
                  onChange={(e) => setFormState({ ...formState, badgeText: e.target.value })}
                  placeholder="e.g. Festive Offer, Atta Mill Installed"
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Discount or Capacity */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Discount / Capacity Pill
                </label>
                <input
                  type="text"
                  value={formState.discountOrCapacity || ''}
                  onChange={(e) => setFormState({ ...formState, discountOrCapacity: e.target.value })}
                  placeholder="e.g. Flat ₹10,000 Off or 25 kW Plant"
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Highlighted Deadline for Offers OR Installation Date */}
              {formState.type === 'special_offer' ? (
                <div>
                  <label className="block text-xs font-bold text-amber-300 mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Offer Deadline Date *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.offerDeadline || ''}
                    onChange={(e) => setFormState({ ...formState, offerDeadline: e.target.value, locationOrValidTill: e.target.value })}
                    placeholder="e.g. 31st August 2026"
                    className="w-full bg-navy-950 border border-amber-400/50 rounded-xl px-3.5 py-2 text-xs text-amber-200 font-bold focus:outline-none focus:border-amber-400"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-bold text-emerald-300 mb-1 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Installation Date *</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formState.installationDate || ''}
                      onChange={(e) => setFormState({ ...formState, installationDate: e.target.value })}
                      placeholder="e.g. 12th May 2025"
                      className="w-full bg-navy-950 border border-emerald-400/50 rounded-xl px-3.5 py-2 text-xs text-emerald-200 font-bold focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      <span>Location</span>
                    </label>
                    <input
                      type="text"
                      value={formState.location || ''}
                      onChange={(e) => setFormState({ ...formState, location: e.target.value, locationOrValidTill: e.target.value })}
                      placeholder="e.g. Gaya, Bihar"
                      className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Photo Image Upload & Preview */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <label className="block text-xs font-semibold text-amber-300">
                Photo Image (Upload Computer/Phone Image or paste Image URL) *
              </label>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <img
                  src={formState.imageUrl}
                  alt="Preview"
                  className="w-28 h-24 object-cover rounded-xl border border-white/20 shrink-0 bg-navy-950"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/assets/installations/install-3.jpg';
                  }}
                />

                <div className="space-y-2 flex-1 w-full">
                  <div className="flex items-center gap-2">
                    <label className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/30 text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-2">
                      <Upload className="w-4 h-4" />
                      <span>Upload Photo File</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageFileUpload(e, (base64) => setFormState({ ...formState, imageUrl: base64 }))}
                      />
                    </label>
                  </div>

                  <input
                    type="text"
                    required
                    value={formState.imageUrl}
                    onChange={(e) => setFormState({ ...formState, imageUrl: e.target.value })}
                    placeholder="or paste Image URL (https://...)"
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Description / Details *
              </label>
              <textarea
                required
                rows={3}
                value={formState.description}
                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                placeholder="Explain the offer details, subsidy benefits, or installation specs..."
                className="w-full bg-navy-950 border border-white/15 rounded-xl p-3.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Optional YouTube Link */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                YouTube Customer Feedback Video URL (Optional)
              </label>
              <input
                type="text"
                value={formState.youtubeUrl || ''}
                onChange={(e) => setFormState({ ...formState, youtubeUrl: e.target.value })}
                placeholder="e.g. https://www.youtube.com/watch?v=..."
                className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Active Toggle & Buttons */}
            <div className="flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-200 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.isActive}
                  onChange={(e) => setFormState({ ...formState, isActive: e.target.checked })}
                  className="rounded border-white/20 bg-navy-950 text-amber-500 focus:ring-amber-400 w-4 h-4"
                />
                <span>Active & Visible in Showcase Grid</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAdding(false);
                    setEditingItem(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingItem ? 'Save Changes' : 'Publish Offer / Photo'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* ITEMS LIST */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
          Running Showcase Photo Cards ({showcaseOffers.length})
        </h4>

        {showcaseOffers.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white/5 border border-white/10 text-center text-slate-400 text-xs space-y-2">
            <ImageIcon className="w-8 h-8 text-slate-500 mx-auto" />
            <p>No showcase items added yet.</p>
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Your First Special Offer Photo</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {showcaseOffers.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                  item.isActive !== false
                    ? 'bg-white/5 border-white/10 hover:border-amber-400/40'
                    : 'bg-navy-950/60 border-white/5 opacity-60'
                }`}
              >
                <div className="flex gap-3.5">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-24 h-20 object-cover rounded-xl bg-navy-950 shrink-0 border border-white/10"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/assets/installations/install-3.jpg';
                    }}
                  />

                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider ${
                        item.type === 'special_offer'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}>
                        {item.type === 'special_offer' ? 'Special Offer' : 'Successful Installation'}
                      </span>

                      {item.badgeText && (
                        <span className="text-[10px] font-bold text-slate-300">
                          • {item.badgeText}
                        </span>
                      )}
                    </div>

                    <h5 className="font-bold text-xs text-slate-100 line-clamp-1">
                      {item.title}
                    </h5>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {item.discountOrCapacity && (
                        <span className="inline-block px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[10px] font-bold">
                          {item.discountOrCapacity}
                        </span>
                      )}

                      {item.type === 'special_offer' ? (
                        (item.offerDeadline || item.locationOrValidTill) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold">
                            <Clock className="w-3 h-3 text-amber-400" />
                            <span>Deadline: {item.offerDeadline || item.locationOrValidTill}</span>
                          </span>
                        )
                      ) : (
                        (item.installationDate || item.createdAt) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold">
                            <Calendar className="w-3 h-3 text-emerald-400" />
                            <span>Installed: {item.installationDate || 'Recent'}</span>
                          </span>
                        )
                      )}
                    </div>

                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between border-t border-white/10 pt-2.5">
                  <button
                    onClick={() => toggleShowcaseOfferActive(item.id)}
                    className={`px-3 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      item.isActive !== false
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {item.isActive !== false ? <Eye className="w-3 h-3 text-emerald-400" /> : <EyeOff className="w-3 h-3 text-slate-400" />}
                    <span>{item.isActive !== false ? 'Active on Website' : 'Disabled'}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-amber-400 border border-white/10 transition-colors cursor-pointer"
                      title="Edit Item"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleDelete(item.id, item.title)}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors cursor-pointer"
                      title="Delete Item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
