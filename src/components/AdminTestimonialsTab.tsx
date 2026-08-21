import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Star, Eye, EyeOff, MessageSquare, ShieldCheck, CheckCircle2, 
  Trash2, Edit, Plus, Search, Filter, MessageCircle, 
  Send, Sparkles, MapPin, Zap, TrendingDown, Clock, 
  ChevronDown, X, User, ThumbsUp, AlertCircle
} from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { TestimonialItem } from '../types';
import { BIHAR_DISTRICTS, JHARKHAND_DISTRICTS } from '../data/siteData';

export default function AdminTestimonialsTab() {
  const {
    testimonials,
    addTestimonial,
    updateTestimonial,
    deleteTestimonial,
    toggleTestimonialVisibility,
    replyToTestimonial,
    customerRequests
  } = useSiteContext();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'visible' | 'hidden'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'residential' | 'atta_mill' | 'commercial'>('all');
  const [replyFilter, setReplyFilter] = useState<'all' | 'replied' | 'pending_reply'>('all');

  // Modal States
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [selectedReviewForReply, setSelectedReviewForReply] = useState<TestimonialItem | null>(null);
  const [replyText, setReplyText] = useState('');
  const [repliedByText, setRepliedByText] = useState('O.G. Powers Engineering Team');

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<TestimonialItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Deletion & Reply Removal Confirmation Dialog States
  const [reviewToDelete, setReviewToDelete] = useState<TestimonialItem | null>(null);
  const [replyToRemove, setReplyToRemove] = useState<TestimonialItem | null>(null);

  // Form State for Add / Edit
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    district: 'Gaya',
    capacity: '5 kW Rooftop Solar Plant',
    systemType: 'residential' as 'residential' | 'atta_mill' | 'commercial',
    savings: 'Bill reduced from ₹4,500 to ₹150 / mo',
    quote: '',
    hindiQuote: '',
    rating: 5,
    verifiedBihar: true,
    verifiedJharkhand: false,
    isVisible: true,
    adminReply: '',
    adminRepliedBy: 'O.G. Powers Engineering Team'
  });

  const [successToast, setSuccessToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  // Quick reply preset templates
  const replyTemplates = [
    "Thank you for trusting O.G. Powers! Delighted that your PM Surya Ghar direct subsidy was credited quickly and your net-meter is generating clean power.",
    "Congratulations on switching your Chakki Atta Mill to 3-phase solar drive! We are proud to power local enterprise and eliminate monthly diesel & power bills.",
    "Thank you for the wonderful feedback! Our technical engineering teams across Bihar and Jharkhand are always on standby for periodic cleaning and system health monitoring.",
    "We appreciate your review! Solar power is an investment for 25+ years and we are honored to have engineered your commercial rooftop plant."
  ];

  // Filtered Reviews List
  const filteredList = useMemo(() => {
    return testimonials.filter(item => {
      // Visibility Filter
      const isVis = item.isVisible !== false;
      if (visibilityFilter === 'visible' && !isVis) return false;
      if (visibilityFilter === 'hidden' && isVis) return false;

      // Category Filter
      if (categoryFilter !== 'all' && item.systemType !== categoryFilter) return false;

      // Reply Filter
      const hasReply = Boolean(item.adminReply && item.adminReply.trim().length > 0);
      if (replyFilter === 'replied' && !hasReply) return false;
      if (replyFilter === 'pending_reply' && hasReply) return false;

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const nameMatch = item.name.toLowerCase().includes(q);
        const locMatch = (item.location || '').toLowerCase().includes(q);
        const distMatch = (item.district || '').toLowerCase().includes(q);
        const quoteMatch = item.quote.toLowerCase().includes(q);
        const hindiMatch = (item.hindiQuote || '').toLowerCase().includes(q);
        const capMatch = (item.capacity || '').toLowerCase().includes(q);
        if (!nameMatch && !locMatch && !distMatch && !quoteMatch && !hindiMatch && !capMatch) {
          return false;
        }
      }

      return true;
    });
  }, [testimonials, visibilityFilter, categoryFilter, replyFilter, searchQuery]);

  // Statistics
  const totalCount = testimonials.length;
  const visibleCount = testimonials.filter(t => t.isVisible !== false).length;
  const hiddenCount = testimonials.filter(t => t.isVisible === false).length;
  const repliedCount = testimonials.filter(t => t.adminReply && t.adminReply.trim().length > 0).length;
  const avgRating = totalCount > 0 
    ? (testimonials.reduce((acc, t) => acc + (t.rating || 5), 0) / totalCount).toFixed(1)
    : '5.0';

  // Open Reply Modal
  const openReplyModal = (item: TestimonialItem) => {
    setSelectedReviewForReply(item);
    setReplyText(item.adminReply || '');
    setRepliedByText(item.adminRepliedBy || 'O.G. Powers Engineering Team');
    setIsReplyModalOpen(true);
  };

  // Submit Admin Reply
  const handleSaveReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReviewForReply) return;

    replyToTestimonial(selectedReviewForReply.id, replyText, repliedByText);
    setIsReplyModalOpen(false);
    showToast(`Official response updated for ${selectedReviewForReply.name}'s review!`);
  };

  // Prompt Remove Admin Reply
  const handlePromptDeleteReply = (item: TestimonialItem) => {
    setReplyToRemove(item);
  };

  // Execute Remove Admin Reply
  const handleConfirmRemoveReply = () => {
    if (!replyToRemove) return;
    replyToTestimonial(replyToRemove.id, '');
    updateTestimonial(replyToRemove.id, { adminReply: '', adminReplyDate: undefined, adminRepliedBy: undefined });
    showToast(`Admin reply removed from ${replyToRemove.name}'s review.`);
    setReplyToRemove(null);
  };

  // District selector change with smart state detection
  const handleDistrictChange = (selectedDist: string) => {
    const isJh = JHARKHAND_DISTRICTS.some(d => d.name.toLowerCase() === selectedDist.toLowerCase());
    setFormData(prev => ({
      ...prev,
      district: selectedDist,
      verifiedJharkhand: isJh,
      verifiedBihar: !isJh
    }));
  };

  // Open Add Modal
  const openAddModal = () => {
    setIsAddingNew(true);
    setEditingReview(null);
    setFormData({
      name: '',
      location: 'Gaya, Bihar',
      district: 'Gaya',
      capacity: '5 kW PM Surya Ghar Rooftop',
      systemType: 'residential',
      savings: 'Bill reduced from ₹4,200 to ₹140 / mo',
      quote: '',
      hindiQuote: '',
      rating: 5,
      verifiedBihar: true,
      verifiedJharkhand: false,
      isVisible: true,
      adminReply: '',
      adminRepliedBy: 'O.G. Powers Engineering Team'
    });
    setIsEditModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (item: TestimonialItem) => {
    setIsAddingNew(false);
    setEditingReview(item);
    const isJh = Boolean(
      item.verifiedJharkhand || 
      item.verifiedState === 'Jharkhand' || 
      (item.district && JHARKHAND_DISTRICTS.some(d => d.name.toLowerCase() === item.district?.toLowerCase()))
    );
    const isBh = Boolean(
      (item.verified !== false && !isJh) || 
      item.verifiedState === 'Bihar' || 
      (item.district && BIHAR_DISTRICTS.some(d => d.name.toLowerCase() === item.district?.toLowerCase()))
    );
    setFormData({
      name: item.name,
      location: item.location,
      district: item.district || 'Gaya',
      capacity: item.capacity,
      systemType: (item.systemType as any) || 'residential',
      savings: item.savings || '',
      quote: item.quote,
      hindiQuote: item.hindiQuote || '',
      rating: item.rating || 5,
      verifiedBihar: isBh,
      verifiedJharkhand: isJh,
      isVisible: item.isVisible !== false,
      adminReply: item.adminReply || '',
      adminRepliedBy: item.adminRepliedBy || 'O.G. Powers Engineering Team'
    });
    setIsEditModalOpen(true);
  };

  // Handle Save Review (Add / Edit)
  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.quote.trim()) {
      alert('Please provide customer name and review quote.');
      return;
    }

    const isVerified = formData.verifiedBihar || formData.verifiedJharkhand;
    const verifiedState = formData.verifiedJharkhand ? 'Jharkhand' : 'Bihar';

    if (isAddingNew) {
      await addTestimonial({
        name: formData.name.trim(),
        location: formData.location.trim(),
        district: formData.district.trim(),
        capacity: formData.capacity.trim(),
        systemType: formData.systemType,
        savings: formData.savings.trim(),
        quote: formData.quote.trim(),
        hindiQuote: formData.hindiQuote ? formData.hindiQuote.trim() : undefined,
        rating: Number(formData.rating) || 5,
        verified: isVerified,
        verifiedJharkhand: formData.verifiedJharkhand,
        verifiedState: verifiedState,
        isVisible: formData.isVisible,
        adminReply: formData.adminReply ? formData.adminReply.trim() : undefined,
        adminReplyDate: formData.adminReply ? new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : undefined,
        adminRepliedBy: formData.adminReply ? formData.adminRepliedBy.trim() : undefined
      });
      showToast('New customer review added successfully!');
    } else if (editingReview) {
      updateTestimonial(editingReview.id, {
        name: formData.name.trim(),
        location: formData.location.trim(),
        district: formData.district.trim(),
        capacity: formData.capacity.trim(),
        systemType: formData.systemType,
        savings: formData.savings.trim(),
        quote: formData.quote.trim(),
        hindiQuote: formData.hindiQuote ? formData.hindiQuote.trim() : undefined,
        rating: Number(formData.rating) || 5,
        verified: isVerified,
        verifiedJharkhand: formData.verifiedJharkhand,
        verifiedState: verifiedState,
        isVisible: formData.isVisible,
        adminReply: formData.adminReply ? formData.adminReply.trim() : undefined,
        adminRepliedBy: formData.adminReply ? formData.adminRepliedBy.trim() : undefined
      });
      showToast(`Review for ${formData.name} updated!`);
    }

    setIsEditModalOpen(false);
  };

  // Prompt Delete Review
  const handlePromptDeleteReview = (item: TestimonialItem) => {
    setReviewToDelete(item);
  };

  // Execute Delete Review
  const handleConfirmDeleteReview = () => {
    if (!reviewToDelete) return;
    deleteTestimonial(reviewToDelete.id);
    showToast(`Review from "${reviewToDelete.name}" permanently deleted.`);
    setReviewToDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      <AnimatePresence>
        {successToast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-semibold flex items-center gap-2 shadow-lg"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header & Overview Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-lg text-slate-100 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-amber-400" />
            Customer Reviews & Testimonials Management
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Full control over published client reviews, instant visibility toggle, and official team responses.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-xs shadow-glow-sun transition-all cursor-pointer flex items-center gap-2 shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Verified Review</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
          <span className="text-[11px] text-slate-400 font-medium">Total Reviews</span>
          <div className="text-2xl font-display font-extrabold text-white mt-1">
            {totalCount}
          </div>
          <span className="text-[10px] text-slate-500 font-mono mt-1">Bihar & Jharkhand Installations</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col justify-between">
          <span className="text-[11px] text-emerald-300 font-medium flex items-center gap-1">
            <Eye className="w-3 h-3 text-emerald-400" />
            Live on Website
          </span>
          <div className="text-2xl font-display font-extrabold text-emerald-400 mt-1">
            {visibleCount}
          </div>
          <span className="text-[10px] text-emerald-400/70 font-mono mt-1">Publicly Visible</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col justify-between">
          <span className="text-[11px] text-amber-300 font-medium flex items-center gap-1">
            <EyeOff className="w-3 h-3 text-amber-400" />
            Hidden / Drafts
          </span>
          <div className="text-2xl font-display font-extrabold text-amber-400 mt-1">
            {hiddenCount}
          </div>
          <span className="text-[10px] text-amber-400/70 font-mono mt-1">Hidden by Admin</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex flex-col justify-between">
          <span className="text-[11px] text-blue-300 font-medium flex items-center gap-1">
            <MessageCircle className="w-3 h-3 text-blue-400" />
            Team Replies
          </span>
          <div className="text-2xl font-display font-extrabold text-blue-400 mt-1">
            {repliedCount}
          </div>
          <span className="text-[10px] text-blue-300/70 font-mono mt-1">
            {totalCount > 0 ? Math.round((repliedCount / totalCount) * 100) : 0}% Replied
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between col-span-2 sm:col-span-1">
          <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
            Avg Rating
          </span>
          <div className="text-2xl font-display font-extrabold text-amber-400 mt-1">
            {avgRating} <span className="text-xs text-slate-400 font-normal">/ 5.0</span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono mt-1">Customer Satisfaction</span>
        </div>
      </div>

      {/* Privacy & Security Enforcement Box */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-navy-950 border border-emerald-500/30 flex items-start gap-3">
        <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 shrink-0 mt-0.5">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="text-xs space-y-1">
          <div className="font-bold text-emerald-300 flex items-center gap-1.5">
            <span>Customer Privacy & Authorization System Active</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-[10px] font-mono text-emerald-400">Strict PII Guard</span>
          </div>
          <p className="text-slate-300 leading-relaxed text-[11px]">
            Customer contact numbers and emails entered during verification are strictly matched in-memory against completed project leads and are <strong>never rendered or exposed in any public visitor payload</strong>. You have 100% control below to publish, unpublish, edit, or reply to any review.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="relative sm:col-span-2">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by client name, district, capacity, or quote..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-navy-950 border border-white/15 text-slate-100 placeholder-slate-500 text-xs focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Visibility Filter */}
          <div>
            <select
              value={visibilityFilter}
              onChange={(e) => setVisibilityFilter(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-slate-100 text-xs focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="all">👁️ All Reviews ({totalCount})</option>
              <option value="visible">✅ Visible on Website ({visibleCount})</option>
              <option value="hidden">🚫 Hidden from Website ({hiddenCount})</option>
            </select>
          </div>

          {/* System Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-slate-100 text-xs focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="all">⚡ All Solar Categories</option>
              <option value="residential">🏠 PM Surya Ghar Residential</option>
              <option value="atta_mill">🌾 Chakki Atta Mill Drive</option>
              <option value="commercial">🏢 Commercial / Institutional</option>
            </select>
          </div>
        </div>

        {/* Quick Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px]">Reply Status:</span>
            <button
              type="button"
              onClick={() => setReplyFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                replyFilter === 'all' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              All ({totalCount})
            </button>
            <button
              type="button"
              onClick={() => setReplyFilter('replied')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                replyFilter === 'replied' ? 'bg-blue-500 text-white font-bold' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              Replied ({repliedCount})
            </button>
            <button
              type="button"
              onClick={() => setReplyFilter('pending_reply')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                replyFilter === 'pending_reply' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              Awaiting Reply ({totalCount - repliedCount})
            </button>
          </div>

          <div className="text-[11px] text-slate-400 font-mono">
            Showing <strong className="text-amber-400">{filteredList.length}</strong> of {totalCount} reviews
          </div>
        </div>
      </div>

      {/* Reviews List */}
      {filteredList.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white/5 border border-white/10">
          <MessageSquare className="w-10 h-10 text-slate-500 mx-auto mb-2 opacity-60" />
          <h4 className="text-sm font-semibold text-slate-200">No reviews found</h4>
          <p className="text-xs text-slate-400 mt-1">Try adjusting your filters or search keywords.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredList.map((item) => {
            const isVisible = item.isVisible !== false;
            const hasReply = Boolean(item.adminReply && item.adminReply.trim().length > 0);

            return (
              <motion.div
                key={item.id}
                layout
                className={`p-5 rounded-2xl border transition-all ${
                  isVisible 
                    ? 'bg-navy-950/80 border-white/15 hover:border-amber-400/40 shadow-sm' 
                    : 'bg-slate-900/60 border-dashed border-slate-700 opacity-80'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Left Column: Review Details */}
                  <div className="space-y-2.5 flex-1 min-w-0">
                    {/* Top Row: Stars, Name, District & Visibility Badge */}
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Star Rating */}
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < (item.rating || 5)
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-600'
                            }`}
                          />
                        ))}
                        <span className="text-xs font-bold text-amber-400 ml-1">
                          {(item.rating || 5).toFixed(1)}
                        </span>
                      </div>

                      {/* Reviewer Name */}
                      <span className="font-bold text-sm text-white">
                        {item.name}
                      </span>

                      {/* District Pill */}
                      {item.district && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 text-[11px] font-medium border border-amber-500/20">
                          <MapPin className="w-3 h-3" />
                          {item.district}
                        </span>
                      )}

                      {/* Verified Badge */}
                      {item.verifiedJharkhand || item.verifiedState === 'Jharkhand' || (item.district && JHARKHAND_DISTRICTS.some(d => d.name.toLowerCase() === item.district?.toLowerCase())) ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          Verified Jharkhand Client
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          Verified Bihar Client
                        </span>
                      )}

                      {/* Visibility Status Badge */}
                      {isVisible ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] font-semibold ml-auto">
                          <Eye className="w-3 h-3" />
                          Visible on Site
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 border border-red-500/30 text-[10px] font-semibold ml-auto">
                          <EyeOff className="w-3 h-3" />
                          Hidden from Site
                        </span>
                      )}
                    </div>

                    {/* Metadata: Location, Capacity, Savings */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 border border-slate-700 text-[11px]">
                        <Zap className="w-3 h-3 text-amber-400" />
                        {item.capacity}
                      </span>

                      {item.savings && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-950/40 text-emerald-300 border border-emerald-500/20 text-[11px]">
                          <TrendingDown className="w-3 h-3 text-emerald-400" />
                          {item.savings}
                        </span>
                      )}

                      {item.location && (
                        <span className="text-slate-400 text-[11px] truncate">
                          📍 {item.location}
                        </span>
                      )}

                      {item.date && (
                        <span className="text-slate-500 font-mono text-[10px] ml-auto">
                          📅 {item.date}
                        </span>
                      )}
                    </div>

                    {/* English Quote */}
                    <p className="text-slate-200 text-xs italic leading-relaxed bg-black/20 p-3 rounded-xl border border-white/5">
                      "{item.quote}"
                    </p>

                    {/* Hindi Quote if present */}
                    {item.hindiQuote && (
                      <p className="text-amber-300/90 text-xs font-hindi bg-amber-500/5 p-2.5 rounded-xl border border-amber-500/15">
                        💬 हिंदी: "{item.hindiQuote}"
                      </p>
                    )}

                    {/* OFFICIAL ADMIN RESPONSE DISPLAY */}
                    {hasReply && (
                      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>{item.adminRepliedBy || 'O.G. Powers Official Response'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {item.adminReplyDate && (
                              <span className="text-[10px] text-slate-400 font-mono">{item.adminReplyDate}</span>
                            )}
                            <button
                              type="button"
                              onClick={() => openReplyModal(item)}
                              className="text-[10px] font-semibold text-amber-300 hover:text-white underline cursor-pointer"
                            >
                              Edit Reply
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePromptDeleteReply(item)}
                              className="text-[10px] font-semibold text-red-400 hover:text-red-300 underline cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-200 italic leading-relaxed">
                          "{item.adminReply}"
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Controls & Actions */}
                  <div className="flex md:flex-col items-center md:items-end justify-between md:justify-start gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-white/10 shrink-0">
                    {/* Visibility Toggle Switch */}
                    <button
                      type="button"
                      onClick={() => toggleTestimonialVisibility(item.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                        isVisible
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                          : 'bg-red-500/20 text-red-300 border-red-500/40 hover:bg-red-500/30'
                      }`}
                      title={isVisible ? 'Click to hide this review from the public website' : 'Click to show this review on the public website'}
                    >
                      {isVisible ? (
                        <>
                          <Eye className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Show on Site</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5 text-red-400" />
                          <span>Hidden from Site</span>
                        </>
                      )}
                    </button>

                    {/* Admin Reply Action Button */}
                    <button
                      type="button"
                      onClick={() => openReplyModal(item)}
                      className="px-3 py-1.5 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border border-blue-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{hasReply ? 'Edit Reply' : 'Add Reply'}</span>
                    </button>

                    {/* Edit Review Metadata Button */}
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit Review</span>
                    </button>

                    {/* Delete Review Button */}
                    <button
                      type="button"
                      onClick={() => handlePromptDeleteReview(item)}
                      className="px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                      title="Permanently delete review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* MODAL 1: OFFICIAL ADMIN REPLY MODAL */}
      <AnimatePresence>
        {isReplyModalOpen && selectedReviewForReply && (
          <div className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-xl bg-[#071A3B] border border-amber-400/30 rounded-3xl p-6 shadow-2xl text-slate-100 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-white">
                      Official Team Response to Customer
                    </h3>
                    <p className="text-xs text-slate-400">
                      Replying to feedback from <strong>{selectedReviewForReply.name}</strong> ({selectedReviewForReply.location})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsReplyModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Customer Review Quote Snippet */}
              <div className="p-3.5 rounded-xl bg-navy-950 border border-white/10 text-xs">
                <span className="text-[10px] text-slate-400 block mb-1">Customer Quote:</span>
                <p className="text-slate-200 italic">"{selectedReviewForReply.quote}"</p>
              </div>

              <form onSubmit={handleSaveReply} className="space-y-4">
                {/* Reply Sender Title */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Official Sender Title / Department
                  </label>
                  <select
                    value={repliedByText}
                    onChange={(e) => setRepliedByText(e.target.value)}
                    className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400 cursor-pointer mb-2"
                  >
                    <option value="O.G. Powers Engineering Team">O.G. Powers Engineering Team</option>
                    <option value="Director, O.G. Powers (INDIA) Pvt. Ltd.">Director, O.G. Powers (INDIA) Pvt. Ltd.</option>
                    <option value="O.G. Powers Customer Support">O.G. Powers Customer Support</option>
                    <option value="Chief Technical Officer, O.G. Powers">Chief Technical Officer, O.G. Powers</option>
                    <option value="Project Installation Lead">Project Installation Lead</option>
                  </select>
                </div>

                {/* Quick Presets */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1.5 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>Quick Response Templates (Click to insert):</span>
                  </label>
                  <div className="space-y-1.5">
                    {replyTemplates.map((tmpl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setReplyText(tmpl)}
                        className="w-full text-left p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-[11px] text-slate-300 hover:text-white transition-colors cursor-pointer"
                      >
                        • {tmpl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reply Message Body */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Your Response Message (Appears beneath customer review on website)
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write your official response to the client..."
                    className="w-full bg-navy-950 border border-white/15 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-amber-400 leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsReplyModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-xs font-bold shadow-glow-sun transition-all cursor-pointer flex items-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Publish Admin Response</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: ADD / EDIT REVIEW MODAL */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl bg-[#071A3B] border border-amber-400/30 rounded-3xl p-6 shadow-2xl text-slate-100 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    <Edit className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-white">
                      {isAddingNew ? 'Add Verified Client Review' : 'Edit Customer Review'}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Configure solar installation review details, rating, and public visibility
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveReview} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Customer Name */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Customer Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Rajesh Kumar Sharma"
                      className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  {/* District */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      District (Bihar & Jharkhand) *
                    </label>
                    <select
                      value={formData.district}
                      onChange={(e) => handleDistrictChange(e.target.value)}
                      className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400 cursor-pointer"
                    >
                      <optgroup label="── Bihar Districts (38) ──" className="bg-navy-900 text-amber-400 font-semibold">
                        {BIHAR_DISTRICTS.map(dist => (
                          <option key={`admin-bihar-${dist.name}`} value={dist.name} className="bg-navy-950 text-slate-100">
                            {dist.displayName} (Bihar)
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="── Jharkhand Districts (24) ──" className="bg-navy-900 text-amber-400 font-semibold">
                        {JHARKHAND_DISTRICTS.map(dist => (
                          <option key={`admin-jh-${dist.name}`} value={dist.name} className="bg-navy-950 text-slate-100">
                            {dist.displayName} (Jharkhand)
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </div>

                  {/* Location / Landmark */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Location / Area
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="e.g. Civil Lines, Gaya, Bihar"
                      className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  {/* System Category */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      System Category
                    </label>
                    <select
                      value={formData.systemType}
                      onChange={(e) => setFormData({ ...formData, systemType: e.target.value as any })}
                      className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400 cursor-pointer"
                    >
                      <option value="residential">PM Surya Ghar Residential Rooftop</option>
                      <option value="atta_mill">Heavy-Duty Chakki Atta Mill VFD Drive</option>
                      <option value="commercial">Commercial / Institutional Solar Plant</option>
                    </select>
                  </div>

                  {/* System Capacity */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Capacity Tag
                    </label>
                    <input
                      type="text"
                      value={formData.capacity}
                      onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                      placeholder="e.g. 5 kW On-Grid Rooftop System"
                      className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  {/* Monthly Bill Savings */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Monthly Savings Metric
                    </label>
                    <input
                      type="text"
                      value={formData.savings}
                      onChange={(e) => setFormData({ ...formData, savings: e.target.value })}
                      placeholder="e.g. Bill dropped from ₹4,200 to ₹140 / mo"
                      className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* Rating Stars */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Star Rating (1 to 5 Stars)
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormData({ ...formData, rating: star })}
                        className="p-1 cursor-pointer focus:outline-none"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= formData.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-amber-400 ml-2 font-mono">
                      {formData.rating}.0 / 5.0
                    </span>
                  </div>
                </div>

                {/* Quote (English) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Customer Testimonial Quote (English) *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={formData.quote}
                    onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                    placeholder="Customer's feedback regarding installation, subsidy, net metering..."
                    className="w-full bg-navy-950 border border-white/15 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Quote (Hindi) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Hindi Quote (Optional for bilingual display)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.hindiQuote}
                    onChange={(e) => setFormData({ ...formData, hindiQuote: e.target.value })}
                    placeholder="हिंदी समीक्षा: पीएम सूर्य घर योजना में ₹78,000 की सब्सिडी सीधे खाते में आ गई..."
                    className="w-full bg-navy-950 border border-white/15 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-amber-400 font-hindi"
                  />
                </div>

                {/* Visibility Toggle & Verification Checkboxes */}
                <div className="p-3.5 rounded-xl bg-navy-950 border border-white/10 space-y-2.5">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isVisible}
                      onChange={(e) => setFormData({ ...formData, isVisible: e.target.checked })}
                      className="w-4 h-4 text-amber-500 bg-slate-900 border-white/20 rounded focus:ring-amber-400"
                    />
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5" />
                      Display this review on the public website (Carousel & Testimonials Section)
                    </span>
                  </label>

                  <div className="pt-2 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/10">
                      <input
                        type="checkbox"
                        checked={formData.verifiedJharkhand}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setFormData({ 
                            ...formData, 
                            verifiedJharkhand: checked, 
                            verifiedBihar: checked ? false : formData.verifiedBihar 
                          });
                        }}
                        className="w-4 h-4 text-emerald-500 bg-slate-900 border-white/20 rounded focus:ring-emerald-400"
                      />
                      <span className="text-xs text-emerald-300 font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        Verified Jharkhand Client
                      </span>
                    </label>

                    <label className="flex items-center gap-2.5 cursor-pointer p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/10">
                      <input
                        type="checkbox"
                        checked={formData.verifiedBihar}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setFormData({ 
                            ...formData, 
                            verifiedBihar: checked, 
                            verifiedJharkhand: checked ? false : formData.verifiedJharkhand 
                          });
                        }}
                        className="w-4 h-4 text-amber-500 bg-slate-900 border-white/20 rounded focus:ring-amber-400"
                      />
                      <span className="text-xs text-amber-300 font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-amber-400" />
                        Verified Bihar Client
                      </span>
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 text-xs font-bold shadow-glow-sun transition-all cursor-pointer flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isAddingNew ? 'Create Review' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 3: DELETE REVIEW CONFIRMATION MODAL */}
      <AnimatePresence>
        {reviewToDelete && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-navy-900 border border-red-500/40 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Delete Client Review</h3>
                  <p className="text-xs text-slate-400">This action permanently deletes the testimonial</p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-navy-950 border border-white/10 space-y-1.5">
                <div className="text-xs font-semibold text-amber-300">
                  {reviewToDelete.name} {reviewToDelete.district ? `(${reviewToDelete.district})` : ''}
                </div>
                <div className="text-xs text-slate-300 italic line-clamp-2">
                  "{reviewToDelete.quote}"
                </div>
              </div>

              <p className="text-xs text-slate-300">
                Are you sure you want to permanently delete this testimonial from the database?
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewToDelete(null)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteReview}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all shadow-md shadow-red-950 flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Yes, Permanently Delete</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 4: REMOVE ADMIN REPLY CONFIRMATION MODAL */}
      <AnimatePresence>
        {replyToRemove && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-navy-900 border border-amber-500/40 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Remove Official Admin Reply</h3>
                  <p className="text-xs text-slate-400">Clear response from public view</p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-navy-950 border border-white/10 space-y-1.5">
                <div className="text-xs font-semibold text-slate-300">
                  Reply on review from <span className="text-amber-300">{replyToRemove.name}</span>:
                </div>
                <div className="text-xs text-slate-300 italic line-clamp-3">
                  "{replyToRemove.adminReply}"
                </div>
              </div>

              <p className="text-xs text-slate-300">
                Are you sure you want to remove this official response? You can add a new response at any time.
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReplyToRemove(null)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRemoveReply}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Yes, Remove Reply</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
