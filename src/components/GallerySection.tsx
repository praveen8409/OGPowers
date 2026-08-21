import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Image as ImageIcon, X, MapPin, Sun, ArrowUpRight, Zap, Filter, Youtube, MessageCircle, Calendar } from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { GalleryItem } from '../types';

interface GallerySectionProps {
  onOpenConsultation?: () => void;
}

export default function GallerySection({ onOpenConsultation }: GallerySectionProps) {
  const { galleryItems, companyConfig } = useSiteContext();
  
  const [activeCategory, setActiveCategory] = useState<'all' | 'atta_mill' | 'residential' | 'commercial'>('all');
  const [activeState, setActiveState] = useState<'all' | 'bihar' | 'jharkhand'>('all');
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);

  const filteredItems = galleryItems.filter(item => {
    const matchCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchState = activeState === 'all' || item.state === activeState;
    return matchCategory && matchState;
  });

  const getWhatsAppLink = (item: GalleryItem) => {
    const cleanNum = (companyConfig.whatsappNumber || '919905355016').replace(/\D/g, '');
    const numWithCountry = cleanNum.length === 10 ? `91${cleanNum}` : cleanNum;
    const text = `Hello OG Powers Team, I am interested in inquiring about a similar solar system like ${item.capacity} in ${item.location}. Please share pricing, subsidy, and installation details.`;
    return `https://wa.me/${numWithCountry}?text=${encodeURIComponent(text)}`;
  };

  return (
    <section id="gallery" className="scroll-mt-28 py-16 sm:py-24 bg-[#071A3B]/60 relative">
      <div className="max-w-7xl mx-auto container-px relative z-10">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-8 sm:mb-12">
          <span className="font-mono text-xs uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3.5 py-1 rounded-full border border-amber-400/20 mb-3 flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Proven Portfolio</span>
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl text-slate-50 max-w-3xl leading-tight">
            Recent Solar Installations in Bihar and Jharkhand
          </h2>
          <p className="text-xs sm:text-base text-slate-300/80 mt-3 max-w-2xl">
            Explore our real rooftop projects across Chakki Atta Mills, flour mills, homes, schools, hospitals, and industrial plants across Bihar and Jharkhand with customer video reviews.
          </p>
          <div className="h-1 w-20 power-line mt-4 rounded-full" />
        </div>

        {/* Filters Bar: Category & State */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8 sm:mb-10 p-3.5 sm:p-4 rounded-3xl bg-navy-950/80 border border-white/10 backdrop-blur-md">
          {/* Category Filters */}
          <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
            <span className="text-xs font-mono text-amber-400 uppercase tracking-wider flex items-center gap-1 mr-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Category:</span>
            </span>
            {[
              { id: 'all', label: `All (${galleryItems.length})` },
              { id: 'atta_mill', label: 'Chakki Atta Mill' },
              { id: 'residential', label: 'Residential' },
              { id: 'commercial', label: 'Commercial' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveCategory(tab.id as any)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 cursor-pointer ${
                  activeCategory === tab.id
                    ? 'bg-amber-500 text-slate-950 shadow-glow-sun font-bold'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white border border-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* State Filters */}
          <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-white/10 pt-3 sm:pt-0 sm:pl-4 justify-center sm:justify-end">
            <span className="text-xs font-mono text-blue-300 uppercase tracking-wider mr-1">
              State:
            </span>
            {[
              { id: 'all', label: 'All States' },
              { id: 'bihar', label: 'Bihar' },
              { id: 'jharkhand', label: 'Jharkhand' }
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setActiveState(st.id as any)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 cursor-pointer ${
                  activeState === st.id
                    ? 'bg-blue-600 text-white shadow-md font-bold'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white border border-white/10'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* Portfolio Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4 }}
                onClick={() => setSelectedImage(item)}
                className="group relative rounded-3xl overflow-hidden border border-white/10 glass-card cursor-pointer shadow-lg hover:border-amber-400/40 flex flex-col"
              >
                {/* Image & Top Badges */}
                <div className="relative h-60 sm:h-64 overflow-hidden bg-black/40">
                  <img
                    src={item.src}
                    alt={item.alt}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050E24] via-[#050E24]/20 to-transparent opacity-85 group-hover:opacity-70 transition-opacity" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-2 pr-12">
                    <div className="bg-navy-950/90 backdrop-blur-md text-amber-400 font-mono text-[11px] font-bold px-3 py-1 rounded-full border border-amber-400/30 flex items-center gap-1 shadow-md">
                      <Sun className="w-3.5 h-3.5 fill-current" />
                      <span>{item.capacity}</span>
                    </div>

                    {item.category === 'atta_mill' && (
                      <div className="bg-amber-500 text-slate-950 font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md">
                        <Zap className="w-3 h-3 fill-current" />
                        <span>Chakki Atta Mill</span>
                      </div>
                    )}
                  </div>

                  {/* State Badge Top Right */}
                  <div className="absolute top-3 right-3 bg-blue-900/90 text-blue-200 font-mono text-[10px] uppercase font-bold px-2.5 py-1 rounded-full border border-blue-400/30 backdrop-blur-sm shadow-md">
                    {item.state}
                  </div>
                </div>

                {/* Card Content & Action Buttons */}
                <div className="p-4 bg-navy-900/90 backdrop-blur-md border-t border-white/10 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-300">
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="font-semibold text-slate-100 truncate">{item.location}</span>
                    </div>
                    <p className="text-xs text-slate-300/90 mt-1 line-clamp-2 leading-snug">
                      {item.alt}
                    </p>
                  </div>

                  {/* Action Buttons: YouTube Video + Inquire */}
                  <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                    <a
                      href={item.youtubeUrl || "https://www.youtube.com"}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-red-600/90 hover:bg-red-600 text-white font-bold text-xs shadow-md transition-all cursor-pointer hover:scale-102 active:scale-95"
                      title="Watch Customer Feedback Video on YouTube"
                    >
                      <Youtube className="w-4 h-4 fill-current shrink-0" />
                      <span>YouTube Review</span>
                    </a>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImage(item);
                      }}
                      className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40 text-xs font-bold transition-all cursor-pointer shrink-0"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-16 bg-white/5 rounded-3xl border border-white/10 text-slate-400 text-sm">
            No projects found matching the selected filters.
          </div>
        )}

      </div>

      {/* Mobile-First Lightbox Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="relative w-full max-w-3xl max-h-[92vh] bg-[#071A3B] border border-white/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-4 bg-navy-950 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <Sun className="w-5 h-5 text-amber-400 shrink-0" />
                  <h3 className="font-display font-bold text-slate-100 text-sm sm:text-base truncate">
                    {selectedImage.capacity} — {selectedImage.location}
                  </h3>
                </div>

                <button
                  onClick={() => setSelectedImage(null)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white transition-colors cursor-pointer shrink-0"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body - Image Preview */}
              <div className="relative w-full min-h-[220px] max-h-[40vh] sm:max-h-[50vh] bg-black/90 flex items-center justify-center p-2 shrink-0">
                <img
                  src={selectedImage.src}
                  alt={selectedImage.alt}
                  className="max-h-full max-w-full object-contain rounded-lg"
                />
              </div>

              {/* Modal Footer / Details & Action Controls */}
              <div className="p-4 sm:p-6 bg-navy-950/95 border-t border-white/10 flex-1 overflow-y-auto flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="font-mono text-xs text-amber-400 font-bold bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/30">
                      {selectedImage.capacity}
                    </span>
                    <span className="text-xs text-slate-300 flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      {selectedImage.location}
                    </span>
                    <span className="font-mono text-[11px] text-blue-300 uppercase bg-blue-950 px-2.5 py-1 rounded-full border border-blue-400/30 font-bold">
                      {selectedImage.state}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm font-medium text-slate-100 leading-relaxed">
                    {selectedImage.alt}
                  </p>
                  {selectedImage.description && (
                    <p className="text-xs text-slate-300/80 mt-1.5 leading-relaxed bg-white/5 p-3 rounded-xl border border-white/10">
                      {selectedImage.description}
                    </p>
                  )}
                </div>

                {/* Mobile-First Action Buttons Group */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2 border-t border-white/10">
                  {/* WhatsApp Direct Inquiry Button */}
                  <a
                    href={getWhatsAppLink(selectedImage)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm px-4 py-3 flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer active:scale-95"
                  >
                    <MessageCircle className="w-4 h-4 fill-current shrink-0" />
                    <span>Inquire Similar System (WhatsApp)</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>

                  {/* YouTube Video Review Button */}
                  <a
                    href={selectedImage.youtubeUrl || "https://www.youtube.com"}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs sm:text-sm px-4 py-3 flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer active:scale-95"
                  >
                    <Youtube className="w-4 h-4 fill-current shrink-0" />
                    <span>Watch Feedback Video</span>
                  </a>

                  {/* Book Site Visit Button */}
                  {onOpenConsultation && (
                    <button
                      onClick={() => {
                        setSelectedImage(null);
                        onOpenConsultation();
                      }}
                      className="rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm px-4 py-3 flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer active:scale-95"
                    >
                      <Calendar className="w-4 h-4 shrink-0" />
                      <span>Book Free Site Visit</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
