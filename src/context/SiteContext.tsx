import React, { createContext, useContext, useState, useEffect, useRef, useMemo } from 'react';
import { 
  CompanyConfig, 
  GalleryItem, 
  SolarPackage, 
  ServiceItem, 
  FAQItem, 
  TestimonialItem, 
  CustomerRequest, 
  DiscountOffer, 
  LeadMagnet, 
  ShowcaseOffer, 
  AutoEmailSettings, 
  AdminAlertSettings, 
  JobPosting, 
  JobApplication,
  Employee,
  EmployeeExitConcern,
  OfferLetterData,
  CandidateOnboardingData,
  RelievingLetterData,
  CandidateHRMessage,
  ApplicationStatus,
  DatabaseType,
  EnvironmentType,
  DatabaseStatus,
  DatabaseConfigInfo,
  WelcomePackTemplate,
  KilowattPackItem,
  WelcomePackDispatchLog
} from '../types';
import { companyConfig as initialCompanyConfig, galleryItems as initialGalleryItems, solarPackages as initialSolarPackages, servicesList as initialServicesList, faqList as initialFaqList, testimonials as initialTestimonials, initialDiscountOffers, initialLeadMagnets, initialShowcaseOffers, initialJobPostings, initialJobApplications, initialEmployees, initialWelcomePackTemplate } from '../data/siteData';
import { safeSetLocalStorage, safeGetLocalStorage, compressImage, getIDBItem } from '../utils/storageUtils';
import { 
  playNotificationChime, 
  triggerBrowserNotification, 
  triggerBatchBrowserNotification,
  requestNotificationPermission, 
  formatLeadWhatsAppMessage, 
  formatBatchLeadsWhatsAppMessage,
  openWhatsAppLead,
  formatWelcomePackWhatsAppMessage 
} from '../utils/notificationSound';

interface AdminCredentials {
  username: string;
  passwordHash: string;
}

const initialCustomerRequests: CustomerRequest[] = [
  {
    id: 'req-100',
    createdAt: new Date(Date.now() - 3600000 * 720).toISOString(),
    name: 'Rajesh Kumar Sharma',
    phone: '9835123456',
    email: 'rajesh.sharma.gaya@gmail.com',
    address: 'Gaya - Bodhgaya Rd, Gaya, Bihar',
    monthlyBill: '₹ 4,200 / month',
    capacity: '5 kW On-Grid Rooftop System',
    message: 'Completed PM Surya Ghar Rooftop Solar plant. ₹78,000 subsidy credited via DBT.',
    status: 'completed',
    source: 'Contact Form',
    adminNotes: 'Installation completed & net meter commissioned by SBPDCL. Client highly satisfied.'
  },
  {
    id: 'req-99',
    createdAt: new Date(Date.now() - 3600000 * 600).toISOString(),
    name: 'Manoj Prasad Choudhary',
    phone: '9431876543',
    email: 'manoj.atta.mill@gmail.com',
    address: 'Bypass Road, Nawada, Bihar',
    monthlyBill: '₹ 32,000 / month',
    capacity: '25 kW Heavy-Duty Chakki Atta Mill Solar Drive',
    message: 'Flour mill solar drive installation completed. 3-phase heavy duty VFD running 30 HP motor.',
    status: 'completed',
    source: 'Direct Visit',
    adminNotes: 'Atta Mill solar drive commissioned. Zero commercial bill reported.'
  },
  {
    id: 'req-98',
    createdAt: new Date(Date.now() - 3600000 * 500).toISOString(),
    name: 'Dr. Ananya Mishra',
    phone: '9934112233',
    email: 'ananya.mishra.gaya@gmail.com',
    address: 'Civil Lines, Gaya, Bihar',
    monthlyBill: '₹ 3,800 / month',
    capacity: '3 kW Residential Solar Plant',
    message: 'PM Surya Ghar 3 kW system with Loom Solar mono-perc modules and PNB loan.',
    status: 'completed',
    source: 'Website',
    adminNotes: 'Commissioned successfully. Net zero monthly power bill.'
  },
  {
    id: 'req-97',
    createdAt: new Date(Date.now() - 3600000 * 400).toISOString(),
    name: 'Er. Amit Kumar Singh',
    phone: '9123456789',
    email: 'amit.singh.muz@gmail.com',
    address: 'Brahmapura, Muzaffarpur, Bihar',
    monthlyBill: '₹ 5,100 / month',
    capacity: '5 kW PM Surya Ghar Rooftop',
    message: 'Bifacial solar array installed on residential rooftop in Muzaffarpur.',
    status: 'completed',
    source: 'Website Form',
    adminNotes: 'NBPDCL inspection passed. DBT subsidy released.'
  },
  {
    id: 'req-101',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    name: 'Rajesh Sharma',
    phone: '9431208910',
    email: 'rajesh.sharma.atta@gmail.com',
    address: 'Bypass Road, Gaya, Bihar',
    monthlyBill: '₹ 22,000 / month',
    capacity: '25 kW (Chakki Atta Mill 3-Phase Solar)',
    message: 'We run a 30 HP Flour Mill. Need 3-phase Solar VFD drive installation with net metering setup.',
    status: 'new',
    source: 'Contact Form',
    adminNotes: 'High priority lead for Chakki Atta Mill VFD drive. Callback required today.'
  },
  {
    id: 'req-102',
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    name: 'Anil Kumar Verma',
    phone: '9835012345',
    email: 'anil.verma.patna@gmail.com',
    address: 'Kankarbagh, Patna, Bihar',
    monthlyBill: '₹ 4,500 / month',
    capacity: '3 kW Rooftop Solar (PM Surya Ghar Subsidy)',
    message: 'Interested in PM Surya Ghar ₹78,000 Govt subsidy. Please inspect rooftop area.',
    status: 'site_visit_scheduled',
    callbackDate: '2026-08-14',
    source: 'Site Visit Modal',
    adminNotes: 'Site engineer scheduled for survey on Friday 10 AM.'
  },
  {
    id: 'req-103',
    createdAt: new Date(Date.now() - 3600000 * 42).toISOString(),
    name: 'Sunita Devi',
    phone: '8709123456',
    email: 'sunita.devi.dhn@gmail.com',
    address: 'Main Road, Dhanbad, Jharkhand',
    monthlyBill: '₹ 7,800 / month',
    capacity: '5 kW On-Grid Solar System',
    message: 'Rooftop space available ~500 sq ft. Want quotation for 5 kW Tata Power Solar panels.',
    status: 'quote_sent',
    source: 'Solar Calculator',
    adminNotes: 'Quotation sent on WhatsApp & Email. Awaiting bank loan paperwork verification.'
  },
  {
    id: 'req-104',
    createdAt: new Date(Date.now() - 3600000 * 96).toISOString(),
    name: 'Dr. S. K. Roy',
    phone: '9934098765',
    email: 'skroy.clinic@gmail.com',
    address: 'Medical College Road, Muzaffarpur, Bihar',
    monthlyBill: '₹ 38,000 / month',
    capacity: '15 kW Commercial Solar Plant',
    message: 'For Private Nursing Home. Need grid-tied solar system with net-metering discom approval from NBPDCL.',
    status: 'contacted',
    source: 'Contact Form',
    adminNotes: 'Spoke on phone. Customer requested DISCOM net metering details.'
  }
];

interface SiteContextType {
  companyConfig: CompanyConfig;
  updateCompanyConfig: (config: Partial<CompanyConfig>) => void;
  
  galleryItems: GalleryItem[];
  addGalleryItem: (item: Omit<GalleryItem, 'id'>) => void;
  updateGalleryItem: (id: number | string, updatedItem: Partial<GalleryItem>) => void;
  deleteGalleryItem: (id: number | string) => void;

  solarPackages: SolarPackage[];
  updateSolarPackage: (index: number, pkg: SolarPackage) => void;
  addSolarPackage: (pkg: SolarPackage) => void;
  deleteSolarPackage: (index: number) => void;

  servicesList: ServiceItem[];
  updateService: (id: string, service: Partial<ServiceItem>) => void;
  addService: (service: ServiceItem) => void;
  deleteService: (id: string) => void;

  // Discount Offers Management
  discountOffers: DiscountOffer[];
  addDiscountOffer: (offer: Omit<DiscountOffer, 'id'>) => void;
  updateDiscountOffer: (id: string, offer: Partial<DiscountOffer>) => void;
  deleteDiscountOffer: (id: string) => void;
  toggleDiscountOfferActive: (id: string) => void;

  // Lead Magnets Management
  leadMagnets: LeadMagnet[];
  addLeadMagnet: (magnet: Omit<LeadMagnet, 'id'>) => Promise<void>;
  updateLeadMagnet: (id: string, updated: Partial<LeadMagnet>) => Promise<void>;
  deleteLeadMagnet: (id: string) => void;
  toggleLeadMagnetActive: (id: string) => void;

  // Special Offers & Successful Installations Showcase
  showcaseOffers: ShowcaseOffer[];
  isSpecialOffersSectionEnabled: boolean;
  setIsSpecialOffersSectionEnabled: (enabled: boolean) => void;
  showcaseDisplayMode: 'both' | 'offers_only' | 'installations_only';
  setShowcaseDisplayMode: (mode: 'both' | 'offers_only' | 'installations_only') => void;
  addShowcaseOffer: (offer: Omit<ShowcaseOffer, 'id'>) => Promise<void>;
  updateShowcaseOffer: (id: string, updated: Partial<ShowcaseOffer>) => Promise<void>;
  deleteShowcaseOffer: (id: string) => void;
  toggleShowcaseOfferActive: (id: string) => void;

  // Customer Testimonials & Verified Client Feedback Management
  testimonials: TestimonialItem[];
  addTestimonial: (item: Omit<TestimonialItem, 'id'>) => Promise<TestimonialItem>;
  updateTestimonial: (id: number | string, updated: Partial<TestimonialItem>) => void;
  deleteTestimonial: (id: number | string) => void;
  toggleTestimonialVisibility: (id: number | string) => void;
  replyToTestimonial: (id: number | string, reply: string, repliedBy?: string) => void;
  verifyCustomerForReview: (identifier: string) => { 
    success: boolean; 
    authorized: boolean; 
    customer?: { name: string; capacity?: string; address?: string; leadId: string }; 
    message?: string; 
    status?: string;
    isPending?: boolean;
  };
  submitCustomerReview: (data: { 
    identifier: string; 
    rating: number; 
    quote: string; 
    hindiQuote?: string; 
    savings?: string; 
    name?: string; 
    district?: string; 
    location?: string; 
    capacity?: string; 
    systemType?: string;
  }) => Promise<{ success: boolean; message: string; testimonial?: TestimonialItem }>;

  // Customer Requests / Leads Auto-Collection
  customerRequests: CustomerRequest[];
  addCustomerRequest: (req: Omit<CustomerRequest, 'id' | 'createdAt' | 'status'> & Partial<CustomerRequest>) => CustomerRequest;
  updateCustomerRequest: (id: string, updated: Partial<CustomerRequest>) => void;
  deleteCustomerRequest: (id: string) => void;
  exportRequestsCSV: () => void;
  exportRequestsJSON: () => void;

  // Automated Thank You Email Feature
  autoThankYouEmailSettings: AutoEmailSettings;
  updateAutoThankYouEmailSettings: (settings: Partial<AutoEmailSettings>) => void;
  sendManualThankYouEmail: (leadId: string, customEmail?: string) => Promise<{ success: boolean; message: string }>;

  // Real-Time Browser Notification, Sound Alert & WhatsApp Dispatch System
  adminAlertSettings: AdminAlertSettings;
  updateAdminAlertSettings: (settings: Partial<AdminAlertSettings>) => void;
  activeLeadAlert: CustomerRequest | null;
  missedLeadsAlert: CustomerRequest[];
  unreadLeadsCount: number;
  adminSeenLeadIds: Set<string>;
  markLeadAsSeen: (id: string) => void;
  markAllLeadsAsSeen: () => void;
  checkAndNotifyMissedLeads: (leads?: CustomerRequest[]) => void;
  dismissLeadAlert: () => void;
  triggerLeadAlert: (lead: CustomerRequest, forceAdminAlert?: boolean) => void;
  triggerWhatsAppLeadAlert: (lead: CustomerRequest, recipientPhone?: string) => void;
  requestPushNotificationPermission: () => Promise<NotificationPermission>;

  // Admin Authentication
  isAdminLoggedIn: boolean;
  loginAdmin: (username: string, pass: string) => boolean;
  logoutAdmin: () => void;
  adminCredentials: AdminCredentials;
  updateAdminCredentials: (username: string, pass: string) => void;
  updateAdminPassword: (newPass: string) => void;
  resetAdminCredentials: () => void;

  // Owner Recovery Emails
  ownerEmails: string[];
  addOwnerEmail: (email: string) => { success: boolean; error?: string };
  deleteOwnerEmail: (email: string) => { success: boolean; error?: string };

