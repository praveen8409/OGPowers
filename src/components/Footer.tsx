import { MouseEvent } from 'react';
import { Sun, Phone, Mail, MapPin, MessageCircle, ArrowUp, ShieldCheck, Award, Briefcase, Sparkles, ArrowRight } from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { useLocale } from '../context/LocaleContext';

interface FooterProps {
  onOpenCareers?: () => void;
}

export default function Footer({ onOpenCareers }: FooterProps) {
  const { companyConfig, isCareersSectionEnabled } = useSiteContext();
  const { t, locale } = useLocale();

  const isCareerActive = isCareersSectionEnabled !== false && companyConfig.isCareerSectionEnabled !== false;

  const navLinks = [
    { label: t('nav.about', 'About Us'), href: '#about' },
    { label: t('nav.services', 'Services'), href: '#services' },
    { label: t('nav.subsidy', 'PM Surya Ghar'), href: '#subsidy' },
    { label: t('nav.freeGuides', 'Free Guides'), href: '#free-guides' },
    { label: t('nav.reviews', 'Reviews & Ratings'), href: '#testimonials' },
    { label: t('nav.calculator', 'Solar Calculator'), href: '#calculator' },
    { label: t('nav.packages', 'Packages'), href: '#packages' },
    { label: t('nav.portfolio', 'Project Gallery'), href: '#gallery' },
    { label: t('nav.finance', 'Bank Finance'), href: '#finance' },
    { label: t('nav.process', '4-Step Process'), href: '#process' },
    { label: t('nav.faq', 'FAQs'), href: '#faq' },
    { label: t('nav.contact', 'Free Site Visit'), href: '#contact' },
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFooterNavClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (!href.startsWith('#')) return;
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      const headerElement = document.querySelector('header');
      const headerOffset = headerElement ? Math.min(headerElement.offsetHeight, 130) : 115;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset - 8;
      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: 'smooth'
      });
      if (window.history.pushState) {
        window.history.pushState(null, '', href);
      }
    }
  };

  return (
    <footer className="bg-[#030919] text-slate-300 border-t border-white/10 relative z-10 pt-16 pb-24 lg:pb-12">
      <div className="max-w-7xl mx-auto container-px">
        
        {/* CAREER RECRUITMENT BANNER STRIP IN FOOTER */}
        {isCareerActive && (
          <div className="mb-12 p-6 rounded-2xl bg-gradient-to-r from-amber-500/10 via-slate-900 to-slate-950 border border-amber-500/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Briefcase className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    We Are Hiring!
                  </span>
                  <span className="text-xs text-slate-400">Bihar & Jharkhand Clean Energy Careers</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white mt-1">
                  Build Your Clean-Tech Career with O.G. Powers
                </h3>
                <p className="text-xs text-slate-300">
                  Join our engineering, solar installation, and PM Surya Ghar project teams with competitive pay and fast-track growth.
                </p>
              </div>
            </div>

            <button
              id="footer-career-portal-btn"
              onClick={onOpenCareers}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <span>Explore Open Positions & Apply</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-white/10">
          
          {/* Brand Info */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={companyConfig.logoUrl || "/assets/brand/logo.svg"}
                alt={`${companyConfig.shortName || 'O.G. Powers'} Logo`}
                className="h-12 w-12 rounded-full object-contain bg-white p-0.5 border border-amber-400/50 shadow-md"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/assets/brand/logo.svg';
                }}
              />
              <div>
                <span className="font-display font-extrabold text-slate-50 text-xl tracking-wide block">
                  O.G. <span className="text-[#E31E24] font-black">POWERS</span>
                </span>
                <span className="text-xs text-[#00AEEF] font-semibold block">
                  {companyConfig.legalName}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-md">
              {locale === 'hi'
                ? 'पीएम सूर्य घर मुफ्त बिजली योजना के तहत पैनलबद्ध पंजीकृत वेंडर एवं अधिकृत पार्टनर, बिहार व झारखंड में उच्चतम गुणवत्ता वाले रूफटॉप सोलर सिस्टम प्रदान करते हुए।'
                : `Empanelled Registered Vendor under PM Surya Ghar Muft Bijli Yojana and Authorised ${companyConfig.tataPartner.issuer} Partner delivering rooftop solar systems across Bihar & Jharkhand.`}
            </p>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 inline-flex items-center gap-3 text-xs">
              <Award className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <span className="font-semibold text-slate-200 block">
                  {companyConfig.tataPartner.issuer} {locale === 'hi' ? 'अधिकृत पार्टनर पंजीकरण' : 'Authorised Partner Reg'}
                </span>
                <span className="font-mono text-amber-300 text-[11px]">
                  {companyConfig.tataPartner.registrationNo} ({locale === 'hi' ? 'मान्य तिथि' : 'Valid Till'} {companyConfig.tataPartner.validTill})
                </span>
              </div>
            </div>
          </div>

          {/* Quick Navigation Links (All 12 Header Links + Career Link) */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="font-display font-bold text-slate-100 text-sm tracking-wider uppercase flex items-center justify-between">
              <span>{t('footer.navTitle', 'Navigation')}</span>
              <span className="text-[10px] text-amber-400 font-mono font-normal">Direct Sections</span>
            </h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleFooterNavClick(e, link.href)}
                  className="hover:text-amber-400 transition-colors py-1 cursor-pointer flex items-center gap-1.5 text-slate-300 hover:translate-x-0.5 transition-transform"
                >
                  <span className="w-1 h-1 rounded-full bg-amber-400/60 shrink-0" />
                  <span className="truncate">{link.label}</span>
                </a>
              ))}
              
              {/* Dedicated Footer Only Career Link */}
              {isCareerActive && (
                <button
                  id="footer-career-link-btn"
                  onClick={onOpenCareers}
                  className="hover:text-amber-400 transition-colors py-1 cursor-pointer flex items-center gap-1.5 text-amber-300 hover:translate-x-0.5 transition-transform font-bold text-left"
                >
                  <Briefcase className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">Careers & Hiring 🔥</span>
                </button>
              )}
            </div>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="font-display font-bold text-slate-100 text-sm tracking-wider uppercase">
              {locale === 'hi' ? 'गया मुख्य कार्यालय' : 'Gaya Head Office'}
            </h4>
            <div className="space-y-2.5 text-xs text-slate-300">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{companyConfig.address}</span>
              </p>
              <div className="flex flex-col gap-1 pl-6">
                {companyConfig.phones.map((phone) => (
                  <a key={phone} href={`tel:${phone}`} className="font-mono text-amber-400 hover:underline">
                    +91 {phone}
                  </a>
                ))}
              </div>
              <p className="flex items-center gap-2 pl-6">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <a href={`mailto:${companyConfig.email}`} className="text-amber-400 font-mono hover:underline">
                  {companyConfig.email}
                </a>
              </p>
            </div>
          </div>

        </div>

        {/* Bottom Copyright & Back To Top */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-3">
            <p>© {new Date().getFullYear()} {companyConfig.legalName}. {t('footer.rights', 'All rights reserved.')}</p>
            {isCareerActive && (
              <>
                <span>•</span>
                <button
                  onClick={onOpenCareers}
                  className="text-amber-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Briefcase className="w-3 h-3" /> Careers Portal
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-emerald-400 font-medium flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              {locale === 'hi' ? 'पीएम सूर्य घर अधिकृत' : 'PM Surya Ghar Approved'}
            </span>
            <button
              onClick={scrollToTop}
              className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
              aria-label="Back to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Floating Sticky Bottom Right Quick Actions Bar */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-3">
        <a
          href={`tel:${companyConfig.phones?.[0] || '9905355016'}`}
          className="w-12 h-12 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform cursor-pointer border border-white/20"
          aria-label="Call OG Powers"
        >
          <Phone className="w-5 h-5" />
        </a>

        <a
          href={`https://wa.me/${companyConfig.whatsappNumber}?text=${encodeURIComponent(companyConfig.whatsappMessage)}`}
          target="_blank"
          rel="noreferrer"
          className="w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center shadow-glow-sun hover:scale-110 transition-transform cursor-pointer border border-white/20 animate-bounce"
          aria-label="WhatsApp OG Powers"
        >
          <MessageCircle className="w-6 h-6 fill-current" />
        </a>
      </div>
    </footer>
  );
}

