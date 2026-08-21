import { MouseEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ShieldCheck, Sun, Calculator, CheckCircle2, Award, Zap, Sparkles, Building2, Flame } from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { useLocale } from '../context/LocaleContext';

interface HeroProps {
  onOpenConsultation: () => void;
}

export default function Hero({ onOpenConsultation }: HeroProps) {
  const { companyConfig } = useSiteContext();
  const { t, locale } = useLocale();
  const heroBackgroundImage = companyConfig.heroBackgroundImage || '/assets/installations/install-5.jpg';

  const handleScrollTo = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      const headerElement = document.querySelector('header');
      const headerOffset = headerElement ? headerElement.offsetHeight : 130;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset + 8;
      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: 'smooth'
      });
    }
  };

  return (
    <section className="relative min-h-[92svh] lg:min-h-[100svh] flex items-center overflow-hidden bg-[#030919] pt-28 sm:pt-36 lg:pt-40 pb-16 sm:pb-20">
      {/* Dynamic Multi-layer Solar Energy Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Layer 1: High-Definition Solar Rooftop Backdrop */}
        <img
          src={heroBackgroundImage}
          alt="OG Powers Commercial Rooftop Solar Installation Bihar Jharkhand"
          className="absolute inset-0 h-full w-full object-cover object-center scale-105 opacity-55 lg:opacity-65 filter brightness-105 contrast-115 transition-transform duration-1000"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/assets/installations/install-5.jpg';
          }}
        />

        {/* Layer 2: Solar Sunburst & Flare Light Overlay */}
        <div className="absolute inset-0 solar-flare-overlay pointer-events-none" />
        <div className="absolute inset-0 solar-beam pointer-events-none opacity-70" />

        {/* Layer 3: Contrast Multi-directional Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#030919] via-[#030919]/65 to-[#030919]/35" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#030919] via-[#030919]/70 to-transparent" />

        {/* Layer 4: Solar Photovoltaic Grid Line Matrix */}
        <div className="absolute inset-0 bg-solar-grid opacity-40 pointer-events-none" />

        {/* Layer 5: Ambient Solar Energy Orbs */}
        <div className="absolute top-12 right-12 w-[500px] h-[500px] bg-amber-500/20 rounded-full blur-[140px] pointer-events-none animate-pulse" style={{ animationDuration: '6s' }} />
        <div className="absolute bottom-10 left-10 w-[450px] h-[450px] bg-sky-500/15 rounded-full blur-[130px] pointer-events-none" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto container-px w-full">
        {/* Live Top Solar Radiance Strip */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-navy-950/80 border border-amber-400/30 backdrop-blur-md mb-6 shadow-sm flex-wrap text-[11px]"
        >
          <span className="flex items-center gap-1.5 font-bold text-amber-300">
            <Sun className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '10s' }} />
            <span>{locale === 'hi' ? 'सोलर एनर्जी हब' : 'Solar Energy Hub'}</span>
          </span>
          <span className="text-white/20 hidden sm:inline">•</span>
          <span className="text-slate-300 hidden sm:inline">
            {locale === 'hi' ? 'पीएम सूर्य घर मुफ्त बिजली योजना व लूम सोलर अधिकृत पार्टनर' : 'PM Surya Ghar Muft Bijli Yojana & Authorised Loom Solar Partner'}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40 text-[10px] ml-auto sm:ml-1">
            {locale === 'hi' ? '₹78,000 डायरेक्ट DBT सब्सिडी' : '₹78,000 Govt DBT Subsidy'}
          </span>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Hero Content Column */}
          <div className="lg:col-span-7">
            {/* Monospace Eyebrow Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/30 backdrop-blur-md mb-4"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
              <span className="font-mono text-xs tracking-wider uppercase text-amber-300 font-semibold">
                {t('hero.badge', 'O. G. POWERS (INDIA) PVT. LTD.')}
              </span>
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl text-slate-50 leading-[1.12] tracking-tight"
            >
              {t('hero.titleLine1', 'Powering Bihar & Jharkhand With')}{' '}
              <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-[#F58220] via-[#00AEEF] to-[#00A651] bg-clip-text text-transparent">
                {t('hero.titleHighlight', 'Smart Solar Energy')}
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-5 text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed max-w-2xl font-body"
            >
              {t('hero.subtitle', 'Registered vendor of PM Surya Ghar Muft Bijli Yojana and Authorised Loom Solar partner based in Gaya, Bihar. Get government subsidy up to ₹78,000 with hassle-free bank loan EMIs from ₹2,000/month.')}
            </motion.p>

            {/* Key Feature Badges */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-slate-200"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{t('hero.badgeVendor', 'PM Surya Ghar Registered Vendor')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <Award className="w-4 h-4 text-amber-400" />
                <span>{t('hero.badgePartner', 'Authorised Loom Solar Partner')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <CheckCircle2 className="w-4 h-4 text-blue-400" />
                <span>{t('hero.badgeWarranty', '25–30 Years Warranty')}</span>
              </span>
            </motion.div>

            {/* Hero CTA Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-7 flex flex-wrap items-center gap-3.5"
            >
              <button
                onClick={onOpenConsultation}
                className="rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold px-7 py-3.5 shadow-glow-sun transition-all duration-300 flex items-center gap-2 cursor-pointer hover:scale-105 group text-sm sm:text-base min-h-[46px]"
              >
                <span>{t('hero.btnConsultation', 'Get Free Consultation')}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <a
                href="#calculator"
                onClick={(e) => handleScrollTo(e, 'calculator')}
                className="rounded-full bg-white/10 hover:bg-white/20 text-slate-100 font-semibold px-6 py-3.5 border border-white/15 backdrop-blur-md transition-all duration-300 flex items-center gap-2 text-sm sm:text-base cursor-pointer min-h-[46px]"
              >
                <Calculator className="w-4 h-4 text-amber-400" />
                <span>{t('hero.btnCalculator', 'Calculate Savings')}</span>
              </a>

              <a
                href="#packages"
                onClick={(e) => handleScrollTo(e, 'packages')}
                className="rounded-full border border-blue-400/30 text-blue-300 hover:bg-blue-500/10 font-semibold px-5 py-3.5 transition-all duration-300 text-sm cursor-pointer min-h-[46px] flex items-center"
              >
                {t('hero.btnPackages', 'View Packages')}
              </a>
            </motion.div>
          </div>

          {/* Right Floating Quick Stats & Certification Card */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              {/* Outer Glow Halo */}
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-amber-500/30 via-blue-500/20 to-orange-500/30 blur-2xl opacity-60 pointer-events-none" />

              <div className="relative glass-card rounded-3xl p-5 sm:p-7 border border-white/15 shadow-2xl">
                {/* Header Card Tag */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
                  <div className="flex items-center gap-2">
                    <Sun className="w-5 h-5 text-amber-400 animate-spin" style={{ animationDuration: '12s' }} />
                    <span className="font-display font-bold text-slate-100 text-sm">
                      {locale === 'hi' ? 'पीएम सूर्य घर प्रभाव' : 'PM Surya Ghar Impact'}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-semibold">
                    {locale === 'hi' ? 'मान्यता प्राप्त वेंडर' : 'Approved Vendor'}
                  </span>
                </div>

                {/* 3 Main Stat Cards */}
                <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-5">
                  <div className="bg-navy-950/80 rounded-2xl p-2.5 sm:p-3 border border-white/10 text-center min-w-0">
                    <span className="block font-mono text-lg sm:text-xl lg:text-2xl font-extrabold text-amber-400 tracking-tight whitespace-nowrap overflow-hidden text-ellipsis">
                      {companyConfig.installationsCount}
                    </span>
                    <span className="block text-[10px] sm:text-xs text-slate-300 mt-1 font-medium leading-tight">
                      {t('hero.statInstallationsSub', 'Installations Done')}
                    </span>
                  </div>

                  <div className="bg-navy-950/80 rounded-2xl p-2.5 sm:p-3 border border-white/10 text-center min-w-0">
                    <span className="block font-mono text-lg sm:text-xl lg:text-2xl font-extrabold text-emerald-400 tracking-tight whitespace-nowrap overflow-hidden text-ellipsis">
                      ₹78,000
                    </span>
                    <span className="block text-[10px] sm:text-xs text-slate-300 mt-1 font-medium leading-tight">
                      {t('hero.statSubsidySub', 'Govt DBT Subsidy')}
                    </span>
                  </div>

                  <div className="bg-navy-950/80 rounded-2xl p-2.5 sm:p-3 border border-white/10 text-center min-w-0">
                    <span className="block font-mono text-lg sm:text-xl lg:text-2xl font-extrabold text-blue-400 tracking-tight whitespace-nowrap overflow-hidden text-ellipsis">
                      ₹2,000
                    </span>
                    <span className="block text-[10px] sm:text-xs text-slate-300 mt-1 font-medium leading-tight">
                      {locale === 'hi' ? 'मासिक EMI' : 'Min EMI /mo'}
                    </span>
                  </div>
                </div>

                {/* Authorised Loom Solar Partner Mini Banner */}
                <div className="bg-gradient-to-r from-blue-900/60 to-indigo-950/60 rounded-2xl p-3.5 sm:p-4 border border-blue-400/20 flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-white/10 p-1 flex items-center justify-center shrink-0 border border-white/10">
                    <Award className="w-6 h-6 text-amber-400" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wide truncate">
                      {companyConfig.tataPartner.issuer} {locale === 'hi' ? 'ऑथराइज्ड पार्टनर' : 'Authorised Partner'}
                    </h4>
                    <p className="text-[11px] text-blue-200/80 mt-0.5 truncate">
                      Reg No: <strong className="text-amber-300 font-mono">{companyConfig.tataPartner.registrationNo}</strong> | Valid Till {companyConfig.tataPartner.validTill}
                    </p>
                  </div>
                </div>

                {/* Bottom Direct Callout */}
                <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between text-xs text-slate-300 flex-wrap gap-2">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
                    <span className="truncate">{locale === 'hi' ? 'बिहार व झारखंड में साइट सर्वे चालू' : 'Site surveys active across Bihar & Jharkhand'}</span>
                  </span>
                  <button
                    onClick={onOpenConsultation}
                    className="text-amber-400 hover:text-amber-300 font-semibold cursor-pointer underline shrink-0"
                  >
                    {locale === 'hi' ? 'सर्वे का अनुरोध करें →' : 'Request Survey →'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

