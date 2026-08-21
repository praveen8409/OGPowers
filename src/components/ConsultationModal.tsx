import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Sun, CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { useLocale } from '../context/LocaleContext';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ConsultationModal({ isOpen, onClose }: ModalProps) {
  const { companyConfig, addCustomerRequest, autoThankYouEmailSettings } = useSiteContext();
  const { t, locale } = useLocale();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [bill, setBill] = useState('₹3,000 / month');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // Auto-save request into Admin Leads database
    addCustomerRequest({
      name,
      phone,
      email: email.trim().toLowerCase() || undefined,
      address: address || 'Not specified',
      monthlyBill: bill,
      capacity: 'Rooftop Solar Site Visit',
      source: 'Popup Modal'
    });
    setSubmitted(true);
  };

  const handleWhatsApp = () => {
    const text = locale === 'hi'
      ? `नमस्ते ओ.जी. पावर्स टीम, मैं निःशुल्क सोलर साइट विजिट बुक करना चाहता हूँ!%0A%0A*नाम:* ${name || 'प्रदान नहीं किया गया'}%0A*फ़ोन:* ${phone}%0A*पता:* ${address || 'गया, बिहार'}%0A*मासिक बिजली बिल:* ${bill}`
      : `Hello OG Powers Team, I would like to book a Free Site Survey!%0A%0A*Name:* ${name || 'Not provided'}%0A*Phone:* ${phone}%0A*Address:* ${address || 'Gaya, Bihar'}%0A*Monthly Bill:* ${bill}`;
    window.open(`https://wa.me/${companyConfig.whatsappNumber}?text=${text}`, '_blank');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative max-w-lg w-full max-h-[92vh] flex flex-col glass-card bg-[#071A3B] border border-white/20 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl overflow-y-auto my-auto"
        >
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-3 sm:top-4 right-3 sm:right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {submitted ? (
            <div className="py-6 sm:py-8 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mb-4 text-emerald-400">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-slate-50">
                {locale === 'hi' ? 'अनुरोध सफलतापूर्वक दर्ज हुआ!' : 'Request Submitted!'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-2">
                {locale === 'hi'
                  ? `हमारे सोलर सर्वे इंजीनियर आपकी नियुक्ति की पुष्टि हेतु ${phone} पर शीघ्र संपर्क करेंगे।`
                  : `Our solar survey engineer will call you on ${phone} to confirm your appointment.`}
              </p>

              <div className="mt-6 flex flex-col gap-2.5 w-full">
                <button
                  onClick={handleWhatsApp}
                  className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm py-3 flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>{locale === 'hi' ? 'व्हाट्सएप पर विवरण भेजें' : 'Send Request to WhatsApp'}</span>
                </button>
                <button
                  onClick={onClose}
                  className="w-full rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs sm:text-sm font-semibold py-2.5 border border-white/10 cursor-pointer"
                >
                  {locale === 'hi' ? 'विंडो बंद करें' : 'Close Window'}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
                  <Sun className="w-4 h-4" />
                </div>
                <span className="font-mono text-xs uppercase text-amber-400 font-bold tracking-wider">
                  PM Surya Ghar Scheme
                </span>
              </div>

              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-slate-50 pr-8">
                {t('contact.formTitle', 'Book Free Solar Site Visit')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300/90 mt-1 mb-5">
                {locale === 'hi'
                  ? 'रूफटॉप फिजिबिलिटी चेक, ₹78,000 तक की सब्सिडी गणना और बिहार व झारखंड में बैंक लोन कोटेशन प्राप्त करें।'
                  : 'Get rooftop feasibility check, subsidy calculation up to ₹78,000, and bank loan quote across Bihar & Jharkhand.'}
              </p>

              <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-200 mb-1">
                    {t('contact.fullName', 'Your Name')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={locale === 'hi' ? 'उदा. प्रियांशु कुमार' : 'e.g. Priyanshu Kumar'}
                    className="w-full bg-navy-950/80 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-200 mb-1">
                    {t('contact.phone', 'Phone Number')} *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 7070707481"
                    className="w-full bg-navy-950/80 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400 transition-colors font-mono"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-bold text-slate-200">
                      {locale === 'hi' ? 'ईमेल पता (वैकल्पिक)' : 'Email Address (Optional)'}
                    </label>
                    {autoThankYouEmailSettings.enabled && (
                      <span className="text-[10px] text-amber-300 font-mono font-medium">
                        {locale === 'hi' ? 'तुरंत सब्सिडी गाइड प्राप्त करें' : 'Get Instant Subsidy Guide'}
                      </span>
                    )}
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. priyanshu@gmail.com"
                    className="w-full bg-navy-950/80 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400 font-mono transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-200 mb-1">
                    {t('contact.address', 'Location / Address')}
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={locale === 'hi' ? 'उदा. खिरियावां बाजार, गया - बोधगया रोड...' : 'e.g. Khiryawan Bazaar, Gaya - Bodhgaya Rd...'}
                    className="w-full bg-navy-950/80 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-200 mb-1">
                    {t('contact.monthlyBill', 'Average Monthly Electricity Bill')}
                  </label>
                  <select
                    value={bill}
                    onChange={(e) => setBill(e.target.value)}
                    className="w-full bg-navy-950/90 text-slate-100 border border-white/20 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-amber-400 cursor-pointer font-medium"
                  >
                    <option className="bg-[#071A3B] text-slate-100 py-1.5" value="₹1,800 – ₹2,500 / month">₹1,800 – ₹2,500 {locale === 'hi' ? '/ माह (3 kW प्लांट)' : '/ month (3 kW Plant)'}</option>
                    <option className="bg-[#071A3B] text-slate-100 py-1.5" value="₹2,500 – ₹3,300 / month">₹2,500 – ₹3,300 {locale === 'hi' ? '/ माह (4 kW प्लांट)' : '/ month (4 kW Plant)'}</option>
                    <option className="bg-[#071A3B] text-slate-100 py-1.5" value="₹3,300 – ₹4,200 / month">₹3,300 – ₹4,200 {locale === 'hi' ? '/ माह (5 kW प्लांट)' : '/ month (5 kW Plant)'}</option>
                    <option className="bg-[#071A3B] text-slate-100 py-1.5" value="₹4,200 – ₹6,000 / month">₹4,200 – ₹6,000 {locale === 'hi' ? '/ माह (6–8 kW प्लांट)' : '/ month (6–8 kW Plant)'}</option>
                    <option className="bg-[#071A3B] text-slate-100 py-1.5" value="Above ₹6,000 / month">{locale === 'hi' ? '₹6,000 से अधिक / माह (10 kW+ कमर्शियल/बड़ा घर)' : 'Above ₹6,000 / month (10 kW+ Commercial/Home)'}</option>
                  </select>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold py-3 text-xs sm:text-sm shadow-glow-sun transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>{locale === 'hi' ? 'साइट विजिट अनुरोध की पुष्टि करें' : 'Confirm Site Visit Request'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleWhatsApp}
                    className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm py-2.5 flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4 fill-current" />
                    <span>{locale === 'hi' ? 'व्हाट्सएप द्वारा तुरंत बुकिंग' : 'Quick Booking via WhatsApp'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

