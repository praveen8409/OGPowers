import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, ChevronDown, MessageCircle } from 'lucide-react';
import { faqList, companyConfig } from '../data/siteData';

export default function FAQSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0); // Default open first question

  const toggleFAQ = (index: number) => {
    setOpenIdx(openIdx === index ? null : index);
  };

  return (
    <section id="faq" className="scroll-mt-28 py-24 bg-[#071A3B]/60 relative">
      <div className="max-w-5xl mx-auto container-px relative z-10">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3.5 py-1 rounded-full border border-amber-400/20 mb-3 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Got Questions?</span>
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl text-slate-50 max-w-3xl leading-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm sm:text-base text-slate-300/80 mt-3 max-w-2xl">
            Everything you need to know about rooftop solar, government subsidies, warranties, and bank loans in Patna.
          </p>
          <div className="h-1 w-20 power-line mt-4 rounded-full" />
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-4">
          {faqList.map((item, index) => {
            const isOpen = openIdx === index;

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className={`glass-card rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isOpen ? 'border-amber-400/40 bg-[#0D2149]/80 shadow-lg' : 'border-white/10 hover:border-white/20'
                }`}
              >
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full text-left p-6 flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="font-display font-bold text-base sm:text-lg text-slate-100">
                    {item.q}
                  </span>
                  <div className={`p-2 rounded-full bg-white/5 border border-white/10 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180 bg-amber-500/20 text-amber-400 border-amber-400/40' : 'text-slate-400'}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                    >
                      <div className="px-6 pb-6 text-sm text-slate-300/90 leading-relaxed border-t border-white/10 pt-4">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Support Callout */}
        <div className="mt-12 text-center p-6 rounded-2xl bg-navy-950/80 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h4 className="text-sm font-bold text-slate-100">Have a specific solar inquiry?</h4>
            <p className="text-xs text-slate-400">Our solar consultants in Gaya & Bihar are available 6 days a week.</p>
          </div>
          <a
            href={`https://wa.me/${companyConfig.whatsappNumber}?text=${encodeURIComponent('Hello OG Powers Team, I have a custom question regarding solar panel installation.')}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-5 py-2.5 flex items-center gap-2 cursor-pointer shrink-0"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            <span>Ask on WhatsApp</span>
          </a>
        </div>

      </div>
    </section>
  );
}
