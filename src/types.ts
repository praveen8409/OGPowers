export interface SolarPackage {
  id?: string | number;
  capacity: string;
  kw: number;
  price: number;
  subsidy: number;
  monthlyUnits: number;
  suitableBill: string;
  warranty: string;
  popular?: boolean;
}

export interface SubsidyTier {
  capacity: string;
  subsidy: number;
  description?: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
}

export interface ProcessStep {
  step: number;
  title: string;
  description: string;
}

export interface FAQItem {
  id?: string | number;
  q: string;
  a: string;
}

export interface GalleryItem {
  id: number | string;
  src: string;
  alt: string;
  span?: string;
  category: 'residential' | 'commercial' | 'atta_mill';
  state: 'bihar' | 'jharkhand';
  capacity: string;
  location: string;
  description?: string;
  youtubeUrl?: string;
}

export interface TestimonialItem {
  id: number | string;
  name: string;
  location: string;
  capacity: string;
  savings: string;
  quote: string;
  rating: number;
  district?: string;
  verified?: boolean;
  verifiedJharkhand?: boolean;
  verifiedState?: 'Bihar' | 'Jharkhand' | string;
  systemType?: 'residential' | 'atta_mill' | 'commercial' | string;
  date?: string;
  leadId?: string;
  hindiQuote?: string;
  isVisible?: boolean; // Controls whether review is displayed on public website
  adminReply?: string; // Admin reply text over feedback
  adminReplyDate?: string;
  adminRepliedBy?: string;
}

export interface WelcomePackDispatchLog {
  id: string;
  leadId: string;
  leadName: string;
  leadPhone: string;
  leadEmail?: string;
  timestamp: string;
  channel: 'whatsapp' | 'email' | 'both';
  selectedKwIds?: string[];
  status: 'sent' | 'delivered' | 'failed';
  notes?: string;
  adminUser?: string;
}

export interface KilowattPackItem {
  id: string;
  kw: number;
  kilowatt?: number;
  title: string;
  hindiTitle?: string;
  titleHindi?: string;
  suitableFor: string;
  hindiSuitableFor?: string;
  suitableForHindi?: string;
  priceEst?: string;
  priceRange?: string;
  subsidy: string;
  netCost?: string;
  netPrice?: string;
  monthlySavings: string;
  spaceRequired: string;
  isSelected?: boolean;
  isPopular?: boolean;
  systemType?: string;
}

export interface WelcomePackTemplate {
  id: string;
  templateName?: string;
  companyName: string;
  hindiCompanyName?: string;
  tagline: string;
  hindiTagline?: string;
  phone: string;
  altPhone?: string;
  whatsappNumber: string;
  email: string;
  websiteUrl: string;
  officeAddress: string;
  hindiOfficeAddress?: string;
  googleMapsLink?: string;
  youtubeUrl?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  gallerySectionUrl?: string;
  reviewsSectionUrl?: string;
  calculatorUrl?: string;
  introHindi?: string;
  introEnglish?: string;
  benefitsHindi?: string[];
  benefitsEnglish?: string[];
  installationHighlights?: { title: string; count: string; desc: string; hindiDesc: string }[];
  kilowattPacks: KilowattPackItem[];
  footerHindi?: string;
  footerEnglish?: string;
  disclaimer?: string;
  updatedAt?: string;

  // Optional nested structures for backwards compatibility
  companyDetails?: {
    englishName?: string;
    hindiName?: string;
    tagline?: string;
    taglineHindi?: string;
    primaryPhone?: string;
    whatsappNumber?: string;
    email?: string;
    officeAddress?: string;
    officeAddressHindi?: string;
  };
  companyLinks?: {
    gallerySectionUrl?: string;
    youtubeUrl?: string;
    facebookUrl?: string;
    websiteUrl?: string;
    googleMapsUrl?: string;
  };
  bilingualIntro?: {
    hindiIntro?: string;
    englishIntro?: string;
  };
}

export interface CustomerRequest {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  monthlyBill?: string;
  capacity?: string;
  message?: string;
  status: 'new' | 'contacted' | 'site_visit_scheduled' | 'quote_sent' | 'completed' | 'cancelled';
  adminNotes?: string;
  callbackDate?: string;
  source?: string;
  thankYouEmailSent?: boolean;
  thankYouEmailSentAt?: string;
  welcomePackSent?: boolean;
  welcomePackSentAt?: string;
  welcomePackChannel?: 'whatsapp' | 'email' | 'both';
  welcomePackDispatches?: WelcomePackDispatchLog[];
  welcomePackSentCount?: number;
  lastWelcomePackSentAt?: string;
  lastWelcomePackChannel?: 'whatsapp' | 'email' | 'both';
}

export interface AutoEmailSettings {
  enabled: boolean;
  subject: string;
  customMessage?: string;
  includeSubsidyGuide?: boolean;
  includeContactDetails?: boolean;
}

export interface DiscountOffer {
  id: string;
  title: string;
  code?: string;
  discountAmount?: string;
  description: string;
  validTill?: string;
  isActive: boolean;
  badgeText?: string;
}