  // Server Synchronization state & trigger
  isServerSynced: boolean;
  isLiveConnected: boolean;
  syncWithServer: () => Promise<void>;

  // Theme Mode Management
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  setTheme: (theme: 'dark' | 'light') => void;

  // Careers & Recruitment Management
  isCareersSectionEnabled: boolean;
  setIsCareersSectionEnabled: (enabled: boolean) => void;
  toggleCareersSection: () => void;
  jobPostings: JobPosting[];
  addJobPosting: (posting: Omit<JobPosting, 'id' | 'postedDate'>) => Promise<JobPosting>;
  updateJobPosting: (id: string, updated: Partial<JobPosting>) => Promise<void>;
  deleteJobPosting: (id: string) => Promise<void>;
  toggleJobPostingActive: (id: string) => Promise<void>;

  jobApplications: JobApplication[];
  applyForJob: (application: Omit<JobApplication, 'id' | 'appliedAt' | 'status'> & Partial<JobApplication>) => Promise<{ success: boolean; message: string; application?: JobApplication }>;
  updateJobApplicationStatus: (id: string, status: JobApplication['status'], extra?: { interviewDate?: string; interviewMode?: JobApplication['interviewMode']; interviewNotes?: string; adminNotes?: string; customEmailMessage?: string; triggerEmail?: boolean }) => Promise<{ success: boolean; message: string }>;
  sendCustomCandidateEmail: (applicationId: string, customSubject: string, customMessage: string, includeJobDetails?: boolean) => Promise<{ success: boolean; message: string }>;
  deleteJobApplication: (id: string) => Promise<void>;
  exportApplicationsCSV: () => void;
  exportApplicationsJSON: () => void;

  // Candidate Onboarding, Offer Letter, Doc Verification, HR Messaging & Relieving
  issueOfferLetter: (params: {
    applicationId: string;
    designation?: string;
    department?: string;
    workLocation?: string;
    joiningDate: string;
    acceptanceDeadline: string;
    monthlyInHandSalary: string;
    annualCtc?: string;
    salaryNotice?: string;
    probationPeriod?: string;
    reportingManager?: string;
    workingHours?: string;
    termsAndConditions?: string[];
    sendEmail?: boolean;
  }) => Promise<{ success: boolean; message: string; offerLetter?: OfferLetterData; application?: JobApplication }>;

  lookupOfferLetter: (identifier: string) => Promise<{ success: boolean; application?: JobApplication; error?: string }>;

  respondToOfferLetter: (params: {
    applicationId: string;
    offerId: string;
    response: 'accept' | 'reject';
    rejectionReason?: string;
    candidateDigitalSignature?: string;
    candidateRemarks?: string;
  }) => Promise<{ success: boolean; message: string; application?: JobApplication }>;

  submitCandidateOnboarding: (params: {
    applicationId: string;
    personalDetails?: any;
    bankDetails: any;
    identification: any;
    qualification?: any;
    previousExperience?: any;
    documents: any[];
    candidateSignatureName?: string;
  }) => Promise<{ success: boolean; message: string; application?: JobApplication }>;

  verifyOnboardingDocument: (params: {
    applicationId: string;
    docId?: string;
    status: 'verified' | 'needs_correction' | 'rejected';
    notes?: string;
    isBankVerification?: boolean;
  }) => Promise<{ success: boolean; message: string; application?: JobApplication }>;

  verifyAllCandidateDocuments: (params: {
    applicationId: string;
    markAsActiveEmployee?: boolean;
  }) => Promise<{ success: boolean; message: string; application?: JobApplication; employee?: Employee }>;

  sendCandidateHRMessage: (params: {
    applicationId?: string;
    employeeId?: string;
    sender: 'candidate' | 'hr_admin';
    senderName?: string;
    message: string;
  }) => Promise<{ success: boolean; message: string; hrMessage?: CandidateHRMessage; messages?: CandidateHRMessage[] }>;

  fetchChatMessages: (identifier: string) => Promise<{ success: boolean; messages: CandidateHRMessage[]; candidateName?: string; jobTitle?: string; applicationId?: string; employeeId?: string; message?: string }>;

  issueRelievingLetter: (params: {
    applicationId: string;
    employeeName?: string;
    designation?: string;
    department?: string;
    joiningDate?: string;
    lastWorkingDate: string;
    conductAndPerformance?: string;
    reasonForExit?: string;
    authorizedSignatory?: string;
    signatoryDesignation?: string;
    sendEmail?: boolean;
  }) => Promise<{ success: boolean; message: string; relievingLetter?: RelievingLetterData; application?: JobApplication }>;

  // Employee Management & Exit Clearance System
  employees: Employee[];
  addEmployee: (emp: Omit<Employee, 'id' | 'createdAt'> & Partial<Employee>) => Promise<{ success: boolean; message: string; employee?: Employee }>;
  updateEmployee: (id: string, updated: Partial<Employee>) => Promise<{ success: boolean; message: string; employee?: Employee }>;
  deleteEmployee: (id: string) => Promise<{ success: boolean; message: string }>;
  initiateEmployeeExit: (params: {
    employeeId: string;
    reasonForExit: string;
    lastWorkingDate: string;
    handoverItems?: string[];
    termsAndConditions?: string[];
    initiatedBy?: string;
  }) => Promise<{ success: boolean; message: string; employee?: Employee; exitConcern?: EmployeeExitConcern }>;
  acknowledgeEmployeeExit: (params: {
    identifier: string;
    candidateDigitalSignature: string;
    candidateRemarks?: string;
  }) => Promise<{ success: boolean; message: string; employee?: Employee; exitConcern?: EmployeeExitConcern }>;
  verifyAndMarkExEmployee: (params: {
    employeeId: string;
    adminClearanceNotes?: string;
    clearedBy?: string;
    conductAndPerformance?: string;
    sendEmail?: boolean;
  }) => Promise<{ success: boolean; message: string; employee?: Employee; relievingLetter?: RelievingLetterData }>;
  resendExitNoticeEmail: (employeeId: string) => Promise<{ success: boolean; message: string }>;
  lookupRelievingCertificate: (identifier: string) => Promise<{ success: boolean; relievingLetter?: RelievingLetterData; employee?: Employee; application?: JobApplication; exitConcern?: EmployeeExitConcern; message?: string }>;

  // Database & Production Cloud Environment Management
  dbStatus: DatabaseStatus | null;
  dbConfig: DatabaseConfigInfo | null;
  fetchDatabaseStatus: () => Promise<void>;
  testDatabaseConnection: (type: DatabaseType, connectionString: string, databaseName?: string) => Promise<{ success: boolean; message: string; latencyMs: number; host?: string }>;
  configureDatabase: (params: {
    type: DatabaseType;
    environment?: EnvironmentType;
    postgresUrl?: string;
    mongodbUri?: string;
    databaseName?: string;
    autoMigrateOnConnect?: boolean;
  }) => Promise<{ success: boolean; message: string; status?: DatabaseStatus }>;
  migrateToDatabase: () => Promise<{ success: boolean; message: string }>;
  pullFromDatabase: () => Promise<{ success: boolean; message: string }>;

  // Solar Welcome Pack (Bilingual Hindi + English)
  welcomePackTemplate: WelcomePackTemplate;
  updateWelcomePackTemplate: (updated: Partial<WelcomePackTemplate>) => Promise<{ success: boolean; message: string }>;
  resetWelcomePackTemplate: () => Promise<{ success: boolean; message: string }>;
  sendWelcomePackEmail: (params: {
    leadId?: string;
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    customerAddress?: string;
    requestedCapacity?: string;
    selectedPackIds?: string[];
    customNote?: string;
  }) => Promise<{ success: boolean; message: string; log?: WelcomePackDispatchLog }>;
  logWelcomePackDispatch: (params: {
    leadId?: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    channel: 'whatsapp' | 'email' | 'both';
    selectedPackIds?: string[];
    status?: 'sent' | 'delivered' | 'failed';
    notes?: string;
  }) => Promise<{ success: boolean; message: string; log?: WelcomePackDispatchLog }>;
  generateWelcomePackWhatsAppText: (params: {
    customerName: string;
    customerAddress?: string;
    requestedCapacity?: string;
    selectedPackIds?: string[];
    customNote?: string;
  }) => string;
  createWelcomePackWhatsAppUrl: (phone: string, text: string) => string;

  // Reset Data to Defaults
  resetToDefaults: () => void;
}

const STORAGE_KEY_COMPANY = 'og_powers_company_config_v1';
const STORAGE_KEY_WELCOME_PACK = 'og_powers_welcome_pack_template_v1';
const STORAGE_KEY_GALLERY = 'og_powers_gallery_items_v1';
const STORAGE_KEY_PACKAGES = 'og_powers_packages_v1';
const STORAGE_KEY_SERVICES = 'og_powers_services_v1';
const STORAGE_KEY_OFFERS = 'og_powers_discount_offers_v1';
const STORAGE_KEY_MAGNETS = 'og_powers_lead_magnets_v1';
const STORAGE_KEY_EMPLOYEES = 'og_powers_employees_v1';
const STORAGE_KEY_SHOWCASE_OFFERS = 'og_powers_showcase_offers_v1';
const STORAGE_KEY_SHOWCASE_ENABLED = 'og_powers_showcase_enabled_v1';
const STORAGE_KEY_SHOWCASE_MODE = 'og_powers_showcase_mode_v1';
const STORAGE_KEY_CAREERS_ENABLED = 'og_powers_careers_enabled_v1';
const STORAGE_KEY_TESTIMONIALS = 'og_powers_testimonials_v1';
const STORAGE_KEY_REQUESTS = 'og_powers_requests_v1';
const STORAGE_KEY_JOB_POSTINGS = 'og_powers_job_postings_v1';
const STORAGE_KEY_JOB_APPLICATIONS = 'og_powers_job_applications_v1';
const STORAGE_KEY_ADMIN_AUTH = 'og_powers_admin_auth_v1';
const STORAGE_KEY_OWNER_EMAILS = 'og_powers_owner_emails_v1';
const STORAGE_KEY_SESSION = 'og_powers_admin_session_v1';
const STORAGE_KEY_THEME = 'og_powers_theme_v1';
const STORAGE_KEY_AUTO_EMAIL = 'og_powers_auto_thankyou_email_v1';
const STORAGE_KEY_ADMIN_ALERTS = 'og_powers_admin_alerts_v1';
const STORAGE_KEY_SEEN_LEADS = 'og_powers_admin_seen_leads_v2';

const defaultAutoEmailSettings: AutoEmailSettings = {
  enabled: true,
  subject: "Solar Consultation Confirmed — Thank You from O.G. Powers (INDIA) Pvt. Ltd.",
  customMessage: "Thank you for scheduling your solar consultation with O.G. Powers. Our certified solar engineering team has received your details and is preparing your rooftop solar feasibility assessment.",
  includeSubsidyGuide: true,
  includeContactDetails: true
};

const defaultAdminAlertSettings: AdminAlertSettings = {
  browserNotificationsEnabled: true,
  soundAlertsEnabled: true,
  whatsappAlertsEnabled: true,
  adminWhatsAppNumber: '919905355016',
  autoOpenWhatsAppOnSubmission: false
};

