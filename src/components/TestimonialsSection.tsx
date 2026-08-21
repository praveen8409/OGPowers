import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Star, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  MapPin, 
  Zap, 
  ShieldCheck, 
  TrendingDown, 
  Sparkles, 
  PlusCircle, 
  X, 
  Lock, 
  Sun, 
  Flame, 
  Languages, 
  Phone, 
  Mail, 
  AlertCircle,
  HelpCircle,
  Clock,
  ArrowRight,
  Search
} from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { TestimonialItem } from '../types';
import { BIHAR_DISTRICTS, JHARKHAND_DISTRICTS, ALL_COVERED_DISTRICTS } from '../data/siteData';

export const TestimonialsSection: React.FC = () => {
  const { testimonials, verifyCustomerForReview, submitCustomerReview, companyConfig } = useSiteContext();

  // Filter & Carousel States
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [isHindiPreferred, setIsHindiPreferred] = useState<boolean>(false);
  const [cardsPerPage, setCardsPerPage] = useState<number>(3);

  // District Search Autocomplete States
  const [isDistrictSearchOpen, setIsDistrictSearchOpen] = useState<boolean>(false);
  const [districtSearchQuery, setDistrictSearchQuery] = useState<string>('');
  const districtPickerRef = useRef<HTMLDivElement>(null);
  const districtInputRef = useRef<HTMLInputElement>(null);

  // Modal States
  const [isReviewModalOpen, setIsReviewModalOpen] = useState<boolean>(false);
  const [authStep, setAuthStep] = useState<'verify' | 'review' | 'success'>('verify');
  const [identifierInput, setIdentifierInput] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authWarning, setAuthWarning] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [verifiedCustomer, setVerifiedCustomer] = useState<{
    name: string;
    capacity: string;
    address: string;
    leadId: string;
  } | null>(null);

  // Review Form States
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [displayName, setDisplayName] = useState<string>('');
  const [displayLocation, setDisplayLocation] = useState<string>('');
  const [displayDistrict, setDisplayDistrict] = useState<string>('Gaya');
  const [displayCapacity, setDisplayCapacity] = useState<string>('');
  const [systemType, setSystemType] = useState<'residential' | 'atta_mill' | 'commercial'>('residential');
  const [savingsText, setSavingsText] = useState<string>('');
  const [quoteText, setQuoteText] = useState<string>('');
  const [hindiQuoteText, setHindiQuoteText] = useState<string>('');
  const [privacyAgreed, setPrivacyAgreed] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionSuccessMsg, setSubmissionSuccessMsg] = useState<string>('');

  // Close district search on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (districtPickerRef.current && !districtPickerRef.current.contains(event.target as Node)) {
        setIsDistrictSearchOpen(false);
      }
    };
    if (isDistrictSearchOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDistrictSearchOpen]);

  // Focus input when search opens
  useEffect(() => {
    if (isDistrictSearchOpen && districtInputRef.current) {
      districtInputRef.current.focus();
    }
  }, [isDistrictSearchOpen]);

  // Count testimonials per district
  const districtReviewCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    testimonials.forEach(item => {
      if (item.isVisible === false) return;
      const dist = (item.district || '').trim().toLowerCase();
      if (dist) {
        counts[dist] = (counts[dist] || 0) + 1;
      }
    });
    return counts;
  }, [testimonials]);

  // Autocomplete matching districts based on search query
  const matchedDistrictSuggestions = useMemo(() => {
    const query = districtSearchQuery.trim().toLowerCase();
    if (!query) return [];
    return ALL_COVERED_DISTRICTS.filter(d => {
      const nameMatch = d.name.toLowerCase().includes(query);
      const displayMatch = d.displayName.toLowerCase().includes(query);
      const stateMatch = d.state.toLowerCase().includes(query);
      const aliasMatch = d.aliases?.some(a => a.toLowerCase().includes(query));
      return nameMatch || displayMatch || stateMatch || aliasMatch;
    });
  }, [districtSearchQuery]);

  // Label for active district filter trigger
  const selectedDistrictDisplayLabel = useMemo(() => {
    if (selectedDistrict === 'all') {
      return 'All Bihar & Jharkhand Districts';
    }
    const matched = ALL_COVERED_DISTRICTS.find(
      d => d.name.toLowerCase() === selectedDistrict.toLowerCase() || d.displayName.toLowerCase() === selectedDistrict.toLowerCase()
    );
    if (matched) {
      return `${matched.displayName} (${matched.state})`;
    }
    return selectedDistrict;
  }, [selectedDistrict]);

  // Dynamically calculate average rating from active visible reviews
  const calculatedAverageRating = useMemo(() => {
    const visibleList = testimonials.filter(t => t.isVisible !== false);
    if (visibleList.length === 0) return '5.0';
    const sum = visibleList.reduce((acc, t) => acc + (Number(t.rating) || 5), 0);
    const avg = sum / visibleList.length;
    return avg.toFixed(1);
  }, [testimonials]);

  const totalVisibleReviewsCount = useMemo(() => {
    return testimonials.filter(t => t.isVisible !== false).length;
  }, [testimonials]);

  // Responsive items per page detection
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setCardsPerPage(1);
      } else if (window.innerWidth < 1024) {
        setCardsPerPage(2);
      } else {
        setCardsPerPage(3);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Filtered Testimonials
  const filteredTestimonials = useMemo(() => {
    return testimonials.filter(item => {
      // Visibility Filter: Hide review if admin toggled it off
      if (item.isVisible === false) return false;

      // Type Filter
      if (selectedType !== 'all') {
        if (selectedType === 'residential' && item.systemType !== 'residential') return false;
        if (selectedType === 'atta_mill' && item.systemType !== 'atta_mill') return false;
        if (selectedType === 'commercial' && item.systemType !== 'commercial') return false;
      }
      // District Filter
      if (selectedDistrict !== 'all') {
        const itemDist = (item.district || '').toLowerCase();
        const itemLoc = (item.location || '').toLowerCase();
        const target = selectedDistrict.toLowerCase();
        const matchedDist = ALL_COVERED_DISTRICTS.find(
          d => d.name.toLowerCase() === target || d.displayName.toLowerCase() === target
        );
        const aliases = matchedDist?.aliases || [];

        const matches = itemDist.includes(target) || 
                        itemLoc.includes(target) ||
                        aliases.some(a => itemLoc.includes(a.toLowerCase()) || itemDist.includes(a.toLowerCase()));
        if (!matches) {
          return false;
        }
      }
      return true;
    });
  }, [testimonials, selectedType, selectedDistrict]);

  // Total pages
  const totalPages = Math.max(1, Math.ceil(filteredTestimonials.length / cardsPerPage));

  // Reset page on filter changes
  useEffect(() => {
    setCurrentPage(0);
  }, [selectedType, selectedDistrict, cardsPerPage]);

  const currentItems = useMemo(() => {
    const start = currentPage * cardsPerPage;
    return filteredTestimonials.slice(start, start + cardsPerPage);
  }, [filteredTestimonials, currentPage, cardsPerPage]);

  const handlePrev = () => {
    setCurrentPage(prev => (prev > 0 ? prev - 1 : totalPages - 1));
  };

  const handleNext = () => {
    setCurrentPage(prev => (prev < totalPages - 1 ? prev + 1 : 0));
  };

  // Open Feedback Modal
  const openFeedbackModal = () => {
    setIsReviewModalOpen(true);
    setAuthStep('verify');
    setIdentifierInput('');
    setAuthError(null);
    setAuthWarning(null);
    setVerifiedCustomer(null);
    setSubmissionSuccessMsg('');
  };

  // Handle Verification
  const handleVerifyCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthWarning(null);

    if (!identifierInput.trim()) {
      setAuthError('Please enter your registered mobile number or email address.');
      return;
    }

    setIsVerifying(true);

    try {
      // 1. Check client-side via SiteContext
      const localResult = verifyCustomerForReview(identifierInput);

      if (localResult.authorized && localResult.customer) {
        setVerifiedCustomer(localResult.customer);
        setDisplayName(localResult.customer.name);
        setDisplayLocation(localResult.customer.address);
        setDisplayCapacity(localResult.customer.capacity || 'Rooftop Solar System');
        
        // Infer system type
        const capLower = (localResult.customer.capacity || '').toLowerCase();
        if (capLower.includes('atta') || capLower.includes('chakki') || capLower.includes('mill')) {
          setSystemType('atta_mill');
          setDisplayDistrict('Nawada');
        } else if (capLower.includes('commercial') || capLower.includes('hospital') || capLower.includes('school')) {
          setSystemType('commercial');
          setDisplayDistrict('Patna');
        } else {
          setSystemType('residential');
          setDisplayDistrict('Gaya');
        }

        setAuthStep('review');
        setIsVerifying(false);
        return;
      }

      // If pending installation
      if (localResult.isPending) {
        setAuthWarning(localResult.message || 'Your installation is currently in progress. Reviews unlock once completed.');
        setIsVerifying(false);
        return;
      }

      // 2. Fallback check to server API
      const res = await fetch('/api/testimonials/verify-customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifierInput })
      });

      const data = await res.json();

      if (data.authorized && data.customer) {
        setVerifiedCustomer(data.customer);
        setDisplayName(data.customer.name);
        setDisplayLocation(data.customer.address);
        setDisplayCapacity(data.customer.capacity || 'Rooftop Solar System');
        setAuthStep('review');
      } else if (data.isPending) {
        setAuthWarning(data.error || 'Your solar installation is currently underway. Customer feedback opens once completed.');
      } else {
        const supportPhoneStr = companyConfig.phones?.length ? companyConfig.phones.join(' / +91 ') : '9905355016 / +91 9386001805';
        setAuthError(data.error || localResult.message || `No installation record found matching this mobile number or email. Please verify and try again, or contact our support team at +91 ${supportPhoneStr}.`);
      }
    } catch {
      const supportPhoneStr = companyConfig.phones?.length ? companyConfig.phones.join(' / +91 ') : '9905355016 / +91 9386001805';
      setAuthError(`Connection error. Please try again or contact customer care at +91 ${supportPhoneStr}.`);
    } finally {
      setIsVerifying(false);
    }
  };

  // Submit Review Form
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifiedCustomer) return;

    if (!quoteText.trim()) {
      setAuthError('Please write your experience or feedback.');
      return;
    }

    if (!privacyAgreed) {
      setAuthError('Please confirm the review accuracy checkbox.');
      return;
    }

    setIsSubmitting(true);
    setAuthError(null);

    try {
      const result = await submitCustomerReview({
        identifier: identifierInput,
        rating,
        quote: quoteText.trim(),
        hindiQuote: hindiQuoteText.trim() ? hindiQuoteText.trim() : undefined,
        name: displayName.trim(),
        location: displayLocation.trim(),
        district: displayDistrict,
        capacity: displayCapacity.trim(),
        systemType,
        savings: savingsText.trim() || 'Significant monthly electricity bill reduction'
      });

      if (result.success) {
        setSubmissionSuccessMsg(result.message);
        setAuthStep('success');
      } else {
        setAuthError(result.message || 'Failed to publish review.');
      }
    } catch {
      setAuthError('An error occurred while submitting your review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="testimonials" className="scroll-mt-28 py-20 bg-slate-900/90 text-white relative overflow-hidden border-t border-slate-800">
      {/* Subtle Background Glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Bihar & Jharkhand Solar Client Experiences • बिहार एवं झारखंड ग्राहक अनुभव</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Customer Testimonials & Ratings
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-300 max-w-2xl">
              Authentic feedback from verified homeowners, chakki flour mills, and commercial businesses across Bihar and Jharkhand who switched to solar with O.G. Powers.
            </p>
          </div>

          {/* Action Button & Language Switch */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsHindiPreferred(prev => !prev)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors border ${
                isHindiPreferred
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                  : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-800'
              }`}
              title="Toggle Hindi/English Quotes"
            >
              <Languages className="w-4 h-4 text-amber-400" />
              <span>{isHindiPreferred ? 'हिंदी प्रतिक्रियाएं सक्रिय' : 'Show Hindi Quotes'}</span>
            </button>

            <button
              onClick={openFeedbackModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all transform active:scale-95 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Submit Your Review</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-slate-950 text-amber-400 ml-1">
                Verified Only
              </span>
            </button>
          </div>
        </div>

        {/* Highlights Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8 sm:mb-10">
          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center gap-3 sm:gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 shrink-0">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-base sm:text-lg font-bold text-white tracking-tight">{calculatedAverageRating} / 5.0 ★</div>
              <div className="text-[11px] sm:text-xs text-slate-400 leading-tight truncate">
                Average Rating ({totalVisibleReviewsCount} Verified)
              </div>
            </div>
          </div>

          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center gap-3 sm:gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
              <TrendingDown className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-base sm:text-lg font-bold text-white tracking-tight">90% – 95%</div>
              <div className="text-[11px] sm:text-xs text-slate-400 leading-tight">Monthly Bill Reduction</div>
            </div>
          </div>

          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center gap-3 sm:gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-base sm:text-lg font-bold text-white tracking-tight">₹78,000 DBT</div>
              <div className="text-[11px] sm:text-xs text-slate-400 leading-tight">PM Surya Ghar Subsidy Pass</div>
            </div>
          </div>

          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center gap-3 sm:gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-base sm:text-lg font-bold text-white tracking-tight">100% Authorized</div>
              <div className="text-[11px] sm:text-xs text-slate-400 leading-tight">Strictly Verified Customer Leads</div>
            </div>
          </div>
        </div>

        {/* Filters Bar & Carousel Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8">
          
          {/* Category Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Reviews' },
              { id: 'residential', label: '🏠 Residential Rooftop' },
              { id: 'atta_mill', label: '⚙️ Atta Mill VFD Drive' },
              { id: 'commercial', label: '🏢 Commercial Array' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedType(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedType === tab.id
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* District Searchable Autocomplete Filter & Carousel Navigation */}
          <div className="flex items-center gap-3">
            
            {/* Searchable District Dropdown Component */}
            <div className="relative" ref={districtPickerRef}>
              {/* Trigger Button: Shows 'All Bihar & Jharkhand Districts' without number count, or the chosen district */}
              <button
                type="button"
                onClick={() => {
                  setIsDistrictSearchOpen(prev => !prev);
                  if (!isDistrictSearchOpen) {
                    setDistrictSearchQuery('');
                  }
                }}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all border cursor-pointer ${
                  selectedDistrict !== 'all'
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 hover:bg-amber-500/30'
                    : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700 hover:border-slate-600'
                }`}
                title="Search and filter by district"
              >
                <MapPin className={`w-3.5 h-3.5 shrink-0 ${selectedDistrict !== 'all' ? 'text-amber-400' : 'text-slate-400'}`} />
                <span className="max-w-[210px] sm:max-w-[240px] truncate font-medium">
                  {selectedDistrictDisplayLabel}
                </span>

                {selectedDistrict !== 'all' ? (
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDistrict('all');
                      setIsDistrictSearchOpen(false);
                    }}
                    className="p-0.5 rounded-full hover:bg-amber-500/40 text-amber-300 ml-1 transition-colors"
                    title="Reset to All Districts"
                  >
                    <X className="w-3 h-3" />
                  </span>
                ) : (
                  <Search className="w-3.5 h-3.5 text-slate-400 ml-0.5 shrink-0" />
                )}
              </button>

              {/* Autocomplete Search Popover Dropdown */}
              {isDistrictSearchOpen && (
                <div className="absolute right-0 sm:right-auto sm:left-0 top-full mt-2 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl shadow-black/90 z-50 overflow-hidden backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150">
                  
                  {/* Search Input Box */}
                  <div className="p-3 border-b border-slate-800 bg-slate-950/80">
                    <div className="relative flex items-center">
                      <Search className="w-4 h-4 text-amber-400 absolute left-3 pointer-events-none" />
                      <input
                        ref={districtInputRef}
                        type="text"
                        value={districtSearchQuery}
                        onChange={(e) => setDistrictSearchQuery(e.target.value)}
                        placeholder="Type district (e.g. Ranchi, Patna, Gaya, Dhanbad)..."
                        className="w-full bg-slate-800/90 border border-slate-700 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                      />
                      {districtSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setDistrictSearchQuery('')}
                          className="absolute right-2.5 p-1 text-slate-400 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 px-1">
                      <span>38 Bihar & 24 Jharkhand Districts</span>
                      {selectedDistrict !== 'all' && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDistrict('all');
                            setIsDistrictSearchOpen(false);
                          }}
                          className="text-amber-400 hover:text-amber-300 hover:underline font-semibold cursor-pointer"
                        >
                          Reset to All Districts
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Suggestions List */}
                  <div className="max-h-72 overflow-y-auto p-2 divide-y divide-slate-800/50">
                    {districtSearchQuery.trim() === '' ? (
                      <div className="p-3 text-center">
                        <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto mb-2">
                          <Search className="w-4 h-4" />
                        </div>
                        <p className="text-xs text-slate-200 font-semibold mb-1">
                          Type to search any district
                        </p>
                        <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">
                          Search by district name (e.g. Ranchi, Patna), state, or local city alias (Motihari, Jamshedpur, Ara, Sasaram, Bihar Sharif...)
                        </p>

                        {/* Quick Pick Popular Districts */}
                        <div className="text-left pt-2.5 border-t border-slate-800">
                          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">
                            Quick Suggestions
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { name: 'Patna', state: 'Bihar' },
                              { name: 'Ranchi', state: 'Jharkhand' },
                              { name: 'Gaya', state: 'Bihar' },
                              { name: 'Dhanbad', state: 'Jharkhand' },
                              { name: 'Bokaro', state: 'Jharkhand' },
                              { name: 'Muzaffarpur', state: 'Bihar' },
                              { name: 'East Singhbhum', label: 'Jamshedpur', state: 'Jharkhand' },
                              { name: 'Nawada', state: 'Bihar' },
                              { name: 'Deoghar', state: 'Jharkhand' }
                            ].map(item => (
                              <button
                                key={item.name}
                                type="button"
                                onClick={() => {
                                  setSelectedDistrict(item.name);
                                  setIsDistrictSearchOpen(false);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-amber-500/20 hover:text-amber-300 hover:border-amber-500/40 border border-slate-700/70 text-[11px] text-slate-200 transition-colors cursor-pointer"
                              >
                                📍 {item.label || item.name} ({item.state})
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : matchedDistrictSuggestions.length === 0 ? (
                      <div className="p-6 text-center">
                        <AlertCircle className="w-7 h-7 text-amber-400/60 mx-auto mb-2" />
                        <p className="text-xs font-semibold text-white">No districts found matching "{districtSearchQuery}"</p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          We install solar across all 38 Bihar & 24 Jharkhand districts. Try searching by major nearby town or spelling.
                        </p>
                        <button
                          type="button"
                          onClick={() => setDistrictSearchQuery('')}
                          className="mt-3 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-medium cursor-pointer"
                        >
                          Clear Search
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1 py-1">
                        <div className="px-2 pb-1.5 text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center justify-between">
                          <span>Suggestions ({matchedDistrictSuggestions.length})</span>
                          <span>Click to filter reviews</span>
                        </div>
                        {matchedDistrictSuggestions.map(d => {
                          const count = districtReviewCounts[d.name.toLowerCase()] || 0;
                          const isSelected = selectedDistrict.toLowerCase() === d.name.toLowerCase();
                          return (
                            <button
                              key={`${d.state}-${d.name}`}
                              type="button"
                              onClick={() => {
                                setSelectedDistrict(d.name);
                                setIsDistrictSearchOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                  : 'hover:bg-slate-800 text-slate-200 border border-transparent'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <MapPin className={`w-3.5 h-3.5 shrink-0 ${d.state === 'Jharkhand' ? 'text-emerald-400' : 'text-amber-400'}`} />
                                <div className="truncate">
                                  <div className="text-xs font-medium text-white truncate">
                                    {d.displayName}
                                  </div>
                                  {d.aliases && d.aliases.length > 0 && (
                                    <div className="text-[10px] text-slate-400 truncate">
                                      Aliases: {d.aliases.join(', ')}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                                {count > 0 && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                    {count} {count === 1 ? 'Review' : 'Reviews'}
                                  </span>
                                )}
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                  d.state === 'Jharkhand' 
                                    ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/30' 
                                    : 'bg-amber-950/80 text-amber-300 border border-amber-500/30'
                                }`}>
                                  {d.state}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Carousel Navigation Buttons */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrev}
                disabled={totalPages <= 1}
                aria-label="Previous testimonials"
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700 flex items-center justify-center text-slate-200 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs text-slate-400 px-1 font-mono">
                {currentPage + 1}/{totalPages}
              </span>
              <button
                onClick={handleNext}
                disabled={totalPages <= 1}
                aria-label="Next testimonials"
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700 flex items-center justify-center text-slate-200 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Carousel Grid Layout with Star Ratings */}
        {currentItems.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-slate-800/40 border border-slate-700/60">
            <Sun className="w-12 h-12 text-amber-400/50 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-white">No testimonials found for selected filters</h3>
            <p className="text-sm text-slate-400 mt-1">Try selecting 'All Reviews' or 'All Bihar & Jharkhand Districts'.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {currentItems.map((item, idx) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25, delay: idx * 0.05 }}
                  className="rounded-2xl bg-gradient-to-b from-slate-800/90 to-slate-800/50 border border-slate-700/80 p-6 flex flex-col justify-between hover:border-amber-500/40 hover:shadow-xl hover:shadow-amber-500/5 transition-all duration-300 group"
                >
                  <div>
                    {/* Top row: Rating stars & verified badge */}
                    <div className="flex items-center justify-between mb-4">
                      {/* Star Rating */}
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < (item.rating || 5)
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-600'
                            }`}
                          />
                        ))}
                        <span className="text-xs font-bold text-amber-400 ml-1.5">
                          {(item.rating || 5).toFixed(1)}
                        </span>
                      </div>

                      {/* Verified Badge */}
                      <div className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        item.verifiedJharkhand || item.verifiedState === 'Jharkhand' || (item.district && JHARKHAND_DISTRICTS.some(d => d.name === item.district))
                          ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                          : 'bg-amber-500/10 border border-amber-500/30 text-amber-400'
                      }`}>
                        <CheckCircle2 className="w-3 h-3" />
                        <span>
                          {item.verifiedJharkhand || item.verifiedState === 'Jharkhand' || (item.district && JHARKHAND_DISTRICTS.some(d => d.name === item.district))
                            ? 'Verified Jharkhand Client'
                            : 'Verified Bihar Client'}
                        </span>
                      </div>
                    </div>

                    {/* System Type Tag & Capacity */}
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-700/70 text-slate-200 text-xs font-medium border border-slate-600/60">
                        <Zap className="w-3 h-3 text-amber-400" />
                        {item.capacity}
                      </span>
                      {item.district && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/10 text-amber-300 text-xs font-medium border border-amber-500/20">
                          <MapPin className="w-3 h-3" />
                          {item.district}
                        </span>
                      )}
                    </div>

                    {/* Quote Text */}
                    <p className="text-slate-200 text-sm leading-relaxed mb-3 italic">
                      "{isHindiPreferred && item.hindiQuote ? item.hindiQuote : item.quote}"
                    </p>

                    {/* Bilingual toggle hint if both quotes present */}
                    {item.hindiQuote && !isHindiPreferred && (
                      <p className="text-xs text-amber-400/80 mb-3 font-hindi line-clamp-1">
                        💬 हिंदी: "{item.hindiQuote}"
                      </p>
                    )}

                    {/* Admin Response / Team Reply */}
                    {item.adminReply && (
                      <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <div className="flex items-center gap-1.5 font-bold text-amber-400">
                            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                            <span>{item.adminRepliedBy || "O.G. Powers Response"}</span>
                          </div>
                          {item.adminReplyDate && (
                            <span className="text-[10px] text-slate-400 font-mono">{item.adminReplyDate}</span>
                          )}
                        </div>
                        <p className="text-slate-300 text-xs italic leading-relaxed">
                          "{item.adminReply}"
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Footer metadata */}
                  <div className="pt-4 border-t border-slate-700/60">
                    {/* Savings tag */}
                    {item.savings && (
                      <div className="mb-3 px-2.5 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/20 text-emerald-300 text-xs font-medium flex items-center gap-2">
                        <TrendingDown className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{item.savings}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-sm text-white group-hover:text-amber-300 transition-colors">
                          {item.name}
                        </div>
                        <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 truncate max-w-[200px]">
                          <MapPin className="w-3 h-3 shrink-0 text-slate-500" />
                          <span className="truncate">{item.location}</span>
                        </div>
                      </div>

                      {item.date && (
                        <div className="text-[11px] text-slate-500 font-mono">
                          {item.date}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Carousel Pagination Dots */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            {[...Array(totalPages)].map((_, pageIdx) => (
              <button
                key={pageIdx}
                onClick={() => setCurrentPage(pageIdx)}
                aria-label={`Go to page ${pageIdx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentPage === pageIdx
                    ? 'w-6 bg-amber-500'
                    : 'w-2 bg-slate-700 hover:bg-slate-600'
                }`}
              />
            ))}
          </div>
        )}

        {/* Trust & Privacy Guarantee Banner */}
        <div className="mt-14 p-5 rounded-2xl bg-gradient-to-r from-slate-800/80 via-slate-800 to-slate-800/80 border border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                Strict Privacy & Genuine Client Guarantee
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Customer mobile numbers and emails are strictly used for authorization verification and are never published or displayed anywhere in the portal.
              </div>
            </div>
          </div>

          <button
            onClick={openFeedbackModal}
            className="shrink-0 px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-white border border-slate-600 transition-colors"
          >
            Authenticate & Review →
          </button>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* AUTHORIZED CUSTOMER FEEDBACK MODAL */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {isReviewModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-5 sm:p-8 text-white my-auto max-h-[92vh] overflow-y-auto"
            >
              {/* Close Button */}
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Step 1: Customer Authorization Verification */}
              {authStep === 'verify' && (
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">Client Authorization</h3>
                      <p className="text-xs text-slate-400">Only verified clients with a completed installation can post feedback</p>
                    </div>
                  </div>

                  <form onSubmit={handleVerifyCustomer} className="space-y-4">
                    <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
                      <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                        Registered Mobile Number or Email Address
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                          <Phone className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          required
                          value={identifierInput}
                          onChange={(e) => {
                            setIdentifierInput(e.target.value);
                            setAuthError(null);
                            setAuthWarning(null);
                          }}
                          placeholder="e.g. 9835123456 or name@gmail.com"
                          className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-slate-900 border border-slate-600 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>Privacy Protected: Your contact info is strictly for verification and is <strong>never displayed</strong>.</span>
                      </p>
                    </div>

                    {/* Privacy & Authorization Assurance Box */}
                    <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700 text-xs text-slate-300 space-y-1.5">
                      <div className="font-semibold text-white flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Client Privacy & Verification Protocol</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        • Authorization checks whether your solar rooftop project is completed and commissioned.<br />
                        • Your mobile number or email is never stored in public reviews or shared with third parties.<br />
                        • If your solar installation is currently in progress, feedback unlocks once the system is fully operational.
                      </p>
                    </div>

                    {/* Error Notice */}
                    {authError && (
                      <div className="p-3 rounded-lg bg-red-950/50 border border-red-500/30 text-red-300 text-xs flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                        <span>{authError}</span>
                      </div>
                    )}

                    {/* In-progress Notice */}
                    {authWarning && (
                      <div className="p-3 rounded-lg bg-amber-950/50 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2">
                        <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>{authWarning}</span>
                      </div>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setIsReviewModalOpen(false)}
                        className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isVerifying}
                        className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 flex items-center gap-2"
                      >
                        {isVerifying ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                            <span>Verifying Authorization...</span>
                          </>
                        ) : (
                          <>
                            <span>Verify & Proceed</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Step 2: Review Submission Form */}
              {authStep === 'review' && verifiedCustomer && (
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  {/* Verified Banner */}
                  <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                        <span>Authorized Solar Client Verified</span>
                      </div>
                      <div className="text-[11px] text-slate-300 truncate">
                        {verifiedCustomer.name} • {verifiedCustomer.capacity}
                      </div>
                    </div>
                  </div>

                  {/* Star Rating Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                      Your Overall Rating (1 to 5 Stars)
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700">
                        {[1, 2, 3, 4, 5].map((starVal) => (
                          <button
                            type="button"
                            key={starVal}
                            onClick={() => setRating(starVal)}
                            onMouseEnter={() => setHoverRating(starVal)}
                            onMouseLeave={() => setHoverRating(0)}
                            className="p-1 focus:outline-none transition-transform hover:scale-110"
                          >
                            <Star
                              className={`w-6 h-6 ${
                                starVal <= (hoverRating || rating)
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-600'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <span className="text-sm font-bold text-amber-400 font-mono">
                        {rating === 5 ? '5.0 ★ (Outstanding)' : rating === 4 ? '4.0 ★ (Very Good)' : `${rating}.0 ★`}
                      </span>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Client Display Name
                      </label>
                      <input
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:border-amber-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Installation District (Bihar / Jharkhand)
                      </label>
                      <select
                        value={displayDistrict}
                        onChange={(e) => setDisplayDistrict(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:border-amber-500 outline-none cursor-pointer"
                      >
                        <optgroup label="── Bihar Districts (38) ──" className="bg-slate-900 text-amber-400 font-semibold">
                          {BIHAR_DISTRICTS.map(dist => (
                            <option key={`modal-bihar-${dist.name}`} value={dist.name} className="bg-slate-800 text-slate-200">
                              {dist.displayName} (Bihar)
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="── Jharkhand Districts (24) ──" className="bg-slate-900 text-amber-400 font-semibold">
                          {JHARKHAND_DISTRICTS.map(dist => (
                            <option key={`modal-jh-${dist.name}`} value={dist.name} className="bg-slate-800 text-slate-200">
                              {dist.displayName} (Jharkhand)
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        System Capacity & Description
                      </label>
                      <input
                        type="text"
                        required
                        value={displayCapacity}
                        onChange={(e) => setDisplayCapacity(e.target.value)}
                        placeholder="e.g. 5 kW On-Grid Rooftop System"
                        className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:border-amber-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Monthly Electricity / Diesel Savings
                      </label>
                      <input
                        type="text"
                        value={savingsText}
                        onChange={(e) => setSavingsText(e.target.value)}
                        placeholder="e.g. Bill dropped from ₹4,200 to ₹150/mo"
                        className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:border-amber-500 outline-none"
                      />
                    </div>
                  </div>

                  {/* Testimonial Quote */}
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Your Solar Experience & Review *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={quoteText}
                      onChange={(e) => setQuoteText(e.target.value)}
                      placeholder="Share your experience regarding panel quality, PM Surya Ghar subsidy disbursement, SBPDCL / NBPDCL / JBVNL net-metering, and OG Powers team support..."
                      className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:border-amber-500 outline-none placeholder-slate-500"
                    />
                  </div>

                  {/* Hindi Quote (Optional) */}
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Optional: हिंदी में समीक्षा (Hindi Feedback)
                    </label>
                    <input
                      type="text"
                      value={hindiQuoteText}
                      onChange={(e) => setHindiQuoteText(e.target.value)}
                      placeholder="उदा: सोलर लगाने के बाद बिजली बिल बहुत कम हो गया और सब्सिडी समय पर मिली।"
                      className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:border-amber-500 outline-none placeholder-slate-500"
                    />
                  </div>

                  {/* Privacy & Authenticity Checkbox */}
                  <label className="flex items-start gap-2 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={privacyAgreed}
                      onChange={(e) => setPrivacyAgreed(e.target.checked)}
                      className="mt-0.5 rounded border-slate-700 text-amber-500 focus:ring-amber-500"
                    />
                    <span className="text-[11px] text-slate-400">
                      I confirm this review is based on my genuine installation experience. My phone number and email will remain 100% private and protected.
                    </span>
                  </label>

                  {authError && (
                    <div className="p-3 rounded-lg bg-red-950/50 border border-red-500/30 text-red-300 text-xs">
                      {authError}
                    </div>
                  )}

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setAuthStep('verify')}
                      className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 cursor-pointer"
                    >
                      {isSubmitting ? 'Publishing Review...' : 'Publish Verified Review'}
                    </button>
                  </div>
                </form>
              )}

              {/* Step 3: Success Confirmation */}
              {authStep === 'success' && (
                <div className="text-center py-6">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto mb-4">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Review Published Successfully!</h3>
                  <p className="text-xs text-slate-300 max-w-md mx-auto mb-6">
                    {submissionSuccessMsg || 'Thank you for sharing your feedback. Your verified testimonial has been added to our Bihar & Jharkhand Solar Client wall.'}
                  </p>
                  <button
                    onClick={() => {
                      setIsReviewModalOpen(false);
                      setCurrentPage(0);
                    }}
                    className="px-6 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs"
                  >
                    View Testimonials Wall
                  </button>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
