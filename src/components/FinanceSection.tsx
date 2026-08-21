import { motion } from 'motion/react';
import { Landmark, CheckCircle2, ShieldCheck, ArrowRight, IndianRupee } from 'lucide-react';
import { companyConfig } from '../data/siteData';
import { useLocale } from '../context/LocaleContext';

interface FinanceProps {
  onOpenConsultation: () => void;
}

export default function FinanceSection({ onOpenConsultation }: FinanceProps) {
  const { t, locale } = useLocale();

  const bankHighlights = locale === 'hi' ? [
    'न्यूनतम मासिक EMI ₹2,000 से शुरू',
    '7 प्रमुख राष्ट्रीयकृत बैंकों से त्वरित लोन मंजूरी',
    'न्यूनतम कागजी कार्रवाई और तेज अप्रूवल',
    'सब्सिडी राशि सीधे आपके बैंक लोन खाते में समायोजित'
  ] : companyConfig.bankHighlights;

  return (
    <section id="finance" className="scroll-mt-28 py-24 bg-[#050E24] relative overflow-hidden">
      
      {/* Decorative Orbs */}
      <div className="absolute top-1/3 left-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto container-px relative z-10">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-purple-400 bg-purple-400/10 px-3.5 py-1 rounded-full border border-purple-400/20 mb-3 flex items-center gap-1.5">
            <Landmark className="w-3.5 h-3.5" />
            <span>{t('finance.tag', 'Bank Tie-Ups')}</span>
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl text-slate-50 max-w-3xl leading-tight">
            {t('finance.title', 'Easy Solar Financing & Bank Loans')}
          </h2>
          <p className="text-sm sm:text-base text-slate-300/80 mt-3 max-w-2xl">
            {t('finance.subtitle', 'OG Powers facilitates quick solar loan approvals through 7 leading public sector banks with EMIs starting from just ₹2,000/month.')}
          </p>
          <div className="h-1 w-20 power-line mt-4 rounded-full" />
        </div>

        {/* 2-Column Grid */}
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Highlights */}
          <div className="lg:col-span-5 space-y-4">
            {bankHighlights.map((highlight, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: index * 0.08 }}
                className="glass-card rounded-2xl p-5 border border-white/10 flex items-center gap-4 hover:border-amber-400/30 transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-purple-300" />
                </div>
                <span className="text-sm font-semibold text-slate-200">
                  {highlight}
                </span>
              </motion.div>
            ))}

            <div className="pt-4">
              <button
                onClick={onOpenConsultation}
                className="w-full rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold py-3.5 px-6 shadow-glow-sun transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer hover:scale-102"
              >
                <span>{locale === 'hi' ? 'सोलर लोन सहायता के लिए आवेदन करें' : 'Apply for Solar Loan Assistance'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right 7 Bank Badges Grid */}
          <div className="lg:col-span-7">
            <div className="glass-card rounded-3xl p-8 border border-white/15 relative">
              <span className="font-mono text-xs uppercase tracking-wider text-slate-400 block mb-6 text-center sm:text-left">
                {locale === 'hi' ? '7 पार्टनर सरकारी बैंक' : '7 Partnered Public Sector Banks'}
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {companyConfig.banks.map((bank, idx) => (
                  <motion.div
                    key={bank}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: idx * 0.05 }}
                    className="bg-navy-950/80 rounded-2xl p-4 border border-white/10 flex flex-col items-center text-center justify-center gap-2 hover:border-purple-400/40 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Landmark className="w-5 h-5 text-amber-400" />
                    </div>
                    <span className="text-xs font-bold text-slate-100">
                      {bank}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-medium">
                      {locale === 'hi' ? 'कम ब्याज दर' : 'Low Interest Rate'}
                    </span>
                  </motion.div>
                ))}
              </div>

              <div className="mt-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/20 text-center">
                <p className="text-xs text-emerald-300 font-medium">
                  {locale === 'hi'
                    ? 'प्रत्यक्ष लाभ हस्तांतरण (DBT): आपकी ₹78,000 की सरकारी सब्सिडी सीधे आपके इन बैंकों में स्थित आधार-लिंक खाते में जमा होगी।'
                    : 'Direct Benefit Transfer (DBT): Your ₹78,000 government subsidy is credited directly to your Aadhaar-linked account in any of these bank branches.'}
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

