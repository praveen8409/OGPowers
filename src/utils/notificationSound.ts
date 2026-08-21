import { CustomerRequest } from '../types';

/**
 * Play a high-quality, pleasant two-tone synthesized melodic chime using the Web Audio API.
 * This runs natively in any modern browser without needing external audio files.
 */
export function playNotificationChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const now = ctx.currentTime;

    // Tone 1: High crisp bell note (D5 - 587.33 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now);
    osc1.frequency.exponentialRampToValueAtTime(880, now + 0.12); // subtle slide up to A5

    gain1.gain.setValueAtTime(0.001, now);
    gain1.gain.exponentialRampToValueAtTime(0.35, now + 0.03);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);

    osc1.start(now);
    osc1.stop(now + 0.55);

    // Tone 2: Harmonic resolving note (A5 - 880 Hz -> D6 - 1174.66 Hz)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(880, now + 0.14);
    osc2.frequency.setValueAtTime(1174.66, now + 0.18);

    gain2.gain.setValueAtTime(0.001, now + 0.14);
    gain2.gain.exponentialRampToValueAtTime(0.4, now + 0.18);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);

    osc2.start(now + 0.14);
    osc2.stop(now + 0.9);
  } catch (err) {
    console.warn('Audio chime playback failed or blocked by browser autoplay policy:', err);
  }
}

/**
 * Check if the browser supports Native Web Notifications
 */
export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

/**
 * Get current browser notification permission status
 */
export function getNotificationPermissionStatus(): NotificationPermission {
  if (!isNotificationSupported()) return 'denied';
  return Notification.permission;
}

/**
 * Request notification permission from the user
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isNotificationSupported()) return 'denied';
  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (err) {
    console.warn('Error requesting notification permission:', err);
    return 'denied';
  }
}

/**
 * Trigger a native browser notification for a new consultation request
 */
export function triggerBrowserNotification(
  lead: CustomerRequest,
  onClick?: () => void
) {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    return null;
  }

  try {
    const title = `🚨 New Consultation: ${lead.name || 'New Customer'}!`;
    const capacityText = lead.capacity || 'Rooftop Solar';
    const locationText = lead.address ? ` | 📍 ${lead.address}` : '';
    const phoneText = `📞 +91 ${lead.phone}`;

    const options: NotificationOptions = {
      body: `${phoneText}${locationText} | ⚡ ${capacityText}`,
      icon: '/assets/brand/logo.svg',
      badge: '/assets/brand/logo.svg',
      tag: `lead-${lead.id}`,
      requireInteraction: true
    };

    const notif = new Notification(title, options);

    notif.onclick = () => {
      window.focus();
      if (onClick) {
        onClick();
      }
      notif.close();
    };

    return notif;
  } catch (err) {
    console.warn('Failed to display browser notification:', err);
    return null;
  }
}

/**
 * Calculate subsidy estimate text based on capacity or bill
 */
function getSubsidyEstimate(capacity?: string, monthlyBill?: string): string {
  const cap = (capacity || '').toLowerCase();
  const bill = (monthlyBill || '').toLowerCase();

  if (cap.includes('1 kw') || cap.includes('1kw')) return '₹30,000 Direct DBT Subsidy';
  if (cap.includes('2 kw') || cap.includes('2kw')) return '₹60,000 Direct DBT Subsidy';
  if (cap.includes('3 kw') || cap.includes('3kw') || cap.includes('5 kw') || cap.includes('10 kw')) {
    return '₹78,000 Maximum Central Govt Subsidy';
  }
  if (cap.includes('atta') || cap.includes('chakki') || cap.includes('commercial')) {
    return 'Commercial Accelerated Depreciation & Bank Subsidy';
  }
  return 'Up to ₹78,000 Subsidy under PM Surya Ghar Yojana';
}

/**
 * Trigger a native browser notification for multiple missed consultation requests
 */
