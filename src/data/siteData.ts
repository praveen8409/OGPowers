import { SolarPackage, SubsidyTier, ServiceItem, ProcessStep, FAQItem, GalleryItem, TestimonialItem, CompanyConfig, DiscountOffer, LeadMagnet, ShowcaseOffer, JobPosting, JobApplication, Employee, WelcomePackTemplate, KilowattPackItem } from '../types';

export const initialLeadMagnets: LeadMagnet[] = [
  {
    id: 'residential-guide',
    category: 'residential',
    badge: 'Homeowners & Societies',
    badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    title: 'PM Surya Ghar 2026: Rooftop Solar & ₹78,000 Subsidy Blueprint',
    subtitle: 'Step-by-step guide on claiming maximum government subsidy, net-metering approval rules in Bihar & Jharkhand, and zero-down EMI options.',
    iconName: 'Home',
    coverImage: 'https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&q=80&w=800',
    fileSize: '2.4 MB PDF',
    pages: 14,
    pdfTitle: 'PM_Surya_Ghar_2026_Subsidy_Guide_OGPowers.pdf',
    highlights: [
      'Exact breakdown of ₹30,000 to ₹78,000 Central Govt Subsidy',
      'Net-metering application & grid synchronization checklist',
      'Bank tie-ups for 7% low-interest solar collateral-free loans',
      'Monthly bill reduction formula & rooftop space calculator'
    ],
    keyTakeaways: [
      '1kW - 3kW receives direct DBT subsidy directly into bank account.',
      'Pays for itself in 3-4 years with 25+ years of free electricity.',
      'Complete list of approved DISCOM net-meters & safety standards.'
    ],
    isActive: true
  },
  {
    id: 'commercial-guide',
    category: 'commercial',
    badge: 'Commercial & Factories',
    badgeColor: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    title: 'Commercial Solar ROI & 40% Tax Savings (Accelerated Depreciation) Handbook',
    subtitle: 'How industrial plants, hospitals, hotels, and businesses reduce electricity overheads by 75% and maximize tax benefits under Section 80IA.',
    iconName: 'Factory',
    coverImage: 'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&q=80&w=800',
    fileSize: '3.8 MB PDF',
    pages: 22,
    pdfTitle: 'Commercial_Solar_Tax_Savings_Blueprint_OGPowers.pdf',
    highlights: [
      '40% Accelerated Depreciation tax deduction guide for CFOs',
      'OPEX vs CAPEX financial models for commercial installations',
      'Peak tariff reduction & maximum demand charge minimization',
      'Case studies: Hospital, cold storage, and factory installations'
    ],
    keyTakeaways: [
      'Write off 40% of system cost in Year 1 as depreciation.',
      'Achieve breakeven in 2.5 to 3.2 years.',
      'Custom hybrid setups with diesel generator synchronization.'
    ],
    isActive: true
  },
  {
    id: 'agricultural-guide',
    category: 'agricultural',
    badge: 'Flour Mills & Agricultural',
    badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    title: 'Atta Chakki & Heavy Motor Solar Power Conversion Handbook',
    subtitle: 'Run heavy 10HP to 50HP flour mills, cold storages, and irrigation pumps on 100% solar power with zero diesel dependency.',
    iconName: 'Zap',
    coverImage: 'https://images.unsplash.com/photo-1592833159057-65003b57f827?auto=format&fit=crop&q=80&w=800',
    fileSize: '3.1 MB PDF',
    pages: 18,
    pdfTitle: 'Atta_Chakki_Solar_Conversion_Guide_OGPowers.pdf',
    highlights: [
      'VFD (Variable Frequency Drive) technology for heavy motor start loads',
      'How to eliminate monthly ₹30,000+ diesel expenses completely',
      'Custom sizing guide for 10HP, 15HP, 20HP & 30HP Atta Mills',
      'PM-KUSUM scheme guidelines & rural business subsidies'
    ],
    keyTakeaways: [
      'VFD smoothly powers heavy motor startup torque without tripping.',
      'Operates seamlessly during power outages without grid supply.',
      'Boosts daily grinding output by operating continuously on free solar.'
    ],
    isActive: true
  }
];

export const initialDiscountOffers: DiscountOffer[] = [
  {
    id: "offer-1",
    title: "PM Surya Ghar Monsoon Special Subsidy Bonus",
    code: "SURYA10K",
    discountAmount: "Flat ₹10,000 Extra Rebate",
    description: "Special instant discount on 3 kW & 5 kW domestic rooftop solar installations booked this week along with ₹78,000 Govt subsidy.",
    validTill: "31st August 2026",
    isActive: true,
    badgeText: "Limited Period Offer"
  },
  {
    id: "offer-2",
    title: "Chakki Atta Mill 3-Phase Solar Drive Discount",
    code: "ATTAMILL10",
    discountAmount: "Up to ₹25,000 Off on VFD Drives",
    description: "Special seasonal rebate on heavy-duty 15 kW to 50 kW Chakki Atta Mill & Flour Mill solar power drive installations in Bihar and Jharkhand.",
    validTill: "15th September 2026",
    isActive: true,
    badgeText: "Atta Mill Special"
  }
];

export const companyConfig: CompanyConfig = {
  legalName: "O. G. Powers (INDIA) Pvt. Ltd.",
  shortName: "OG Powers",
  subTagline: "Registered Vendor of PM Surya Ghar Muft Bijli Yojana",
  logoUrl: "/assets/brand/logo.svg",
  address: "Khiryawan Bazaar, Gaya - Bodhgaya Rd, opposite HP Gas Agency, Gaya, Bihar 824231",
  installationsCount: "200+",
  installationsNote: "Installations across Bihar And Jharkhand — Domestic + Commercial + Chakki Atta Mill",
  phones: ["9905355016", "9386001805"],
  email: "inforogpowers@gmail.com",
  whatsappNumber: "919905355016",
  whatsappMessage: "Hello OG Powers Team, I want complete information regarding Solar Panel Installation under PM Surya Ghar Muft Bijli Yojana and Chakki Atta Mill solar drive. Please share subsidy, pricing, finance, installation process and site visit details.",
  directorPhoto: "/assets/brand/director.jpg",
  directorName: "Director, O. G. Powers",
  directorDesignation: "Managing Director",
  directorQuote: "Under our leadership, O. G. Powers (INDIA) Pvt. Ltd. is built on a simple commitment: right system sizing, transparent pricing, hassle-free subsidy paperwork, and lifetime engineering support that stands behind our 25–30 year warranty.",
  heroBackgroundImage: "/assets/installations/install-5.jpg",
  chakkiExcellenceImage: "/assets/installations/install-6.jpg",
  tataPartner: {
    issuer: "Loom Solar",
    holder: "O. G. Powers (INDIA) Pvt. Ltd.",
    registrationNo: "R-2505-1829",
    validTill: "31st March 2026",
    signatory: "Shivram Bikkina, Chief – Solar Rooftop Business"
  },
  banks: [
    "Punjab National Bank",
    "State Bank of India",
    "Canara Bank",
    "Indian Bank",
    "Bank of Maharashtra",
    "Union Bank of India",
    "Bank of Baroda"
  ],
  bankHighlights: [
    "Loan facility available with 7 government bank partners",
    "100% finance available for select solar company systems",
    "EMI options starting from ₹2,000 per month",
    "Subsidy disbursed directly to your Aadhaar-linked bank account"
  ]
};