export interface LeadMagnet {
  id: string;
  category: 'residential' | 'commercial' | 'agricultural';
  badge: string;
  badgeColor?: string;
  title: string;
  subtitle: string;
  iconName?: string;
  coverImage: string;
  fileSize: string;
  pages: number;
  pdfTitle: string;
  highlights: string[];
  keyTakeaways: string[];
  isActive?: boolean;
}

export interface CompanyConfig {
  legalName: string;
  shortName: string;
  subTagline: string;
  logoUrl?: string;
  address: string;
  installationsCount: string;
  installationsNote: string;
  phones: string[];
  email: string;
  whatsappNumber: string;
  whatsappMessage: string;
  directorPhoto?: string;
  directorName?: string;
  directorDesignation?: string;
  directorQuote?: string;
  heroBackgroundImage?: string;
  chakkiExcellenceImage?: string;
  tataPartner: {
    issuer: string;
    holder: string;
    registrationNo: string;
    validTill: string;
    signatory: string;
  };
  banks: string[];
  bankHighlights: string[];
  isCareerSectionEnabled?: boolean; // Controls whether Career section & links are displayed on public website
}

export interface ShowcaseOffer {
  id: string;
  type: 'special_offer' | 'successful_installation';
  title: string;
  badgeText?: string;
  discountOrCapacity?: string;
  locationOrValidTill?: string;
  offerDeadline?: string;
  installationDate?: string;
  location?: string;
  description: string;
  imageUrl: string;
  youtubeUrl?: string;
  ctaText?: string;
  isActive: boolean;
  createdAt?: string;
}

export interface AdminAlertSettings {
  browserNotificationsEnabled: boolean;
  soundAlertsEnabled: boolean;
  whatsappAlertsEnabled: boolean;
  adminWhatsAppNumber: string;
  autoOpenWhatsAppOnSubmission: boolean;
}

export interface JobPosting {
  id: string;
  title: string;
  department: 'Engineering' | 'Sales & BD' | 'Operations & Installation' | 'Design & Planning' | 'Customer Support' | 'Finance & Accounts';
  location: string;
  type: 'Full-Time' | 'Part-Time' | 'Internship' | 'Contract';
  experience: string;
  openings: number;
  salaryRange: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  perks: string[];
  isActive: boolean;
  isUrgent?: boolean;
  postedDate: string;
}

export type ApplicationStatus = 
  | 'applied' 
  | 'under_review' 
  | 'interview_scheduled' 
  | 'selected' 
  | 'offer_issued' 
  | 'offer_accepted' 
  | 'offer_rejected' 
  | 'onboarding_submitted' 
  | 'documents_verified' 
  | 'active_employee' 
  | 'relieved' 
  | 'rejected' 
  | 'not_selected';

export interface ApplicationEmailLog {
  stage: string;
  sentAt: string;
  subject: string;
  messagePreview: string;
}

export interface CandidateHRMessage {
  id: string;
  sender: 'candidate' | 'hr_admin';
  senderName: string;
  message: string;
  sentAt: string;
}

export interface OfferLetterData {
  offerId: string; // e.g. OGP-OFFER-2026-8921
  issuedDate: string;
  designation: string;
  department: string;
  workLocation: string; // e.g. "Gaya Head Office & Bihar Project Sites"
  joiningDate: string;
  acceptanceDeadline: string; // Date & Time deadline
  monthlyInHandSalary: string; // e.g. "₹ 28,000 / month"
  annualCtc: string; // e.g. "₹ 3,36,000 / annum"
  salaryNotice: string; // Explaining direct in-hand salary with no PF deduction
  probationPeriod: string; // e.g. "3 Months"
  reportingManager: string; // e.g. "Praveen Kumar / Lead Technical Director"
  workingHours: string; // e.g. "9:30 AM - 6:30 PM (Mon - Sat)"
  termsAndConditions: string[];
  status: 'pending' | 'accepted' | 'rejected' | 'expired';
  acceptedAt?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  candidateDigitalSignature?: string;
  candidateRemarks?: string;
  verificationHash?: string;
}

export interface OnboardingDocumentItem {
  id: string;
  docType: 'pan_card' | 'aadhar_card' | 'qualification_degree' | 'experience_relieving' | 'bank_passbook_cheque' | 'photo' | 'other';
  title: string;
  docNumber?: string;
  fileName?: string;
  fileBase64?: string;
  uploadedAt: string;
  status: 'pending' | 'verified' | 'needs_correction' | 'rejected';
  verifiedBy?: string;
  verifiedAt?: string;
  verificationNotes?: string;
}

