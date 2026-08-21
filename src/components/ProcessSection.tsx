import { motion } from 'motion/react';
import { CheckCircle2, ArrowRight, ShieldCheck, Sun } from 'lucide-react';
import { processSteps } from '../data/siteData';

interface ProcessProps {
  onOpenConsultation: () => void;
}

export default function ProcessSection({ onOpenConsultation }: ProcessProps) {
  return (
    <section id="process" className="scroll-mt-28 py-24 bg-[#050E24] relative overflow-hidden">
      <div className="max-w-7xl mx-auto container-px relative z-10">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3.5 py-1 rounded-full border border-amber-400/20 mb-3 flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5" />
            <span>Step-By-Step Journey</span>
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl text-slate-50 max-w-3xl leading-tight">
            How OG Powers Gets You Solar Ready
          </h2>
          <p className="text-sm sm:text-base text-slate-300/80 mt-3 max-w-2xl">
            Zero hassle. We manage everything from your initial rooftop survey to central government subsidy credit.
          </p>
          <div className="h-1 w-20 power-line mt-4 rounded-full" />
        </div>

        {/* Timeline Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {processSteps.map((step, idx) => {
            const stepColors = [
              { border: 'border-[#F58220]/40', bg: 'bg-[#F58220]/10', text: 'text-[#F58220]' },
              { border: 'border-[#00AEEF]/40', bg: 'bg-[#00AEEF]/10', text: 'text-[#00AEEF]' },
              { border: 'border-[#00A651]/40', bg: 'bg-[#00A651]/10', text: 'text-[#00A651]' },
              { border: 'border-[#E31E24]/40', bg: 'bg-[#E31E24]/10', text: 'text-[#E31E24]' },
              { border: 'border-amber-400/40', bg: 'bg-amber-500/10', text: 'text-amber-400' },
              { border: 'border-blue-400/40', bg: 'bg-blue-500/10', text: 'text-blue-400' }
            ];
            const color = stepColors[idx % stepColors.length];

            return (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.08 }}
                className={`glass-card rounded-3xl p-8 border ${color.border} relative glass-card-hover flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className={`w-12 h-12 rounded-2xl ${color.bg} border ${color.border} flex items-center justify-center font-mono font-extrabold ${color.text} text-lg shadow-sm`}>
                      0{step.step}
                    </div>
                    <span className={`text-[10px] font-mono uppercase ${color.bg} ${color.text} px-2.5 py-1 rounded-full border ${color.border} font-bold`}>
                      Phase 0{step.step}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-xl text-slate-100 mb-3">
                    {step.title}
                  </h3>

                  <p className="text-xs text-slate-300/80 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className={`mt-8 pt-4 border-t border-white/10 flex items-center gap-2 text-xs font-semibold ${color.text}`}>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>OG Powers Managed Guarantee</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom CTA Banner */}
        <div className="mt-16 text-center">
          <button
            onClick={onOpenConsultation}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-bold px-8 py-4 shadow-glow-sun transition-all duration-300 text-sm sm:text-base cursor-pointer hover:scale-105"
          >
            <span>Start Step 1: Request Free Site Visit</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
}
