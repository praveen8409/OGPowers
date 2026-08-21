import { useState, useEffect, useRef, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, MessageCircle, Menu, X, ArrowRight, ShieldCheck, Sun, Moon, Lock, Unlock, Globe, MapPin } from 'lucide-react';
import { navLinks } from '../data/siteData';
import { useSiteContext } from '../context/SiteContext';
import { useLocale } from '../context/LocaleContext';
import DiscountBanner from './DiscountBanner';

interface NavbarProps {
  onOpenConsultation: () => void;
  onOpenAdmin: () => void;
}

export default function Navbar({ onOpenConsultation, onOpenAdmin }: NavbarProps) {
  const { companyConfig, isAdminLoggedIn, unreadLeadsCount, theme, toggleTheme } = useSiteContext();
  const { locale, setLocale, toggleLocale, t } = useLocale();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const persistentHeaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const openWhatsApp = () => {
    const url = `https://wa.me/${companyConfig.whatsappNumber}?text=${encodeURIComponent(companyConfig.whatsappMessage)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const getNavLabel = (href: string, fallback: string) => {
    switch (href) {
      case '#about': return t('nav.about', fallback);
      case '#services': return t('nav.services', fallback);
      case '#subsidy': return t('nav.subsidy', fallback);
      case '#free-guides': return t('nav.freeGuides', fallback);
      case '#testimonials': return t('nav.reviews', fallback);
      case '#calculator': return t('nav.calculator', fallback);
      case '#packages': return t('nav.packages', fallback);
      case '#gallery': return t('nav.portfolio', fallback);
      case '#finance': return t('nav.finance', fallback);
      case '#process': return t('nav.process', fallback);
      case '#faq': return t('nav.faq', fallback);
      case '#contact': return t('nav.contact', fallback);
      default: return fallback;
    }
  };

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    if (!href.startsWith('#')) return;

    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);

    if (element) {
      const executeScroll = () => {
        // Accurately measure persistent top bar height (excluding expandable mobile drawer)
        const headerOffset = persistentHeaderRef.current
          ? persistentHeaderRef.current.offsetHeight
          : (headerRef.current ? Math.min(headerRef.current.offsetHeight, 130) : 115);
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset - 8;

        window.scrollTo({
          top: Math.max(0, offsetPosition),
          behavior: 'smooth'
        });

        if (window.history.pushState) {
          window.history.pushState(null, '', href);
        }
      };

      // Perform scroll immediately and also after brief delay to ensure completion as drawer closes
      executeScroll();
      requestAnimationFrame(() => {
        setTimeout(executeScroll, 60);
      });
    }
  };

  return (
    <>
      {/* Unified Fixed Top Header Stack */}
      <header
        ref={headerRef}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#071A3B]/98 backdrop-blur-xl border-b border-white/10 shadow-2xl'
            : 'bg-[#050E24]/98 backdrop-blur-md border-b border-white/5'
        }`}
      >
        {/* Persistent Fixed Header Rows */}
        <div ref={persistentHeaderRef} className="w-full">
          {/* TOP UTILITY STRIP (Desktop & Large Screens >= 1024px) */}
          <div className="hidden lg:block bg-[#020712]/95 border-b border-white/10 text-[11px] text-slate-300 py-1 px-4 lg:px-6 xl:px-8">
            <div className="w-full max-w-[1720px] mx-auto flex items-center justify-between">
              {/* Left: Official Helpline & Regional Authority Info */}
              <div className="flex items-center gap-3 xl:gap-5">
                <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
                  <Phone className="w-3 h-3 text-amber-400 shrink-0" />
                  <span className="text-slate-300">Helpline:</span>
                  <a href={`tel:${companyConfig.phones?.[0] || '9905355016'}`} className="hover:underline text-amber-300 font-mono font-bold">
                    +91 {companyConfig.phones?.[0] || '9905355016'}
                  </a>
                  <span className="text-slate-500">|</span>
                  <a href={`tel:${companyConfig.phones?.[1] || companyConfig.phones?.[0] || '9386001805'}`} className="hover:underline text-amber-300 font-mono font-bold">
                    +91 {companyConfig.phones?.[1] || companyConfig.phones?.[0] || '9386001805'}
                  </a>
                </span>
                <span className="hidden xl:flex items-center gap-1 text-slate-400 border-l border-white/15 pl-4">
                  <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>Gaya Head Office • Serving Bihar & Jharkhand</span>
                </span>
              </div>

              {/* Right: WhatsApp, Language, Theme & Admin Access */}
              <div className="flex items-center gap-3">
                {/* WhatsApp Quick Link */}
                <button
                  onClick={openWhatsApp}
                  className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer text-xs"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span>WhatsApp Chat</span>
                </button>

                <span className="text-white/20">|</span>

                {/* Language Switcher */}
                <div
                  id="language-switcher-top-strip"
                  className="flex items-center gap-1 bg-white/5 rounded px-1.5 py-0.5 border border-white/10"
                  title="Toggle Language / भाषा बदलें"
                >
                  <Globe className="w-3 h-3 text-amber-400" />
                  <button
                    type="button"
                    onClick={() => setLocale('en')}
                    className={`px-1 rounded font-bold cursor-pointer transition-colors ${
                      locale === 'en' ? 'text-amber-400 font-black' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    EN
                  </button>
                  <span className="text-white/20">/</span>
                  <button
                    type="button"
                    onClick={() => setLocale('hi')}
                    className={`px-1 rounded font-bold cursor-pointer transition-colors ${
                      locale === 'hi' ? 'text-amber-400 font-black' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    हिन्दी
                  </button>
                </div>

                <span className="text-white/20">|</span>

                {/* Theme Toggle */}
                <button
                  onClick={toggleTheme}
                  className="flex items-center gap-1 text-slate-300 hover:text-amber-300 transition-colors cursor-pointer text-xs"
                  title="Toggle Light / Dark Mode"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>Dark</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* ROW 1: Main Navbar */}
          <div className="w-full max-w-[1720px] mx-auto px-2.5 sm:px-4 lg:px-5 xl:px-8 flex items-center justify-between py-2 gap-2 lg:gap-3">
            {/* Logo & Brand Name */}
            <a href="#" className="flex items-center gap-2 shrink-0 group">
              <div className="relative">
                <img
                  src={companyConfig.logoUrl || "/assets/brand/logo.svg"}
                  alt={`${companyConfig.shortName || 'O.G. Powers'} Logo`}
                  className="h-8 w-8 sm:h-10 sm:w-10 rounded-full object-contain bg-white p-0.5 border border-amber-400/50 shadow-md group-hover:scale-105 transition-transform"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/assets/brand/logo.svg';
                  }}
                />
                <span className="absolute -bottom-1 -right-1 bg-amber-500 text-[9px] font-bold text-navy-950 px-0.5 rounded-full flex items-center">
                  <Sun className="w-2.5 h-2.5 fill-current" />
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-display font-bold text-slate-50 tracking-wide text-sm sm:text-lg flex items-center gap-1">
                  O.G. <span className="text-[#E31E24] font-black tracking-wider">POWERS</span>
                </span>
                <span className="text-[9px] sm:text-[10px] text-[#00A651] font-semibold tracking-tight -mt-0.5 hidden xs:inline">
                  {t('nav.registeredVendor', 'Registered Vendor • PM Surya Ghar')}
                </span>
              </div>
            </a>

            {/* Desktop Nav Links - Cleanly spaced across navbar */}
            <nav className="hidden lg:flex items-center justify-center gap-1 xl:gap-2 2xl:gap-2.5 text-xs xl:text-[13px] font-medium text-slate-200 shrink-0">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="hover:text-amber-400 text-slate-200 transition-colors relative px-1 xl:px-1.5 py-1 font-semibold whitespace-nowrap cursor-pointer hover:underline decoration-amber-400 underline-offset-4"
                >
                  {getNavLabel(link.href, link.label)}
                </a>
              ))}
            </nav>

            {/* Desktop Right Action Buttons */}
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              {/* Site Visit Booking Button */}
              <button
                onClick={onOpenConsultation}
                className="rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-bold px-3 py-1.5 shadow-glow-sun transition-all duration-300 flex items-center gap-1 cursor-pointer hover:scale-105 whitespace-nowrap shrink-0"
              >
                <span>{t('nav.getSiteVisit', 'Get Site Visit')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* Admin Quick Access Button in Main Bar */}
              <button
                id="desktop-admin-main-bar-btn"
                onClick={onOpenAdmin}
                className={`p-1.5 px-2.5 rounded-lg text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  isAdminLoggedIn
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50 hover:bg-emerald-500/30 ring-1 ring-emerald-400/30 shadow-md'
                    : 'bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 border-amber-400/40 shadow-sm'
                }`}
                title={isAdminLoggedIn ? "Admin Session Active (Logged In)" : "Admin Portal"}
                aria-label={isAdminLoggedIn ? "Admin Session Active" : "Admin Portal"}
              >
                {isAdminLoggedIn ? (
                  <Unlock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                )}
                <span className="whitespace-nowrap">{isAdminLoggedIn ? t('nav.adminActive', 'Admin Active') : t('nav.adminPortal', 'Admin')}</span>
                {isAdminLoggedIn && unreadLeadsCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[9px] font-black animate-pulse shadow-sm shadow-red-500/50 ml-0.5">
                    {unreadLeadsCount}
                  </span>
                )}
              </button>
            </div>

            {/* Mobile Hamburger & Actions Toggle */}
            <div className="flex items-center gap-1.5 lg:hidden">
              {/* Mobile Language Quick Switcher */}
              <button
                id="language-switcher-mobile-bar"
                onClick={toggleLocale}
                className="px-2 py-1 rounded-lg border border-amber-400/40 bg-amber-400/10 text-amber-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                title="Change Language / भाषा बदलें"
                aria-label="Toggle language"
              >
                <Globe className="w-3.5 h-3.5 text-amber-400" />
                <span>{locale === 'en' ? 'हिन्दी' : 'EN'}</span>
              </button>

              <button
                onClick={toggleTheme}
                className={`p-1.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer ${
                  theme === 'light'
                    ? 'bg-amber-100 text-amber-950 border-amber-300'
                    : 'bg-white/10 text-amber-400 border-white/15'
                }`}
                title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
                aria-label="Toggle Light or Dark Mode"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-indigo-600" />}
              </button>
              <button
                id="mobile-admin-bar-btn"
                onClick={onOpenAdmin}
                className={`p-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                  isAdminLoggedIn
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50 shadow-sm'
                    : 'bg-amber-400/10 text-amber-400 border-amber-400/30'
                }`}
                title={isAdminLoggedIn ? "Admin Session Active" : "Admin Login"}
                aria-label={isAdminLoggedIn ? "Admin Session Active" : "Admin Login"}
              >
                {isAdminLoggedIn ? (
                  <Unlock className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Lock className="w-4 h-4 text-amber-400" />
                )}
              </button>
              <a
                href={`tel:${companyConfig.phones?.[0] || '9905355016'}`}
                className="p-1.5 rounded-lg bg-white/10 text-amber-400 border border-amber-400/30"
                aria-label="Call OG Powers"
              >
                <Phone className="w-4 h-4" />
              </a>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 text-slate-100 hover:text-amber-400 focus:outline-none cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* ROW 2: PM Surya Ghar Registered Vendor Notice Bar (Visible BELOW Main Navbar) */}
          <div className="bg-gradient-to-r from-[#E31E24] via-[#F58220] via-[#0072BC] to-[#00A651] text-white text-[10px] sm:text-xs py-1.5 px-3 text-center font-medium flex items-center justify-center gap-1.5 border-t border-white/20 shadow-md">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0 animate-pulse text-amber-200" />
          <span>{t('banner.suryaNotice', 'Registered Vendor under PM Surya Ghar Muft Bijli Yojana — Subsidy Up to ₹78,000 Available!')}</span>
          <button 
            onClick={onOpenConsultation}
            className="underline ml-1.5 hover:text-amber-200 font-extrabold cursor-pointer hidden sm:inline"
          >
            {t('banner.claimNow', 'Claim Now →')}
          </button>
        </div>

        {/* ROW 3: Moving Discount Offers Ticker Banner */}
        <DiscountBanner onOpenConsultation={onOpenConsultation} />
      </div>

      {/* Mobile Drawer Menu - Integrated directly into Header stack for exact positioning */}
      <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="bg-[#071A3B]/98 backdrop-blur-2xl border-t border-b border-white/10 overflow-y-auto max-h-[calc(100vh-140px)] lg:hidden shadow-2xl"
            >
              <div className="container-px py-4 flex flex-col gap-3 text-slate-100">
                {/* Mobile Drawer Language Selector */}
                <div className="bg-white/5 border border-white/10 rounded-xl p-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-amber-400" />
                    Language / भाषा:
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setLocale('en')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        locale === 'en'
                          ? 'bg-amber-500 text-slate-950 font-extrabold shadow-sm'
                          : 'bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => setLocale('hi')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        locale === 'hi'
                          ? 'bg-amber-500 text-slate-950 font-extrabold shadow-sm'
                          : 'bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      हिन्दी
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-1 pb-3 border-b border-white/10">
                  {navLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={(e) => handleNavClick(e, link.href)}
                      className="py-2.5 px-3 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 hover:text-amber-400 transition-colors flex items-center justify-between cursor-pointer border border-white/5"
                    >
                      <span>{getNavLabel(link.href, link.label)}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    </a>
                  ))}
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenConsultation();
                    }}
                    className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold py-2.5 text-xs shadow-glow-sun flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sun className="w-4 h-4 fill-current" />
                    <span>{t('nav.bookFreeSiteVisit', 'Book Free Site Visit')}</span>
                  </button>

                  <div className="flex gap-2">
                    <a
                      href={`tel:${companyConfig.phones?.[0] || '9905355016'}`}
                      className="flex-1 rounded-xl bg-white/10 text-white font-medium py-2 text-xs text-center border border-white/10 flex items-center justify-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-amber-400" />
                      <span>{t('nav.callUs', 'Call Us')}</span>
                    </a>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        openWhatsApp();
                      }}
                      className="flex-1 rounded-xl bg-emerald-600 text-white font-medium py-2 text-xs text-center flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5 fill-current" />
                      <span>{t('nav.whatsapp', 'WhatsApp')}</span>
                    </button>
                    <button
                      id="mobile-drawer-admin-btn"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAdmin();
                      }}
                      className={`rounded-xl font-medium px-3 py-2 text-xs border flex items-center justify-center gap-1.5 cursor-pointer relative transition-all ${
                        isAdminLoggedIn
                          ? 'bg-emerald-500/25 text-emerald-300 border-emerald-400/50 shadow-sm'
                          : 'bg-amber-500/20 text-amber-300 border-amber-400/30'
                      }`}
                    >
                      {isAdminLoggedIn ? (
                        <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-amber-300" />
                      )}
                      <span>{isAdminLoggedIn ? t('nav.adminActive', 'Admin Active') : t('nav.adminPortal', 'Admin')}</span>
                      {isAdminLoggedIn && unreadLeadsCount > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[9px] font-black animate-pulse shadow-sm shadow-red-500/50 ml-0.5">
                          {unreadLeadsCount}
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Mobile Drawer Theme Switcher */}
                  <button
                    onClick={toggleTheme}
                    className={`w-full mt-1 rounded-xl py-2.5 px-3 text-xs font-bold border flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      theme === 'light'
                        ? 'bg-amber-100 text-amber-950 border-amber-300 shadow-sm'
                        : 'bg-white/10 text-slate-100 border-white/15'
                    }`}
                  >
                    {theme === 'dark' ? (
                      <>
                        <Sun className="w-4 h-4 text-amber-400" />
                        <span>{t('nav.lightMode', 'Switch to Light Mode')}</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-4 h-4 text-indigo-600" />
                        <span>{t('nav.darkMode', 'Switch to Dark Mode')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

