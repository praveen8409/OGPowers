import { useState } from 'react';
import { motion } from 'motion/react';
import { Calculator as CalcIcon, Zap, ShieldCheck, MessageCircle, ArrowRight, Sun, IndianRupee, Landmark } from 'lucide-react';
import { billCalculatorData, companyConfig } from '../data/siteData';
import { useLocale } from '../context/LocaleContext';

interface CalculatorProps {
  onOpenConsultation: () => void;
}

export default function Calculator({ onOpenConsultation }: CalculatorProps) {
  const { t, locale } = useLocale();
  const [selectedIndex, setSelectedIndex] = useState(2); // Default to 5 kW (₹3,300 - ₹4,200 / mo)

  const activeData = billCalculatorData[selectedIndex];

  const handleWhatsAppInquiry = () => {
    const text = locale === 'hi' 
      ? `नमस्ते ओ.जी. पावर्स टीम, मैंने आपकी वेबसाइट पर सोलर कैलकुलेटर देखा! मेरा औसत मासिक बिजली बिल ${activeData.billRange} है। कृपया ${activeData.recommendedKw} kW सिस्टम (नेट लागत: ₹${activeData.netCost.toLocaleString('en-IN')}) का कोटेशन और साइट विजिट विवरण साझा करें।`
      : `Hello OG Powers Team, I used your Solar Calculator on your website! My average monthly electricity bill is ${activeData.billRange}. Please share a quote for a ${activeData.recommendedKw} kW system (Net cost: ₹${activeData.netCost.toLocaleString('en-IN')}) and site visit details.`;
    const url = `https://wa.me/${companyConfig.whatsappNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="calculator" className="scroll-mt-28 py-24 bg-[#050E24] relative overflow-hidden">
      
      {/* Background Decorative Grid */}
      <div className="absolute inset-0 bg-grid-fade opacity-20 pointer-events-none" />
      <div className="absolute top-1/2 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto container-px relative z-10">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3.5 py-1 rounded-full border border-amber-400/20 mb-3 flex items-center gap-1.5">
            <CalcIcon className="w-3.5 h-3.5" />
            <span>{t('calculator.tag', 'Interactive Calculator')}</span>
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl text-slate-50 max-w-3xl leading-tight">
            {t('calculator.title', 'Solar Savings & Subsidy Calculator')}
          </h2>
          <p className="text-sm sm:text-base text-slate-300/80 mt-3 max-w-2xl">
            {t('calculator.subtitle', 'Select your average monthly electricity bill to calculate the recommended rooftop system, government subsidy, net cost, and estimated monthly EMI.')}
          </p>
          <div className="h-1 w-20 power-line mt-4 rounded-full" />
        </div>

        {/* Calculator Main Box */}
        <div className="glass-card rounded-3xl p-6 sm:p-10 border border-white/15 shadow-2xl relative">
          
          {/* Bill Selector Bar */}
          <div className="mb-10">
            <label className="block font-display font-bold text-slate-100 text-sm sm:text-base mb-4 text-center sm:text-left">
              {t('calculator.step1', 'Step 1: Select Your Average Monthly Electricity Bill')}
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {billCalculatorData.map((item, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <button
                    key={item.billRange}
                    onClick={() => setSelectedIndex(index)}
                    className={`p-3 rounded-2xl text-xs font-semibold transition-all duration-300 cursor-pointer text-center flex flex-col justify-center items-center border ${
                      isSelected
                        ? 'bg-gradient-to-b from-amber-500 to-orange-500 text-white border-amber-300 shadow-glow-sun scale-105'
                        : 'bg-navy-950/70 text-slate-300 border-white/10 hover:border-amber-400/40 hover:bg-white/5'
                    }`}
                  >
                    <span>{item?.billRange ? item.billRange.split('/')[0] : '₹2,500'}</span>
                    <span className="text-[10px] opacity-80 mt-0.5">{locale === 'hi' ? '/ माह' : '/ month'}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results Display Grid */}
          <div className="grid lg:grid-cols-12 gap-8 items-center bg-navy-950/80 rounded-3xl p-6 sm:p-8 border border-white/10">
            
            {/* Left System Capacity Highlight */}
            <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-white/10 pb-6 lg:pb-0 lg:pr-8 text-center lg:text-left">
              <span className="font-mono text-xs uppercase tracking-wider text-amber-400 font-semibold block mb-2">
                {t('calculator.recCapacity', 'Recommended Solar System')}
              </span>

              <div className="flex items-center justify-center lg:justify-start gap-3 my-2">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
                  <Sun className="w-8 h-8 text-amber-400" />
                </div>
                <div>
                  <span className="font-display font-extrabold text-4xl sm:text-5xl text-slate-50">
                    {activeData.recommendedKw} kW
                  </span>
                  <span className="text-xs text-slate-300 block">{locale === 'hi' ? 'रूफटॉप सोलर प्लांट' : 'Rooftop Solar Plant'}</span>
                </div>
              </div>

              <p className="text-xs text-slate-300/80 mt-4 leading-relaxed">
                {locale === 'hi' 
                  ? `हर महीने लगभग ${activeData.units} यूनिट स्वच्छ हरित बिजली का उत्पादन करता है, जो आपके बिजली बिल को शून्य या न्यूनतम करने के लिए पर्याप्त है।`
                  : `Generates approx ${activeData.units} units of clean green electricity every month, matching your bill load.`}
              </p>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleWhatsAppInquiry}
                  className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 px-4 text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>{locale === 'hi' ? 'व्हाट्सएप पर कोटेशन लें' : 'Get Quote on WhatsApp'}</span>
                </button>

                <button
                  onClick={onOpenConsultation}
                  className="flex-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-semibold py-3 px-4 text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-glow-sun"
                >
                  <span>{locale === 'hi' ? 'साइट सर्वे बुक करें' : 'Book Site Survey'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right Financial Breakdown Grid */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
              
              <div className="glass-card rounded-2xl p-3 sm:p-4 border border-white/10 min-w-0">
                <span className="text-[11px] text-slate-400 block font-medium leading-tight truncate">
                  {t('calculator.estimatedPrice', 'Estimated Total Price')}
                </span>
                <span className="font-mono text-base xs:text-lg sm:text-2xl font-bold text-slate-100 block mt-1 tracking-tight truncate min-w-0">
                  ₹{activeData.price.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-slate-400 block mt-1 truncate">
                  {locale === 'hi' ? 'इंस्टॉलेशन सहित' : 'Incl. Installation'}
                </span>
              </div>

              <div className="glass-card rounded-2xl p-3 sm:p-4 border border-emerald-400/30 bg-emerald-500/10 min-w-0">
                <span className="text-[11px] text-emerald-300 block font-medium leading-tight truncate">
                  {t('calculator.govtSubsidy', 'Govt Subsidy')}
                </span>
                <span className="font-mono text-base xs:text-lg sm:text-2xl font-bold text-emerald-400 block mt-1 tracking-tight truncate min-w-0">
                  -₹{activeData.subsidy.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-emerald-300/80 block mt-1 truncate">
                  {locale === 'hi' ? 'सीधे बैंक खाते में' : 'Direct Bank Credit'}
                </span>
              </div>

              <div className="glass-card rounded-2xl p-3 sm:p-4 border border-amber-400/30 bg-amber-500/10 col-span-2 sm:col-span-1 min-w-0">
                <span className="text-[11px] text-amber-300 block font-medium leading-tight truncate">
                  {t('calculator.netCost', 'Net Cost After Subsidy')}
                </span>
                <span className="font-mono text-base xs:text-lg sm:text-2xl font-bold text-amber-400 block mt-1 tracking-tight truncate min-w-0">
                  ₹{activeData.netCost.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-amber-300/80 block mt-1 truncate">
                  {locale === 'hi' ? 'आपकी प्रभावी लागत' : 'Your Effective Cost'}
                </span>
              </div>

              <div className="glass-card rounded-2xl p-3 sm:p-4 border border-white/10 min-w-0">
                <span className="text-[11px] text-slate-400 block font-medium leading-tight truncate">
                  {t('calculator.monthlyGen', 'Monthly Generation')}
                </span>
                <span className="font-mono text-base xs:text-lg sm:text-xl font-bold text-blue-300 block mt-1 tracking-tight truncate min-w-0">
                  ~{activeData.units} {locale === 'hi' ? 'यूनिट' : 'Units'}
                </span>
                <span className="text-[10px] text-slate-400 block mt-1 truncate">
                  {locale === 'hi' ? 'स्वच्छ ऊर्जा' : 'Clean Energy'}
                </span>
              </div>

              <div className="glass-card rounded-2xl p-3 sm:p-4 border border-white/10 min-w-0">
                <span className="text-[11px] text-slate-400 block font-medium leading-tight truncate">
                  {t('calculator.monthlySavings', 'Est. Monthly Savings')}
                </span>
                <span className="font-mono text-base xs:text-lg sm:text-xl font-bold text-emerald-300 block mt-1 tracking-tight truncate min-w-0">
                  ₹{activeData.savings.toLocaleString('en-IN')} {locale === 'hi' ? '/ माह' : '/ mo'}
                </span>
                <span className="text-[10px] text-slate-400 block mt-1 truncate">
                  {locale === 'hi' ? 'बिजली बिल में बचत' : 'Reduced Discom Bill'}
                </span>
              </div>

              <div className="glass-card rounded-2xl p-3 sm:p-4 border border-white/10 min-w-0">
                <span className="text-[11px] text-slate-400 block font-medium leading-tight truncate">
                  {t('calculator.bankEmi', 'Bank EMI Starts At')}
                </span>
                <span className="font-mono text-base xs:text-lg sm:text-xl font-bold text-purple-300 block mt-1 tracking-tight truncate min-w-0">
                  ₹{activeData.emi.toLocaleString('en-IN')} {locale === 'hi' ? '/ माह' : '/ mo'}
                </span>
                <span className="text-[10px] text-slate-400 block mt-1 truncate">
                  {locale === 'hi' ? '7 राष्ट्रीयकृत बैंक' : '7 Govt Banks'}
                </span>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