export function triggerBatchBrowserNotification(
  leads: CustomerRequest[],
  onClick?: () => void
) {
  if (!isNotificationSupported() || Notification.permission !== 'granted' || !leads.length) {
    return null;
  }

  if (leads.length === 1) {
    return triggerBrowserNotification(leads[0], onClick);
  }

  try {
    const title = `🚨 ${leads.length} New Consultation Requests Received!`;
    const names = leads.slice(0, 2).map(l => l.name || 'Customer').join(', ');
    const moreText = leads.length > 2 ? ` +${leads.length - 2} more` : '';

    const options: NotificationOptions = {
      body: `New inquiries from: ${names}${moreText}. Click to review all in Admin Portal.`,
      icon: '/assets/brand/logo.svg',
      badge: '/assets/brand/logo.svg',
      tag: `batch-leads-${Date.now()}`,
      requireInteraction: true
    };

    const notif = new Notification(title, options);

    notif.onclick = () => {
      window.focus();
      if (onClick) {
        onClick();
      }
      notif.close();
    };

    return notif;
  } catch (err) {
    console.warn('Failed to display batch browser notification:', err);
    return null;
  }
}

/**
 * Format a batch digest of multiple missed consultation requests for WhatsApp
 */
export function formatBatchLeadsWhatsAppMessage(
  leads: CustomerRequest[],
  companyLegalName: string = 'O.G. Powers (INDIA) Pvt. Ltd.'
): string {
  const dateFormatted = new Date().toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  const leadEntries = leads.map((lead, idx) => {
    return `[#${idx + 1}] *${lead.name || 'Customer'}* (+91 ${lead.phone})
📍 ${lead.address || 'Bihar'} | ⚡ ${lead.capacity || 'Solar'}
💰 Bill: ${lead.monthlyBill || 'N/A'}${lead.message ? `\n📝 Note: "${lead.message}"` : ''}`;
  }).join('\n────────────────────\n');

  return `🚨 *MISSED CONSULTATIONS DIGEST (${leads.length} NEW LEADS)* 🚨
━━━━━━━━━━━━━━━━━━━━
⏰ *Batch Alert Time:* ${dateFormatted}
🏢 *${companyLegalName}*
━━━━━━━━━━━━━━━━━━━━
${leadEntries}
━━━━━━━━━━━━━━━━━━━━
☀️ *Action:* Please follow up with customers for rooftop survey & PM Surya Ghar DBT approval.`;
}

/**
 * Generate a complete, formatted WhatsApp message containing all lead details
 */
export function formatLeadWhatsAppMessage(
  lead: CustomerRequest,
  companyLegalName: string = 'O.G. Powers (INDIA) Pvt. Ltd.'
): string {
  const dateFormatted = new Date(lead.createdAt || Date.now()).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  const subsidyText = getSubsidyEstimate(lead.capacity, lead.monthlyBill);

  return `🚨 *NEW SOLAR CONSULTATION REQUEST* 🚨
━━━━━━━━━━━━━━━━━━━━
👤 *Customer Name:* ${lead.name || 'Not provided'}
📞 *Phone / WhatsApp:* +91 ${lead.phone || 'Not provided'}
${lead.email ? `✉️ *Email:* ${lead.email}\n` : ''}📍 *Address / Location:* ${lead.address || 'Not specified'}
⚡ *Solar Requirement:* ${lead.capacity || 'Rooftop Solar'}
💰 *Monthly Electricity Bill:* ${lead.monthlyBill || 'Not specified'}
🏷️ *Lead Source:* ${lead.source || 'Website Lead'}
${lead.callbackDate ? `📅 *Preferred Callback:* ${lead.callbackDate}\n` : ''}${lead.message ? `📝 *Customer Notes:* ${lead.message}\n` : ''}⏰ *Received At:* ${dateFormatted}
━━━━━━━━━━━━━━━━━━━━
☀️ *Govt Subsidy:* ${subsidyText}
🏢 *${companyLegalName}*`;
}

/**
 * Generate WhatsApp URL to send alert to Admin or Customer
 */
export function createWhatsAppLeadUrl(
  phone: string,
  message: string
): string {
  const cleanPhone = phone.replace(/\D/g, '');
  const finalPhone = cleanPhone.startsWith('91') && cleanPhone.length === 12 
    ? cleanPhone 
    : cleanPhone.length === 10 
    ? `91${cleanPhone}` 
    : cleanPhone;

  return `https://api.whatsapp.com/send?phone=${finalPhone}&text=${encodeURIComponent(message)}`;
}

