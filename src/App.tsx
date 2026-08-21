import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import DiscountBanner from './components/DiscountBanner';
import Hero from './components/Hero';
import AboutSection from './components/AboutSection';
import ServicesSection from './components/ServicesSection';
import SubsidySection from './components/SubsidySection';
import Calculator from './components/Calculator';
import PackagesSection from './components/PackagesSection';
import FinanceSection from './components/FinanceSection';
import GallerySection from './components/GallerySection';
import { TestimonialsSection } from './components/TestimonialsSection';
import ProcessSection from './components/ProcessSection';
import FAQSection from './components/FAQSection';
import ContactSection from './components/ContactSection';
import LeadMagnetSection from './components/LeadMagnetSection';
import { SpecialOffersSection } from './components/SpecialOffersSection';
import { SpecialOffersFloatingWidget } from './components/SpecialOffersFloatingWidget';
import Footer from './components/Footer';
import ConsultationModal from './components/ConsultationModal';
import AdminDashboard from './components/AdminDashboard';
import { CareerPortalModal } from './components/CareerPortalModal';
import LeadAlertToast from './components/LeadAlertToast';
import { SiteProvider, useSiteContext } from './context/SiteContext';
import { LocaleProvider } from './context/LocaleContext';

function MainApp() {
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      if (window.location.hash === '#admin' || window.location.search.includes('admin=true')) return true;
      try {
        return localStorage.getItem('og_powers_admin_open_v1') === 'true';
      } catch {
        return false;
      }
    }
    return false;
  });
  const [careerPortalOpen, setCareerPortalOpen] = useState(false);
  const { 
    activeLeadAlert, 
    missedLeadsAlert, 
    dismissLeadAlert, 
    markAllLeadsAsSeen,
    companyConfig, 
    adminAlertSettings, 
    isAdminLoggedIn 
  } = useSiteContext();

  const handleSetAdminOpen = (open: boolean) => {
    setAdminOpen(open);
    try {
      localStorage.setItem('og_powers_admin_open_v1', open ? 'true' : 'false');
    } catch {}
  };

  useEffect(() => {
    // Check if URL contains #careers or ?careers=true
    if (window.location.hash === '#careers' || window.location.search.includes('careers=true')) {
      setCareerPortalOpen(true);
    }
    if (window.location.hash === '#admin' || window.location.search.includes('admin=true')) {
      handleSetAdminOpen(true);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#030919] text-slate-100 font-body antialiased selection:bg-amber-500/30 selection:text-amber-200 relative overflow-x-hidden">
      {/* Background Solar Ambience Glow Layers */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Subtle Photovoltaic Solar Grid Matrix */}
        <div className="absolute inset-0 bg-solar-grid opacity-40" />
        {/* Amber Solar Radiance Flare (Top Right) */}
        <div className="absolute -top-32 -right-32 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[140px]" />
        {/* Silicon Cyan Energy Glow (Mid Left) */}
        <div className="absolute top-1/3 -left-32 w-[500px] h-[500px] bg-sky-500/10 rounded-full blur-[120px]" />
        {/* Eco Green Clean Energy Glow (Bottom Right) */}
        <div className="absolute bottom-1/4 -right-32 w-[450px] h-[450px] bg-emerald-500/10 rounded-full blur-[130px]" />
      </div>

      {/* Real-Time Consultation Alert Notification Toast & WhatsApp Dispatcher (Authenticated Admin Device Only) */}
      {isAdminLoggedIn && (activeLeadAlert || (missedLeadsAlert && missedLeadsAlert.length > 0)) && (
        <LeadAlertToast
          lead={activeLeadAlert}
          missedLeads={missedLeadsAlert}
          companyConfig={companyConfig}
          adminWhatsAppNumber={adminAlertSettings?.adminWhatsAppNumber}
          onDismiss={dismissLeadAlert}
          onMarkAllAsSeen={markAllLeadsAsSeen}
          onOpenAdminLeads={() => handleSetAdminOpen(true)}
        />
      )}

      {/* Top Navbar with Integrated Vendor Notice & Moving Offers Banner */}
      <Navbar
        onOpenConsultation={() => setConsultationOpen(true)}
        onOpenAdmin={() => handleSetAdminOpen(true)}
      />

      {/* Main Page Sections */}
      <main className="relative z-10">
        <Hero onOpenConsultation={() => setConsultationOpen(true)} />
        <AboutSection />
        <ServicesSection onOpenConsultation={() => setConsultationOpen(true)} />
        <SubsidySection onOpenConsultation={() => setConsultationOpen(true)} />
        <SpecialOffersSection />
        <LeadMagnetSection />
        <Calculator onOpenConsultation={() => setConsultationOpen(true)} />
        <PackagesSection onOpenConsultation={() => setConsultationOpen(true)} />
        <FinanceSection onOpenConsultation={() => setConsultationOpen(true)} />
        <GallerySection onOpenConsultation={() => setConsultationOpen(true)} />
        <TestimonialsSection />
        <ProcessSection onOpenConsultation={() => setConsultationOpen(true)} />
        <FAQSection />
        <ContactSection />
      </main>

      {/* Footer (Contains Exclusive Careers Portal Link) */}
      <Footer onOpenCareers={() => setCareerPortalOpen(true)} />

      {/* Consultation Popup Modal */}
      <ConsultationModal
        isOpen={consultationOpen}
        onClose={() => setConsultationOpen(false)}
      />

      {/* Career Portal Modal (Candidate Application & Tracking) */}
      <CareerPortalModal
        isOpen={careerPortalOpen}
        onClose={() => setCareerPortalOpen(false)}
      />

      {/* Floating Special Offers Popup Badge */}
      <SpecialOffersFloatingWidget />

      {/* Admin Dashboard Popup */}
      <AdminDashboard
        isOpen={adminOpen}
        onClose={() => handleSetAdminOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <LocaleProvider>
        <MainApp />
      </LocaleProvider>
    </SiteProvider>
  );
}