export interface CandidateOnboardingData {
  submittedAt?: string;
  personalDetails: {
    fullName: string;
    dob: string;
    gender: string;
    bloodGroup: string;
    fatherOrSpouseName: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
    emergencyRelation: string;
    permanentAddress: string;
    currentAddress: string;
  };
  bankDetails: {
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    accountHolderName: string;
    branchName: string;
    upiId?: string;
    isVerified?: boolean;
    verifiedAt?: string;
    salaryStructureAcknowledged: boolean; // Direct in-hand salary without PF
  };
  identification: {
    panNumber: string;
    aadharNumber: string;
  };
  qualification: {
    highestDegree: string;
    specialization: string;
    collegeOrUniversity: string;
    passingYear: string;
    percentageOrCgpa: string;
  };
  previousExperience?: {
    hasPreviousExperience: boolean;
    previousCompany?: string;
    previousDesignation?: string;
    tenureMonths?: string;
    lastDrawnMonthlySalary?: string;
    reasonForLeaving?: string;
  };
  documents: OnboardingDocumentItem[];
  overallStatus: 'not_started' | 'in_progress' | 'submitted' | 'verified' | 'needs_correction';
  candidateDeclaration: boolean;
  candidateSignatureName: string;
}

export interface RelievingLetterData {
  relievingId: string; // e.g. OGP-REL-2026-1043
  issuedDate: string;
  employeeName: string;
  employeeId?: string;
  designation: string;
  department: string;
  joiningDate: string;
  lastWorkingDate: string;
  reasonForExit?: string;
  conductAndPerformance: string; // e.g. "Dedicated, exemplary, and professional conduct"
  authorizedSignatory: string;
  signatoryDesignation: string;
  sentViaEmailAt?: string;
  isDelivered: boolean;
  verificationHash: string;
}

export interface EmployeeExitConcern {
  concernId: string; // e.g. OGP-EXIT-2026-001
  employeeId: string;
  employeeName: string;
  designation: string;
  department: string;
  joiningDate: string;
  initiatedAt: string;
  initiatedBy: string;
  reasonForExit: string;
  lastWorkingDate: string;
  handoverItems: string[];
  termsAndConditions: string[];
  status: 'notice_issued' | 'candidate_acknowledged' | 'admin_verified' | 'relieved_completed';
  candidateAcknowledgedAt?: string;
  candidateDigitalSignature?: string;
  candidateRemarks?: string;
  adminClearanceNotes?: string;
  adminClearedAt?: string;
  clearedBy?: string;
}

export interface Employee {
  id: string; // e.g. EMP-OGP-2026-001
  applicationId?: string; // Reference to JobApplication if hired from recruitment
  fullName: string;
  email: string;
  phone: string;
  designation: string;
  department: 'Engineering' | 'Sales & BD' | 'Operations & Installation' | 'Design & Planning' | 'Customer Support' | 'Finance & Accounts' | 'Management';
  workLocation: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Internship' | 'Contract';
  dateOfJoining: string;
  monthlySalary: string;
  annualCtc?: string;
  status: 'active' | 'on_notice' | 'relieved' | 'ex_employee' | 'suspended';
  reportingManager?: string;
  gender?: string;
  dob?: string;
  bloodGroup?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyRelation?: string;
  currentAddress?: string;
  permanentAddress?: string;
  panNumber?: string;
  aadharNumber?: string;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  accountHolderName?: string;
  branchName?: string;
  upiId?: string;
  kycStatus: 'pending' | 'verified' | 'rejected';
  kycVerifiedAt?: string;
  exitConcern?: EmployeeExitConcern;
  relievingLetter?: RelievingLetterData;
  createdAt: string;
  updatedAt?: string;
  notes?: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  department?: string;
  candidateName: string;
  email: string;
  phone: string;
  location: string;
  experienceYears: string;
  currentCompany?: string;
  currentCtc?: string;
  expectedCtc?: string;
  noticePeriod?: string;
  portfolioUrl?: string;
  linkedinUrl?: string;
  resumeFileName?: string;
  resumeBase64?: string;
  coverLetter?: string;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt?: string;
  interviewDate?: string;
  interviewMode?: 'In-Person (Gaya Head Office)' | 'Google Meet / Online' | 'Telephonic';
  interviewNotes?: string;
  adminNotes?: string;
  emailLogs?: ApplicationEmailLog[];
  offerLetter?: OfferLetterData;
  onboarding?: CandidateOnboardingData;
  relievingLetter?: RelievingLetterData;
  hrMessages?: CandidateHRMessage[];
  employeeId?: string;
}

export type DatabaseType = 'local' | 'postgres' | 'sql' | 'mongodb';
export type EnvironmentType = 'development' | 'production';

export interface DatabaseStatus {
  activeType: DatabaseType;
  environment: EnvironmentType;
  connected: boolean;
  message: string;
  host?: string;
  databaseName?: string;
  latencyMs?: number;
  stats?: {
    customerRequests: number;
    employees: number;
    jobApplications: number;
    jobPostings: number;
    solarPackages: number;
    galleryItems: number;
    testimonials: number;
  };
  lastSync?: string;
}

export interface DatabaseConfigInfo {
  type: DatabaseType;
  environment: EnvironmentType;
  databaseName?: string;
  postgresUrlConfigured: boolean;
  mongodbUriConfigured: boolean;
  postgresUrlMasked?: string;
  mongodbUriMasked?: string;
}