const SiteContext = createContext<SiteContextType | undefined>(undefined);

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [companyConfig, setCompanyConfig] = useState<CompanyConfig>(() => {
    const saved = safeGetLocalStorage<CompanyConfig>(STORAGE_KEY_COMPANY, initialCompanyConfig);
    return {
      ...initialCompanyConfig,
      ...saved,
      phones: Array.isArray(saved?.phones) && saved.phones.length > 0 ? saved.phones : initialCompanyConfig.phones
    };
  });

  const [welcomePackTemplate, setWelcomePackTemplate] = useState<WelcomePackTemplate>(() => {
    return safeGetLocalStorage(STORAGE_KEY_WELCOME_PACK, initialWelcomePackTemplate);
  });

  const [autoThankYouEmailSettings, setAutoThankYouEmailSettings] = useState<AutoEmailSettings>(() => {
    return safeGetLocalStorage(STORAGE_KEY_AUTO_EMAIL, defaultAutoEmailSettings);
  });

  const [adminAlertSettings, setAdminAlertSettings] = useState<AdminAlertSettings>(() => {
    return safeGetLocalStorage(STORAGE_KEY_ADMIN_ALERTS, defaultAdminAlertSettings);
  });

  const [activeLeadAlert, setActiveLeadAlert] = useState<CustomerRequest | null>(null);
  const [missedLeadsAlert, setMissedLeadsAlert] = useState<CustomerRequest[]>([]);
  const knownLeadIdsRef = useRef<Set<string>>(new Set());

  // Set of lead IDs that the logged-in administrator has acknowledged/seen
  const [adminSeenLeadIds, setAdminSeenLeadIds] = useState<Set<string>>(() => {
    const saved = safeGetLocalStorage<string[]>(STORAGE_KEY_SEEN_LEADS, []);
    return new Set<string>(Array.isArray(saved) ? saved : []);
  });
  const adminSeenLeadIdsRef = useRef<Set<string>>(adminSeenLeadIds);

  useEffect(() => {
    adminSeenLeadIdsRef.current = adminSeenLeadIds;
  }, [adminSeenLeadIds]);

  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(() => {
    return safeGetLocalStorage(STORAGE_KEY_GALLERY, initialGalleryItems);
  });

  const [solarPackages, setSolarPackages] = useState<SolarPackage[]>(() => {
    return safeGetLocalStorage(STORAGE_KEY_PACKAGES, initialSolarPackages);
  });

  const [servicesList, setServicesList] = useState<ServiceItem[]>(() => {
    return safeGetLocalStorage(STORAGE_KEY_SERVICES, initialServicesList);
  });

  const [discountOffers, setDiscountOffers] = useState<DiscountOffer[]>(() => {
    return safeGetLocalStorage(STORAGE_KEY_OFFERS, initialDiscountOffers);
  });

  const [leadMagnets, setLeadMagnets] = useState<LeadMagnet[]>(() => {
    return safeGetLocalStorage(STORAGE_KEY_MAGNETS, initialLeadMagnets);
  });

  const [showcaseOffers, setShowcaseOffers] = useState<ShowcaseOffer[]>(() => {
    return safeGetLocalStorage(STORAGE_KEY_SHOWCASE_OFFERS, initialShowcaseOffers);
  });

  const [isSpecialOffersSectionEnabled, setIsSpecialOffersSectionEnabledState] = useState<boolean>(() => {
    return safeGetLocalStorage<string>(STORAGE_KEY_SHOWCASE_ENABLED, 'true') === 'true';
  });

  const [isCareersSectionEnabled, setIsCareersSectionEnabledState] = useState<boolean>(() => {
    const saved = safeGetLocalStorage<string>(STORAGE_KEY_CAREERS_ENABLED, 'true');
    return saved === 'true';
  });

  const [showcaseDisplayMode, setShowcaseDisplayModeState] = useState<'both' | 'offers_only' | 'installations_only'>(() => {
    const saved = safeGetLocalStorage<string>(STORAGE_KEY_SHOWCASE_MODE, 'both');
    return (saved === 'offers_only' || saved === 'installations_only' || saved === 'both') ? saved : 'both';
  });

  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(() => {
    return safeGetLocalStorage(STORAGE_KEY_TESTIMONIALS, initialTestimonials);
  });

  const [customerRequests, setCustomerRequests] = useState<CustomerRequest[]>(() => {
    return safeGetLocalStorage(STORAGE_KEY_REQUESTS, initialCustomerRequests);
  });

  const [jobPostings, setJobPostings] = useState<JobPosting[]>(() => {
    return safeGetLocalStorage(STORAGE_KEY_JOB_POSTINGS, initialJobPostings);
  });

  const [jobApplications, setJobApplications] = useState<JobApplication[]>(() => {
    return safeGetLocalStorage(STORAGE_KEY_JOB_APPLICATIONS, initialJobApplications);
  });

  const [employees, setEmployees] = useState<Employee[]>(() => {
    return safeGetLocalStorage(STORAGE_KEY_EMPLOYEES, initialEmployees);
  });

  const [adminCredentials, setAdminCredentials] = useState<AdminCredentials>(() => {
    return safeGetLocalStorage(STORAGE_KEY_ADMIN_AUTH, { username: 'admin', passwordHash: 'admin' });
  });

  const [ownerEmails, setOwnerEmails] = useState<string[]>(() => {
    return safeGetLocalStorage<string[]>(STORAGE_KEY_OWNER_EMAILS, [
      'praveen.kumar.redmi2018@gmail.com',
      'ogpowers.solar@gmail.com'
    ]);
  });

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return safeGetLocalStorage<string>(STORAGE_KEY_SESSION, 'false') === 'true';
  });
  const isAdminLoggedInRef = useRef<boolean>(isAdminLoggedIn);

  const unreadLeadsCount = useMemo(() => {
    return customerRequests.filter(r => !adminSeenLeadIds.has(r.id) && r.status === 'new').length;
  }, [customerRequests, adminSeenLeadIds]);

  // Check for any consultation requests received while the administrator was away/logged out
  const checkAndNotifyMissedLeads = (leadsList?: CustomerRequest[]) => {
    if (!isAdminLoggedInRef.current) return;
    const source = leadsList || customerRequests;
    if (!Array.isArray(source) || source.length === 0) return;

    // Filter out leads already seen or marked completed/archived
    const unseen = source.filter(r => 
      !adminSeenLeadIdsRef.current.has(r.id) && 
      r.status !== 'completed' && 
      r.status !== 'archived'
    );

    if (unseen.length > 0) {
      setMissedLeadsAlert(unseen);
      setActiveLeadAlert(unseen[0]);

      // 1. Audio chime alert
      if (adminAlertSettings.soundAlertsEnabled) {
        playNotificationChime();
      }

      // 2. Native web browser notification
      if (adminAlertSettings.browserNotificationsEnabled) {
        triggerBatchBrowserNotification(unseen);
      }

      // 3. Automated WhatsApp dispatch if configured
      if (adminAlertSettings.whatsappAlertsEnabled && adminAlertSettings.autoOpenWhatsAppOnSubmission) {
        const recipient = adminAlertSettings.adminWhatsAppNumber || companyConfig.whatsappNumber || '917070707481';
        const msg = unseen.length === 1 
          ? formatLeadWhatsAppMessage(unseen[0], companyConfig.legalName)
          : formatBatchLeadsWhatsAppMessage(unseen, companyConfig.legalName);
        openWhatsAppLead(recipient, msg, '_blank');
      }
    }
  };

  const markLeadAsSeen = (leadId: string) => {
    setAdminSeenLeadIds(prev => {
      const next = new Set(prev);
      next.add(leadId);
      safeSetLocalStorage(STORAGE_KEY_SEEN_LEADS, Array.from(next));
      adminSeenLeadIdsRef.current = next;
      return next;
    });
    setMissedLeadsAlert(prev => prev.filter(l => l.id !== leadId));
  };

  const markAllLeadsAsSeen = () => {
    setAdminSeenLeadIds(prev => {
      const next = new Set(prev);
      customerRequests.forEach(r => next.add(r.id));
      safeSetLocalStorage(STORAGE_KEY_SEEN_LEADS, Array.from(next));
      adminSeenLeadIdsRef.current = next;
      return next;
    });
    setMissedLeadsAlert([]);
    setActiveLeadAlert(null);
  };

  useEffect(() => {
    isAdminLoggedInRef.current = isAdminLoggedIn;
    safeSetLocalStorage(STORAGE_KEY_SESSION, isAdminLoggedIn ? 'true' : 'false');
    if (!isAdminLoggedIn) {
      setActiveLeadAlert(null);
      setMissedLeadsAlert([]);
    } else {
      // Check for any unseen/missed leads upon initial load with active session
      checkAndNotifyMissedLeads(customerRequests);
    }
  }, [isAdminLoggedIn]);

  const [isServerSynced, setIsServerSynced] = useState<boolean>(false);
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(false);
  const [dbStatus, setDbStatus] = useState<DatabaseStatus | null>(null);
  const [dbConfig, setDbConfig] = useState<DatabaseConfigInfo | null>(null);

  const fetchDatabaseStatus = async () => {
    try {
      const res = await fetch('/api/admin/database/status');
      const data = await res.json();
      if (data.success) {
        setDbStatus(data.status);
        setDbConfig(data.config);
      }
    } catch (err) {
      console.warn('Could not fetch database status:', err);
    }
  };

  const testDatabaseConnection = async (type: DatabaseType, connectionString: string, databaseName?: string) => {
    try {
      const res = await fetch('/api/admin/database/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, connectionString, databaseName })
      });
      return await res.json();
    } catch (err: any) {
      return { success: false, message: err.message || 'Failed to test database connection.', latencyMs: 0 };
    }
  };

  const configureDatabase = async (params: {
    type: DatabaseType;
    environment?: EnvironmentType;
    postgresUrl?: string;
    mongodbUri?: string;
    databaseName?: string;
    autoMigrateOnConnect?: boolean;
  }): Promise<{ success: boolean; message: string; status?: DatabaseStatus }> => {
    try {
      const res = await fetch('/api/admin/database/configure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      const data = await res.json();
      if (data.success && data.status) {
        setDbStatus(data.status);
        if (data.siteStore) {
          applyServerSnapshot(data.siteStore);
        }
      }
      return { success: data.success, message: data.message || 'Database configured.', status: data.status };
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while configuring database.' };
    }
  };

  const migrateToDatabase = async (): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await fetch('/api/admin/database/migrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      await fetchDatabaseStatus();
      return { success: data.success, message: data.message || 'Migration completed.' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Migration network error.' };
    }
  };

  const pullFromDatabase = async (): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await fetch('/api/admin/database/pull', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      await fetchDatabaseStatus();
      return { success: data.success, message: data.message || 'Data pulled from database.' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Pull network error.' };
    }
  };

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = safeGetLocalStorage<string>(STORAGE_KEY_THEME, 'dark');
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  });

  // Helper to persist updates to the cloud server and broadcast to all devices
  const pushUpdateToServer = (payload: Record<string, any>) => {
    fetch('/api/site-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(err => console.warn('Failed to sync update to server:', err));
  };

  // Synchronize server snapshot into local state
  const applyServerSnapshot = (d: any) => {
    if (!d) return;
    if (Array.isArray(d.ownerEmails) && d.ownerEmails.length > 0) {
      setOwnerEmails(d.ownerEmails);
      safeSetLocalStorage(STORAGE_KEY_OWNER_EMAILS, d.ownerEmails);
    }
    if (d.adminCredentials && d.adminCredentials.username) {
      setAdminCredentials(d.adminCredentials);
      safeSetLocalStorage(STORAGE_KEY_ADMIN_AUTH, d.adminCredentials);
    }
    if (d.companyConfig) {
      setCompanyConfig(prev => {
        const merged: CompanyConfig = {
          ...initialCompanyConfig,
          ...prev,
          ...d.companyConfig,
          phones: Array.isArray(d.companyConfig.phones) && d.companyConfig.phones.length > 0
            ? d.companyConfig.phones
            : (Array.isArray(prev?.phones) && prev.phones.length > 0 ? prev.phones : initialCompanyConfig.phones)
        };
        safeSetLocalStorage(STORAGE_KEY_COMPANY, merged);
        return merged;
      });
    }
    if (Array.isArray(d.galleryItems)) {
      setGalleryItems(d.galleryItems);
      safeSetLocalStorage(STORAGE_KEY_GALLERY, d.galleryItems);
    }
    if (Array.isArray(d.solarPackages)) {
      setSolarPackages(d.solarPackages);
      safeSetLocalStorage(STORAGE_KEY_PACKAGES, d.solarPackages);
    }
    if (Array.isArray(d.servicesList)) {
      setServicesList(d.servicesList);
      safeSetLocalStorage(STORAGE_KEY_SERVICES, d.servicesList);
    }
    if (Array.isArray(d.discountOffers)) {
      setDiscountOffers(d.discountOffers);
      safeSetLocalStorage(STORAGE_KEY_OFFERS, d.discountOffers);
    }
    if (Array.isArray(d.leadMagnets)) {
      setLeadMagnets(d.leadMagnets);
      safeSetLocalStorage(STORAGE_KEY_MAGNETS, d.leadMagnets);
    }
    if (Array.isArray(d.showcaseOffers)) {
      setShowcaseOffers(d.showcaseOffers);
      safeSetLocalStorage(STORAGE_KEY_SHOWCASE_OFFERS, d.showcaseOffers);
    }
    if (Array.isArray(d.testimonials)) {
      setTestimonials(d.testimonials);
      safeSetLocalStorage(STORAGE_KEY_TESTIMONIALS, d.testimonials);
    }
    if (typeof d.isSpecialOffersSectionEnabled === 'boolean') {
      setIsSpecialOffersSectionEnabledState(d.isSpecialOffersSectionEnabled);
      safeSetLocalStorage(STORAGE_KEY_SHOWCASE_ENABLED, d.isSpecialOffersSectionEnabled ? 'true' : 'false');
    }
    if (typeof d.isCareersSectionEnabled === 'boolean') {
      setIsCareersSectionEnabledState(d.isCareersSectionEnabled);
      safeSetLocalStorage(STORAGE_KEY_CAREERS_ENABLED, d.isCareersSectionEnabled ? 'true' : 'false');
    } else if (d.companyConfig && typeof d.companyConfig.isCareerSectionEnabled === 'boolean') {
      setIsCareersSectionEnabledState(d.companyConfig.isCareerSectionEnabled);
      safeSetLocalStorage(STORAGE_KEY_CAREERS_ENABLED, d.companyConfig.isCareerSectionEnabled ? 'true' : 'false');
    }
    if (d.showcaseDisplayMode) {
      setShowcaseDisplayModeState(d.showcaseDisplayMode);
      safeSetLocalStorage(STORAGE_KEY_SHOWCASE_MODE, d.showcaseDisplayMode);
    }
    if (d.autoThankYouEmailSettings) {
      setAutoThankYouEmailSettings(d.autoThankYouEmailSettings);
      safeSetLocalStorage(STORAGE_KEY_AUTO_EMAIL, d.autoThankYouEmailSettings);
    }
    if (d.adminAlertSettings) {
      setAdminAlertSettings(d.adminAlertSettings);
      safeSetLocalStorage(STORAGE_KEY_ADMIN_ALERTS, d.adminAlertSettings);
    }
    if (Array.isArray(d.jobPostings)) {
      setJobPostings(d.jobPostings);
      safeSetLocalStorage(STORAGE_KEY_JOB_POSTINGS, d.jobPostings);
    }
    if (Array.isArray(d.jobApplications)) {
      const seenApp = new Set<string>();
      const dedupedApps: JobApplication[] = [];
      for (const a of d.jobApplications) {
        if (a && a.id && !seenApp.has(a.id)) {
          seenApp.add(a.id);
          dedupedApps.push(a);
        }
      }
      setJobApplications(dedupedApps);
      safeSetLocalStorage(STORAGE_KEY_JOB_APPLICATIONS, dedupedApps);
    }
    if (Array.isArray(d.employees)) {
      const seenEmp = new Set<string>();
      const dedupedEmps: Employee[] = [];
      for (const e of d.employees) {
        if (e && e.id && !seenEmp.has(e.id)) {
          seenEmp.add(e.id);
          dedupedEmps.push(e);
        }
      }
      setEmployees(dedupedEmps);
      safeSetLocalStorage(STORAGE_KEY_EMPLOYEES, dedupedEmps);
    }
    if (Array.isArray(d.customerRequests)) {
      // Check for incoming leads not seen yet
      if (knownLeadIdsRef.current.size > 0) {
        const newArrived: CustomerRequest[] = [];
        for (const req of d.customerRequests) {
          if (!knownLeadIdsRef.current.has(req.id)) {
            knownLeadIdsRef.current.add(req.id);
            newArrived.push(req);
          }
        }
        if (newArrived.length > 0 && isAdminLoggedInRef.current) {
          if (newArrived.length === 1) {
            triggerLeadAlert(newArrived[0]);
          } else {
            checkAndNotifyMissedLeads(d.customerRequests);
          }
        }
      } else {
        d.customerRequests.forEach((r: CustomerRequest) => knownLeadIdsRef.current.add(r.id));
        if (isAdminLoggedInRef.current) {
          checkAndNotifyMissedLeads(d.customerRequests);
        }
      }

      setCustomerRequests(d.customerRequests);
      safeSetLocalStorage(STORAGE_KEY_REQUESTS, d.customerRequests);
    }
    if (d.welcomePackTemplate) {
      setWelcomePackTemplate(d.welcomePackTemplate);
      safeSetLocalStorage(STORAGE_KEY_WELCOME_PACK, d.welcomePackTemplate);
    }
    setIsServerSynced(true);
  };

  // Fetch data from central server
  const syncWithServer = async () => {
    try {
      const res = await fetch('/api/site-data');
      if (!res.ok) return;
      const json = await res.json();
      if (json.success && json.data) {
        applyServerSnapshot(json.data);
      }
    } catch (err) {
      console.warn('Could not sync with central cloud server (offline fallback active):', err);
    }
  };

  // Initial data hydration on page load
  useEffect(() => {
    syncWithServer();
    fetchDatabaseStatus();
    setIsServerSynced(true);
    setIsLiveConnected(true);
  }, []);

  useEffect(() => {
    try {
      safeSetLocalStorage(STORAGE_KEY_THEME, theme);
      const root = document.documentElement;
      if (theme === 'light') {
        root.classList.add('light');
        root.classList.remove('dark');
        root.style.colorScheme = 'light';
      } else {
        root.classList.add('dark');
        root.classList.remove('light');
        root.style.colorScheme = 'dark';
      }
    } catch (e) {
      console.error('Failed to sync theme', e);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Persist to LocalStorage safely with Quota protection
  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEY_COMPANY, companyConfig);
  }, [companyConfig]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEY_GALLERY, galleryItems);
  }, [galleryItems]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEY_PACKAGES, solarPackages);
  }, [solarPackages]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEY_SERVICES, servicesList);
  }, [servicesList]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEY_OFFERS, discountOffers);
  }, [discountOffers]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEY_MAGNETS, leadMagnets);
  }, [leadMagnets]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEY_SHOWCASE_OFFERS, showcaseOffers);
  }, [showcaseOffers]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEY_TESTIMONIALS, testimonials);
  }, [testimonials]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEY_SHOWCASE_ENABLED, isSpecialOffersSectionEnabled ? 'true' : 'false');
  }, [isSpecialOffersSectionEnabled]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEY_SHOWCASE_MODE, showcaseDisplayMode);
  }, [showcaseDisplayMode]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEY_REQUESTS, customerRequests);
  }, [customerRequests]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEY_ADMIN_AUTH, adminCredentials);
  }, [adminCredentials]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEY_OWNER_EMAILS, ownerEmails);
  }, [ownerEmails]);

  useEffect(() => {
    safeSetLocalStorage(STORAGE_KEY_SESSION, isAdminLoggedIn ? 'true' : 'false');
  }, [isAdminLoggedIn]);

  // Actions with Automatic Real-Time Server Push & Multi-Device Broadcast
  const updateCompanyConfig = async (config: Partial<CompanyConfig>) => {
    const updated = { ...config };
    // Automatically compress any large base64 image field
    const imageKeys: (keyof CompanyConfig)[] = ['logoUrl', 'directorPhoto', 'heroBackgroundImage', 'chakkiExcellenceImage'];
    for (const key of imageKeys) {
      const val = updated[key];
      if (typeof val === 'string' && val.startsWith('data:') && val.length > 80000) {
        try {
          (updated as Record<string, any>)[key] = await compressImage(val, 1200, 1200, 0.82);
        } catch (e) {
          console.warn('Image compression failed for key:', key, e);
        }
      }
    }
    setCompanyConfig(prev => {
      const merged = { ...prev, ...updated };
      pushUpdateToServer({ companyConfig: merged });
      return merged;
    });
  };

  const addGalleryItem = async (item: Omit<GalleryItem, 'id'>) => {
    let finalSrc = item.src;
    if (finalSrc && finalSrc.startsWith('data:') && finalSrc.length > 80000) {
      try {
        finalSrc = await compressImage(finalSrc, 1200, 1200, 0.82);
      } catch (e) {
        console.warn('Gallery image compression failed', e);
      }
    }
    const newItem: GalleryItem = {
      ...item,
      src: finalSrc,
      id: Date.now()
    };
    setGalleryItems(prev => {
      const next = [newItem, ...prev];
      pushUpdateToServer({ galleryItems: next });
      return next;
    });
  };

  const updateGalleryItem = async (id: number | string, updatedItem: Partial<GalleryItem>) => {
    let finalSrc = updatedItem.src;
    if (finalSrc && finalSrc.startsWith('data:') && finalSrc.length > 80000) {
      try {
        finalSrc = await compressImage(finalSrc, 1200, 1200, 0.82);
      } catch (e) {
        console.warn('Gallery image compression failed', e);
      }
    }
    const itemToMerge = finalSrc !== undefined ? { ...updatedItem, src: finalSrc } : updatedItem;
    setGalleryItems(prev => {
      const next = prev.map(item => item.id === id ? { ...item, ...itemToMerge } : item);
      pushUpdateToServer({ galleryItems: next });
      return next;
    });
  };

  const deleteGalleryItem = (id: number | string) => {
    setGalleryItems(prev => {
      const next = prev.filter(item => item.id !== id);
      pushUpdateToServer({ galleryItems: next });
      return next;
    });
  };

  const updateSolarPackage = (index: number, pkg: SolarPackage) => {
    setSolarPackages(prev => {
      const next = [...prev];
      next[index] = pkg;
      pushUpdateToServer({ solarPackages: next });
      return next;
    });
  };

  const addSolarPackage = (pkg: SolarPackage) => {
    setSolarPackages(prev => {
      const next = [...prev, pkg];
      pushUpdateToServer({ solarPackages: next });
      return next;
    });
  };

  const deleteSolarPackage = (index: number) => {
    setSolarPackages(prev => {
      const next = prev.filter((_, i) => i !== index);
      pushUpdateToServer({ solarPackages: next });
      return next;
    });
  };

  const updateService = (id: string, service: Partial<ServiceItem>) => {
    setServicesList(prev => {
      const next = prev.map(s => s.id === id ? { ...s, ...service } : s);
      pushUpdateToServer({ servicesList: next });
      return next;
    });
  };

  const addService = (service: ServiceItem) => {
    setServicesList(prev => {
      const next = [...prev, service];
      pushUpdateToServer({ servicesList: next });
      return next;
    });
  };

  const deleteService = (id: string) => {
    setServicesList(prev => {
      const next = prev.filter(s => s.id !== id);
      pushUpdateToServer({ servicesList: next });
      return next;
    });
  };

  // Discount Offers Handlers
  const addDiscountOffer = (offer: Omit<DiscountOffer, 'id'>) => {
    const newOffer: DiscountOffer = {
      ...offer,
      id: `offer-${Date.now()}`
    };
    setDiscountOffers(prev => {
      const next = [newOffer, ...prev];
      pushUpdateToServer({ discountOffers: next });
      return next;
    });
  };

  const updateDiscountOffer = (id: string, offer: Partial<DiscountOffer>) => {
    setDiscountOffers(prev => {
      const next = prev.map(o => o.id === id ? { ...o, ...offer } : o);
      pushUpdateToServer({ discountOffers: next });
      return next;
    });
  };

  const deleteDiscountOffer = (id: string) => {
    setDiscountOffers(prev => {
      const next = prev.filter(o => o.id !== id);
      pushUpdateToServer({ discountOffers: next });
      return next;
    });
  };

  const toggleDiscountOfferActive = (id: string) => {
    setDiscountOffers(prev => {
      const next = prev.map(o => o.id === id ? { ...o, isActive: !o.isActive } : o);
      pushUpdateToServer({ discountOffers: next });
      return next;
    });
  };

  // Lead Magnets Handlers
  const addLeadMagnet = async (magnet: Omit<LeadMagnet, 'id'>) => {
    let finalCover = magnet.coverImage;
    if (finalCover && finalCover.startsWith('data:') && finalCover.length > 80000) {
      try {
        finalCover = await compressImage(finalCover, 1200, 1200, 0.82);
      } catch (e) {
        console.warn('Lead magnet cover compression failed', e);
      }
    }
    const newMagnet: LeadMagnet = {
      ...magnet,
      coverImage: finalCover,
      id: `magnet-${Date.now()}`,
      isActive: magnet.isActive !== undefined ? magnet.isActive : true
    };
    setLeadMagnets(prev => {
      const next = [newMagnet, ...prev];
      pushUpdateToServer({ leadMagnets: next });
      return next;
    });
  };

  const updateLeadMagnet = async (id: string, updated: Partial<LeadMagnet>) => {
    let finalCover = updated.coverImage;
    if (finalCover && finalCover.startsWith('data:') && finalCover.length > 80000) {
      try {
        finalCover = await compressImage(finalCover, 1200, 1200, 0.82);
      } catch (e) {
        console.warn('Lead magnet cover compression failed', e);
      }
    }
    const merged = finalCover !== undefined ? { ...updated, coverImage: finalCover } : updated;
    setLeadMagnets(prev => {
      const next = prev.map(m => m.id === id ? { ...m, ...merged } : m);
      pushUpdateToServer({ leadMagnets: next });
      return next;
    });
  };

  const deleteLeadMagnet = (id: string) => {
    setLeadMagnets(prev => {
      const next = prev.filter(m => m.id !== id);
      pushUpdateToServer({ leadMagnets: next });
      return next;
    });
  };

  const toggleLeadMagnetActive = (id: string) => {
    setLeadMagnets(prev => {
      const next = prev.map(m => m.id === id ? { ...m, isActive: m.isActive === undefined ? false : !m.isActive } : m);
      pushUpdateToServer({ leadMagnets: next });
      return next;
    });
  };

  // Special Offers & Successful Installations Showcase Handlers
  const setIsSpecialOffersSectionEnabled = (enabled: boolean) => {
    setIsSpecialOffersSectionEnabledState(enabled);
    pushUpdateToServer({ isSpecialOffersSectionEnabled: enabled });
  };

  const setShowcaseDisplayMode = (mode: 'both' | 'offers_only' | 'installations_only') => {
    setShowcaseDisplayModeState(mode);
    pushUpdateToServer({ showcaseDisplayMode: mode });
  };

  const addShowcaseOffer = async (offer: Omit<ShowcaseOffer, 'id'>) => {
    let finalImg = offer.imageUrl;
    if (finalImg && finalImg.startsWith('data:') && finalImg.length > 80000) {
      try {
        finalImg = await compressImage(finalImg, 1200, 1200, 0.82);
      } catch (e) {
        console.warn('Showcase image compression failed', e);
      }
    }
    const newItem: ShowcaseOffer = {
      ...offer,
      imageUrl: finalImg,
      id: 'showcase-' + Date.now(),
      createdAt: new Date().toISOString()
    };
    setShowcaseOffers(prev => {
      const next = [newItem, ...prev];
      pushUpdateToServer({ showcaseOffers: next });
      return next;
    });
  };

  const updateShowcaseOffer = async (id: string, updated: Partial<ShowcaseOffer>) => {
    let finalImg = updated.imageUrl;
    if (finalImg && finalImg.startsWith('data:') && finalImg.length > 80000) {
      try {
        finalImg = await compressImage(finalImg, 1200, 1200, 0.82);
      } catch (e) {
        console.warn('Showcase image compression failed', e);
      }
    }
    const merged = finalImg !== undefined ? { ...updated, imageUrl: finalImg } : updated;
    setShowcaseOffers(prev => {
      const next = prev.map(item => item.id === id ? { ...item, ...merged } : item);
      pushUpdateToServer({ showcaseOffers: next });
      return next;
    });
  };

  const deleteShowcaseOffer = (id: string) => {
    setShowcaseOffers(prev => {
      const next = prev.filter(item => item.id !== id);
      pushUpdateToServer({ showcaseOffers: next });
      return next;
    });
  };

  const toggleShowcaseOfferActive = (id: string) => {
    setShowcaseOffers(prev => {
      const next = prev.map(item => item.id === id ? { ...item, isActive: !item.isActive } : item);
      pushUpdateToServer({ showcaseOffers: next });
      return next;
    });
  };

  // Customer Testimonials & Verified Client Reviews Handlers
  const addTestimonial = async (item: Omit<TestimonialItem, 'id'>): Promise<TestimonialItem> => {
    const newItem: TestimonialItem = {
      ...item,
      id: `rev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      date: item.date || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    };
    setTestimonials(prev => {
      const next = [newItem, ...prev];
      pushUpdateToServer({ testimonials: next });
      return next;
    });
    return newItem;
  };

  const updateTestimonial = (id: number | string, updated: Partial<TestimonialItem>) => {
    setTestimonials(prev => {
      const next = prev.map(t => String(t.id) === String(id) ? { ...t, ...updated } : t);
      pushUpdateToServer({ testimonials: next });
      return next;
    });
  };

  const deleteTestimonial = (id: number | string) => {
    setTestimonials(prev => {
      const next = prev.filter(t => String(t.id) !== String(id));
      pushUpdateToServer({ testimonials: next });
      return next;
    });
  };

  const toggleTestimonialVisibility = (id: number | string) => {
    setTestimonials(prev => {
      const next = prev.map(t => {
        if (String(t.id) === String(id)) {
          const currentVis = t.isVisible !== false;
          return { ...t, isVisible: !currentVis };
        }
        return t;
      });
      pushUpdateToServer({ testimonials: next });
      return next;
    });
  };

  const replyToTestimonial = (id: number | string, reply: string, repliedBy = 'O.G. Powers Official Response') => {
    setTestimonials(prev => {
      const next = prev.map(t => {
        if (String(t.id) === String(id)) {
          if (!reply || !reply.trim()) {
            return {
              ...t,
              adminReply: '',
              adminReplyDate: undefined,
              adminRepliedBy: undefined
            };
          }
          return {
            ...t,
            adminReply: reply.trim(),
            adminReplyDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
            adminRepliedBy: repliedBy.trim() || 'O.G. Powers Official Response'
          };
        }
        return t;
      });
      pushUpdateToServer({ testimonials: next });
      return next;
    });
  };

  const verifyCustomerForReview = (identifier: string) => {
    if (!identifier || typeof identifier !== 'string' || !identifier.trim()) {
      return { success: false, authorized: false, message: 'Please enter your registered mobile number or email ID.' };
    }
    const cleanInput = identifier.trim().toLowerCase();
    const cleanDigits = cleanInput.replace(/\D/g, '');
    const last10 = cleanDigits.length >= 10 ? cleanDigits.slice(-10) : cleanDigits;

    const matchedLead = customerRequests.find(r => {
      if (r.email && r.email.trim().toLowerCase() === cleanInput) return true;
      if (r.phone) {
        const leadDigits = r.phone.replace(/\D/g, '');
        const leadLast10 = leadDigits.length >= 10 ? leadDigits.slice(-10) : leadDigits;
        if (last10 && leadLast10 && last10 === leadLast10) return true;
      }
      return false;
    });

    if (!matchedLead) {
      const contactPhones = companyConfig.phones?.length ? companyConfig.phones.join(' / +91 ') : '9905355016 / +91 9386001805';
      return {
        success: false,
        authorized: false,
        message: `No installation record found matching this mobile number or email. Please verify and try again, or contact our support team at +91 ${contactPhones}.`
      };
    }

    if (matchedLead.status !== 'completed') {
      const statusLabels: Record<string, string> = {
        new: 'Inquiry Under Review',
        contacted: 'Engineering Consultation',
        site_visit_scheduled: 'Site Feasibility Survey Scheduled',
        quote_sent: 'Quotation & Subsidy Proposal Sent',
        cancelled: 'Cancelled / Inactive'
      };
      const label = statusLabels[matchedLead.status] || matchedLead.status;
      return {
        success: false,
        authorized: false,
        isPending: true,
        status: matchedLead.status,
        customerName: matchedLead.name,
        message: `Your solar project is currently in progress (${label}). Verified customer feedback unlocks once your solar installation is fully commissioned and marked completed!`
      };
    }

    // Check if user has already posted a review for this leadId
    const alreadyReviewed = testimonials.some(t => t.leadId && String(t.leadId) === String(matchedLead.id));
    if (alreadyReviewed) {
      return {
        success: false,
        authorized: false,
        alreadyReviewed: true,
        message: 'You have already submitted a verified review for this completed solar project. Each verified client can post one review. Thank you for your feedback!'
      };
    }

    // Customer is authorized! (Strict privacy rule: NEVER expose phone or email in UI or customer object)
    return {
      success: true,
      authorized: true,
      customer: {
        name: matchedLead.name,
        capacity: matchedLead.capacity || 'On-Grid Solar Plant',
        address: matchedLead.address || 'Bihar',
        leadId: matchedLead.id
      }
    };
  };

  const submitCustomerReview = async (data: {
    identifier: string;
    rating: number;
    quote: string;
    hindiQuote?: string;
    savings?: string;
    name?: string;
    district?: string;
    location?: string;
    capacity?: string;
    systemType?: string;
  }) => {
    const authResult = verifyCustomerForReview(data.identifier);
    if (!authResult.authorized || !authResult.customer) {
      return {
        success: false,
        message: authResult.message || 'Authorization failed. Only verified completed installation clients can provide feedback.'
      };
    }

    const alreadyReviewed = testimonials.some(t => t.leadId && String(t.leadId) === String(authResult.customer?.leadId));
    if (alreadyReviewed) {
      return {
        success: false,
        message: 'You have already posted a review for this solar installation project. Thank you!'
      };
    }

    const newRev: TestimonialItem = {
      id: `rev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: data.name?.trim() || authResult.customer.name || 'Solar Client',
      location: data.location?.trim() || authResult.customer.address || 'Bihar',
      district: data.district?.trim() || 'Bihar',
      capacity: data.capacity?.trim() || authResult.customer.capacity || 'Rooftop Solar Plant',
      systemType: data.systemType || 'residential',
      savings: data.savings?.trim() || 'Significant monthly electricity bill reduction',
      quote: data.quote.trim(),
      hindiQuote: data.hindiQuote ? data.hindiQuote.trim() : undefined,
      rating: Math.min(5, Math.max(1, Number(data.rating) || 5)),
      verified: true,
      isVisible: true,
      leadId: authResult.customer.leadId,
      date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    };

    setTestimonials(prev => {
      const next = [newRev, ...prev];
      pushUpdateToServer({ testimonials: next });
      return next;
    });

    return {
      success: true,
      message: 'Thank you! Your verified client review has been published successfully.',
      testimonial: newRev
    };
  };

  // Customer Requests / Leads Handlers
  const triggerLeadAlert = (lead: CustomerRequest, forceAdminAlert = false) => {
    // CRITICAL: Real-time alerts (melodic chime, browser push notification, floating toast, automatic WhatsApp dispatch)
    // MUST ONLY be delivered to logged-in administrator devices, NOT regular client/visitor devices.
    if (!isAdminLoggedInRef.current && !forceAdminAlert) {
      return;
    }

    setActiveLeadAlert(lead);

    // 1. Web Audio API synthesized melodic chime
    if (adminAlertSettings.soundAlertsEnabled) {
      playNotificationChime();
    }

    // 2. Native Web Notification
    if (adminAlertSettings.browserNotificationsEnabled) {
      triggerBrowserNotification(lead);
    }

    // 3. Automated WhatsApp Dispatch (if configured)
    if (adminAlertSettings.whatsappAlertsEnabled && adminAlertSettings.autoOpenWhatsAppOnSubmission) {
      const recipient = adminAlertSettings.adminWhatsAppNumber || companyConfig.whatsappNumber || '919905355016';
      const msg = formatLeadWhatsAppMessage(lead, companyConfig.legalName);
      openWhatsAppLead(recipient, msg, '_blank');
    }
  };

  const dismissLeadAlert = () => {
    setActiveLeadAlert(null);
  };

  const triggerWhatsAppLeadAlert = (lead: CustomerRequest, recipientPhone?: string) => {
    const targetPhone = recipientPhone || adminAlertSettings.adminWhatsAppNumber || companyConfig.whatsappNumber || '919905355016';
    const message = formatLeadWhatsAppMessage(lead, companyConfig.legalName);
    openWhatsAppLead(targetPhone, message, '_blank');
  };

  const requestPushNotificationPermission = async (): Promise<NotificationPermission> => {
    const perm = await requestNotificationPermission();
    if (perm === 'granted') {
      updateAdminAlertSettings({ browserNotificationsEnabled: true });
    }
    return perm;
  };

  const updateAdminAlertSettings = (settings: Partial<AdminAlertSettings>) => {
    setAdminAlertSettings(prev => {
      const updated = { ...prev, ...settings };
      safeSetLocalStorage(STORAGE_KEY_ADMIN_ALERTS, updated);
      pushUpdateToServer({ adminAlertSettings: updated });

      // Sync with server endpoint
      fetch('/api/admin/alert-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      }).catch(err => console.warn('Failed to save alert settings to server:', err));

      return updated;
    });
  };

  const addCustomerRequest = (req: Omit<CustomerRequest, 'id' | 'createdAt' | 'status'> & Partial<CustomerRequest>): CustomerRequest => {
    const newReq: CustomerRequest = {
      id: req.id || `req-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: req.createdAt || new Date().toISOString(),
      status: req.status || 'new',
      name: req.name || 'Inquirer',
      phone: req.phone || '',
      address: req.address || '',
      monthlyBill: req.monthlyBill || '',
      capacity: req.capacity || '',
      message: req.message || '',
      source: req.source || 'Website Lead',
      adminNotes: req.adminNotes || '',
      callbackDate: req.callbackDate || '',
      ...req
    };

    // Track ID so SSE listener doesn't trigger duplicate alert
    knownLeadIdsRef.current.add(newReq.id);

    setCustomerRequests(prev => {
      const next = [newReq, ...prev];
      pushUpdateToServer({ customerRequests: next });
      return next;
    });

    // Fire real-time sound, browser notification & toast alert
    triggerLeadAlert(newReq);

    // Also push to dedicated /api/leads endpoint
    fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newReq)
    }).catch(err => console.warn('Failed to post lead to /api/leads:', err));

    return newReq;
  };

  const updateCustomerRequest = (id: string, updated: Partial<CustomerRequest>) => {
    setCustomerRequests(prev => {
      const next = prev.map(r => r.id === id ? { ...r, ...updated } : r);
      pushUpdateToServer({ customerRequests: next });
      return next;
    });
    fetch(`/api/leads/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated)
    }).catch(err => console.warn('Failed to update lead on server:', err));
  };

  const deleteCustomerRequest = (id: string) => {
    setCustomerRequests(prev => {
      const next = prev.filter(r => r.id !== id);
      pushUpdateToServer({ customerRequests: next });
      return next;
    });
    fetch(`/api/leads/${id}`, {
      method: 'DELETE'
    }).catch(err => console.warn('Failed to delete lead on server:', err));
  };

  const exportRequestsCSV = () => {
    if (!customerRequests || customerRequests.length === 0) return;
    const headers = ['ID', 'Date', 'Name', 'Phone', 'Address', 'Monthly Bill', 'Capacity', 'Status', 'Callback Date', 'Source', 'Message', 'Admin Notes'];
    const rows = customerRequests.map(r => [
      `"${r.id}"`,
      `"${new Date(r.createdAt).toLocaleString('en-IN')}"`,
      `"${(r.name || '').replace(/"/g, '""')}"`,
      `"${(r.phone || '').replace(/"/g, '""')}"`,
      `"${(r.address || '').replace(/"/g, '""')}"`,
      `"${(r.monthlyBill || '').replace(/"/g, '""')}"`,
      `"${(r.capacity || '').replace(/"/g, '""')}"`,
      `"${r.status}"`,
      `"${r.callbackDate || ''}"`,
      `"${r.source || ''}"`,
      `"${(r.message || '').replace(/"/g, '""')}"`,
      `"${(r.adminNotes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `OG_Powers_Leads_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportRequestsJSON = () => {
    if (!customerRequests || customerRequests.length === 0) return;
    const blob = new Blob([JSON.stringify(customerRequests, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `OG_Powers_Leads_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Automated Thank You Email Handlers
  const updateAutoThankYouEmailSettings = (settings: Partial<AutoEmailSettings>) => {
    setAutoThankYouEmailSettings(prev => {
      const updated = { ...prev, ...settings };
      safeSetLocalStorage(STORAGE_KEY_AUTO_EMAIL, updated);
      pushUpdateToServer({ autoThankYouEmailSettings: updated });

      // Also call dedicated settings API
      fetch('/api/admin/auto-email-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      }).catch(err => console.warn('Failed to post auto-email settings:', err));

      return updated;
    });
  };

  const sendManualThankYouEmail = async (leadId: string, customEmail?: string): Promise<{ success: boolean; message: string }> => {
    const targetLead = customerRequests.find(r => r.id === leadId);
    const targetEmail = customEmail || targetLead?.email;

    if (!targetEmail) {
      return { success: false, message: 'Please provide a valid recipient email address.' };
    }

    try {
      const res = await fetch('/api/admin/send-thank-you-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId,
          email: targetEmail,
          name: targetLead?.name,
          phone: targetLead?.phone,
          address: targetLead?.address,
          capacity: targetLead?.capacity,
          monthlyBill: targetLead?.monthlyBill,
          message: targetLead?.message,
          customSubject: autoThankYouEmailSettings.subject,
          customMessage: autoThankYouEmailSettings.customMessage
        })
      });

      const data = await res.json();
      if (data.success) {
        // Mark lead locally as thank you email sent
        setCustomerRequests(prev => {
          const next = prev.map(r => r.id === leadId ? {
            ...r,
            email: targetEmail,
            thankYouEmailSent: true,
            thankYouEmailSentAt: new Date().toISOString()
          } : r);
          safeSetLocalStorage(STORAGE_KEY_REQUESTS, next);
          return next;
        });
        return { success: true, message: data.message || `Thank you email delivered to ${targetEmail}` };
      } else {
        return { success: false, message: data.error || 'Failed to send Thank You email.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while dispatching email.' };
    }
  };

  const loginAdmin = (username: string, pass: string): boolean => {
    if (username === adminCredentials.username && pass === adminCredentials.passwordHash) {
      setIsAdminLoggedIn(true);
      isAdminLoggedInRef.current = true;
      safeSetLocalStorage(STORAGE_KEY_SESSION, 'true');

      // Check for any consultation requests received while logged out!
      setTimeout(() => {
        checkAndNotifyMissedLeads();
      }, 350);
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminLoggedIn(false);
  };

  const updateAdminCredentials = (username: string, pass: string) => {
    const creds = {
      username: username.trim() || 'admin',
      passwordHash: pass
    };
    setAdminCredentials(creds);

    // Sync to persistent server store
    fetch('/api/admin/credentials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(creds)
    }).catch(err => console.warn('Failed to sync admin credentials to server:', err));
  };

  const updateAdminPassword = (newPass: string) => {
    setAdminCredentials(prev => {
      const creds = { ...prev, passwordHash: newPass };
      fetch('/api/admin/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(creds)
      }).catch(err => console.warn('Failed to sync admin password to server:', err));
      return creds;
    });
  };

  const addOwnerEmail = (email: string) => {
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@') || !clean.includes('.')) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    if (ownerEmails.some(e => e.toLowerCase() === clean)) {
      return { success: false, error: 'This email address is already added to the owner recovery list.' };
    }
    const updated = [...ownerEmails, clean];
    setOwnerEmails(updated);
    safeSetLocalStorage(STORAGE_KEY_OWNER_EMAILS, updated);

    // Immediately push to cloud server so all devices get this update!
    fetch('/api/admin/owner-emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ownerEmails: updated })
    }).then(res => res.json()).then(resData => {
      if (resData.success) {
        setIsServerSynced(true);
      }
    }).catch(err => console.warn('Failed to sync owner emails to cloud server:', err));

    return { success: true };
  };

  const deleteOwnerEmail = (emailToDelete: string) => {
    if (ownerEmails.length <= 1) {
      return { success: false, error: 'At least one owner recovery email address must remain.' };
    }
    const clean = emailToDelete.trim().toLowerCase();
    const updated = ownerEmails.filter(e => e.toLowerCase() !== clean);
    setOwnerEmails(updated);
    safeSetLocalStorage(STORAGE_KEY_OWNER_EMAILS, updated);

    // Immediately push to cloud server so all devices get this update!
    fetch('/api/admin/owner-emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ownerEmails: updated })
    }).then(res => res.json()).then(resData => {
      if (resData.success) {
        setIsServerSynced(true);
      }
    }).catch(err => console.warn('Failed to sync owner emails to cloud server:', err));

    return { success: true };
  };

  const resetAdminCredentials = () => {
    const defaultCreds = { username: 'admin', passwordHash: 'admin' };
    setAdminCredentials(defaultCreds);
    fetch('/api/admin/credentials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(defaultCreds)
    }).catch(err => console.warn('Failed to reset admin credentials on server:', err));
  };

  // ----------------------------------------------------------------
  // CAREERS & RECRUITMENT HANDLERS
  // ----------------------------------------------------------------

  const setIsCareersSectionEnabled = (enabled: boolean) => {
    setIsCareersSectionEnabledState(enabled);
    safeSetLocalStorage(STORAGE_KEY_CAREERS_ENABLED, enabled ? 'true' : 'false');
    setCompanyConfig(prev => {
      const updated = { ...prev, isCareerSectionEnabled: enabled };
      safeSetLocalStorage(STORAGE_KEY_COMPANY, updated);
      return updated;
    });
    pushUpdateToServer({
      isCareersSectionEnabled: enabled,
      companyConfig: { ...companyConfig, isCareerSectionEnabled: enabled }
    });
  };

  const toggleCareersSection = () => {
    setIsCareersSectionEnabled(!isCareersSectionEnabled);
  };

  const addJobPosting = async (postingData: Omit<JobPosting, 'id' | 'postedDate'>): Promise<JobPosting> => {
    const newPosting: JobPosting = {
      ...postingData,
      id: `job-${Date.now()}`,
      postedDate: new Date().toISOString().split('T')[0]
    };

    setJobPostings(prev => {
      const next = [newPosting, ...prev];
      safeSetLocalStorage(STORAGE_KEY_JOB_POSTINGS, next);
      pushUpdateToServer({ jobPostings: next });
      return next;
    });

    try {
      await fetch('/api/careers/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPosting)
      });
    } catch (err) {
      console.warn('Failed to post job to backend:', err);
    }

    return newPosting;
  };

  const updateJobPosting = async (id: string, updated: Partial<JobPosting>) => {
    setJobPostings(prev => {
      const next = prev.map(j => j.id === id ? { ...j, ...updated } : j);
      safeSetLocalStorage(STORAGE_KEY_JOB_POSTINGS, next);
      pushUpdateToServer({ jobPostings: next });
      return next;
    });

    try {
      await fetch(`/api/careers/jobs/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
    } catch (err) {
      console.warn('Failed to update job on backend:', err);
    }
  };

  const deleteJobPosting = async (id: string) => {
    setJobPostings(prev => {
      const next = prev.filter(j => j.id !== id);
      safeSetLocalStorage(STORAGE_KEY_JOB_POSTINGS, next);
      pushUpdateToServer({ jobPostings: next });
      return next;
    });

    try {
      await fetch(`/api/careers/jobs/${id}`, {
        method: 'DELETE'
      });
    } catch (err) {
      console.warn('Failed to delete job on backend:', err);
    }
  };

  const toggleJobPostingActive = async (id: string) => {
    const target = jobPostings.find(j => j.id === id);
    if (!target) return;
    await updateJobPosting(id, { isActive: !target.isActive });
  };

  const applyForJob = async (appData: Omit<JobApplication, 'id' | 'appliedAt' | 'status'> & Partial<JobApplication>): Promise<{ success: boolean; message: string; application?: JobApplication }> => {
    const newApp: JobApplication = {
      ...appData,
      id: `app-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      candidateName: appData.candidateName || 'Candidate',
      email: appData.email || '',
      phone: appData.phone || '',
      jobId: appData.jobId || 'general',
      jobTitle: appData.jobTitle || 'Solar Specialist',
      experienceYears: appData.experienceYears || 'Fresher',
      location: appData.location || 'Gaya, Bihar',
      status: 'applied',
      appliedAt: new Date().toISOString(),
      emailLogs: [
        {
          stage: 'applied',
          sentAt: new Date().toISOString(),
          subject: `Application Received: ${appData.jobTitle}`,
          messagePreview: 'Application submitted successfully. Candidate confirmation and Admin notification dispatched.'
        }
      ]
    };

    // Update local state immediately with deduplication
    setJobApplications(prev => {
      const filtered = prev.filter(a => a.id !== newApp.id);
      const next = [newApp, ...filtered];
      safeSetLocalStorage(STORAGE_KEY_JOB_APPLICATIONS, next);
      return next;
    });

    try {
      const res = await fetch('/api/careers/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newApp)
      });
      const data = await res.json();
      if (data.success) {
        return { success: true, message: data.message || 'Application submitted successfully!', application: newApp };
      } else {
        return { success: false, message: data.error || 'Failed to submit application.' };
      }
    } catch (err: any) {
      return { success: true, message: 'Application submitted! (Local copy saved, email notification pending connection)', application: newApp };
    }
  };

  const updateJobApplicationStatus = async (
    id: string,
    status: JobApplication['status'],
    extra?: {
      interviewDate?: string;
      interviewMode?: JobApplication['interviewMode'];
      interviewNotes?: string;
      adminNotes?: string;
      customEmailMessage?: string;
      triggerEmail?: boolean;
    }
  ): Promise<{ success: boolean; message: string }> => {
    const target = jobApplications.find(a => a.id === id);
    if (!target) return { success: false, message: 'Application not found.' };

    const updatedApp: JobApplication = {
      ...target,
      status,
      ...(extra?.interviewDate !== undefined && { interviewDate: extra.interviewDate }),
      ...(extra?.interviewMode !== undefined && { interviewMode: extra.interviewMode }),
      ...(extra?.interviewNotes !== undefined && { interviewNotes: extra.interviewNotes }),
      ...(extra?.adminNotes !== undefined && { adminNotes: extra.adminNotes }),
      updatedAt: new Date().toISOString()
    };

    setJobApplications(prev => {
      const next = prev.map(a => a.id === id ? updatedApp : a);
      safeSetLocalStorage(STORAGE_KEY_JOB_APPLICATIONS, next);
      pushUpdateToServer({ jobApplications: next });
      return next;
    });

    try {
      const res = await fetch(`/api/careers/applications/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...updatedApp,
          customEmailMessage: extra?.customEmailMessage,
          triggerEmail: extra?.triggerEmail ?? true
        })
      });
      const data = await res.json();
      return { success: true, message: data.message || 'Status updated successfully and candidate notified.' };
    } catch (err: any) {
      return { success: true, message: 'Application status updated locally.' };
    }
  };

  const deleteJobApplication = async (id: string) => {
    setJobApplications(prev => {
      const next = prev.filter(a => a.id !== id);
      safeSetLocalStorage(STORAGE_KEY_JOB_APPLICATIONS, next);
      pushUpdateToServer({ jobApplications: next });
      return next;
    });

    try {
      await fetch(`/api/careers/applications/${id}`, {
        method: 'DELETE'
      });
    } catch (err) {
      console.warn('Failed to delete application on server:', err);
    }
  };

  const sendCustomCandidateEmail = async (
    applicationId: string,
    customSubject: string,
    customMessage: string,
    includeJobDetails: boolean = true
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await fetch('/api/careers/send-custom-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId,
          customSubject,
          customMessage,
          includeJobDetails
        })
      });
      const data = await res.json();
      if (data.success && data.application) {
        setJobApplications(prev => {
          const next = prev.map(a => a.id === applicationId ? data.application : a);
          safeSetLocalStorage(STORAGE_KEY_JOB_APPLICATIONS, next);
          return next;
        });
        return { success: true, message: data.message || 'Custom email dispatched successfully.' };
      } else {
        return { success: false, message: data.error || data.message || 'Failed to send custom email.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Failed to dispatch custom email over network.' };
    }
  };

  const exportApplicationsCSV = () => {
    if (!jobApplications || jobApplications.length === 0) return;
    const headers = ['Application ID', 'Applied Date', 'Job Title', 'Candidate Name', 'Phone', 'Email', 'Location', 'Experience', 'Current Company', 'Current CTC', 'Expected CTC', 'Notice Period', 'Status', 'Interview Date', 'Interview Mode', 'LinkedIn', 'Portfolio', 'Resume File', 'Cover Letter', 'Admin Notes'];
    const rows = jobApplications.map(a => [
      `"${a.id}"`,
      `"${new Date(a.appliedAt).toLocaleString('en-IN')}"`,
      `"${(a.jobTitle || '').replace(/"/g, '""')}"`,
      `"${(a.candidateName || '').replace(/"/g, '""')}"`,
      `"${(a.phone || '').replace(/"/g, '""')}"`,
      `"${(a.email || '').replace(/"/g, '""')}"`,
      `"${(a.location || '').replace(/"/g, '""')}"`,
      `"${(a.experienceYears || '').replace(/"/g, '""')}"`,
      `"${(a.currentCompany || '').replace(/"/g, '""')}"`,
      `"${(a.currentCtc || '').replace(/"/g, '""')}"`,
      `"${(a.expectedCtc || '').replace(/"/g, '""')}"`,
      `"${(a.noticePeriod || '').replace(/"/g, '""')}"`,
      `"${a.status}"`,
      `"${a.interviewDate || ''}"`,
      `"${a.interviewMode || ''}"`,
      `"${(a.linkedinUrl || '').replace(/"/g, '""')}"`,
      `"${(a.portfolioUrl || '').replace(/"/g, '""')}"`,
      `"${(a.resumeFileName || '').replace(/"/g, '""')}"`,
      `"${(a.coverLetter || '').replace(/"/g, '""')}"`,
      `"${(a.adminNotes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `OG_Powers_Job_Applicants_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportApplicationsJSON = () => {
    if (!jobApplications || jobApplications.length === 0) return;
    const blob = new Blob([JSON.stringify(jobApplications, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `OG_Powers_Job_Applicants_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const issueOfferLetter = async (params: {
    applicationId: string;
    designation?: string;
    department?: string;
    workLocation?: string;
    joiningDate: string;
    acceptanceDeadline: string;
    monthlyInHandSalary: string;
    annualCtc?: string;
    salaryNotice?: string;
    probationPeriod?: string;
    reportingManager?: string;
    workingHours?: string;
    termsAndConditions?: string[];
    sendEmail?: boolean;
  }): Promise<{ success: boolean; message: string; offerLetter?: OfferLetterData; application?: JobApplication }> => {
    try {
      const res = await fetch('/api/careers/offer/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      const data = await res.json();
      if (data.success && data.application) {
        setJobApplications(prev => {
          const next = prev.map(a => a.id === params.applicationId ? data.application : a);
          safeSetLocalStorage(STORAGE_KEY_JOB_APPLICATIONS, next);
          return next;
        });
        return { success: true, message: data.message, offerLetter: data.offerLetter, application: data.application };
      } else {
        return { success: false, message: data.error || data.message || 'Failed to issue offer letter.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while generating offer letter.' };
    }
  };

  const lookupOfferLetter = async (identifier: string): Promise<{ success: boolean; application?: JobApplication; error?: string }> => {
    try {
      const res = await fetch('/api/careers/offer/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier })
      });
      const data = await res.json();
      if (data.success && data.application) {
        return { success: true, application: data.application };
      } else {
        return { success: false, error: data.error || 'No matching offer letter or application record found.' };
      }
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to verify offer record over network.' };
    }
  };

  const respondToOfferLetter = async (params: {
    applicationId: string;
    offerId: string;
    response: 'accept' | 'reject';
    rejectionReason?: string;
    candidateDigitalSignature?: string;
    candidateRemarks?: string;
  }): Promise<{ success: boolean; message: string; application?: JobApplication }> => {
    try {
      const res = await fetch('/api/careers/offer/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      const data = await res.json();
      if (data.success && data.application) {
        setJobApplications(prev => {
          const next = prev.map(a => a.id === params.applicationId ? data.application : a);
          safeSetLocalStorage(STORAGE_KEY_JOB_APPLICATIONS, next);
          return next;
        });
        return { success: true, message: data.message, application: data.application };
      } else {
        return { success: false, message: data.error || data.message || 'Failed to record offer response.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while recording offer response.' };
    }
  };

  const submitCandidateOnboarding = async (params: {
    applicationId: string;
    personalDetails?: any;
    bankDetails: any;
    identification: any;
    qualification?: any;
    previousExperience?: any;
    documents: any[];
    candidateSignatureName?: string;
  }): Promise<{ success: boolean; message: string; application?: JobApplication }> => {
    try {
      const res = await fetch('/api/careers/onboarding/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      const data = await res.json();
      if (data.success && data.application) {
        setJobApplications(prev => {
          const next = prev.map(a => a.id === params.applicationId ? data.application : a);
          safeSetLocalStorage(STORAGE_KEY_JOB_APPLICATIONS, next);
          return next;
        });
        return { success: true, message: data.message, application: data.application };
      } else {
        return { success: false, message: data.error || data.message || 'Failed to submit onboarding profile.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while submitting onboarding profile.' };
    }
  };

  const verifyOnboardingDocument = async (params: {
    applicationId: string;
    docId?: string;
    status: 'verified' | 'needs_correction' | 'rejected';
    notes?: string;
    isBankVerification?: boolean;
  }): Promise<{ success: boolean; message: string; application?: JobApplication }> => {
    try {
      const res = await fetch('/api/careers/onboarding/verify-doc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      const data = await res.json();
      if (data.success && data.application) {
        setJobApplications(prev => {
          const next = prev.map(a => a.id === params.applicationId ? data.application : a);
          safeSetLocalStorage(STORAGE_KEY_JOB_APPLICATIONS, next);
          return next;
        });
        return { success: true, message: data.message, application: data.application };
      } else {
        return { success: false, message: data.error || data.message || 'Failed to update document verification.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while updating document status.' };
    }
  };

  const verifyAllCandidateDocuments = async (params: {
    applicationId: string;
    markAsActiveEmployee?: boolean;
  }): Promise<{ success: boolean; message: string; application?: JobApplication; employee?: Employee }> => {
    try {
      const res = await fetch('/api/careers/onboarding/verify-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      const data = await res.json();
      if (data.success && data.application) {
        setJobApplications(prev => {
          const next = prev.map(a => a.id === params.applicationId ? data.application : a);
          safeSetLocalStorage(STORAGE_KEY_JOB_APPLICATIONS, next);
          return next;
        });
        if (data.employee) {
          setEmployees(prev => {
            const exists = prev.some(e => e.id === data.employee.id);
            const next = exists 
              ? prev.map(e => e.id === data.employee.id ? data.employee : e)
              : [data.employee, ...prev];
            safeSetLocalStorage(STORAGE_KEY_EMPLOYEES, next);
            return next;
          });
        }
        return { success: true, message: data.message, application: data.application, employee: data.employee };
      } else {
        return { success: false, message: data.error || data.message || 'Failed to verify all documents.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while verifying documents.' };
    }
  };

  const sendCandidateHRMessage = async (params: {
    applicationId?: string;
    employeeId?: string;
    sender: 'candidate' | 'hr_admin';
    senderName?: string;
    message: string;
  }): Promise<{ success: boolean; message: string; hrMessage?: CandidateHRMessage; messages?: CandidateHRMessage[] }> => {
    try {
      const res = await fetch('/api/careers/offer/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      const data = await res.json();
      if (data.success && data.messages) {
        if (params.applicationId) {
          setJobApplications(prev => {
            const next = prev.map(a => {
              if (a.id === params.applicationId) {
                return { ...a, hrMessages: data.messages };
              }
              return a;
            });
            safeSetLocalStorage(STORAGE_KEY_JOB_APPLICATIONS, next);
            return next;
          });
        }
        return { success: true, message: data.message, hrMessage: data.hrMessage, messages: data.messages };
      } else {
        return { success: false, message: data.error || data.message || 'Failed to send message.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while sending HR message.' };
    }
  };

  const fetchChatMessages = async (identifier: string): Promise<{ success: boolean; messages: CandidateHRMessage[]; candidateName?: string; jobTitle?: string; applicationId?: string; employeeId?: string; message?: string }> => {
    try {
      const res = await fetch(`/api/careers/chat/messages?identifier=${encodeURIComponent(identifier)}`);
      const data = await res.json();
      if (data.success) {
        return {
          success: true,
          messages: data.messages || [],
          candidateName: data.candidateName,
          jobTitle: data.jobTitle,
          applicationId: data.applicationId,
          employeeId: data.employeeId
        };
      } else {
        return { success: false, messages: [], message: data.error || 'Failed to load conversation history.' };
      }
    } catch (err: any) {
      return { success: false, messages: [], message: err.message || 'Network error loading chat messages.' };
    }
  };

  const issueRelievingLetter = async (params: {
    applicationId: string;
    employeeName?: string;
    designation?: string;
    department?: string;
    joiningDate?: string;
    lastWorkingDate: string;
    conductAndPerformance?: string;
    reasonForExit?: string;
    authorizedSignatory?: string;
    signatoryDesignation?: string;
    sendEmail?: boolean;
  }): Promise<{ success: boolean; message: string; relievingLetter?: RelievingLetterData; application?: JobApplication }> => {
    try {
      const res = await fetch('/api/careers/relieving/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      const data = await res.json();
      if (data.success && data.application) {
        setJobApplications(prev => {
          const next = prev.map(a => a.id === params.applicationId ? data.application : a);
          safeSetLocalStorage(STORAGE_KEY_JOB_APPLICATIONS, next);
          return next;
        });
        return { success: true, message: data.message, relievingLetter: data.relievingLetter, application: data.application };
      } else {
        return { success: false, message: data.error || data.message || 'Failed to issue relieving letter.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while issuing relieving letter.' };
    }
  };

  // Employee Management Functions
  const addEmployee = async (emp: Omit<Employee, 'id' | 'createdAt'> & Partial<Employee>): Promise<{ success: boolean; message: string; employee?: Employee }> => {
    try {
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emp)
      });
      const data = await res.json();
      if (data.success && data.employee) {
        setEmployees(prev => {
          const next = [data.employee, ...prev.filter(e => e.id !== data.employee.id)];
          safeSetLocalStorage(STORAGE_KEY_EMPLOYEES, next);
          return next;
        });
        return { success: true, message: data.message, employee: data.employee };
      } else {
        return { success: false, message: data.error || 'Failed to add employee.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while adding employee.' };
    }
  };

  const updateEmployee = async (id: string, updated: Partial<Employee>): Promise<{ success: boolean; message: string; employee?: Employee }> => {
    try {
      const res = await fetch(`/api/employees/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      const data = await res.json();
      if (data.success && data.employee) {
        setEmployees(prev => {
          const next = prev.map(e => e.id === id ? data.employee : e);
          safeSetLocalStorage(STORAGE_KEY_EMPLOYEES, next);
          return next;
        });
        return { success: true, message: data.message, employee: data.employee };
      } else {
        return { success: false, message: data.error || 'Failed to update employee.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while updating employee.' };
    }
  };

  const deleteEmployee = async (id: string): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await fetch(`/api/employees/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        setEmployees(prev => {
          const next = prev.filter(e => e.id !== id);
          safeSetLocalStorage(STORAGE_KEY_EMPLOYEES, next);
          return next;
        });
        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.error || 'Failed to delete employee.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while deleting employee.' };
    }
  };

  const initiateEmployeeExit = async (params: {
    employeeId: string;
    reasonForExit: string;
    lastWorkingDate: string;
    handoverItems?: string[];
    termsAndConditions?: string[];
    initiatedBy?: string;
  }): Promise<{ success: boolean; message: string; employee?: Employee; exitConcern?: EmployeeExitConcern }> => {
    try {
      const empData = employees.find(e => e.id === params.employeeId);
      const res = await fetch('/api/employees/exit/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...params,
          employeeData: empData
        })
      });
      const data = await res.json();
      if (data.success && data.employee) {
        setEmployees(prev => {
          const next = prev.map(e => e.id === params.employeeId ? data.employee : e);
          safeSetLocalStorage(STORAGE_KEY_EMPLOYEES, next);
          return next;
        });
        return { success: true, message: data.message, employee: data.employee, exitConcern: data.exitConcern };
      } else {
        return { success: false, message: data.error || 'Failed to initiate release concern.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while initiating exit.' };
    }
  };

  const resendExitNoticeEmail = async (employeeId: string): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await fetch('/api/employees/exit/resend-notice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId })
      });
      const data = await res.json();
      return {
        success: data.success,
        message: data.message || (data.success ? 'Notice email dispatched successfully.' : 'Failed to dispatch email.')
      };
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while sending notice email.' };
    }
  };

  const acknowledgeEmployeeExit = async (params: {
    identifier: string;
    candidateDigitalSignature: string;
    candidateRemarks?: string;
  }): Promise<{ success: boolean; message: string; employee?: Employee; exitConcern?: EmployeeExitConcern }> => {
    try {
      const res = await fetch('/api/employees/exit/acknowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      const data = await res.json();
      if (data.success && data.employee) {
        setEmployees(prev => {
          const next = prev.map(e => e.id === data.employee.id ? data.employee : e);
          safeSetLocalStorage(STORAGE_KEY_EMPLOYEES, next);
          return next;
        });
        return { success: true, message: data.message, employee: data.employee, exitConcern: data.exitConcern };
      } else {
        return { success: false, message: data.error || 'Failed to record acknowledgement.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while acknowledging exit.' };
    }
  };

  const verifyAndMarkExEmployee = async (params: {
    employeeId: string;
    adminClearanceNotes?: string;
    clearedBy?: string;
    conductAndPerformance?: string;
    sendEmail?: boolean;
  }): Promise<{ success: boolean; message: string; employee?: Employee; relievingLetter?: RelievingLetterData }> => {
    try {
      const res = await fetch('/api/employees/exit/verify-clearance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      const data = await res.json();
      if (data.success && data.employee) {
        setEmployees(prev => {
          const next = prev.map(e => e.id === params.employeeId ? data.employee : e);
          safeSetLocalStorage(STORAGE_KEY_EMPLOYEES, next);
          return next;
        });
        if (data.application) {
          setJobApplications(prev => {
            const next = prev.map(a => a.id === data.application.id ? data.application : a);
            safeSetLocalStorage(STORAGE_KEY_JOB_APPLICATIONS, next);
            return next;
          });
        }
        return { success: true, message: data.message, employee: data.employee, relievingLetter: data.relievingLetter };
      } else {
        return { success: false, message: data.error || 'Failed to mark employee as ex-employee.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while verifying exit clearance.' };
    }
  };

  const lookupRelievingCertificate = async (identifier: string): Promise<{ success: boolean; relievingLetter?: RelievingLetterData; employee?: Employee; application?: JobApplication; exitConcern?: EmployeeExitConcern; message?: string }> => {
    try {
      const res = await fetch(`/api/employees/relieving-letter?identifier=${encodeURIComponent(identifier)}`);
      const data = await res.json();
      if (data.success && data.relievingLetter) {
        return {
          success: true,
          relievingLetter: data.relievingLetter,
          employee: data.employee,
          application: data.application,
          exitConcern: data.exitConcern,
          message: data.message
        };
      } else {
        return { success: false, message: data.error || 'No relieving certificate found.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while looking up relieving certificate.' };
    }
  };

  const resetToDefaults = () => {
    setCompanyConfig(initialCompanyConfig);
    setGalleryItems(initialGalleryItems);
    setSolarPackages(initialSolarPackages);
    setServicesList(initialServicesList);
    setDiscountOffers(initialDiscountOffers);
    setLeadMagnets(initialLeadMagnets);
    setShowcaseOffers(initialShowcaseOffers);
    setTestimonials(initialTestimonials);
    setIsSpecialOffersSectionEnabledState(true);
    setShowcaseDisplayModeState('both');
    setAdminCredentials({ username: 'admin', passwordHash: 'admin' });
    localStorage.clear();

    pushUpdateToServer({
      companyConfig: initialCompanyConfig,
      welcomePackTemplate: initialWelcomePackTemplate,
      galleryItems: initialGalleryItems,
      solarPackages: initialSolarPackages,
      servicesList: initialServicesList,
      discountOffers: initialDiscountOffers,
      leadMagnets: initialLeadMagnets,
      showcaseOffers: initialShowcaseOffers,
      testimonials: initialTestimonials,
      isSpecialOffersSectionEnabled: true,
      showcaseDisplayMode: 'both',
      adminCredentials: { username: 'admin', passwordHash: 'admin' }
    });
  };

  const updateWelcomePackTemplate = async (updated: Partial<WelcomePackTemplate>): Promise<{ success: boolean; message: string }> => {
    try {
      const merged: WelcomePackTemplate = {
        ...welcomePackTemplate,
        ...updated,
        updatedAt: new Date().toISOString()
      };
      setWelcomePackTemplate(merged);
      safeSetLocalStorage(STORAGE_KEY_WELCOME_PACK, merged);
      pushUpdateToServer({ welcomePackTemplate: merged });

      const res = await fetch('/api/admin/welcome-pack/template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(merged)
      });
      const data = await res.json();
      if (data.success) {
        return { success: true, message: 'Welcome Pack template saved & synchronized!' };
      }
      return { success: true, message: 'Saved locally' };
    } catch (err: any) {
      return { success: true, message: 'Saved locally' };
    }
  };

  const resetWelcomePackTemplate = async (): Promise<{ success: boolean; message: string }> => {
    try {
      setWelcomePackTemplate(initialWelcomePackTemplate);
      safeSetLocalStorage(STORAGE_KEY_WELCOME_PACK, initialWelcomePackTemplate);
      pushUpdateToServer({ welcomePackTemplate: initialWelcomePackTemplate });

      await fetch('/api/admin/welcome-pack/template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(initialWelcomePackTemplate)
      });
      return { success: true, message: 'Welcome Pack template restored to official factory defaults!' };
    } catch (err: any) {
      return { success: true, message: 'Restored to defaults locally' };
    }
  };

  const sendWelcomePackEmail = async (params: {
    leadId?: string;
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    customerAddress?: string;
    requestedCapacity?: string;
    selectedPackIds?: string[];
    customNote?: string;
  }): Promise<{ success: boolean; message: string; log?: WelcomePackDispatchLog }> => {
    try {
      const res = await fetch('/api/admin/welcome-pack/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...params,
          sentBy: adminCredentials.username || 'admin'
        })
      });
      const data = await res.json();
      if (data.success) {
        if (data.updatedRequest) {
          setCustomerRequests(prev => {
            const exists = prev.some(r => r.id === data.updatedRequest.id);
            const next = exists 
              ? prev.map(r => r.id === data.updatedRequest.id ? { ...r, ...data.updatedRequest } : r)
              : [data.updatedRequest, ...prev];
            safeSetLocalStorage(STORAGE_KEY_REQUESTS, next);
            return next;
          });
        }
        return { success: true, message: data.message || 'Welcome Pack dispatched via email successfully!', log: data.log };
      } else {
        return { success: false, message: data.error || 'Failed to dispatch Welcome Pack email.' };
      }
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error while dispatching Welcome Pack email.' };
    }
  };

  const logWelcomePackDispatch = async (params: {
    leadId?: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    customerAddress?: string;
    requestedCapacity?: string;
    channel: 'whatsapp' | 'email' | 'both';
    selectedPackIds?: string[];
    status?: 'sent' | 'delivered' | 'failed';
    notes?: string;
    source?: string;
  }): Promise<{ success: boolean; message: string; log?: WelcomePackDispatchLog }> => {
    try {
      const res = await fetch('/api/admin/welcome-pack/log-dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...params,
          sentBy: adminCredentials.username || 'admin'
        })
      });
      const data = await res.json();
      if (data.success && data.updatedRequest) {
        setCustomerRequests(prev => {
          const exists = prev.some(r => r.id === data.updatedRequest.id);
          const next = exists 
            ? prev.map(r => r.id === data.updatedRequest.id ? { ...r, ...data.updatedRequest } : r)
            : [data.updatedRequest, ...prev];
          safeSetLocalStorage(STORAGE_KEY_REQUESTS, next);
          return next;
        });
      }
      return { success: true, message: data.message || 'Dispatch logged successfully', log: data.log };
    } catch (err: any) {
      return { success: false, message: err.message || 'Failed to log dispatch.' };
    }
  };

  const generateWelcomePackWhatsAppText = (params: {
    customerName: string;
    customerAddress?: string;
    requestedCapacity?: string;
    selectedPackIds?: string[];
    customNote?: string;
  }): string => {
    return formatWelcomePackWhatsAppMessage(welcomePackTemplate, params);
  };

  const createWelcomePackWhatsAppUrl = (phone: string, text: string): string => {
    const cleanPhone = phone.replace(/\D/g, '');
    const finalPhone = cleanPhone.startsWith('91') && cleanPhone.length === 12 
      ? cleanPhone 
      : cleanPhone.length === 10 
      ? `91${cleanPhone}` 
      : cleanPhone;
    return `https://api.whatsapp.com/send?phone=${finalPhone}&text=${encodeURIComponent(text)}`;
  };

  return (
    <SiteContext.Provider
      value={{
        companyConfig,
        updateCompanyConfig,
        galleryItems,
        addGalleryItem,
        updateGalleryItem,
        deleteGalleryItem,
        solarPackages,
        updateSolarPackage,
        addSolarPackage,
        deleteSolarPackage,
        servicesList,
        updateService,
        addService,
        deleteService,
        discountOffers,
        addDiscountOffer,
        updateDiscountOffer,
        deleteDiscountOffer,
        toggleDiscountOfferActive,
        leadMagnets,
        addLeadMagnet,
        updateLeadMagnet,
        deleteLeadMagnet,
        toggleLeadMagnetActive,
        showcaseOffers,
        isSpecialOffersSectionEnabled,
        setIsSpecialOffersSectionEnabled,
        showcaseDisplayMode,
        setShowcaseDisplayMode,
        addShowcaseOffer,
        updateShowcaseOffer,
        deleteShowcaseOffer,
        toggleShowcaseOfferActive,
        testimonials,
        addTestimonial,
        updateTestimonial,
        deleteTestimonial,
        toggleTestimonialVisibility,
        replyToTestimonial,
        verifyCustomerForReview,
        submitCustomerReview,
        customerRequests,
        addCustomerRequest,
        updateCustomerRequest,
        deleteCustomerRequest,
        exportRequestsCSV,
        exportRequestsJSON,
        autoThankYouEmailSettings,
        updateAutoThankYouEmailSettings,
        sendManualThankYouEmail,
        adminAlertSettings,
        updateAdminAlertSettings,
        activeLeadAlert,
        missedLeadsAlert,
        unreadLeadsCount,
        adminSeenLeadIds,
        markLeadAsSeen,
        markAllLeadsAsSeen,
        checkAndNotifyMissedLeads,
        dismissLeadAlert,
        triggerLeadAlert,
        triggerWhatsAppLeadAlert,
        requestPushNotificationPermission,
        isAdminLoggedIn,
        loginAdmin,
        logoutAdmin,
        adminCredentials,
        updateAdminCredentials,
        updateAdminPassword,
        resetAdminCredentials,
        ownerEmails,
        addOwnerEmail,
        deleteOwnerEmail,
        isServerSynced,
        isLiveConnected,
        syncWithServer,
        theme,
        toggleTheme,
        setTheme,
        isCareersSectionEnabled,
        setIsCareersSectionEnabled,
        toggleCareersSection,
        jobPostings,
        addJobPosting,
        updateJobPosting,
        deleteJobPosting,
        toggleJobPostingActive,
        jobApplications,
        applyForJob,
        updateJobApplicationStatus,
        sendCustomCandidateEmail,
        deleteJobApplication,
        exportApplicationsCSV,
        exportApplicationsJSON,
        issueOfferLetter,
        lookupOfferLetter,
        respondToOfferLetter,
        submitCandidateOnboarding,
        verifyOnboardingDocument,
        verifyAllCandidateDocuments,
        sendCandidateHRMessage,
        fetchChatMessages,
        issueRelievingLetter,
        employees,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        initiateEmployeeExit,
        resendExitNoticeEmail,
        acknowledgeEmployeeExit,
        verifyAndMarkExEmployee,
        lookupRelievingCertificate,
        dbStatus,
        dbConfig,
        fetchDatabaseStatus,
        testDatabaseConnection,
        configureDatabase,
        migrateToDatabase,
        pullFromDatabase,
        welcomePackTemplate,
        updateWelcomePackTemplate,
        resetWelcomePackTemplate,
        sendWelcomePackEmail,
        logWelcomePackDispatch,
        generateWelcomePackWhatsAppText,
        createWelcomePackWhatsAppUrl,
        resetToDefaults
      }}
    >
      {children}
    </SiteContext.Provider>
  );
};

export const useSiteContext = () => {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error('useSiteContext must be used within a SiteProvider');
  }
  return context;
};
