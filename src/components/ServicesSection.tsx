import { motion } from 'motion/react';
import { Home, Building2, ShieldCheck, Zap, Landmark, Wrench, ArrowRight } from 'lucide-react';
import { servicesList } from '../data/siteData';
import { useLocale } from '../context/LocaleContext';

interface ServicesProps {
  onOpenConsultation: () => void;
}

const iconMap = {
  Home: Home,
  Building2: Building2,
  ShieldCheck: ShieldCheck,
  Zap: Zap,
  Landmark: Landmark,
  Wrench: Wrench
};

export default function ServicesSection({ onOpenConsultation }: ServicesProps) {
  const { t, locale } = useLocale();

  return (
    <section id="services" className="scroll-mt-28 py-24 bg-[#050E24] relative">
      <div className="max-w-7xl mx-auto container-px relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3.5 py-1 rounded-full border border-amber-400/20 mb-3">
            {t('services.tag', 'Our Core Offerings')}
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl text-slate-50 max-w-3xl leading-tight">
            {t('services.title', 'Comprehensive Rooftop Solar Solutions Across Bihar & Jharkhand')}
          </h2>
          <p className="text-sm sm:text-base text-slate-300/80 mt-3 max-w-2xl">
            {t('services.subtitle', 'From single-phase residential setups to heavy Chakki Atta Mill drives and multi-megawatt commercial plants, OG Powers handles your complete solar journey end-to-end.')}
          </p>
          <div className="h-1 w-20 power-line mt-4 rounded-full" />
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {servicesList.map((service, idx) => {
            const IconComponent = iconMap[service.iconName as keyof typeof iconMap] || Home;

            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="glass-card rounded-3xl p-8 border border-white/10 glass-card-hover flex flex-col justify-between group"
              >
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-400/30 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:border-amber-400/60 transition-all">
                    <IconComponent className="w-7 h-7 text-amber-400" />
                  </div>

                  <h3 className="font-display font-bold text-xl text-slate-100 group-hover:text-amber-300 transition-colors">
                    {t(`services.list.${service.id}.title`, service.title)}
                  </h3>

                  <p className="mt-3 text-sm text-slate-300/80 leading-relaxed">
                    {t(`services.list.${service.id}.desc`, service.description)}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between">
                  <button
                    onClick={onOpenConsultation}
                    className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1.5 cursor-pointer group-hover:translate-x-1 transition-transform"
                  >
                    <span>{locale === 'hi' ? 'सेवा की पूछताछ करें' : 'Inquire Service'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">
                    {locale === 'hi' ? 'ओ.जी. पावर्स प्रमाणित' : 'OG Powers Verified'}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

