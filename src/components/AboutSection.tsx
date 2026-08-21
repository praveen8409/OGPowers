import { motion } from 'motion/react';
import { Award, ShieldCheck, CheckCircle2, Building2, Landmark, Sun, UserCheck, Zap } from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { useLocale } from '../context/LocaleContext';

export default function AboutSection() {
  const { companyConfig } = useSiteContext();
  const { t, locale } = useLocale();

  const chakkiExcellenceImage = companyConfig.chakkiExcellenceImage || '/assets/installations/install-6.jpg';
  const directorPhoto = companyConfig.directorPhoto || '/assets/brand/director.jpg';
  const directorName = companyConfig.directorName || (locale === 'hi' ? 'डायरेक्टर, ओ. जी. पावर्स' : 'Director, O. G. Powers');
  const directorDesignation = companyConfig.directorDesignation || (locale === 'hi' ? 'मैनेजिंग डायरेक्टर' : 'Managing Director');
  const directorQuote = companyConfig.directorQuote || (locale === 'hi' 
    ? 'हमारे नेतृत्व में, ओ. जी. पावर्स (इंडिया) प्रा. लि. एक सरल वादे पर काम करता है: सही सिस्टम साइजिंग, पारदर्शी मूल्य, आसान सब्सिडी कागजी कार्रवाई, और 25-30 साल की वारंटी के साथ आजीवन इंजीनियरिंग सहायता।'
    : 'Under our leadership, O. G. Powers (INDIA) Pvt. Ltd. is built on a simple commitment: right system sizing, transparent pricing, hassle-free subsidy paperwork, and lifetime engineering support that stands behind our 25–30 year warranty.');

  return (
    <section id="about" className="scroll-mt-28 py-24 bg-[#071A3B]/60 relative overflow-hidden">
      <div className="max-w-7xl mx-auto container-px relative z-10">
        
        {/* Section Header Tag */}
        <div className="flex flex-col items-center text-center mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3.5 py-1 rounded-full border border-amber-400/20 mb-3">
            {t('about.tag', 'About O.G. Powers')}
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl text-slate-50 max-w-3xl leading-tight">
            {t('about.title', 'Trusted Rooftop & Chakki Atta Mill Solar Leader Across Bihar & Jharkhand')}
          </h2>
          <div className="h-1 w-20 power-line mt-4 rounded-full" />
        </div>

        {/* Main 2-Column Row */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          
          {/* Left Text Column */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              <strong className="text-amber-300 font-bold">{companyConfig.legalName} ({companyConfig.shortName})</strong> {t('about.desc1', 'designs and installs high-efficiency rooftop solar systems and heavy-duty 3-phase Chakki Atta Mill solar drives for homes, commercial flour mills, institutions, and industrial plants across Gaya, Patna, Ranchi, Dhanbad, and all districts of Bihar and Jharkhand.')}
            </p>

            <p className="mt-4 text-sm sm:text-base text-slate-300/80 leading-relaxed">
              {t('about.desc2', 'As an authorised partner and empanelled registered vendor under PM Surya Ghar Muft Bijli Yojana, we handle your complete solar transition under one roof: site survey, structural engineering, subsidy portal filing, net-metering discom liaison with SBPDCL/NBPDCL/JBVNL, and government bank loan assistance.')}
            </p>

            {/* 4 Stat Highlights Grid */}
            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="glass-card rounded-2xl p-4 border border-white/10">
                <div className="flex items-center gap-2 mb-1">
                  <Sun className="w-5 h-5 text-amber-400" />
                  <span className="font-mono text-2xl font-bold text-amber-400">
                    {companyConfig.installationsCount}
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-200 block">
                  {t('about.stat1Title', 'Solar Installations')}
                </span>
                <span className="text-[11px] text-slate-400 block mt-0.5">
                  {t('about.stat1Sub', 'Homes, Atta Mills & Commercial in Bihar & Jharkhand')}
                </span>
              </div>

              <div className="glass-card rounded-2xl p-4 border border-white/10">
                <div className="flex items-center gap-2 mb-1">
                  <Award className="w-5 h-5 text-blue-400" />
                  <span className="font-mono text-sm font-bold text-blue-300">
                    {companyConfig.tataPartner.issuer}
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-200 block">
                  {t('about.stat2Title', 'Authorised Partner')}
                </span>
                <span className="text-[11px] text-slate-400 block mt-0.5">
                  Reg: {companyConfig.tataPartner.registrationNo}
                </span>
              </div>

              <div className="glass-card rounded-2xl p-4 border border-white/10">
                <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span className="font-mono text-sm font-bold text-emerald-300">
                    PM-SGMBY
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-200 block">
                  {t('about.stat3Title', 'Registered Vendor')}
                </span>
                <span className="text-[11px] text-slate-400 block mt-0.5">
                  {t('about.stat3Sub', 'Direct government subsidy transfer')}
                </span>
              </div>

              <div className="glass-card rounded-2xl p-4 border border-white/10">
                <div className="flex items-center gap-2 mb-1">
                  <Landmark className="w-5 h-5 text-purple-400" />
                  <span className="font-mono text-sm font-bold text-purple-300">
                    7 Banks
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-200 block">
                  {t('about.stat4Title', '7 Banks')}
                </span>
                <span className="text-[11px] text-slate-400 block mt-0.5">
                  {t('about.stat4Sub', 'Nationalized low-interest solar financing')}
                </span>
              </div>
            </div>

            {/* Brand Partners Bar */}
            <div className="mt-8 pt-6 border-t border-white/10">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400 block mb-3">
                {locale === 'hi' ? 'अधिकृत ब्रांडेड पैनल्स व इन्वर्टर' : 'Authorised Brands Installed'}
              </span>
              <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-200">
                {['Loom Solar', 'Tata Power Solar', 'Waaree', 'Adani Solar', 'Havells', 'Luminous'].map((brand) => (
                  <span key={brand} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
                    {brand}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Image & Director Card Column */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            {/* Engineer Inspection Photo Card */}
            <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl group">
              <img
                src={chakkiExcellenceImage}
                alt="OG Powers Solar Engineer Inspecting Rooftop Array"
                className="w-full h-[320px] sm:h-[350px] object-cover group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/assets/installations/install-6.jpg';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050E24] via-transparent to-transparent" />
              
              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-[#071A3B]/85 backdrop-blur-md border border-white/15">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-100 uppercase">
                      {locale === 'hi' ? 'आटा चक्की व रूफटॉप सोलर उत्कृष्टता' : 'Chakki Atta Mill & Rooftop Solar Excellence'}
                    </h4>
                    <p className="text-[11px] text-slate-300">
                      {locale === 'hi' 
                        ? '3-फेज सोलर VFD ड्राइव और हेवी गैल्वेनाइज्ड स्ट्रक्चर, जो बिहार व झारखंड में अधिकतम बिजली उत्पादन सुनिश्चित करते हैं।'
                        : '3-Phase Solar VFD Drives & heavy galvanized structures engineered for maximum yield across Bihar & Jharkhand.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamic Director Spotlight Box */}
            <div className="glass-card rounded-3xl p-6 sm:p-7 border border-amber-400/40 relative overflow-hidden bg-gradient-to-br from-amber-500/10 via-navy-950/80 to-[#050E24] shadow-2xl">
              <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
                {/* Director Photo - Large Size */}
                <div className="relative shrink-0 group">
                  <img
                    src={directorPhoto}
                    alt={directorName}
                    className="w-36 h-48 sm:w-44 sm:h-56 md:w-48 md:h-60 rounded-2xl object-cover border-2 border-amber-400/60 shadow-2xl transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/assets/brand/director.jpg';
                    }}
                  />
                  <div className="absolute -bottom-2 -right-2 bg-amber-500 text-slate-950 p-1.5 rounded-xl shadow-lg border border-amber-300">
                    <UserCheck className="w-5 h-5 stroke-[2.5]" />
                  </div>
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 mb-1">
                    <h4 className="font-display font-extrabold text-slate-50 text-xl sm:text-2xl tracking-wide">
                      {directorName}
                    </h4>
                    <span className="text-xs font-mono font-bold text-amber-400">
                      ({directorDesignation})
                    </span>
                  </div>

                  <span className="inline-block text-[11px] font-mono uppercase tracking-wider text-emerald-300 bg-emerald-500/15 px-3 py-0.5 rounded-full border border-emerald-400/30 font-bold mb-3">
                    {companyConfig.legalName}
                  </span>

                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic bg-white/5 p-3.5 rounded-xl border border-white/10">
                    "{directorQuote}"
                  </p>

                  <div className="mt-3 text-[11px] text-slate-400 font-medium flex items-center justify-center sm:justify-start gap-1">
                    <Building2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{companyConfig.address}</span>
                  </div>
                </div>
              </div>
            </div>

          </motion.div>

        </div>
      </div>
    </section>
  );
}