export const navLinks = [
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#subsidy", label: "Subsidy" },
  { href: "#free-guides", label: "Free Guides" },
  { href: "#testimonials", label: "Reviews" },
  { href: "#calculator", label: "Calculator" },
  { href: "#packages", label: "Packages" },
  { href: "#gallery", label: "Gallery" },
  { href: "#finance", label: "Finance" },
  { href: "#process", label: "Process" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" }
];

export const subsidyTiers: SubsidyTier[] = [
  { capacity: "1 kW System", subsidy: 30000, description: "Flat ₹30,000 central government subsidy credited directly to your account." },
  { capacity: "2 kW System", subsidy: 60000, description: "Flat ₹60,000 central government subsidy credited directly to your account." },
  { capacity: "3 kW – 10 kW", subsidy: 78000, description: "Maximum cap of ₹78,000 central government subsidy credited directly." }
];

export const solarPackages: SolarPackage[] = [
  { capacity: "3 kW", kw: 3, price: 210000, subsidy: 78000, monthlyUnits: 360, suitableBill: "₹1,800 – ₹2,500 / month", warranty: "25–30 years", popular: true },
  { capacity: "4 kW", kw: 4, price: 280000, subsidy: 78000, monthlyUnits: 480, suitableBill: "₹2,500 – ₹3,300 / month", warranty: "25–30 years" },
  { capacity: "5 kW", kw: 5, price: 355000, subsidy: 78000, monthlyUnits: 600, suitableBill: "₹3,300 – ₹4,200 / month", warranty: "25–30 years", popular: true },
  { capacity: "6 kW", kw: 6, price: 425000, subsidy: 78000, monthlyUnits: 720, suitableBill: "₹4,200 – ₹5,000 / month", warranty: "25–30 years" },
  { capacity: "7 kW", kw: 7, price: 490000, subsidy: 78000, monthlyUnits: 840, suitableBill: "₹5,000 – ₹5,800 / month", warranty: "25–30 years" },
  { capacity: "8 kW", kw: 8, price: 540000, subsidy: 78000, monthlyUnits: 960, suitableBill: "₹5,800 – ₹6,700 / month", warranty: "25–30 years" },
  { capacity: "9 kW", kw: 9, price: 580000, subsidy: 78000, monthlyUnits: 1080, suitableBill: "₹6,700 – ₹7,500 / month", warranty: "25–30 years" },
  { capacity: "10 kW", kw: 10, price: 650000, subsidy: 78000, monthlyUnits: 1200, suitableBill: "₹7,500+ / month", warranty: "25–30 years" }
];

export const servicesList: ServiceItem[] = [
  {
    id: "residential",
    title: "Residential Rooftop Solar",
    description: "Right-sized rooftop solar systems for homes, from 1 kW to 10 kW, custom matched to your monthly electricity bill under PM Surya Ghar Yojana.",
    iconName: "Home"
  },
  {
    id: "atta_mill",
    title: "Chakki Atta Mill Solar Drive",
    description: "Specialized 15 kW to 50 kW 3-phase heavy-duty solar installations for Chakki Atta Mills, flour mills, and oil expellers to eliminate heavy commercial electricity bills in Bihar & Jharkhand.",
    iconName: "Zap"
  },
  {
    id: "commercial",
    title: "Commercial & Industrial Solar",
    description: "Large-capacity rooftop arrays for factories, warehouses, schools, hospitals and commercial buildings across Bihar and Jharkhand.",
    iconName: "Building2"
  },
  {
    id: "subsidy",
    title: "PM Surya Ghar Subsidy Assistance",
    description: "End-to-end support for applying, tracking, and receiving your central government subsidy up to ₹78,000.",
    iconName: "ShieldCheck"
  },
  {
    id: "netmetering",
    title: "Net-Metering Coordination",
    description: "We handle all liaison work with SBPDCL / NBPDCL / JBVNL for net meter testing, approval, and grid connection.",
    iconName: "Zap"
  },
  {
    id: "finance",
    title: "Solar Loan & EMI Facilitation",
    description: "Tie-ups with 7 major government banks for easy solar financing with low interest rates and EMIs from ₹2,000/month.",
    iconName: "Landmark"
  },
  {
    id: "maintenance",
    title: "Annual Maintenance & Support",
    description: "Regular panel cleaning, thermal inspection, inverter monitoring and prompt local after-sales service in Gaya, Patna, Ranchi and Dhanbad.",
    iconName: "Wrench"
  }
];

export const processSteps: ProcessStep[] = [
  { step: 1, title: "Free Site Visit", description: "Our technical team inspects your rooftop area, shading, structure and sanctioned load to recommend the optimal system." },
  { step: 2, title: "System Design & Quotation", description: "You receive a customized capacity proposal with complete transparent pricing, subsidy calculation and generation metrics." },
  { step: 3, title: "Subsidy & Loan Paperwork", description: "We submit your PM Surya Ghar Yojana application on the national portal and assist with government bank loan documentation." },
  { step: 4, title: "Certified Installation", description: "Loom Solar authorised technicians mount tier-1 panels, high-efficiency inverters, and heavy-duty galvanized structures with full safety standards." },
  { step: 5, title: "Net-Metering & Commissioning", description: "We coordinate with electricity discom officials for net-meter installation, testing, and official grid synchronization." },
  { step: 6, title: "Subsidy Credit & Handover", description: "Subsidy is directly credited to your Aadhaar-linked bank account, and your system is handed over with 25-30 year warranty documents." }
];

export const faqList: FAQItem[] = [
  {
    q: "What is the PM Surya Ghar Muft Bijli Yojana?",
    a: "It is the Central Government scheme that gives households a direct subsidy for installing rooftop solar — up to ₹78,000 for systems of 3 kW and above — with the goal of providing up to 300 units of free electricity every month."
  },
  {
    q: "Can OG Powers install Solar for Chakki Atta Mill / Flour Mills?",
    a: "Yes! OG Powers specializes in heavy-duty 3-phase Solar VFD drive systems specifically engineered for Chakki Atta Mills, Rice Mills, and Oil Expellers ranging from 15 kW to 50 kW in Bihar and Jharkhand. These cut diesel & commercial power expenses by up to 90%."
  },
  {
    q: "How much subsidy will I get for domestic rooftop solar?",
    a: "Subsidy is flat ₹30,000 for a 1 kW system, ₹60,000 for a 2 kW system, and a maximum flat ₹78,000 for any system from 3 kW up to 10 kW."
  },
  {
    q: "Which documents are needed for the subsidy?",
    a: "You need Aadhaar Card, Voter ID Card, PAN Card, your latest electricity bill, and a bank passbook copy or cancelled cheque. Your bank account must be linked with Aadhaar for the direct benefit transfer."
  },
  {
    q: "Is loan financing available for solar installation?",
    a: "Yes! OG Powers has official tie-ups with Punjab National Bank, State Bank of India, Canara Bank, Indian Bank, Bank of Maharashtra, Union Bank of India and Bank of Baroda, with EMIs starting from ₹2,000/month. 100% financing is available for select systems."
  },
  {
    q: "What warranty do the solar panels carry?",
    a: "Tier-1 panels installed by OG Powers come with a 25 to 30 year performance warranty and 10 to 12 year product warranty from top manufacturer partners like Loom Solar, Waaree, and Tata Power Solar."
  },
  {
    q: "Which solar panel brands does OG Powers install?",
    a: "O. G. Powers (INDIA) Pvt. Ltd. is an authorised Loom Solar partner and also installs high-efficiency modules from Waaree, Adani Solar, Havells, Luminous, and Tata Power Solar."
  },
  {
    q: "How long does the installation take?",
    a: "Physical installation on your roof takes only 1–2 days. The complete process including discom net-metering and subsidy clearance typically takes 2–3 weeks."
  }
];

export const galleryItems: GalleryItem[] = [
  {
    id: 1,
    src: "/assets/installations/install-1.jpg",
    alt: "OG Powers technician inspecting residential solar inverter setup in Gaya, Bihar",
    category: "residential",
    state: "bihar",
    capacity: "5 kW On-Grid",
    location: "Khiryawan, Gaya, Bihar",
    description: "PM Surya Ghar 5 kW rooftop setup with net metering by SBPDCL.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  },
  {
    id: 2,
    src: "/assets/installations/install-2.jpg",
    alt: "Rooftop solar panel array installed by OG Powers in Bodhgaya, Bihar",
    category: "residential",
    state: "bihar",
    capacity: "10 kW Rooftop System",
    location: "Bodhgaya Road, Gaya, Bihar",
    description: "High-efficiency bi-facial Loom Solar rooftop array for a residential complex.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  },
  {
    id: 3,
    src: "/assets/installations/install-3.jpg",
    alt: "Chakki Atta Mill Heavy Duty Solar Power Plant in Hazaribagh, Jharkhand",
    category: "atta_mill",
    state: "jharkhand",
    capacity: "25 kW Chakki Atta Mill",
    location: "Hazaribagh, Jharkhand",
    description: "Direct solar drive setup powering a 30 HP Flour Mill & Atta Chakki system with 0 commercial bill.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  },
  {
    id: 4,
    src: "/assets/installations/install-4.jpg",
    alt: "OG Powers engineer inspecting 20 kW Atta Mill Solar Drive setup in Nawada, Bihar",
    category: "atta_mill",
    state: "bihar",
    capacity: "20 kW Atta Mill Solar",
    location: "Nawada, Bihar",
    description: "Heavy-duty 3-phase Solar Inverter powering commercial flour mill & oil expeller.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  },
  {
    id: 5,
    src: "/assets/installations/install-5.jpg",
    alt: "Large commercial rooftop solar installation walkway across Ranchi, Jharkhand",
    category: "commercial",
    state: "jharkhand",
    capacity: "50 kW Industrial Array",
    location: "Kokar Industrial Area, Ranchi, Jharkhand",
    description: "50 kW Industrial Solar Plant installed with heavy galvanized structure and net-metering under JBVNL.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  },
  {
    id: 6,
    src: "/assets/installations/install-6.jpg",
    alt: "Commercial rooftop solar array inspection by OG Powers engineer in Patna",
    category: "commercial",
    state: "bihar",
    capacity: "25 kW Commercial",
    location: "Patna - Gaya Highway, Bihar",
    description: "Commercial grid-tie solar system powering a highway hospital & diagnostic center.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  },
  {
    id: 7,
    src: "/assets/installations/install-7.jpg",
    alt: "Elevated rooftop solar mounting structure over water tank in Dhanbad, Jharkhand",
    category: "residential",
    state: "jharkhand",
    capacity: "7 kW Elevated System",
    location: "Bank More, Dhanbad, Jharkhand",
    description: "Custom high-rise elevated solar frame creating usable shaded roof terrace.",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  }
];

export const testimonials: TestimonialItem[] = [
  {
    id: 1,
    name: "Rajesh Kumar Sharma",
    location: "Gaya - Bodhgaya Rd, Gaya, Bihar",
    district: "Gaya",
    capacity: "5 kW On-Grid Rooftop System",
    systemType: "residential",
    savings: "Bill dropped from ₹4,200 to ₹140 / mo",
    quote: "OG Powers handled everything from start to finish. From the PM Surya Ghar national portal application to net-metering synchronization with SBPDCL. The ₹78,000 direct subsidy was credited straight to my SBI bank account within 3 weeks!",
    hindiQuote: "पीएम सूर्य घर योजना में ₹78,000 की सरकारी सब्सिडी सीधे खाते में आ गई। बिजली बिल अब लगभग शून्य है।",
    rating: 5,
    verified: true,
    isVisible: true,
    adminReply: "Thank you Rajesh Ji! We are delighted that your ₹78,000 PM Surya Ghar DBT subsidy was processed smoothly and your SBPDCL net-meter is generating clean power.",
    adminReplyDate: "July 2026",
    adminRepliedBy: "O.G. Powers Engineering Team",
    date: "July 2026"
  },
  {
    id: 2,
    name: "Vikash Chandra Mahto",
    location: "Bariatu Road, Ranchi, Jharkhand",
    district: "Ranchi",
    capacity: "5 kW PM Surya Ghar Rooftop Plant",
    systemType: "residential",
    savings: "Electricity bill dropped from ₹4,800 to ₹160 / mo",
    quote: "Installed a 5 kW Loom Solar Mono-PERC rooftop plant in Ranchi. O.G. Powers executed JBVNL net-metering inspection and subsidy paperwork with zero hassle. Excellent execution across Jharkhand!",
    hindiQuote: "रांची में 5 kW सोलर प्लांट लगवाया। जेबीवीएनएल नेट-मीटरिंग और सब्सिडी का पूरा काम ओ.जी. पावर्स ने बिना किसी परेशानी के करा दिया।",
    rating: 5,
    verified: true,
    isVisible: true,
    adminReply: "Thank you Vikash Ji! We take pride in delivering top-tier solar engineering and seamless JBVNL net-metering approvals across Ranchi and all of Jharkhand.",
    adminReplyDate: "August 2026",
    adminRepliedBy: "O.G. Powers Jharkhand Project Lead",
    date: "August 2026"
  },
  {
    id: 3,
    name: "Manoj Prasad Choudhary",
    location: "Bypass Road, Nawada, Bihar",
    district: "Nawada",
    capacity: "25 kW Heavy-Duty Chakki Atta Mill Solar Drive",
    systemType: "atta_mill",
    savings: "Saved over ₹28,000 / mo in power & diesel",
    quote: "We run a 30 HP Flour Mill & Mustard Oil Expeller. OG Powers designed a 3-phase Solar VFD drive system. Even on cloudy days, the solar torque is strong and our commercial power bills have reduced by over 90%. Exceptional engineering!",
    hindiQuote: "चक्की आटा मिल और तेल पेराई के लिए 25 किलोवाट का सोलर सेटअप लगवाया। महीने का 28,000 का खर्च बच रहा है।",
    rating: 5,
    verified: true,
    isVisible: true,
    adminReply: "Honored to support your industrial mill in Nawada, Manoj Ji! Our heavy-duty 3-phase solar drives are tailored to deliver uninterrupted torque for flour mills and oil expellers.",
    adminReplyDate: "May 2026",
    adminRepliedBy: "Director, O.G. Powers",
    date: "May 2026"
  },
  {
    id: 4,
    name: "Sanjay Kumar Agarwal",
    location: "Bank More, Dhanbad, Jharkhand",
    district: "Dhanbad",
    capacity: "15 kW Commercial Rooftop Solar Array",
    systemType: "commercial",
    savings: "Saved ₹16,500 / mo on retail showroom power",
    quote: "We power our multi-storey retail showroom in Dhanbad via O.G. Powers. Their galvanized elevated structure design optimized our rooftop parking space and electricity expenses plunged immediately.",
    hindiQuote: "धनबाद में शोरूम की छत पर 15 kW सोलर लगाया। छत की जगह का पूरा सदुपयोग हुआ और बिजली बिल में भारी बचत हो रही है।",
    rating: 5,
    verified: true,
    isVisible: true,
    adminReply: "Thank you Sanjay Ji! Our custom elevated structures provide both maximum solar harvest and full shaded roof utilization for commercial complexes across Dhanbad.",
    adminReplyDate: "June 2026",
    adminRepliedBy: "Chief Technical Officer, O.G. Powers",
    date: "June 2026"
  },
  {
    id: 5,
    name: "Dr. Ananya Mishra",
    location: "Civil Lines, Gaya, Bihar",
    district: "Gaya",
    capacity: "3 kW Residential Solar Plant",
    systemType: "residential",
    savings: "Zero net monthly electricity bill",
    quote: "We installed Loom Solar mono-PERC panels through OG Powers. The team is remarkably knowledgeable. Our PNB solar loan was approved in just 4 days with low EMI. The solar app monitoring is flawless.",
    hindiQuote: "लोन की प्रक्रिया पीएनबी बैंक से बहुत आसान रही। 4 दिन में अप्रूवल मिल गया और घर का बिल शून्य हो गया।",
    rating: 5,
    verified: true,
    isVisible: true,
    adminReply: "Thank you Dr. Ananya! We are proud to partner with PNB for quick collateral-free solar financing for families across Gaya.",
    adminReplyDate: "June 2026",
    adminRepliedBy: "O.G. Powers Customer Support",
    date: "June 2026"
  },
  {
    id: 6,
    name: "Priya Kumari & Subhash Singh",
    location: "Bistupur, Jamshedpur, Jharkhand",
    district: "Jamshedpur",
    capacity: "6 kW Bi-Facial Rooftop Solar System",
    systemType: "residential",
    savings: "Saved ₹5,800 / mo with central AC backup",
    quote: "Living in Jamshedpur, power tariffs are rising. O.G. Powers installed bi-facial panels that generate power from both sides. The PM Surya Ghar subsidy was credited smoothly, making it our smartest home investment.",
    hindiQuote: "जमशेदपुर में बाई-फेशियल सोलर पैनल लगवाए। दोनों तरफ से बिजली बनती है और सरकारी सब्सिडी भी खाते में समय पर आई।",
    rating: 5,
    verified: true,
    isVisible: true,
    date: "May 2026"
  },
  {
    id: 7,
    name: "Rakesh Ranjan",
    location: "Kankarbagh, Patna, Bihar",
    district: "Patna",
    capacity: "10 kW Rooftop Commercial Array",
    systemType: "commercial",
    savings: "Saved ₹9,500 / mo on diagnostic clinic power",
    quote: "Installed a 10 kW rooftop array for our multi-floor diagnostic laboratory in Patna. The heavy galvanized mounting structure easily withstood monsoon gusts. SBPDCL bi-directional net meter generation has been stellar.",
    hindiQuote: "पटना में क्लीनिक की छत पर 10 kW का सिस्टम लगवाया। गैल्वनाइज्ड स्ट्रक्चर बहुत मजबूत है और बैकअप बेहतरीन है।",
    rating: 5,
    verified: true,
    isVisible: true,
    date: "April 2026"
  },
  {
    id: 8,
    name: "Manoj Soren",
    location: "Sector 4, Bokaro Steel City, Jharkhand",
    district: "Bokaro",
    capacity: "20 kW Solar Flour Mill & Heavy VFD Drive",
    systemType: "atta_mill",
    savings: "Saved ₹21,000 / mo in diesel generator expenses",
    quote: "Installed heavy-duty solar VFD drive for our flour mill and grinding units in Bokaro. Zero dependence on diesel generators and continuous daytime milling uninterrupted. Outstanding support from OG Powers team!",
    hindiQuote: "बोकारो में चक्की और ग्राइंडिंग के लिए सोलर ड्राइव लगाया। अब डीजल जनरेटर का खर्च पूरी तरह बंद और कमाई बढ़ गई।",
    rating: 5,
    verified: true,
    isVisible: true,
    date: "July 2026"
  },
  {
    id: 9,
    name: "Er. Amit Kumar Singh",
    location: "Brahmapura, Muzaffarpur, Bihar",
    district: "Muzaffarpur",
    capacity: "5 kW PM Surya Ghar Rooftop",
    systemType: "residential",
    savings: "Bill reduced from ₹5,100 to ₹180 / mo",
    quote: "As a civil engineer, I was very particular about structural integrity and wiring. OG Powers used top-grade DC cables, IP66 distribution boxes, and tier-1 bifacial panels. NBPDCL inspection passed on the first attempt.",
    hindiQuote: "मुजफ्फरपुर में 5 kW सिस्टम लगवाया। वायरिंग और पैनल की क्वालिटी टॉप क्लास है। एनबीपीडीसीएल इंस्पेक्शन तुरंत क्लियर हुआ।",
    rating: 5,
    verified: true,
    isVisible: true,
    adminReply: "Coming from an engineer, your appreciation for our structural and electrical standards means the world to our project team!",
    adminReplyDate: "March 2026",
    adminRepliedBy: "Chief Technical Officer, O.G. Powers",
    date: "March 2026"
  },
  {
    id: 10,
    name: "Dr. R. K. Pandey",
    location: "Matwari, Hazaribagh, Jharkhand",
    district: "Hazaribagh",
    capacity: "5 kW Residential On-Grid Solar",
    systemType: "residential",
    savings: "Monthly electricity bill reduced from ₹4,100 to ₹110 / mo",
    quote: "Very impressed with the prompt installation in Hazaribagh. The net meter tracks daily solar generation on the mobile app. Highly recommended solar installation partner across Jharkhand.",
    hindiQuote: "हजारीबाग में 5 kW का सिस्टम लगवाया। ऐप पर रोज़ की बिजली उत्पादन दिखता है और बिल नाममात्र का रह गया है।",
    rating: 5,
    verified: true,
    isVisible: true,
    date: "June 2026"
  },
  {
    id: 11,
    name: "Pankaj Kumar Yadav",
    location: "Rampur, Bihar Sharif, Nalanda, Bihar",
    district: "Nalanda",
    capacity: "20 kW Solar Flour Mill Drive",
    systemType: "atta_mill",
    savings: "Saved ₹22,500 / mo in electricity overhead",
    quote: "Direct solar drive for our rural flour mill in Nalanda. We no longer worry about power cuts or erratic rural voltage fluctuations. The inverter smoothly runs both 20 HP motor and auxiliary loads.",
    hindiQuote: "नालंदा में आटा चक्की के लिए सीधा सोलर ड्राइव लगाया। अब वोल्टेज की समस्या खत्म और चक्की लगातार चलती है।",
    rating: 5,
    verified: true,
    isVisible: true,
    date: "May 2026"
  },
  {
    id: 12,
    name: "Shivam Kumar Dubey",
    location: "Castairs Town, Deoghar, Jharkhand",
    district: "Deoghar",
    capacity: "4 kW PM Surya Ghar Rooftop Plant",
    systemType: "residential",
    savings: "Saved ₹3,600 / mo on residential power",
    quote: "Solar panel installation in Deoghar was seamless. Complete guidance on MNRE direct subsidy and bank financing. O.G. Powers delivers genuine tier-1 quality.",
    hindiQuote: "देवघर में 4 kW प्लांट लगवाया। सब्सिडी और बैंक फाइनेंस की पूरी जानकारी दी और समय पर काम पूरा किया।",
    rating: 5,
    verified: true,
    isVisible: true,
    date: "April 2026"
  },
  {
    id: 13,
    name: "Sunil Prasad Singh",
    location: "A P Colony, Gaya, Bihar",
    district: "Gaya",
    capacity: "8 kW Rooftop Solar System",
    systemType: "residential",
    savings: "Saved ₹7,200 / mo with 3 ACs running full time",
    quote: "Running 3 air conditioners throughout the summer with zero anxiety over electricity bills. OG Powers provides prompt periodic cleaning service and app tracking assistance. Best solar installer in Bihar & Jharkhand.",
    hindiQuote: "गया में 8 kW का प्लांट लगवाया। गर्मियों में 3 एसी बिना किसी बिजली बिल की चिंता के चलते हैं।",
    rating: 5,
    verified: true,
    isVisible: true,
    date: "June 2026"
  },
  {
    id: 14,
    name: "Vikramaditya Roy",
    location: "Zero Mile, Bhagalpur, Bihar",
    district: "Bhagalpur",
    capacity: "15 kW Commercial Rooftop Solar",
    systemType: "commercial",
    savings: "Monthly tariff saving of ₹14,000+",
    quote: "Our shopping complex in Bhagalpur now generates its own clean power. The team handled all paperwork and grid connectivity seamlessly. Transparent billing and genuine Loom Solar certified components.",
    hindiQuote: "भागलपुर में कॉम्प्लेक्स के लिए 15 kW सोलर प्लांट। पूरी प्रक्रिया पारदर्शी रही और बिल में भारी कटौती हुई।",
    rating: 5,
    verified: true,
    isVisible: true,
    date: "February 2026"
  }
];

export const BIHAR_DISTRICTS = [
  { name: 'Araria', displayName: 'Araria', state: 'Bihar' as const },
  { name: 'Arwal', displayName: 'Arwal', state: 'Bihar' as const },
  { name: 'Aurangabad', displayName: 'Aurangabad', state: 'Bihar' as const },
  { name: 'Banka', displayName: 'Banka', state: 'Bihar' as const },
  { name: 'Begusarai', displayName: 'Begusarai', state: 'Bihar' as const },
  { name: 'Bhagalpur', displayName: 'Bhagalpur', state: 'Bihar' as const },
  { name: 'Bhojpur', displayName: 'Bhojpur (Ara)', state: 'Bihar' as const, aliases: ['Ara', 'Arrah'] },
  { name: 'Buxar', displayName: 'Buxar', state: 'Bihar' as const },
  { name: 'Darbhanga', displayName: 'Darbhanga', state: 'Bihar' as const },
  { name: 'East Champaran', displayName: 'East Champaran (Motihari)', state: 'Bihar' as const, aliases: ['Motihari'] },
  { name: 'Gaya', displayName: 'Gaya', state: 'Bihar' as const, aliases: ['Bodh Gaya'] },
  { name: 'Gopalganj', displayName: 'Gopalganj', state: 'Bihar' as const },
  { name: 'Jamui', displayName: 'Jamui', state: 'Bihar' as const },
  { name: 'Jehanabad', displayName: 'Jehanabad', state: 'Bihar' as const },
  { name: 'Kaimur', displayName: 'Kaimur (Bhabua)', state: 'Bihar' as const, aliases: ['Bhabua'] },
  { name: 'Katihar', displayName: 'Katihar', state: 'Bihar' as const },
  { name: 'Khagaria', displayName: 'Khagaria', state: 'Bihar' as const },
  { name: 'Kishanganj', displayName: 'Kishanganj', state: 'Bihar' as const },
  { name: 'Lakhisarai', displayName: 'Lakhisarai', state: 'Bihar' as const },
  { name: 'Madhepura', displayName: 'Madhepura', state: 'Bihar' as const },
  { name: 'Madhubani', displayName: 'Madhubani', state: 'Bihar' as const },
  { name: 'Munger', displayName: 'Munger', state: 'Bihar' as const },
  { name: 'Muzaffarpur', displayName: 'Muzaffarpur', state: 'Bihar' as const },
  { name: 'Nalanda', displayName: 'Nalanda (Bihar Sharif)', state: 'Bihar' as const, aliases: ['Bihar Sharif', 'Rajgir'] },
  { name: 'Nawada', displayName: 'Nawada', state: 'Bihar' as const },
  { name: 'Patna', displayName: 'Patna', state: 'Bihar' as const, aliases: ['Danapur', 'Patliputra', 'Kankarbagh'] },
  { name: 'Purnia', displayName: 'Purnia', state: 'Bihar' as const },
  { name: 'Rohtas', displayName: 'Rohtas (Sasaram)', state: 'Bihar' as const, aliases: ['Sasaram', 'Dehri'] },
  { name: 'Saharsa', displayName: 'Saharsa', state: 'Bihar' as const },
  { name: 'Samastipur', displayName: 'Samastipur', state: 'Bihar' as const },
  { name: 'Saran', displayName: 'Saran (Chapra)', state: 'Bihar' as const, aliases: ['Chapra'] },
  { name: 'Sheikhpura', displayName: 'Sheikhpura', state: 'Bihar' as const },
  { name: 'Sheohar', displayName: 'Sheohar', state: 'Bihar' as const },
  { name: 'Sitamarhi', displayName: 'Sitamarhi', state: 'Bihar' as const },
  { name: 'Siwan', displayName: 'Siwan', state: 'Bihar' as const },
  { name: 'Supaul', displayName: 'Supaul', state: 'Bihar' as const },
  { name: 'Vaishali', displayName: 'Vaishali (Hajipur)', state: 'Bihar' as const, aliases: ['Hajipur'] },
  { name: 'West Champaran', displayName: 'West Champaran (Bettiah)', state: 'Bihar' as const, aliases: ['Bettiah'] }
];

export const JHARKHAND_DISTRICTS = [
  { name: 'Bokaro', displayName: 'Bokaro (Steel City)', state: 'Jharkhand' as const, aliases: ['Bokaro Steel City', 'Chas'] },
  { name: 'Chatra', displayName: 'Chatra', state: 'Jharkhand' as const },
  { name: 'Deoghar', displayName: 'Deoghar', state: 'Jharkhand' as const, aliases: ['Baidyanath Dham', 'Jasidih'] },
  { name: 'Dhanbad', displayName: 'Dhanbad', state: 'Jharkhand' as const, aliases: ['Jharia', 'Katras'] },
  { name: 'Dumka', displayName: 'Dumka', state: 'Jharkhand' as const },
  { name: 'East Singhbhum', displayName: 'East Singhbhum (Jamshedpur)', state: 'Jharkhand' as const, aliases: ['Jamshedpur', 'Tatanagar', 'Ghatshila'] },
  { name: 'Garhwa', displayName: 'Garhwa', state: 'Jharkhand' as const },
  { name: 'Giridih', displayName: 'Giridih', state: 'Jharkhand' as const },
  { name: 'Godda', displayName: 'Godda', state: 'Jharkhand' as const },
  { name: 'Gumla', displayName: 'Gumla', state: 'Jharkhand' as const },
  { name: 'Hazaribagh', displayName: 'Hazaribagh', state: 'Jharkhand' as const },
  { name: 'Jamtara', displayName: 'Jamtara', state: 'Jharkhand' as const },
  { name: 'Khunti', displayName: 'Khunti', state: 'Jharkhand' as const },
  { name: 'Koderma', displayName: 'Koderma', state: 'Jharkhand' as const, aliases: ['Jhumri Telaiya'] },
  { name: 'Latehar', displayName: 'Latehar', state: 'Jharkhand' as const },
  { name: 'Lohardaga', displayName: 'Lohardaga', state: 'Jharkhand' as const },
  { name: 'Pakur', displayName: 'Pakur', state: 'Jharkhand' as const },
  { name: 'Palamu', displayName: 'Palamu (Medininagar)', state: 'Jharkhand' as const, aliases: ['Daltonganj', 'Medininagar'] },
  { name: 'Ramgarh', displayName: 'Ramgarh', state: 'Jharkhand' as const, aliases: ['Ramgarh Cantt'] },
  { name: 'Ranchi', displayName: 'Ranchi', state: 'Jharkhand' as const, aliases: ['Hatia', 'Kanke', 'Bariatu'] },
  { name: 'Sahibganj', displayName: 'Sahibganj', state: 'Jharkhand' as const },
  { name: 'Saraikela Kharsawan', displayName: 'Saraikela Kharsawan', state: 'Jharkhand' as const, aliases: ['Seraikela', 'Adityapur'] },
  { name: 'Simdega', displayName: 'Simdega', state: 'Jharkhand' as const },
  { name: 'West Singhbhum', displayName: 'West Singhbhum (Chaibasa)', state: 'Jharkhand' as const, aliases: ['Chaibasa', 'Chakradharpur'] }
];

export const ALL_COVERED_DISTRICTS = [...BIHAR_DISTRICTS, ...JHARKHAND_DISTRICTS];

export const billCalculatorData = [
  { billRange: "₹1,800 – ₹2,500 / mo", recommendedKw: 3, price: 210000, subsidy: 78000, netCost: 132000, units: 360, savings: 2400, emi: 2200 },
  { billRange: "₹2,500 – ₹3,300 / mo", recommendedKw: 4, price: 280000, subsidy: 78000, netCost: 202000, units: 480, savings: 3200, emi: 3100 },
  { billRange: "₹3,300 – ₹4,200 / mo", recommendedKw: 5, price: 355000, subsidy: 78000, netCost: 277000, units: 600, savings: 4000, emi: 4000 },
  { billRange: "₹4,200 – ₹5,000 / mo", recommendedKw: 6, price: 425000, subsidy: 78000, netCost: 347000, units: 720, savings: 4800, emi: 4900 },
  { billRange: "₹5,000 – ₹5,800 / mo", recommendedKw: 7, price: 490000, subsidy: 78000, netCost: 412000, units: 840, savings: 5600, emi: 5800 },
  { billRange: "₹5,800 – ₹6,700 / mo", recommendedKw: 8, price: 540000, subsidy: 78000, netCost: 462000, units: 960, savings: 6400, emi: 6500 },
  { billRange: "₹6,700 – ₹7,500 / mo", recommendedKw: 9, price: 580000, subsidy: 78000, netCost: 502000, units: 1080, savings: 7200, emi: 7100 },
  { billRange: "₹7,500+ / mo", recommendedKw: 10, price: 650000, subsidy: 78000, netCost: 572000, units: 1200, savings: 8500, emi: 8000 }
];

export const initialShowcaseOffers: ShowcaseOffer[] = [
  {
    id: 'showcase-1',
    type: 'special_offer',
    title: 'PM Surya Ghar ₹78,000 Subsidy + Extra ₹10,000 Festival Rebate',
    badgeText: 'Monsoon Festive Special',
    discountOrCapacity: 'Flat ₹10,000 Instant Off',
    offerDeadline: '31st August 2026',
    locationOrValidTill: 'Valid till 31st August 2026',
    description: 'Claim maximum Central Govt ₹78,000 DBT subsidy plus an exclusive ₹10,000 instant festival discount on 3 kW & 5 kW Tata Power rooftop solar plants.',
    imageUrl: 'https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&q=80&w=800',
    ctaText: 'Claim ₹10,000 Extra Rebate',
    isActive: true
  },
  {
    id: 'showcase-2',
    type: 'successful_installation',
    title: '25 kW Heavy-Duty 3-Phase Atta Mill Solar Drive',
    badgeText: 'Flour Mill Commissioned',
    discountOrCapacity: '25 kW Solar Plant',
    installationDate: '12th May 2025',
    location: 'Bypass Road, Gaya, Bihar',
    locationOrValidTill: 'Bypass Road, Gaya, Bihar',
    description: 'Successfully commissioned 25 kW solar power system driving a 30 HP commercial flour mill. Monthly electricity overhead reduced from ₹28,000 to near ₹0.',
    imageUrl: 'https://images.unsplash.com/photo-1592833159057-65003b57f827?auto=format&fit=crop&q=80&w=800',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    ctaText: 'Inquire Atta Mill Setup',
    isActive: true
  },
  {
    id: 'showcase-3',
    type: 'special_offer',
    title: 'Atta Mill VFD Solar Drive Special Subsidized Package',
    badgeText: 'Special Rural Offer',
    discountOrCapacity: 'Up to ₹25,000 Off VFD Drive',
    offerDeadline: '15th September 2026',
    location: 'Bihar & Jharkhand',
    locationOrValidTill: 'Bihar & Jharkhand',
    description: 'Special seasonal subsidy package on 15 kW to 50 kW VFD solar drives for flour mills, rice mills, and cold storages with 0 diesel dependency.',
    imageUrl: 'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&q=80&w=800',
    ctaText: 'Get Mill Quote',
    isActive: true
  },
  {
    id: 'showcase-4',
    type: 'successful_installation',
    title: '10 kW Residential Rooftop Solar Plant',
    badgeText: 'Home Solar Commissioned',
    discountOrCapacity: '10 kW On-Grid System',
    installationDate: '28th January 2025',
    location: 'Kankarbagh, Patna, Bihar',
    locationOrValidTill: 'Kankarbagh, Patna, Bihar',
    description: 'Installed 10 kW Tata Power solar system with bi-directional DISCOM net-metering. Generates 1200+ free units per month for dual-floor bungalow.',
    imageUrl: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&q=80&w=800',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    ctaText: 'View Home Solar Details',
    isActive: true
  },
  {
    id: 'showcase-5',
    type: 'successful_installation',
    title: '15 kW Commercial Hospital Solar Installation',
    badgeText: 'Commercial Plant',
    discountOrCapacity: '15 kW Commercial Solar',
    installationDate: '10th November 2024',
    location: 'Dhanbad, Jharkhand',
    locationOrValidTill: 'Dhanbad, Jharkhand',
    description: '15 kW commercial grid-tied system installed for private nursing home providing 24/7 continuous electricity and 40% accelerated depreciation tax savings.',
    imageUrl: 'https://images.unsplash.com/photo-1508873696983-2df515122519?auto=format&fit=crop&q=80&w=800',
    ctaText: 'Inquire Commercial Solar',
    isActive: true
  }
];

export const initialJobPostings: JobPosting[] = [
  {
    id: 'job-1',
    title: 'Senior Solar PV Project & Design Engineer',
    department: 'Engineering',
    location: 'Gaya & Patna, Bihar',
    type: 'Full-Time',
    experience: '2 - 5 Years',
    openings: 2,
    salaryRange: '₹35,000 - ₹60,000 / month + Performance Bonus',
    isUrgent: true,
    postedDate: '2025-02-15',
    isActive: true,
    description: 'Lead engineering design, site shading assessments, AutoCAD SLD preparation, and end-to-end DISCOM net-metering project execution for rooftop and commercial solar power systems across Bihar & Jharkhand.',
    responsibilities: [
      'Perform detailed shadow analysis using HelioScope / PVsyst and draft 2D/3D plant layouts in AutoCAD.',
      'Prepare Single Line Diagrams (SLD), string sizing, DC/AC cable sizing, and protection coordination schemes.',
      'Coordinate with SBPDCL / NBPDCL / JBVNL field inspectors for CEIG approvals and bi-directional net-meter sync.',
      'Supervise on-site installation teams to guarantee MNRE and PM Surya Ghar benchmark compliance.'
    ],
    requirements: [
      'B.Tech / Diploma in Electrical / Renewable Energy Engineering.',
      'Minimum 2 years hands-on experience in On-Grid / Hybrid Solar PV rooftop projects.',
      'Proficiency in AutoCAD, PVsyst / HelioScope, and MS Excel.',
      'Valid driving license and willingness to travel within Bihar & Jharkhand for commissioning.'
    ],
    perks: [
      'Travel & daily site allowances provided.',
      'Annual performance incentive on MW-scale project targets.',
      'Medical & accidental insurance coverage.',
      'Rapid career advancement to Engineering Head.'
    ]
  },
  {
    id: 'job-2',
    title: 'Solar Sales & Business Development Executive',
    department: 'Sales & BD',
    location: 'Gaya, Nawada & Aurangabad (Magadh Region)',
    type: 'Full-Time',
    experience: '1 - 4 Years',
    openings: 3,
    salaryRange: '₹22,000 - ₹42,000 / month + Uncapped Incentives',
    isUrgent: true,
    postedDate: '2025-02-18',
    isActive: true,
    description: 'Drive rooftop solar and heavy-duty Chakki Atta Mill solar drive adoptions by meeting prospective residential, agricultural, and commercial clients across Magadh & South Bihar.',
    responsibilities: [
      'Conduct direct field outreach to homeowners, residential welfare associations, and flour mill operators.',
      'Explain PM Surya Ghar ₹78,000 DBT subsidy calculation, loan financing options (PNB/SBI/Canara), and ROI payback.',
      'Coordinate free rooftop shadow assessments with technical team and close proposals.',
      'Manage client relationships from initial inquiry to commissioning and testimonial collection.'
    ],
    requirements: [
      'Graduate in any stream (MBA / B.Tech / B.Sc / B.Com preferred).',
      'Strong communication skills in Hindi & Magahi/Bhojpuri (English is a bonus).',
      'Own two-wheeler vehicle for local client visits.',
      'Target-driven mindset with proven track record in solar, banking, FMCG, or direct field sales.'
    ],
    perks: [
      'Industry-leading incentive structure (Earn ₹15,000 - ₹50,000+ extra monthly).',
      'Fuel and mobile reimbursement.',
      'Structured sales enablement training and Loom Solar brand collateral.'
    ]
  },
  {
    id: 'job-3',
    title: 'Solar Field Installation & Electrical Technician',
    department: 'Operations & Installation',
    location: 'Gaya & Field Locations (Bihar/Jharkhand)',
    type: 'Full-Time',
    experience: '1 - 3 Years',
    openings: 4,
    salaryRange: '₹18,000 - ₹30,000 / month + Daily Field Allowance',
    isUrgent: false,
    postedDate: '2025-02-10',
    isActive: true,
    description: 'Hands-on electrical wiring, module mounting structure (MMS) assembly, inverter commissioning, earthing pit installation, and lightning arrestor setup.',
    responsibilities: [
      'Assemble GI / anodized aluminum module mounting structures on RCC rooftops and tin sheds.',
      'Execute DC & AC wiring, MC4 crimping, DCDB/ACDB connections, and inverter mounting.',
      'Perform chemical earthing pit installation and verify earth resistance values (< 5 ohms).',
      'Assist DISCOM engineers during grid sync testing and bi-directional meter programming.'
    ],
    requirements: [
      'ITI Electrician / Diploma in Electrical Engineering / Wireman License.',
      'Minimum 1 year experience in rooftop solar installation or industrial electrical wiring.',
      'Comfortable working on rooftop heights with mandatory safety harness.',
      'Knowledge of multimeter testing, insulation resistance, and earthing standards.'
    ],
    perks: [
      'Safety equipment and branded tool kit provided.',
      'Daily field DA + food allowance during outstation projects.',
      'Overtime allowance and festive bonuses.'
    ]
  },
  {
    id: 'job-4',
    title: 'PM Surya Ghar Portal & Subsidy Coordinator',
    department: 'Customer Support',
    location: 'Gaya Head Office',
    type: 'Full-Time',
    experience: 'Fresher to 2 Years',
    openings: 2,
    salaryRange: '₹16,000 - ₹26,000 / month',
    isUrgent: false,
    postedDate: '2025-02-12',
    isActive: true,
    description: 'Handle end-to-end documentation, National Portal for Rooftop Solar application submissions, DISCOM feasibility tracking, and DBT subsidy disbursement coordination.',
    responsibilities: [
      'Upload consumer documents (Electricity Bill, Aadhaar, Bank Passbook) onto the PM Surya Ghar national portal.',
      'Track technical feasibility approval (TFA) with SBPDCL/NBPDCL subdivisions.',
      'Coordinate bank loan processing with partner bank branches for consumer finance.',
      'Keep customers updated via WhatsApp and phone on application milestones.'
    ],
    requirements: [
      'Graduate (BCA, B.Com, B.A., B.Sc) with fast computer typing and document handling skills.',
      'Familiarity with government portals, PDF conversion, and MS Excel / Google Sheets.',
      'Polite phone etiquette and customer-first approach.',
      'Attention to detail in reviewing name spellings and electricity consumer numbers.'
    ],
    perks: [
      'Comfortable office environment in Gaya Civil Lines / Bodhgaya Rd.',
      'Fixed daytime working hours (10:00 AM - 6:30 PM).',
      'Timely salary and annual increments.'
    ]
  }
];

export const initialJobApplications: JobApplication[] = [
  {
    id: 'app-101',
    jobId: 'job-1',
    jobTitle: 'Senior Solar PV Project & Design Engineer',
    department: 'Engineering',
    candidateName: 'Vikash Kumar Verma',
    email: 'vikash.verma.solar@gmail.com',
    phone: '9835012345',
    location: 'Patna, Bihar',
    experienceYears: '3.5 Years',
    currentCompany: 'SunPower Renewables Pvt Ltd',
    currentCtc: '₹4.20 LPA',
    expectedCtc: '₹5.50 LPA',
    noticePeriod: '15 Days / Immediate',
    linkedinUrl: 'https://linkedin.com/in/vikash-verma-solar',
    portfolioUrl: 'https://drive.google.com/solar-projects',
    resumeFileName: 'Vikash_Verma_Solar_Engineer_Resume.pdf',
    coverLetter: 'Experienced in 1kW-100kW On-Grid and Hybrid solar design, HelioScope modeling, and SBPDCL net-metering CEIG documentation across Magadh division.',
    status: 'under_review',
    appliedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    adminNotes: 'Strong profile. Reviewed HelioScope designs. Ready to schedule technical round interview.',
    emailLogs: [
      {
        stage: 'applied',
        sentAt: new Date(Date.now() - 3600000 * 48).toISOString(),
        subject: 'Application Received - Senior Solar PV Project & Design Engineer at O.G. Powers',
        messagePreview: 'Thank you Vikash Kumar Verma. Your application ID is app-101.'
      }
    ]
  },
  {
    id: 'app-102',
    jobId: 'job-2',
    jobTitle: 'Solar Sales & Business Development Executive',
    department: 'Sales & BD',
    candidateName: 'Priya Kumari Singh',
    email: 'priya.singh.solar.sales@gmail.com',
    phone: '9431098765',
    location: 'Gaya, Bihar',
    experienceYears: '2 Years',
    currentCompany: 'GreenFuture Energy Ltd',
    currentCtc: '₹2.80 LPA + Incentives',
    expectedCtc: '₹3.60 LPA',
    noticePeriod: 'Immediate Joiner',
    linkedinUrl: 'https://linkedin.com/in/priyasingh-sales',
    resumeFileName: 'Priya_Singh_Sales_CV.pdf',
    coverLetter: 'Native of Gaya with strong network among local residential colonies and flour mill operators in Nawada & Gaya district. Closed 45+ rooftop solar contracts in last financial year.',
    status: 'interview_scheduled',
    appliedAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    interviewDate: '2025-03-02 at 11:30 AM',
    interviewMode: 'In-Person (Gaya Head Office)',
    interviewNotes: 'Interview with Managing Director scheduled at Gaya Office.',
    adminNotes: 'Candidate has high local connection and good sales figures.',
    emailLogs: [
      {
        stage: 'applied',
        sentAt: new Date(Date.now() - 3600000 * 72).toISOString(),
        subject: 'Application Received - Solar Sales Executive at O.G. Powers',
        messagePreview: 'Thank you Priya Kumari Singh. Your application ID is app-102.'
      },
      {
        stage: 'interview_scheduled',
        sentAt: new Date(Date.now() - 3600000 * 12).toISOString(),
        subject: 'Interview Scheduled - O.G. Powers (INDIA) Pvt. Ltd.',
        messagePreview: 'Your interview is scheduled for 2025-03-02 at 11:30 AM at Gaya Head Office.'
      }
    ]
  }
];

export const initialEmployees: Employee[] = [
  {
    id: 'EMP-OGP-2025-001',
    fullName: 'Rahul Kumar Sharma',
    email: 'rahul.sharma@ogpowers.in',
    phone: '9905355016',
    designation: 'Senior Solar PV Installation Lead',
    department: 'Operations & Installation',
    workLocation: 'Gaya Head Office & Bihar Project Sites',
    employmentType: 'Full-Time',
    dateOfJoining: '2024-06-15',
    monthlySalary: '₹ 38,000 / month',
    annualCtc: '₹ 4,56,000 / annum',
    status: 'active',
    reportingManager: 'Praveen Kumar / Lead Technical Director',
    gender: 'Male',
    dob: '1996-08-14',
    bloodGroup: 'O+',
    emergencyContactName: 'Manoj Sharma (Father)',
    emergencyContactPhone: '9431208910',
    emergencyRelation: 'Father',
    currentAddress: 'Civil Lines, Gaya, Bihar - 823001',
    permanentAddress: 'Civil Lines, Gaya, Bihar - 823001',
    panNumber: 'ABCPS1234F',
    aadharNumber: '4532 8901 2345',
    bankName: 'State Bank of India',
    accountNumber: '38901245678',
    ifscCode: 'SBIN0000078',
    accountHolderName: 'Rahul Kumar Sharma',
    branchName: 'Gaya Main Branch',
    upiId: 'rahul.sharma@oksbi',
    kycStatus: 'verified',
    kycVerifiedAt: '15 Jun 2024, 11:30 AM',
    createdAt: '2024-06-15T09:00:00.000Z',
    notes: 'Key engineer for commercial Atta Mill installations and HT substation synchronization.'
  },
  {
    id: 'EMP-OGP-2025-002',
    fullName: 'Ananya Gupta',
    email: 'ananya.gupta@ogpowers.in',
    phone: '9835012399',
    designation: 'Solar PV CAD & Design Engineer',
    department: 'Design & Planning',
    workLocation: 'Gaya Head Office',
    employmentType: 'Full-Time',
    dateOfJoining: '2024-09-01',
    monthlySalary: '₹ 32,000 / month',
    annualCtc: '₹ 3,84,000 / annum',
    status: 'active',
    reportingManager: 'Technical Director',
    gender: 'Female',
    dob: '1998-03-22',
    bloodGroup: 'B+',
    emergencyContactName: 'Sanjay Gupta',
    emergencyContactPhone: '9835000111',
    emergencyRelation: 'Spouse',
    currentAddress: 'A P Colony, Gaya, Bihar',
    permanentAddress: 'Kankarbagh, Patna, Bihar',
    panNumber: 'BVAPG8901K',
    aadharNumber: '8901 2345 6789',
    bankName: 'Punjab National Bank',
    accountNumber: '1234000198765432',
    ifscCode: 'PUNB0123400',
    accountHolderName: 'Ananya Gupta',
    branchName: 'A P Colony Gaya',
    kycStatus: 'verified',
    kycVerifiedAt: '01 Sep 2024, 10:00 AM',
    createdAt: '2024-09-01T09:00:00.000Z',
  }
];

export const initialWelcomePackTemplate: WelcomePackTemplate = {
  id: 'template-default-bilingual',
  templateName: 'Official Bilingual Customer Welcome Pack (Hindi + English)',
  companyName: 'O.G. Powers (INDIA) Pvt. Ltd.',
  hindiCompanyName: 'ओ.जी. पावर्स (इंडिया) प्राइवेट लिमिटेड',
  tagline: "Bihar & Jharkhand's Premier Certified Solar EPC & PM Surya Ghar Partner",
  hindiTagline: 'बिहार एवं झारखंड की नंबर 1 सोलर कंपनी — पीएम सूर्य घर योजना व आटा चक्की सोलर विशेषज्ञ',
  phone: '+91 9905355016',
  altPhone: '+91 9431208910',
  whatsappNumber: '919905355016',
  email: 'ogpowers.solar@gmail.com',
  websiteUrl: 'https://ogpowers.com',
  officeAddress: 'Khiryawan Bazaar, Near Bodhgaya, Gaya - Bodhgaya Road, Gaya, Bihar - 823004',
  hindiOfficeAddress: 'खिरियावां बाज़ार, बोधगया के पास, गया - बोधगया रोड, गया, बिहार - 823004',
  googleMapsLink: 'https://maps.google.com/?q=Khiryawan+Bazaar+Gaya+Bihar',
  youtubeUrl: 'https://youtube.com/@ogpowers',
  facebookUrl: 'https://facebook.com/ogpowers',
  instagramUrl: 'https://instagram.com/ogpowers',
  gallerySectionUrl: 'https://ogpowers.com#portfolio',
  reviewsSectionUrl: 'https://ogpowers.com#testimonials',
  calculatorUrl: 'https://ogpowers.com#calculator',
  introEnglish: 'Thank you for connecting with O.G. Powers (INDIA) Pvt. Ltd. We are delighted to assist you with high-efficiency rooftop solar systems, PM Surya Ghar central government subsidies up to ₹78,000, and commercial/Chakki Atta Mill solar drives.',
  introHindi: 'ओ.जी. पावर्स (इंडिया) प्राइवेट लिमिटेड से संपर्क करने के लिए धन्यवाद! हम आपके घर, दुकान, स्कूल या आटा चक्की के लिए उच्च गुणवत्ता वाले सोलर सिस्टम और पीएम सूर्य घर योजना के तहत ₹78,000 तक की सीधी सरकारी सब्सिडी (DBT) उपलब्ध कराने के लिए समर्पित हैं।',
  benefitsEnglish: [
    'Save up to 90% on your monthly electricity bills from Day 1',
    'Direct Central Government Subsidy (DBT) credited straight to your bank account',
    'Tier-1 Loom Solar / Bi-facial High-Efficiency Solar Panels with 25-Year Performance Warranty',
    'Smart DISCOM Net-Metering approvals handled end-to-end by our certified engineering team',
    'Low-interest collateral-free solar loans starting at just 7% interest'
  ],
  benefitsHindi: [
    'पहले ही दिन से बिजली बिल में 80% से 90% तक की भारी बचत',
    'पीएम सूर्य घर योजना के तहत सीधे आपके बैंक खाते में ₹78,000 तक की सरकारी सब्सिडी',
    '25 वर्षों की वारंटी वाले टियर-1 मोनो-पर्क और बाईफेशियल सोलर पैनल्स',
    'नेट-मीटरिंग और बिजली विभाग (DISCOM) की सभी कागजी प्रक्रिया हमारी टीम द्वारा',
    'सरकारी बैंकों द्वारा मात्र 7% ब्याज पर आसान व बिना गारंटी लोन की सुविधा'
  ],
  installationHighlights: [
    {
      title: '500+ Installed Projects',
      count: '500+',
      desc: 'Across Gaya, Patna, Nawada, Aurangabad, Ranchi, Dhanbad & all districts',
      hindiDesc: 'बिहार और झारखंड के 50+ शहरों व गांवों में सफल सोलर इंस्टालेशन'
    },
    {
      title: '₹2.8+ Crore Subsidies Disbursed',
      count: '₹2.8 Cr+',
      desc: 'Successfully processed through PM Surya Ghar National Portal via DBT',
      hindiDesc: 'ग्राहकों के सीधे बैंक खातों में सरकारी सब्सिडी ट्रांसफर करवाई गई'
    },
    {
      title: '30+ Flour Mill (Atta Chakki) Drives',
      count: '30+ Mills',
      desc: 'Zero diesel, zero high electric bills for 15 HP to 40 HP heavy-duty motors',
      hindiDesc: 'आटा चक्की और दाल मिल के लिए 3-फेज हेवी-ड्यूटी सोलर VFD ड्राइव'
    }
  ],
  kilowattPacks: [
    {
      id: 'kw-1',
      kw: 1,
      title: '1 kW On-Grid / Hybrid Solar System',
      hindiTitle: '1 किलोवाट ऑन-ग्रिड सोलर सिस्टम',
      suitableFor: 'Monthly Bill: ₹800 - ₹1,500 | 2-3 Fans, LED Lights, TV, Refrigerator',
      hindiSuitableFor: 'मासिक बिजली बिल ₹800 - ₹1,500 के लिए उपयुक्त | पंखे, लाइट, टीवी, फ्रिज',
      priceEst: '₹75,000',
      subsidy: '₹30,000 (Central Govt DBT)',
      netCost: '₹45,000 only',
      monthlySavings: '₹1,000 - ₹1,400 / month (120-140 Units)',
      spaceRequired: '100 sq. ft. Shadow-Free Roof',
      isSelected: true,
      isPopular: false,
      systemType: 'Residential Rooftop'
    },
    {
      id: 'kw-2',
      kw: 2,
      title: '2 kW On-Grid Rooftop Solar System',
      hindiTitle: '2 किलोवाट ऑन-ग्रिड सोलर सिस्टम',
      suitableFor: 'Monthly Bill: ₹1,500 - ₹2,800 | 1 Split AC, Refrigerator, TV, Washing Machine',
      hindiSuitableFor: 'मासिक बिजली बिल ₹1,500 - ₹2,800 के लिए उपयुक्त | 1 एसी, फ्रिज, वाशिंग मशीन',
      priceEst: '₹1,35,000',
      subsidy: '₹60,000 (Central Govt DBT)',
      netCost: '₹75,000 only',
      monthlySavings: '₹2,000 - ₹2,600 / month (240-280 Units)',
      spaceRequired: '200 sq. ft. Shadow-Free Roof',
      isSelected: true,
      isPopular: false,
      systemType: 'Residential Rooftop'
    },
    {
      id: 'kw-3',
      kw: 3,
      title: '3 kW PM Surya Ghar Most Popular System',
      hindiTitle: '3 किलोवाट पीएम सूर्य घर (सर्वाधिक लोकप्रिय)',
      suitableFor: 'Monthly Bill: ₹2,500 - ₹4,500 | 2 Air Conditioners, Refrigerator, Geyser, Water Pump',
      hindiSuitableFor: 'मासिक बिजली बिल ₹2,500 - ₹4,500 के लिए | 2 एसी, फ्रिज, गीजर, सबमर्सिबल पंप',
      priceEst: '₹1,85,000',
      subsidy: '₹78,000 (Maximum Central DBT Subsidy)',
      netCost: '₹1,07,000 only',
      monthlySavings: '₹3,500 - ₹4,200 / month (360-420 Units)',
      spaceRequired: '300 sq. ft. Shadow-Free Roof',
      isSelected: true,
      isPopular: true,
      systemType: 'Residential PM Surya Ghar'
    },
    {
      id: 'kw-5',
      kw: 5,
      title: '5 kW High-Capacity Rooftop Solar System',
      hindiTitle: '5 किलोवाट हाई-कैपेसिटी रूफटॉप सोलर',
      suitableFor: 'Monthly Bill: ₹4,500 - ₹8,000 | 3-4 Air Conditioners, Full Household & Office',
      hindiSuitableFor: 'मासिक बिजली बिल ₹4,500 - ₹8,000 के लिए | 3-4 एसी, पूरा घर या नर्सिंग होम/दुकान',
      priceEst: '₹2,55,000',
      subsidy: '₹78,000 (Central Govt DBT)',
      netCost: '₹1,77,000 only',
      monthlySavings: '₹5,500 - ₹7,000 / month (600-700 Units)',
      spaceRequired: '500 sq. ft. Shadow-Free Roof',
      isSelected: true,
      isPopular: false,
      systemType: 'Residential / Commercial'
    },
    {
      id: 'kw-8',
      kw: 8,
      title: '8 kW Commercial & Luxury Residence Solar',
      hindiTitle: '8 किलोवाट कमर्शियल एवं बड़ी कोठी सोलर',
      suitableFor: 'Monthly Bill: ₹8,000 - ₹14,000 | Multiple ACs, Commercial Showroom, Clinic',
      hindiSuitableFor: 'मासिक बिजली बिल ₹8,000 - ₹14,000 के लिए | शोरूम, नर्सिंग होम, मैरिज हॉल',
      priceEst: '₹3,95,000',
      subsidy: '₹78,000 (Govt DBT Subsidy)',
      netCost: '₹3,17,000 only',
      monthlySavings: '₹9,000 - ₹12,000 / month (1,000-1,100 Units)',
      spaceRequired: '800 sq. ft. Shadow-Free Roof',
      isSelected: true,
      isPopular: false,
      systemType: 'Commercial / Residential'
    },
    {
      id: 'kw-10',
      kw: 10,
      title: '10 kW Commercial High-Yield Solar System',
      hindiTitle: '10 किलोवाट कमर्शियल हाई-यील्ड सोलर सिस्टम',
      suitableFor: 'Monthly Bill: ₹12,000 - ₹20,000 | Hospitals, Schools, Hotels & Fuel Stations',
      hindiSuitableFor: 'मासिक बिजली बिल ₹12,000 - ₹20,000 के लिए | अस्पताल, स्कूल, होटल, पेट्रोल पंप',
      priceEst: '₹4,85,000',
      subsidy: 'Applicable Commercial Tax Benefits (80% Accelerated Depreciation)',
      netCost: '₹4,85,000 (Substantial Tax Savings)',
      monthlySavings: '₹13,000 - ₹16,500 / month (1,300-1,450 Units)',
      spaceRequired: '1,000 sq. ft. Roof Area',
      isSelected: true,
      isPopular: false,
      systemType: 'Commercial / Institutional'
    },
    {
      id: 'kw-25-atta-mill',
      kw: 25,
      title: '25 kW Heavy-Duty Chakki Atta Mill Solar Drive (3-Phase)',
      hindiTitle: '25 किलोवाट आटा चक्की एवं स्पेलर हेवी-ड्यूटी सोलर ड्राइव (3-फेज)',
      suitableFor: 'Runs 25 HP - 30 HP Chakki Motor, Masala Mill, Oil Expeller directly on Sun Power',
      hindiSuitableFor: '25 से 30 एचपी आटा चक्की, तेल एक्सपेलर और मसाला मिल सीधा धूप से चलाएं — बिना डीजल/बिजली बिल',
      priceEst: '₹11,50,000',
      subsidy: 'State MSME / Bank PMEGP Subsidy Assistance Available',
      netCost: 'Custom Heavy Duty 3-Phase Structure & VFD Inverter Included',
      monthlySavings: '₹25,000 - ₹35,000 / month (Zero Diesel & Commercial Electricity Bills)',
      spaceRequired: '2,500 sq. ft. Ground or Tin Shed',
      isSelected: true,
      isPopular: true,
      systemType: 'Heavy Industrial / Chakki Atta Mill'
    }
  ],
  footerEnglish: 'For a free rooftop feasibility site visit or customized techno-commercial quotation, reply to this message or call our chief solar engineers directly.',
  footerHindi: 'मुफ्त रूफटॉप साइट विजिट (Site Visit) और अपनी जरूरत अनुसार सटीक कोटेशन के लिए अभी कॉल या व्हाट्सएप करें।',
  disclaimer: 'Subsidy values subject to MNRE / PM Surya Ghar National Portal guidelines and Discom feasibility checks. O.G. Powers is an authorized channel partner.',
  updatedAt: new Date().toISOString()
};