/**
 * Open WhatsApp dispatch window
 */
export function openWhatsAppLead(
  phone: string,
  message: string,
  target: '_blank' | '_self' = '_blank'
) {
  const url = createWhatsAppLeadUrl(phone, message);
  if (typeof window !== 'undefined') {
    window.open(url, target);
  }
}

/**
 * Generate an attractive, clear bilingual (Hindi & English) WhatsApp Welcome Pack message
 */
export function formatWelcomePackWhatsAppMessage(
  template: any,
  params: {
    customerName: string;
    customerAddress?: string;
    requestedCapacity?: string;
    selectedPackIds?: string[];
    customNote?: string;
  }
): string {
  const name = params.customerName || 'Customer';
  const companyName = template?.companyName || template?.companyDetails?.englishName || 'O.G. POWERS (INDIA) PVT. LTD.';
  const hindiCompanyName = template?.hindiCompanyName || template?.companyDetails?.hindiName || 'ओ.जी. पावर्स (इंडिया) प्राइवेट लिमिटेड';
  const tagline = template?.tagline || template?.companyDetails?.tagline || "Bihar & Jharkhand's Premier Certified Solar EPC & PM Surya Ghar Partner";
  const hindiTagline = template?.hindiTagline || template?.companyDetails?.taglineHindi || 'बिहार एवं झारखंड की नंबर 1 सोलर कंपनी — पीएम सूर्य घर योजना व आटा चक्की सोलर विशेषज्ञ';
  
  const introHindi = template?.introHindi || template?.bilingualIntro?.hindiIntro || 'ओ.जी. पावर्स (इंडिया) प्राइवेट लिमिटेड से संपर्क करने के लिए धन्यवाद! हम आपके घर, दुकान, स्कूल या आटा चक्की के लिए उच्च गुणवत्ता वाले सोलर सिस्टम और पीएम सूर्य घर योजना के तहत ₹78,000 तक की सीधी सरकारी सब्सिडी (DBT) उपलब्ध कराने के लिए समर्पित हैं।';
  const introEnglish = template?.introEnglish || template?.bilingualIntro?.englishIntro || 'Thank you for connecting with O.G. Powers. We specialize in rooftop solar installations with direct bank DBT subsidies and heavy-duty industrial flour mill solar drives.';

  const officeAddress = template?.officeAddress || template?.companyDetails?.officeAddress || 'Khiryawan Bazaar, Near Bodhgaya, Gaya - Bodhgaya Road, Gaya, Bihar - 823004';
  const phone = template?.phone || template?.companyDetails?.primaryPhone || '+91 9905355016';
  const whatsappNumber = template?.whatsappNumber || template?.companyDetails?.whatsappNumber || '919905355016';
  const email = template?.email || template?.companyDetails?.email || 'ogpowers.solar@gmail.com';

  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://ogpowers.com';
  const rawGallery = template?.gallerySectionUrl || template?.companyLinks?.gallerySectionUrl || '/#portfolio';
  const galleryUrl = rawGallery.startsWith('http') ? rawGallery : `${siteUrl}${rawGallery}`;
  const rawWebsite = template?.websiteUrl || template?.companyLinks?.websiteUrl || '/';
  const websiteUrl = rawWebsite.startsWith('http') ? rawWebsite : `${siteUrl}${rawWebsite}`;
  const youtubeUrl = template?.youtubeUrl || template?.companyLinks?.youtubeUrl || 'https://youtube.com/@ogpowers';
  const facebookUrl = template?.facebookUrl || template?.companyLinks?.facebookUrl || 'https://facebook.com/ogpowers';
  const googleMapsUrl = template?.googleMapsLink || template?.companyLinks?.googleMapsUrl || 'https://maps.google.com/?q=Khiryawan+Bazaar+Gaya+Bihar';

  const packs = Array.isArray(template?.kilowattPacks) ? template.kilowattPacks : [];

  // Filter packs if specific pack IDs were selected
  const activePacks = params.selectedPackIds && params.selectedPackIds.length > 0
    ? packs.filter((p: any) => params.selectedPackIds?.includes(p.id))
    : packs.filter((p: any) => p.isSelected !== false);

  const packsDisplay = activePacks.map((pack: any) => {
    const kw = pack.kw || pack.kilowatt || 0;
    const title = pack.titleHindi || pack.hindiTitle || pack.title || `${kw} kW Solar System`;
    const price = pack.priceRange || pack.priceEst || 'Contact for Price';
    const subsidy = pack.subsidy || 'Government DBT Subsidy';
    const netPrice = pack.netPrice || pack.netCost || 'Net Cost';
    const savings = pack.monthlySavings || 'Save on monthly bills';
    const space = pack.spaceRequired || 'Shadow-free roof space';
    const suitable = pack.suitableForHindi || pack.hindiSuitableFor || pack.suitableFor || 'Residential / Commercial';

    return `⚡ *${kw} kW SOLAR PACKAGE (${title})*
   • *Estimated Cost (लागत):* ${price}
   • *Govt DBT Subsidy (सरकारी सब्सिडी):* ${subsidy}
   • *Net Investment (शुद्ध खर्च):* ${netPrice}
   • *Monthly Savings (मासिक बचत):* ${savings}
   • *Rooftop Space (छत की जगह):* ${space}
   • *Suitable For (उपयुक्त):* ${suitable}`;
  }).join('\n\n');

  const customNoteBlock = params.customNote?.trim() 
    ? `\n📌 *Special Note for You:* ${params.customNote.trim()}\n` 
    : '';

  return `☀️ *${companyName}* ☀️
${hindiCompanyName ? `🏛️ *${hindiCompanyName}*\n` : ''}✨ _${tagline}_
${hindiTagline ? `✨ _${hindiTagline}_\n` : ''}━━━━━━━━━━━━━━━━━━━━━

🙏 *नमस्ते ${name} जी! (Hello ${name})*

${introHindi}

${introEnglish}
${customNoteBlock}
━━━━━━━━━━━━━━━━━━━━━
🌟 *POPULAR SOLAR PACKAGES & SUBSIDIES (सोलर पैकेज और सरकारी सब्सिडी)*:

${packsDisplay || '1 kW to 25 kW Customized Solar Solutions Available'}

━━━━━━━━━━━━━━━━━━━━━
🏆 *WHY CHOOSE O.G. POWERS? (हमें क्यों चुनें?)*:
✅ ₹78,000 Direct DBT Bank Subsidy Assistance (PM Surya Ghar)
✅ 25-Year Performance Warranty on Tier-1 Bifacial Solar Panels
✅ 100% Free DISCOM Net-Metering & Bi-directional Meter Paperwork
✅ Low-Interest 7% Solar Bank Loan & EMI Facility (SBI, Canara, PNB)
✅ 25 kW - 30 HP Diesel-Free Heavy Duty Chakki Atta Mill Solar Drives

━━━━━━━━━━━━━━━━━━━━━
🌐 *OFFICIAL COMPANY LINKS & LIVE VERIFICATION (कंपनी विवरण)*:

📸 *Direct Successful Installations (किए गए सोलर कार्य):*
👉 ${galleryUrl}

🎥 *YouTube Channel (सोलर वीडियो और ग्राहक समीक्षा):*
👉 ${youtubeUrl}

🌐 *Official Website (कंपनी वेबसाइट):*
👉 ${websiteUrl}

📘 *Facebook Page:*
👉 ${facebookUrl}

━━━━━━━━━━━━━━━━━━━━━
📍 *Office Address (कार्यालय का पता):*
${officeAddress}
🗺️ *Google Maps Direction:* ${googleMapsUrl}

📞 *Helpline (कॉल करें):* ${phone}
📲 *WhatsApp:* ${whatsappNumber}
✉️ *Email:* ${email}

☀️ _O.G. Powers (INDIA) Pvt. Ltd. — रोशन बिहार, आत्मनिर्भर बिहार!_`;
}

