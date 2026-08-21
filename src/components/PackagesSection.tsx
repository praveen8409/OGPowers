import { motion } from 'motion/react';
import { Sun, CheckCircle2, ShieldCheck, Zap, ArrowRight, MessageCircle } from 'lucide-react';
import { solarPackages, companyConfig } from '../data/siteData';
import { SolarPackage } from '../types';
import { useLocale } from '../context/LocaleContext';

interface PackagesProps {
  onOpenConsultation: () => void;
}

export default function PackagesSection({ onOpenConsultation }: PackagesProps) {
  const { t, locale } = useLocale();
  
  const handleWhatsAppPackage = (pkg: SolarPackage) => {
    const text = locale === 'hi'
      ? `नमस्ते ओ.जी. पावर्स टीम, मुझे ${pkg.capacity} सोलर रूफटॉप पैकेज में रुचि है (मूल्य: ₹${pkg.price.toLocaleString('en-IN')}, सब्सिडी: ₹${pkg.subsidy.toLocaleString('en-IN')}, नेट: ₹${(pkg.price - pkg.subsidy).toLocaleString('en-IN')})। कृपया इंस्टॉलेशन विवरण के साथ संपर्क करें।`
      : `Hello OG Powers Team, I am interested in the ${pkg.capacity} Solar Rooftop Package (Price: ₹${pkg.price.toLocaleString('en-IN')}, Subsidy: ₹${pkg.subsidy.toLocaleString('en-IN')}, Net: ₹${(pkg.price - pkg.subsidy).toLocaleString('en-IN')}). Please contact me with installation details.`;
    const url = `https://wa.me/${companyConfig.whatsappNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="packages" className="scroll-mt-28 py-24 bg-[#071A3B]/60 relative">
      <div className="max-w-7xl mx-auto container-px relative z-10">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3.5 py-1 rounded-full border border-amber-400/20 mb-3 flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5" />
            <span>{t('packages.tag', 'Transparent Pricing')}</span>
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl text-slate-50 max-w-3xl leading-tight">
            {t('packages.title', 'Complete Rooftop Solar Packages')}
          </h2>
          <p className="text-sm sm:text-base text-slate-300/80 mt-3 max-w-2xl">
            {t('packages.subtitle', 'All-inclusive pricing covering Loom Solar / Tata Power Solar / Waaree panels, inverter, mounting structure, installation, net-metering & subsidy portal filing.')}
          </p>
          <div className="h-1 w-20 power-line mt-4 rounded-full" />
        </div>

        {/* Package Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {solarPackages.map((pkg, idx) => {
            const netCost = pkg.price - pkg.subsidy;

            return (
              <motion.div
                key={pkg.capacity}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className={`rounded-3xl p-6 border flex flex-col justify-between transition-all duration-300 relative ${
                  pkg.popular
                    ? 'bg-gradient-to-b from-[#0D2149] to-[#0A1838] border-amber-400/50 shadow-glow-sun scale-102'
                    : 'glass-card border-white/10 hover:border-amber-400/30'
                }`}
              >
                {pkg.popular && (
                  <div className="absolute top-0 right-0 bg-gradient-to-l from-amber-500 to-orange-500 text-white text-[10px] font-bold uppercase px-3 py-1 rounded-bl-xl tracking-wider">
                    {locale === 'hi' ? 'सर्वाधिक लोकप्रिय' : 'Most Popular'}
                  </div>
                )}

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Sun className="w-5 h-5 text-amber-400" />
                    <h3 className="font-display font-extrabold text-2xl text-slate-50">
                      {pkg.capacity} {locale === 'hi' ? 'सिस्टम' : 'System'}
                    </h3>
                  </div>

                  <p className="text-xs text-slate-400 mb-4">
                    {locale === 'hi' ? 'मासिक बिल हेतु उपयुक्त:' : 'Suitable for monthly bill:'} <strong className="text-slate-200">{pkg.suitableBill}</strong>
                  </p>

                  <div className="bg-navy-950/70 rounded-2xl p-4 border border-white/10 mb-5">
                    <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                      <span>{locale === 'hi' ? 'कुल मूल्य:' : 'Total Price:'}</span>
                      <span className="line-through">₹{pkg.price.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex justify-between items-center text-xs text-emerald-400 font-medium mb-2">
                      <span>{locale === 'hi' ? 'सरकारी सब्सिडी:' : 'Govt. Subsidy:'}</span>
                      <span>-₹{pkg.subsidy.toLocaleString('en-IN')}</span>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex justify-between items-baseline">
                      <span className="text-xs font-semibold text-slate-200">{locale === 'hi' ? 'प्रभावी लागत:' : 'Net Cost:'}</span>
                      <span className="font-mono text-2xl font-extrabold text-amber-400">
                        ₹{netCost.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-2 text-xs text-slate-300 mb-6">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span><strong>~{pkg.monthlyUnits} {locale === 'hi' ? 'यूनिट' : 'Units'}</strong> {locale === 'hi' ? 'उत्पादन / माह' : 'generated / month'}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{pkg.warranty} {locale === 'hi' ? 'परफॉर्मेंस वारंटी' : 'Performance Warranty'}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Loom Solar / Tata Solar / Waaree</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{locale === 'hi' ? 'नेट-मीटरिंग व सब्सिडी क्लीयरेंस' : 'Net-Metering & Subsidy Clearance'}</span>
                    </li>
                  </ul>
                </div>

                <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                  <button
                    onClick={() => handleWhatsAppPackage(pkg)}
                    className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold py-2.5 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    <span>{locale === 'hi' ? 'व्हाट्सएप बुकिंग' : 'WhatsApp Booking'}</span>
                  </button>

                  <button
                    onClick={onOpenConsultation}
                    className="w-full rounded-xl bg-white/10 hover:bg-amber-500 hover:text-white text-slate-200 text-xs font-semibold py-2.5 transition-colors flex items-center justify-center gap-1 cursor-pointer border border-white/10"
                  >
                    <span>{locale === 'hi' ? 'साइट सर्वे का अनुरोध करें' : 'Request Site Survey'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

