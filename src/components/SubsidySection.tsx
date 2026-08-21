import { motion } from 'motion/react';
import { ShieldCheck, FileText, CheckCircle2, Award, Zap, ArrowRight, HelpCircle } from 'lucide-react';
import { subsidyTiers } from '../data/siteData';
import { useLocale } from '../context/LocaleContext';

interface SubsidyProps {
  onOpenConsultation: () => void;
}

export default function SubsidySection({ onOpenConsultation }: SubsidyProps) {
  const { t, locale } = useLocale();

  const documents = locale === 'hi' ? [
    'आधार कार्ड (मोबाइल नंबर से लिंक)',
    'वोटर आईडी कार्ड या पहचान पत्र',
    'प्रॉपर्टी मालिक का पैन कार्ड',
    'नवीनतम बिजली बिल (SBPDCL/NBPDCL/JBVNL)',
    'बैंक पासबुक कॉपी या कैंसिल्ड चेक'
  ] : [
    'Aadhaar Card (Linked with Mobile)',
    'Voter ID Card or Identity Proof',
    'PAN Card of Property Owner',
    'Latest Electricity Bill (SBPDCL/NBPDCL/JBVNL)',
    'Bank Passbook Copy or Cancelled Cheque'
  ];

  return (
    <section id="subsidy" className="scroll-mt-28 py-24 bg-[#071A3B]/80 relative overflow-hidden">
      <div className="max-w-7xl mx-auto container-px relative z-10">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-emerald-400 bg-emerald-400/10 px-3.5 py-1 rounded-full border border-emerald-400/20 mb-3 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t('subsidy.tag', 'Central Government Scheme')}</span>
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl text-slate-50 max-w-3xl leading-tight">
            {t('subsidy.title', 'PM Surya Ghar Muft Bijli Yojana')}
          </h2>
          <p className="text-sm sm:text-base text-slate-300/80 mt-3 max-w-2xl">
            {t('subsidy.subtitle', 'Get up to ₹78,000 direct subsidy transferred straight to your Aadhaar-linked bank account upon net-meter installation.')}
          </p>
          <div className="h-1 w-20 power-line mt-4 rounded-full" />
        </div>

        {/* 3 Subsidy Tier Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {subsidyTiers.map((tier, idx) => (
            <motion.div
              key={tier.capacity}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className={`rounded-3xl p-8 border relative overflow-hidden transition-all duration-300 ${
                idx === 2
                  ? 'bg-gradient-to-b from-[#0D2149] to-[#0A1838] border-amber-400/40 shadow-glow-sun scale-105'
                  : 'glass-card border-white/10'
              }`}
            >
              {idx === 2 && (
                <div className="absolute top-0 right-0 bg-gradient-to-l from-amber-500 to-orange-500 text-white font-bold text-[10px] uppercase px-3 py-1 rounded-bl-xl tracking-wider">
                  {locale === 'hi' ? 'अधिकतम सब्सिडी' : 'Maximum Subsidy'}
                </div>
              )}

              <span className="font-mono text-xs uppercase tracking-wider text-amber-400 font-semibold block mb-2">
                {locale === 'hi' ? 'सिस्टम क्षमता' : 'System Capacity'}
              </span>
              <h3 className="font-display font-extrabold text-2xl text-slate-50">
                {tier.capacity}
              </h3>

              <div className="my-6 py-4 border-y border-white/10">
                <span className="text-xs text-slate-400 block font-medium">
                  {locale === 'hi' ? 'प्रत्यक्ष सरकारी सब्सिडी' : 'Direct Govt. Subsidy'}
                </span>
                <span className="font-mono text-3xl sm:text-4xl font-extrabold text-emerald-400 block mt-1">
                  ₹{tier.subsidy.toLocaleString('en-IN')}
                </span>
              </div>

              <p className="text-xs text-slate-300/80 leading-relaxed mb-6">
                {locale === 'hi' 
                  ? (idx === 0 ? '1 kW सिस्टम के लिए सीधे बैंक खाते में DBT के माध्यम से ₹30,000 सब्सिडी।' : idx === 1 ? '2 kW आवासीय रूफटॉप सिस्टम के लिए ₹60,000 सरकारी सहायता।' : '3 kW या उससे बड़े सिस्टम के लिए अधिकतम ₹78,000 की पूर्ण सब्सिडी।')
                  : tier.description}
              </p>

              <button
                onClick={onOpenConsultation}
                className="w-full rounded-xl bg-white/10 hover:bg-amber-500 hover:text-white text-slate-200 text-xs font-semibold py-2.5 transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-white/10"
              >
                <span>{locale === 'hi' ? 'पात्रता जांचें' : 'Check Eligibility'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </div>

        {/* Required Documents Checklist Card */}
        <div className="glass-card rounded-3xl p-8 border border-white/15 relative">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
                  <FileText className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl text-slate-50">
                    {t('subsidy.docsTitle', 'Required Subsidy Documents')}
                  </h3>
                  <p className="text-xs text-slate-300">
                    {t('subsidy.docsSub', 'OG Powers handles your entire online portal submission')}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-300/80 leading-relaxed mb-4">
                {locale === 'hi'
                  ? 'अपनी पीएम सूर्य घर सब्सिडी का दावा करने के लिए, ये 5 मूल दस्तावेज तैयार रखें। हमारी टीम उन्हें सत्यापित कर राष्ट्रीय पोर्टल पर अपलोड करेगी।'
                  : 'To claim your PM Surya Ghar subsidy, keep these 5 basic documents ready. Our team will verify and upload them directly to the National Portal.'}
              </p>
              <a
                href="#free-guides"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all cursor-pointer"
              >
                <FileText className="w-4 h-4 text-amber-400" />
                <span>{locale === 'hi' ? 'मुफ्त सब्सिडी गाइड PDF डाउनलोड करें' : 'Download Free Subsidy Guide PDF'}</span>
              </a>
            </div>

            <div className="lg:col-span-7">
              <div className="grid sm:grid-cols-2 gap-3">
                {documents.map((doc, index) => (
                  <div key={index} className="flex items-center gap-2.5 p-3 rounded-xl bg-navy-950/60 border border-white/10">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-xs font-medium text-slate-200">{doc}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}

