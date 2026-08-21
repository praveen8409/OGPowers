import { useState, FormEvent } from 'react';
import { motion } from 'motion/react';
import { MapPin, Phone, Mail, Send, CheckCircle2, MessageCircle, Clock, ShieldCheck } from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { useLocale } from '../context/LocaleContext';

export default function ContactSection() {
  const { companyConfig, addCustomerRequest, autoThankYouEmailSettings } = useSiteContext();
  const { t, locale } = useLocale();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    monthlyBill: '',
    capacity: '3 kW',
    message: ''
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    addCustomerRequest({
      name: formData.name,
      phone: formData.phone,
      email: formData.email ? formData.email.trim().toLowerCase() : undefined,
      address: formData.address,
      monthlyBill: formData.monthlyBill,
      capacity: formData.capacity,
      message: formData.message,
      source: 'Contact Form'
    });

    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 600);
  };

  const handleWhatsAppSubmit = () => {
    const text = `Hello OG Powers Team, I want to book a Free Solar Site Visit!%0A%0A*Name:* ${formData.name || 'Not provided'}%0A*Phone:* ${formData.phone}%0A*Address:* ${formData.address}%0A*Monthly Bill:* ${formData.monthlyBill}%0A*Interested System:* ${formData.capacity}%0A*Note:* ${formData.message || 'None'}`;
    window.open(`https://wa.me/${companyConfig.whatsappNumber}?text=${text}`, '_blank');
  };

  return (
    <section id="contact" className="scroll-mt-28 py-24 bg-[#050E24] relative overflow-hidden">
      
      {/* Background Orbs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto container-px relative z-10">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3.5 py-1 rounded-full border border-amber-400/20 mb-3 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            <span>{locale === 'hi' ? 'गया मुख्य कार्यालय' : 'Gaya Head Office'}</span>
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-5xl text-slate-50 max-w-3xl leading-tight">
            {t('contact.title', 'Get Your Free Solar Site Visit')}
          </h2>
          <p className="text-sm sm:text-base text-slate-300/80 mt-3 max-w-2xl">
            {t('contact.subtitle', 'Fill in your details below and our certified solar engineer will visit your location to inspect shading, rooftop load, and structural feasibility.')}
          </p>
          <div className="h-1 w-20 power-line mt-4 rounded-full" />
        </div>

        {/* 2 Column Form & Info Grid */}
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Contact Details Card */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="glass-card rounded-3xl p-8 border border-white/15 space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-slate-100 text-base">
                    {t('contact.addressLabel', 'Office Address')}
                  </h4>
                  <p className="text-xs text-slate-300/90 leading-relaxed mt-1">
                    {companyConfig.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-4 border-t border-white/10">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center shrink-0">
                  <Phone className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-slate-100 text-base">
                    {t('contact.phoneLabel', 'Phone Numbers')}
                  </h4>
                  <div className="flex flex-col gap-1 mt-1">
                    {companyConfig.phones.map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone}`}
                        className="text-xs font-mono font-semibold text-amber-400 hover:underline"
                      >
                        +91 {phone}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-4 border-t border-white/10">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
                  <Mail className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-slate-100 text-base">
                    {t('contact.emailLabel', 'Email Us')}
                  </h4>
                  <a
                    href={`mailto:${companyConfig.email}`}
                    className="text-xs text-amber-400 font-mono hover:underline mt-1 block"
                  >
                    {companyConfig.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-4 border-t border-white/10">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6 text-purple-300" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-slate-100 text-base">
                    {t('contact.hoursLabel', 'Working Hours')}
                  </h4>
                  <p className="text-xs text-slate-300 mt-1">
                    {locale === 'hi' ? 'सोमवार - शनिवार: सुबह 9:00 - शाम 7:00' : 'Monday – Saturday: 9:00 AM – 7:00 PM'}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick WhatsApp Callout Card */}
            <div className="rounded-3xl p-6 bg-gradient-to-r from-emerald-900/60 to-emerald-950/60 border border-emerald-500/30 flex items-center justify-between gap-4">
              <div>
                <h4 className="font-bold text-slate-100 text-sm">
                  {locale === 'hi' ? 'तुरंत सहायता चाहिए?' : 'Need Faster Response?'}
                </h4>
                <p className="text-xs text-emerald-200/80 mt-0.5">
                  {locale === 'hi' ? 'सीधे हमारी ओ.जी. पावर्स टीम से व्हाट्सएप पर बात करें।' : 'Chat directly with our OG Powers team.'}
                </p>
              </div>
              <button
                onClick={() => window.open(`https://wa.me/${companyConfig.whatsappNumber}?text=${encodeURIComponent(companyConfig.whatsappMessage)}`, '_blank')}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2.5 flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>WhatsApp</span>
              </button>
            </div>

          </div>

          {/* Right Interactive Form */}
          <div className="lg:col-span-7">
            <div className="glass-card rounded-3xl p-8 border border-white/15 shadow-2xl relative">
              
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-12 text-center flex flex-col items-center"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mb-4 text-emerald-400">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h3 className="font-display font-bold text-2xl text-slate-50">
                    {locale === 'hi' ? 'साइट विजिट का अनुरोध सफलतापूर्वक दर्ज हुआ!' : 'Site Visit Requested Successfully!'}
                  </h3>
                  <p className="text-xs text-slate-300 mt-2 max-w-md">
                    {locale === 'hi'
                      ? `धन्यवाद, ${formData.name}। हमारे सोलर इंजीनियर जल्द ही ${formData.phone} पर संपर्क कर साइट निरीक्षण समय निर्धारित करेंगे।`
                      : `Thank you, ${formData.name}. Our OG Powers solar engineer will contact you shortly on ${formData.phone} to confirm your site inspection schedule.`}
                  </p>

                  <div className="mt-8 flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={handleWhatsAppSubmit}
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-5 py-3 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4 fill-current" />
                      <span>{locale === 'hi' ? 'विवरण व्हाट्सएप पर भेजें' : 'Send Details via WhatsApp'}</span>
                    </button>
                    <button
                      onClick={() => setSubmitted(false)}
                      className="rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 font-semibold text-xs px-5 py-3 border border-white/10 cursor-pointer"
                    >
                      {locale === 'hi' ? 'एक और अनुरोध भेजें' : 'Submit Another Request'}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-2">
                    <h3 className="font-display font-bold text-lg text-slate-100">
                      {t('contact.formTitle', 'Book Free Site Visit')}
                    </h3>
                    <span className="text-[11px] font-mono text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded-full border border-amber-400/20">
                      Bihar & Jharkhand
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        {t('contact.fullName', 'Full Name')} *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder={locale === 'hi' ? 'उदा. रमेश सिंह' : 'e.g. Ramesh Singh'}
                        className="w-full bg-navy-950/80 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        {t('contact.phone', 'Phone Number')} *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="e.g. 7070707481"
                        className="w-full bg-navy-950/80 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        {t('contact.address', 'Full Address')} *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder={locale === 'hi' ? 'उदा. खिरियावां बाजार, गया - बोधगया रोड, गया, बिहार' : 'e.g. Khiryawan Bazaar, Gaya - Bodhgaya Rd, Gaya, Bihar'}
                        className="w-full bg-navy-950/80 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400 transition-colors"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="block text-xs font-semibold text-slate-300">
                          {locale === 'hi' ? 'ईमेल पता (वैकल्पिक)' : 'Email Address (Optional)'}
                        </label>
                        {autoThankYouEmailSettings.enabled && (
                          <span className="text-[10px] text-amber-300 font-mono">
                            {locale === 'hi' ? 'सब्सिडी गाइड प्राप्त करें' : 'Get Subsidy Guide'}
                          </span>
                        )}
                      </div>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="e.g. ramesh.singh@gmail.com"
                        className="w-full bg-navy-950/80 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400 transition-colors font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        {t('contact.monthlyBill', 'Average Monthly Electricity Bill')}
                      </label>
                      <input
                        type="text"
                        value={formData.monthlyBill}
                        onChange={(e) => setFormData({ ...formData, monthlyBill: e.target.value })}
                        placeholder="e.g. ₹3,500 / month"
                        className="w-full bg-navy-950/80 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        {t('contact.systemCapacity', 'Required System Capacity')}
                      </label>
                      <select
                        value={formData.capacity}
                        onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                        className="w-full bg-navy-950/80 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400 transition-colors"
                      >
                        <option value="3 kW">3 kW {locale === 'hi' ? 'रूफटॉप (सब्सिडी ₹78,000)' : 'Rooftop (Subsidy ₹78,000)'}</option>
                        <option value="4 kW">4 kW {locale === 'hi' ? 'रूफटॉप (सब्सिडी ₹78,000)' : 'Rooftop (Subsidy ₹78,000)'}</option>
                        <option value="5 kW">5 kW {locale === 'hi' ? 'रूफटॉप (सब्सिडी ₹78,000)' : 'Rooftop (Subsidy ₹78,000)'}</option>
                        <option value="6-10 kW">6 kW – 10 kW {locale === 'hi' ? 'आवासीय' : 'Residential'}</option>
                        <option value="Commercial">{locale === 'hi' ? 'आटा चक्की / कमर्शियल सोलर प्लांट' : 'Chakki Atta Mill / Commercial Plant'}</option>
                        <option value="Not Sure">{locale === 'hi' ? 'निश्चित नहीं (सलाह चाहिए)' : 'Not Sure (Need Advice)'}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      {t('contact.message', 'Additional Message or Query')}
                    </label>
                    <textarea
                      rows={3}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder={locale === 'hi' ? 'उदा. साइट सर्वे का पसंदीदा समय, लोन प्रश्न...' : 'e.g. Preferred time for site visit, loan query, discom meter question...'}
                      className="w-full bg-navy-950/80 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-400 transition-colors"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row gap-3">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-bold py-3 px-6 shadow-glow-sun transition-all duration-300 text-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <span>{locale === 'hi' ? 'अनुरोध भेजा जा रहा है...' : 'Submitting Request...'}</span>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>{t('contact.submitBtn', 'Submit Site Visit Request')}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleWhatsAppSubmit}
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-5 py-3 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4 fill-current" />
                      <span>{locale === 'hi' ? 'सीधे व्हाट्सएप' : 'Instant WhatsApp'}</span>
                    </button>
                  </div>
                </form>
              )}

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

