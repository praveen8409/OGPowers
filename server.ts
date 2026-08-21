import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { DatabaseManager } from "./src/server/dbManager";

// Helper to safely parse key-value pairs from .env or .env.example
function parseEnvFile(filePath: string): Record<string, string> {
  const result: Record<string, string> = {};
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      const lines = content.split("\n");
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eqIdx = trimmed.indexOf("=");
        if (eqIdx !== -1) {
          const key = trimmed.slice(0, eqIdx).trim();
          let val = trimmed.slice(eqIdx + 1).trim();
          if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.slice(1, -1);
          }
          result[key] = val;
        }
      }
    }
  } catch (err) {
    console.warn("Could not parse env file:", filePath, err);
  }
  return result;
}

// Load standard .env and fallback to .env.example values
dotenv.config();
const fallbackEnvVars = parseEnvFile(path.join(process.cwd(), ".env.example"));
for (const [k, v] of Object.entries(fallbackEnvVars)) {
  if (v && !process.env[k]) {
    process.env[k] = v;
  }
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "25mb" }));

// Database Manager for Local, PostgreSQL, and MongoDB
const dbManager = new DatabaseManager();

// In-memory store for OTPs & Reset Tokens (Server-side ONLY)
interface OtpEntry {
  code: string;
  expiresAt: number;
}
interface ResetTokenEntry {
  email: string;
  expiresAt: number;
}

const otpStore = new Map<string, OtpEntry>();
const resetTokenStore = new Map<string, ResetTokenEntry>();

// Default Authorized Owner Email List
const DEFAULT_AUTHORIZED_OWNER_EMAILS = [
  "praveen.kumar.redmi2018@gmail.com",
  "inforogpowers@gmail.com"
];

// Persistent File Store Location
const DATA_DIR = path.join(process.cwd(), "data");
const STORE_FILE = path.join(DATA_DIR, "site_store.json");

interface AutoEmailSettings {
  enabled: boolean;
  subject: string;
  customMessage?: string;
  includeSubsidyGuide?: boolean;
  includeContactDetails?: boolean;
}

interface AdminAlertSettings {
  browserNotificationsEnabled: boolean;
  soundAlertsEnabled: boolean;
  whatsappAlertsEnabled: boolean;
  adminWhatsAppNumber: string;
  autoOpenWhatsAppOnSubmission: boolean;
}

const DEFAULT_AUTO_EMAIL_SETTINGS: AutoEmailSettings = {
  enabled: true,
  subject: "Solar Consultation Confirmed — Thank You from O.G. Powers (INDIA) Pvt. Ltd.",
  customMessage: "Thank you for scheduling your solar consultation with O.G. Powers. Our certified solar engineering team has received your details and is preparing your rooftop solar feasibility assessment.",
  includeSubsidyGuide: true,
  includeContactDetails: true
};

const DEFAULT_ADMIN_ALERT_SETTINGS: AdminAlertSettings = {
  browserNotificationsEnabled: true,
  soundAlertsEnabled: true,
  whatsappAlertsEnabled: true,
  adminWhatsAppNumber: "919905355016",
  autoOpenWhatsAppOnSubmission: false
};

const DEFAULT_SERVER_COMPANY_CONFIG = {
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
  chakkiExcellenceImage: "/assets/installations/install-6.jpg"
};

interface SiteStore {
  ownerEmails: string[];
  adminCredentials: { username: string; passwordHash: string };
  smtpConfig?: {
    host?: string;
    port?: number;
    user?: string;
    pass?: string;
    from?: string;
  };
  autoThankYouEmailSettings?: AutoEmailSettings;
  adminAlertSettings?: AdminAlertSettings;
  companyConfig?: any;
  galleryItems?: any[];
  solarPackages?: any[];
  servicesList?: any[];
  discountOffers?: any[];
  leadMagnets?: any[];
  showcaseOffers?: any[];
  testimonials?: any[];
  isSpecialOffersSectionEnabled?: boolean;
  isCareersSectionEnabled?: boolean;
  showcaseDisplayMode?: string;
  customerRequests?: any[];
  jobPostings?: any[];
  jobApplications?: any[];
  employees?: any[];
  welcomePackTemplate?: any;
  welcomePackLogs?: any[];
  lastUpdated?: string;
}

const INITIAL_SERVER_EMPLOYEES = [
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
    notes: 'Handles AutoCAD 3D shadow analysis, HelioScope generation reports, and CEIG drawings.'
  }
];

function initSiteStore(): SiteStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      // Ensure ownerEmails exists and is an array
      if (!Array.isArray(parsed.ownerEmails) || parsed.ownerEmails.length === 0) {
        parsed.ownerEmails = [...DEFAULT_AUTHORIZED_OWNER_EMAILS];
      }
      if (!parsed.adminCredentials) {
        parsed.adminCredentials = { username: "admin", passwordHash: "admin" };
      }
      if (!parsed.autoThankYouEmailSettings) {
        parsed.autoThankYouEmailSettings = { ...DEFAULT_AUTO_EMAIL_SETTINGS };
      }
      if (!parsed.adminAlertSettings) {
        parsed.adminAlertSettings = { ...DEFAULT_ADMIN_ALERT_SETTINGS };
      }
      if (!parsed.companyConfig || !Array.isArray(parsed.companyConfig.phones) || parsed.companyConfig.phones.length === 0) {
        parsed.companyConfig = { ...DEFAULT_SERVER_COMPANY_CONFIG, ...(parsed.companyConfig || {}) };
      }
      if (!Array.isArray(parsed.employees) || parsed.employees.length === 0) {
        parsed.employees = [...INITIAL_SERVER_EMPLOYEES];
      }
      return parsed;
    }
  } catch (err) {
    console.error("Error reading site_store.json:", err);
  }

  const initialStore: SiteStore = {
    ownerEmails: [...DEFAULT_AUTHORIZED_OWNER_EMAILS],
    adminCredentials: { username: "admin", passwordHash: "admin" },
    autoThankYouEmailSettings: { ...DEFAULT_AUTO_EMAIL_SETTINGS },
    adminAlertSettings: { ...DEFAULT_ADMIN_ALERT_SETTINGS },
    companyConfig: { ...DEFAULT_SERVER_COMPANY_CONFIG },
    employees: [...INITIAL_SERVER_EMPLOYEES],
    lastUpdated: new Date().toISOString()
  };

  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(initialStore, null, 2), "utf-8");
  } catch (err) {
    console.error("Error creating initial site_store.json:", err);
  }

  return initialStore;
}

let siteStore: SiteStore = initSiteStore();

// Asynchronously connect to active database (PostgreSQL, MongoDB, or Local) on server startup
dbManager.initialize(siteStore).then(loadedStore => {
  if (loadedStore) {
    siteStore = loadedStore;
    broadcastSiteUpdate("sync");
    console.log(`[DATABASE] Server ready with active database: ${dbManager.getConfig().type} (${dbManager.getConfig().environment} environment).`);
  }
}).catch(err => {
  console.error("[DATABASE] Error during database initialization:", err);
});

// Live Real-Time Multi-Device SSE Broadcast Clients Set
const sseClients = new Set<express.Response>();

function broadcastSiteUpdate(eventType = "sync") {
  const payload = `data: ${JSON.stringify({
    type: eventType,
    data: siteStore,
    timestamp: Date.now()
  })}\n\n`;

  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch (err) {
      sseClients.delete(client);
    }
  }
}

// Keep-alive heartbeat every 20 seconds for SSE connections
setInterval(() => {
  for (const client of sseClients) {
    try {
      client.write(": keepalive\n\n");
    } catch (err) {
      sseClients.delete(client);
    }
  }
}, 20000);

const DEFAULT_SERVER_SMTP_CONFIG = {
  host: "smtp.gmail.com",
  port: 587,
  user: "praveen.kumar.redmi2018@gmail.com",
  pass: "tqoczepzmialwnrp",
  from: "OG Powers Admin <praveen.kumar.redmi2018@gmail.com>"
};

async function persistSiteStoreAsync(): Promise<boolean> {
  try {
    siteStore.lastUpdated = new Date().toISOString();
    // Direct and robust persistence to active database (MongoDB / Postgres / Local)
    await dbManager.persistStore(siteStore);
    return true;
  } catch (err) {
    console.error("[DATABASE] Error in persistSiteStoreAsync:", err);
    return false;
  }
}

function persistSiteStore(): boolean {
  persistSiteStoreAsync().catch(err => {
    console.error("[DATABASE] Background persist error:", err);
  });
  return true;
}

// Get dynamic SMTP config from process.env, .env, .env.example, or siteStore
function getSmtpConfig() {
  const envParsed = parseEnvFile(path.join(process.cwd(), ".env"));
  const envExampleParsed = parseEnvFile(path.join(process.cwd(), ".env.example"));

  let host = (
    process.env.SMTP_HOST ||
    envParsed.SMTP_HOST ||
    envExampleParsed.SMTP_HOST ||
    siteStore.smtpConfig?.host ||
    DEFAULT_SERVER_SMTP_CONFIG.host
  ).trim();

  // Auto-correct common hostname typos
  if (host === "smpt.gmail.com" || host === "stmp.gmail.com") {
    host = "smtp.gmail.com";
  }

  const portVal = (
    process.env.SMTP_PORT ||
    envParsed.SMTP_PORT ||
    envExampleParsed.SMTP_PORT ||
    (siteStore.smtpConfig?.port ? String(siteStore.smtpConfig.port) : String(DEFAULT_SERVER_SMTP_CONFIG.port))
  ).trim();

  const port = parseInt(portVal || "587", 10);

  const user = (
    process.env.SMTP_USER ||
    envParsed.SMTP_USER ||
    envExampleParsed.SMTP_USER ||
    siteStore.smtpConfig?.user ||
    DEFAULT_SERVER_SMTP_CONFIG.user
  ).trim();

  // Strip whitespace from passwords (Google App Passwords are 16 chars without spaces)
  const passRaw = (
    process.env.SMTP_PASS ||
    envParsed.SMTP_PASS ||
    envExampleParsed.SMTP_PASS ||
    siteStore.smtpConfig?.pass ||
    DEFAULT_SERVER_SMTP_CONFIG.pass
  ).trim();
  const pass = passRaw.replace(/\s+/g, "");

  const from = (
    process.env.SMTP_FROM ||
    envParsed.SMTP_FROM ||
    envExampleParsed.SMTP_FROM ||
    siteStore.smtpConfig?.from ||
    (user ? `OG Powers Admin <${user}>` : DEFAULT_SERVER_SMTP_CONFIG.from)
  ).trim();

  return { host, port, user, pass, from };
}

// Helper to create Nodemailer transport with Gmail & SMTP fallback support
function createMailTransporter() {
  const { host, port, user, pass } = getSmtpConfig();

  if (user && pass) {
    const cleanHost = (host || "smtp.gmail.com").toLowerCase().trim();
    const cleanPort = port || 587;

    // Use built-in Gmail service configuration for highest reliability across all cloud hosting providers (Render, Cloud Run, AWS)
    if (cleanHost.includes("gmail") || user.endsWith("@gmail.com")) {
      return nodemailer.createTransport({
        service: "gmail",
        auth: {
          user,
          pass
        },
        tls: {
          rejectUnauthorized: false
        }
      });
    }

    const isSecure = cleanPort === 465;
    return nodemailer.createTransport({
      host: cleanHost,
      port: cleanPort,
      secure: isSecure,
      auth: {
        user,
        pass
      },
      tls: {
        rejectUnauthorized: false
      },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000
    });
  }
  return null;
}

// 1. API Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// 1b. Real-Time Multi-Device SSE Live Event Stream
app.get("/api/live-stream", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  if (typeof (res as any).flushHeaders === "function") {
    (res as any).flushHeaders();
  }

  // Push immediate initial snapshot upon connection
  res.write(`data: ${JSON.stringify({ type: "initial", data: siteStore, timestamp: Date.now() })}\n\n`);

  sseClients.add(res);

  req.on("close", () => {
    sseClients.delete(res);
  });
});

// 2. Full Site Data Sync API (Multi-device persistent sync)
app.get("/api/site-data", (req, res) => {
  try {
    res.json({
      success: true,
      data: siteStore
    });
  } catch (err) {
    res.status(500).json({ success: false, error: "Failed to retrieve site data." });
  }
});

app.post("/api/site-data", async (req, res) => {
  try {
    const updates = req.body;
    if (!updates || typeof updates !== "object") {
      return res.status(400).json({ success: false, error: "Invalid data payload." });
    }

    // Merge updates into siteStore
    if (Array.isArray(updates.ownerEmails)) {
      siteStore.ownerEmails = Array.from(new Set(updates.ownerEmails.map((e: string) => e.trim().toLowerCase())));
    }
    if (updates.adminCredentials) {
      siteStore.adminCredentials = {
        username: updates.adminCredentials.username || siteStore.adminCredentials.username || "admin",
        passwordHash: updates.adminCredentials.passwordHash || siteStore.adminCredentials.passwordHash || "admin"
      };
    }
    if (updates.companyConfig) {
      siteStore.companyConfig = {
        ...DEFAULT_SERVER_COMPANY_CONFIG,
        ...(siteStore.companyConfig || {}),
        ...updates.companyConfig,
        phones: Array.isArray(updates.companyConfig.phones) && updates.companyConfig.phones.length > 0
          ? updates.companyConfig.phones
          : (Array.isArray(siteStore.companyConfig?.phones) && siteStore.companyConfig.phones.length > 0
              ? siteStore.companyConfig.phones
              : DEFAULT_SERVER_COMPANY_CONFIG.phones)
      };
    }
    if (updates.autoThankYouEmailSettings) siteStore.autoThankYouEmailSettings = { ...DEFAULT_AUTO_EMAIL_SETTINGS, ...updates.autoThankYouEmailSettings };
    if (updates.adminAlertSettings) siteStore.adminAlertSettings = { ...DEFAULT_ADMIN_ALERT_SETTINGS, ...updates.adminAlertSettings };
    if (Array.isArray(updates.galleryItems)) siteStore.galleryItems = updates.galleryItems;
    if (Array.isArray(updates.solarPackages)) siteStore.solarPackages = updates.solarPackages;
    if (Array.isArray(updates.servicesList)) siteStore.servicesList = updates.servicesList;
    if (Array.isArray(updates.discountOffers)) siteStore.discountOffers = updates.discountOffers;
    if (Array.isArray(updates.leadMagnets)) siteStore.leadMagnets = updates.leadMagnets;
    if (Array.isArray(updates.showcaseOffers)) siteStore.showcaseOffers = updates.showcaseOffers;
    if (typeof updates.isSpecialOffersSectionEnabled === "boolean") {
      siteStore.isSpecialOffersSectionEnabled = updates.isSpecialOffersSectionEnabled;
    }
    if (typeof updates.isCareersSectionEnabled === "boolean") {
      siteStore.isCareersSectionEnabled = updates.isCareersSectionEnabled;
    }
    if (typeof updates.showcaseDisplayMode === "string") {
      siteStore.showcaseDisplayMode = updates.showcaseDisplayMode;
    }
    if (Array.isArray(updates.testimonials)) {
      siteStore.testimonials = updates.testimonials;
    }
    if (Array.isArray(updates.customerRequests)) {
      siteStore.customerRequests = updates.customerRequests;
    }
    if (Array.isArray(updates.jobPostings)) {
      siteStore.jobPostings = updates.jobPostings;
    }
    if (Array.isArray(updates.jobApplications)) {
      siteStore.jobApplications = updates.jobApplications;
    }
    if (Array.isArray(updates.employees)) {
      siteStore.employees = updates.employees;
    }

    await persistSiteStoreAsync();
    broadcastSiteUpdate("sync");

    return res.json({
      success: true,
      message: "Site data synchronized and saved to database directly.",
      data: siteStore
    });
  } catch (err) {
    console.error("Error in POST /api/site-data:", err);
    return res.status(500).json({ success: false, error: "Failed to persist site data." });
  }
});

// 3. Authorized Owner Recovery Emails API
app.get("/api/admin/owner-emails", (req, res) => {
  return res.json({
    success: true,
    ownerEmails: siteStore.ownerEmails || DEFAULT_AUTHORIZED_OWNER_EMAILS
  });
});

app.post("/api/admin/owner-emails", (req, res) => {
  try {
    const { ownerEmails } = req.body;
    if (!Array.isArray(ownerEmails) || ownerEmails.length === 0) {
      return res.status(400).json({
        success: false,
        error: "At least one owner recovery email address is required."
      });
    }

    const cleanEmails = Array.from(
      new Set(
        ownerEmails
          .map((e: any) => (typeof e === "string" ? e.trim().toLowerCase() : ""))
          .filter((e: string) => e && e.includes("@") && e.includes("."))
      )
    );

    if (cleanEmails.length === 0) {
      return res.status(400).json({
        success: false,
        error: "No valid email addresses provided."
      });
    }

    siteStore.ownerEmails = cleanEmails;
    persistSiteStore();

    console.log(`[SECURITY AUDIT] Owner Recovery Emails updated on server:`, cleanEmails);

    return res.json({
      success: true,
      message: "Owner recovery email list updated and synced across all devices.",
      ownerEmails: siteStore.ownerEmails
    });
  } catch (err) {
    console.error("Error updating owner emails:", err);
    return res.status(500).json({ success: false, error: "Failed to update owner emails." });
  }
});

// 4. Admin Credentials API
app.post("/api/admin/credentials", (req, res) => {
  try {
    const { username, passwordHash } = req.body;
    if (!username || !passwordHash) {
      return res.status(400).json({ success: false, error: "Username and password are required." });
    }

    siteStore.adminCredentials = {
      username: username.trim(),
      passwordHash: passwordHash
    };
    persistSiteStore();

    console.log(`[SECURITY AUDIT] Admin credentials updated for username: ${username.trim()}`);

    return res.json({
      success: true,
      message: "Admin credentials updated successfully on cloud server."
    });
  } catch (err) {
    console.error("Error updating admin credentials:", err);
    return res.status(500).json({ success: false, error: "Failed to update admin credentials." });
  }
});

// 4b. Database Environment & Connection Status API
app.get("/api/admin/database/status", (req, res) => {
  try {
    const status = dbManager.getStatus(siteStore);
    const config = dbManager.getConfig();
    return res.json({
      success: true,
      status,
      config: {
        type: config.type,
        environment: config.environment,
        databaseName: config.databaseName,
        postgresUrlConfigured: Boolean(config.postgresUrl),
        mongodbUriConfigured: Boolean(config.mongodbUri),
        // Masked for security preview
        postgresUrlMasked: config.postgresUrl ? config.postgresUrl.replace(/:([^:@]+)@/, ":*****@") : "",
        mongodbUriMasked: config.mongodbUri ? config.mongodbUri.replace(/:([^:@]+)@/, ":*****@") : ""
      }
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to retrieve database status." });
  }
});

// 4c. Test Database Connection API (PostgreSQL / MongoDB / Local)
app.post("/api/admin/database/test", async (req, res) => {
  try {
    const { type, connectionString, databaseName } = req.body;
    if (!type) {
      return res.status(400).json({ success: false, error: "Database type is required." });
    }

    const testResult = await dbManager.testConnection(type, connectionString || "", databaseName);
    return res.json(testResult);
  } catch (err: any) {
    return res.status(500).json({ success: false, message: `Test failed: ${err.message}`, latencyMs: 0 });
  }
});

// 4d. Configure & Switch Database Engine API
app.post("/api/admin/database/configure", async (req, res) => {
  try {
    const { type, environment, postgresUrl, mongodbUri, databaseName, autoMigrateOnConnect } = req.body;

    if (!type) {
      return res.status(400).json({ success: false, error: "Database type is required." });
    }

    const currentConfig = dbManager.getConfig();
    const updatedConfig: any = {
      type,
      environment: environment || (type === "local" ? "development" : "production")
    };

    if (postgresUrl !== undefined) updatedConfig.postgresUrl = postgresUrl.trim();
    if (mongodbUri !== undefined) updatedConfig.mongodbUri = mongodbUri.trim();
    if (databaseName !== undefined) updatedConfig.databaseName = databaseName.trim() || "ogpowers_db";
    if (autoMigrateOnConnect !== undefined) updatedConfig.autoMigrateOnConnect = Boolean(autoMigrateOnConnect);

    // Save configuration
    dbManager.saveConfig(updatedConfig);

    // Re-initialize Database Manager with current siteStore as fallback/seed
    const loadedStore = await dbManager.initialize(siteStore);
    if (loadedStore) {
      siteStore = loadedStore;
      // Real-time broadcast to all connected devices without page refresh!
      broadcastSiteUpdate("sync");
    }

    const status = dbManager.getStatus(siteStore);

    return res.json({
      success: status.connected,
      message: `Database switched to ${type.toUpperCase()} (${status.environment} environment). Real-time sync active across all devices.`,
      status,
      siteStore
    });
  } catch (err: any) {
    console.error("Error in /api/admin/database/configure:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to switch database." });
  }
});

// 4e. Migrate Dev Data to Active External Database API
app.post("/api/admin/database/migrate", async (req, res) => {
  try {
    const result = await dbManager.migrateToActiveDatabase(siteStore);
    if (result.success) {
      broadcastSiteUpdate("sync");
    }
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({ success: false, message: `Migration error: ${err.message}` });
  }
});

// 4f. Force Pull from Database API
app.post("/api/admin/database/pull", async (req, res) => {
  try {
    const loaded = await dbManager.initialize(siteStore);
    if (loaded) {
      siteStore = loaded;
      broadcastSiteUpdate("sync");
      return res.json({
        success: true,
        message: "Successfully pulled fresh data from active database.",
        stats: {
          customerRequests: siteStore.customerRequests?.length || 0,
          employees: siteStore.employees?.length || 0,
          jobApplications: siteStore.jobApplications?.length || 0
        }
      });
    }
    return res.json({ success: false, message: "Could not load data from database." });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message || "Pull failed." });
  }
});

// Helper to generate a rich, branded Thank You Email HTML for customer consultations
function generateThankYouEmailHtml(lead: {
  name: string;
  phone: string;
  email?: string;
  address?: string;
  monthlyBill?: string;
  capacity?: string;
  message?: string;
}, settings?: AutoEmailSettings) {
  const company = siteStore.companyConfig || {};
  const legalName = company.legalName || "O.G. Powers (INDIA) Pvt. Ltd.";
  const phones = Array.isArray(company.phones) && company.phones.length > 0 ? company.phones.join(", +91 ") : "9905355016, +91 9386001805";
  const emailAddr = company.email || "inforogpowers@gmail.com";
  const address = company.address || "Khiryawan Bazaar, Gaya - Bodhgaya Rd, opposite HP Gas Agency, Gaya, Bihar 824231";
  const whatsappNum = company.whatsappNumber || "919905355016";
  
  const customMessage = settings?.customMessage || 
    "Thank you for reaching out to O.G. Powers. Our certified solar engineering team has received your rooftop solar consultation request and will contact you shortly to schedule your free on-site roof inspection.";

  const showSubsidy = settings?.includeSubsidyGuide !== false;
  const showContact = settings?.includeContactDetails !== false;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Solar Consultation Confirmation - O.G. Powers</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #030b1e; color: #e2e8f0; line-height: 1.6;">
      <div style="max-width: 620px; margin: 24px auto; background-color: #071a3b; border-radius: 20px; border: 1px solid #1e3a8a; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.5);">
        
        <!-- Header Banner -->
        <div style="background: linear-gradient(135deg, #0b2559 0%, #1e3a8a 50%, #d97706 100%); padding: 32px 28px; text-align: center; border-bottom: 2px solid #f59e0b;">
          <div style="display: inline-block; padding: 6px 14px; background: rgba(245, 158, 11, 0.2); border: 1px solid #f59e0b; border-radius: 9999px; margin-bottom: 12px;">
            <span style="color: #fbbf24; font-size: 11px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase;">PM SURYA GHAR EMPANELLED VENDOR</span>
          </div>
          <h1 style="margin: 0 0 6px 0; color: #ffffff; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">${legalName}</h1>
          <p style="margin: 0; color: #cbd5e1; font-size: 13px;">Authorised Loom Solar Partner • Bihar & Jharkhand</p>
        </div>

        <!-- Body Content -->
        <div style="padding: 32px 28px;">
          <div style="margin-bottom: 24px;">
            <h2 style="margin: 0 0 10px 0; color: #fbbf24; font-size: 20px; font-weight: 700;">Namaste ${lead.name || 'Valued Customer'},</h2>
            <p style="margin: 0; color: #cbd5e1; font-size: 14px; line-height: 1.7;">${customMessage}</p>
          </div>

          <!-- Consultation Summary Box -->
          <div style="background-color: #0b1f48; border-radius: 14px; border: 1px solid #1e40af; padding: 20px; margin-bottom: 24px;">
            <div style="color: #60a5fa; font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 14px; border-bottom: 1px solid #1e3a8a; padding-bottom: 8px;">
              📋 Your Consultation Summary
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
              <tr>
                <td style="padding: 6px 0; color: #94a3b8; width: 40%;">Customer Name:</td>
                <td style="padding: 6px 0; color: #ffffff; font-weight: 600;">${lead.name || 'Not provided'}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #94a3b8;">Phone Number:</td>
                <td style="padding: 6px 0; color: #fbbf24; font-weight: 600; font-family: monospace;">+91 ${lead.phone || ''}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #94a3b8;">Address / City:</td>
                <td style="padding: 6px 0; color: #e2e8f0;">${lead.address || 'Not specified'}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #94a3b8;">Requested System:</td>
                <td style="padding: 6px 0; color: #34d399; font-weight: 600;">${lead.capacity || 'General Rooftop Solar'}</td>
              </tr>
              ${lead.monthlyBill ? `
              <tr>
                <td style="padding: 6px 0; color: #94a3b8;">Monthly Power Bill:</td>
                <td style="padding: 6px 0; color: #e2e8f0;">${lead.monthlyBill}</td>
              </tr>` : ''}
              ${lead.message ? `
              <tr>
                <td style="padding: 6px 0; color: #94a3b8; vertical-align: top;">Special Note:</td>
                <td style="padding: 6px 0; color: #cbd5e1;">${lead.message}</td>
              </tr>` : ''}
            </table>
          </div>

          ${showSubsidy ? `
          <!-- PM Surya Ghar Subsidy Highlights -->
          <div style="background-color: #042f2e; border-radius: 14px; border: 1px solid #0d9488; padding: 20px; margin-bottom: 24px;">
            <div style="color: #2dd4bf; font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 12px;">
              ⚡ PM Surya Ghar Central Govt Subsidy Benefits
            </div>
            <div style="font-size: 13px; color: #ccfbf1; line-height: 1.6;">
              <ul style="margin: 0; padding-left: 18px;">
                <li style="margin-bottom: 6px;"><strong>1 kW System:</strong> Direct ₹30,000 Govt Subsidy to your bank</li>
                <li style="margin-bottom: 6px;"><strong>2 kW System:</strong> Direct ₹60,000 Govt Subsidy via DBT</li>
                <li style="margin-bottom: 6px;"><strong>3 kW – 10 kW System:</strong> Maximum <strong>₹78,000</strong> Central Subsidy</li>
                <li><strong>Bank Loan Support:</strong> Zero-hassle EMIs starting from just ₹2,000/month with 7 nationalized partner banks.</li>
              </ul>
            </div>
          </div>` : ''}

          <!-- Next Steps -->
          <div style="margin-bottom: 28px;">
            <h3 style="color: #ffffff; font-size: 15px; font-weight: 700; margin: 0 0 12px 0;">🚀 What Happens Next?</h3>
            <div style="font-size: 13px; color: #94a3b8; line-height: 1.6;">
              <div style="margin-bottom: 10px; display: flex; align-items: flex-start;">
                <span style="background: #f59e0b; color: #000; width: 22px; height: 22px; border-radius: 50%; display: inline-block; text-align: center; line-height: 22px; font-weight: 700; font-size: 11px; margin-right: 10px; flex-shrink: 0;">1</span>
                <span><strong>Site Feasibility Survey:</strong> Our solar technician will call you to schedule a convenient time to inspect your roof dimensions and shading.</span>
              </div>
              <div style="margin-bottom: 10px; display: flex; align-items: flex-start;">
                <span style="background: #f59e0b; color: #000; width: 22px; height: 22px; border-radius: 50%; display: inline-block; text-align: center; line-height: 22px; font-weight: 700; font-size: 11px; margin-right: 10px; flex-shrink: 0;">2</span>
                <span><strong>Custom Engineering & Quote:</strong> You will receive a detailed load generation estimate with exact subsidy deduction and net price.</span>
              </div>
              <div style="display: flex; align-items: flex-start;">
                <span style="background: #f59e0b; color: #000; width: 22px; height: 22px; border-radius: 50%; display: inline-block; text-align: center; line-height: 22px; font-weight: 700; font-size: 11px; margin-right: 10px; flex-shrink: 0;">3</span>
                <span><strong>Liaison & Installation:</strong> We handle complete DISCOM net-metering paperwork and 25–30 year warranty hardware commissioning.</span>
              </div>
            </div>
          </div>

          <!-- Quick WhatsApp / Direct Call Buttons -->
          <div style="text-align: center; margin-bottom: 24px; padding: 20px; background-color: #0b1f48; border-radius: 14px;">
            <p style="margin: 0 0 14px 0; color: #cbd5e1; font-size: 13px;">Need immediate assistance or want to send your electricity bill copy?</p>
            <a href="https://wa.me/${whatsappNum}?text=Hello%20OG%20Powers%20Team%2C%20I%20just%20submitted%20a%20consultation%20request%20for%20${encodeURIComponent(lead.name || '')}." 
               style="display: inline-block; background-color: #10b981; color: #ffffff; font-weight: 700; font-size: 13px; text-decoration: none; padding: 12px 24px; border-radius: 10px; margin-right: 8px; margin-bottom: 8px;">
               💬 Chat on WhatsApp (+91 ${whatsappNum.replace(/^91/, '')})
            </a>
          </div>

          ${showContact ? `
          <!-- Office Contact Info -->
          <div style="border-top: 1px solid #1e3a8a; padding-top: 20px; font-size: 12px; color: #94a3b8; line-height: 1.7;">
            <p style="margin: 0 0 4px 0;"><strong>🏢 Head Office:</strong> ${address}</p>
            <p style="margin: 0 0 4px 0;"><strong>📞 Helpline Numbers:</strong> +91 ${phones}</p>
            <p style="margin: 0 0 4px 0;"><strong>✉️ Email:</strong> <a href="mailto:${emailAddr}" style="color: #60a5fa; text-decoration: none;">${emailAddr}</a></p>
          </div>` : ''}

        </div>

        <!-- Footer -->
        <div style="background-color: #040e24; padding: 18px 28px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #1e293b;">
          <p style="margin: 0;">© ${new Date().getFullYear()} ${legalName}. All rights reserved.</p>
          <p style="margin: 4px 0 0 0;">Empanelled Registered Vendor under PM Surya Ghar Muft Bijli Yojana</p>
        </div>

      </div>
    </body>
    </html>
  `;
}

// Function to dispatch automated Thank You email
async function sendThankYouEmailToCustomer(lead: any, customSubject?: string, customMsg?: string): Promise<{ success: boolean; message: string; messageId?: string }> {
  if (!lead || !lead.email) {
    return { success: false, message: "No customer email address provided." };
  }

  const cleanEmail = lead.email.trim().toLowerCase();
  if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
    return { success: false, message: "Invalid customer email address." };
  }

  const transporter = createMailTransporter();
  const smtpConfig = getSmtpConfig();

  if (!transporter) {
    console.warn(`[AUTO-EMAIL SKIPPED] SMTP Mailer not configured. Could not dispatch Thank You email to ${cleanEmail}.`);
    return { 
      success: false, 
      message: "SMTP Mailer is not configured on the server. Please configure SMTP in the Admin Security portal." 
    };
  }

  const settings = siteStore.autoThankYouEmailSettings || DEFAULT_AUTO_EMAIL_SETTINGS;
  const subject = customSubject || settings.subject || "Solar Consultation Confirmed — Thank You from O.G. Powers (INDIA) Pvt. Ltd.";
  const htmlContent = generateThankYouEmailHtml(lead, customMsg ? { ...settings, customMessage: customMsg } : settings);
  const fromAddr = smtpConfig.from || `OG Powers Solar <${smtpConfig.user}>`;

  try {
    const info = await transporter.sendMail({
      from: fromAddr,
      to: cleanEmail,
      subject: subject,
      html: htmlContent
    });

    console.log(`[AUTO-EMAIL SUCCESS] Automated Thank You email delivered to ${cleanEmail}. Message ID: ${info.messageId}`);
    return {
      success: true,
      message: `Thank You email successfully delivered to ${cleanEmail}!`,
      messageId: info.messageId
    };
  } catch (err: any) {
    console.error(`[AUTO-EMAIL ERROR] Failed to deliver Thank You email to ${cleanEmail}:`, err);
    return {
      success: false,
      message: `Failed to deliver email to ${cleanEmail}: ${err.message || "SMTP transmission error"}`
    };
  }
}

// ----------------------------------------------------
// CAREERS RECRUITMENT NOTIFICATION EMAIL SYSTEM
// ----------------------------------------------------

// 1. Candidate Application Received Confirmation Email
async function sendCareerApplicationEmailToCandidate(appData: any, jobData: any): Promise<{ success: boolean; message: string; messageId?: string }> {
  if (!appData || !appData.email) {
    return { success: false, message: "No candidate email provided." };
  }

  const cleanEmail = appData.email.trim().toLowerCase();
  const company = siteStore.companyConfig || {};
  const legalName = company.legalName || "O. G. Powers (INDIA) Pvt. Ltd.";
  const shortName = company.shortName || "O.G. POWERS";
  const address = company.address || "Gaya - Bodhgaya Road, Gaya, Bihar - 823001";
  const phones = Array.isArray(company.phones) ? company.phones.join(" / +91 ") : "9905355016 / 9386001805";
  const emailAddr = company.email || "ogpowers.solar@gmail.com";
  const smtp = getSmtpConfig();

  const transporter = createMailTransporter();
  if (!transporter || !smtp.user || !smtp.pass) {
    console.warn(`[CAREER EMAIL STANDBY] SMTP credentials not fully configured. Candidate confirmation for ${cleanEmail} logged.`);
    return { success: true, message: "SMTP credentials not configured; simulated email delivery log created." };
  }

  const senderFrom = smtp.from || `"${shortName} Careers" <${smtp.user}>`;

  const htmlContent = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 640px; margin: 0 auto; background-color: #071530; color: #f8fafc; border-radius: 18px; overflow: hidden; border: 1px solid #1e3a8a; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
      
      <!-- Brand Header -->
      <div style="background: linear-gradient(135deg, #050e24 0%, #0a2558 100%); padding: 32px 28px; border-bottom: 2px solid #f59e0b; text-align: center;">
        <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 800; letter-spacing: 0.5px;">
          O.G. <span style="color: #ef4444;">POWERS</span> <span style="color: #38bdf8;">CAREERS</span>
        </h1>
        <p style="margin: 6px 0 0 0; color: #94a3b8; font-size: 12px; font-weight: 600;">
          ${legalName} • Recruitment Cell
        </p>
      </div>

      <!-- Main Body -->
      <div style="padding: 32px 28px;">
        <div style="margin-bottom: 24px;">
          <h2 style="margin: 0 0 10px 0; color: #fbbf24; font-size: 19px; font-weight: 700;">
            Dear ${appData.candidateName || 'Candidate'},
          </h2>
          <p style="margin: 0; color: #cbd5e1; font-size: 14px; line-height: 1.7;">
            Thank you for applying for the position of <strong style="color: #ffffff;">${appData.jobTitle || 'Solar Specialist'}</strong> at O.G. Powers (INDIA) Pvt. Ltd. We have successfully received your application and resume credentials.
          </p>
        </div>

        <!-- Application Reference Card -->
        <div style="background-color: #0b1f48; border-radius: 14px; border: 1px solid #1e40af; padding: 20px; margin-bottom: 24px;">
          <div style="color: #60a5fa; font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 14px; border-bottom: 1px solid #1e3a8a; padding-bottom: 8px;">
            📄 Application Reference Details
          </div>
          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr>
              <td style="padding: 6px 0; color: #94a3b8; width: 42%;">Application ID:</td>
              <td style="padding: 6px 0; color: #fbbf24; font-weight: 700; font-family: monospace;">${appData.id}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Position Applied:</td>
              <td style="padding: 6px 0; color: #ffffff; font-weight: 600;">${appData.jobTitle}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Location / Division:</td>
              <td style="padding: 6px 0; color: #e2e8f0;">${appData.location || 'Gaya / Bihar'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Experience:</td>
              <td style="padding: 6px 0; color: #34d399; font-weight: 600;">${appData.experienceYears || 'Not specified'}</td>
            </tr>
            ${appData.noticePeriod ? `
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Notice Period:</td>
              <td style="padding: 6px 0; color: #e2e8f0;">${appData.noticePeriod}</td>
            </tr>` : ''}
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Current Status:</td>
              <td style="padding: 6px 0;"><span style="background-color: #1e3a8a; color: #93c5fd; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; border: 1px solid #3b82f6;">Application Received & Under Review</span></td>
            </tr>
          </table>
        </div>

        <!-- 4-Step Selection Process -->
        <div style="margin-bottom: 26px;">
          <h3 style="color: #ffffff; font-size: 15px; font-weight: 700; margin: 0 0 12px 0;">⚡ What Happens Next?</h3>
          <div style="font-size: 13px; color: #94a3b8; line-height: 1.6;">
            <div style="margin-bottom: 10px; display: flex; align-items: flex-start;">
              <span style="background: #f59e0b; color: #000; width: 22px; height: 22px; border-radius: 50%; display: inline-block; text-align: center; line-height: 22px; font-weight: 700; font-size: 11px; margin-right: 10px; flex-shrink: 0;">1</span>
              <span><strong>Profile Evaluation:</strong> Our recruitment panel reviews your technical experience, project portfolio, and solar industry background.</span>
            </div>
            <div style="margin-bottom: 10px; display: flex; align-items: flex-start;">
              <span style="background: #f59e0b; color: #000; width: 22px; height: 22px; border-radius: 50%; display: inline-block; text-align: center; line-height: 22px; font-weight: 700; font-size: 11px; margin-right: 10px; flex-shrink: 0;">2</span>
              <span><strong>Shortlist & Technical Round:</strong> Selected candidates will receive an interview invitation (telephonic / Google Meet or In-Person at Gaya Head Office).</span>
            </div>
            <div style="margin-bottom: 10px; display: flex; align-items: flex-start;">
              <span style="background: #f59e0b; color: #000; width: 22px; height: 22px; border-radius: 50%; display: inline-block; text-align: center; line-height: 22px; font-weight: 700; font-size: 11px; margin-right: 10px; flex-shrink: 0;">3</span>
              <span><strong>Leadership Discussion:</strong> Final interview with Department Heads & Managing Director regarding compensation and role responsibilities.</span>
            </div>
            <div style="display: flex; align-items: flex-start;">
              <span style="background: #f59e0b; color: #000; width: 22px; height: 22px; border-radius: 50%; display: inline-block; text-align: center; line-height: 22px; font-weight: 700; font-size: 11px; margin-right: 10px; flex-shrink: 0;">4</span>
              <span><strong>Formal Offer & Onboarding:</strong> Official appointment letter release and seamless onboarding at our Gaya / Regional offices.</span>
            </div>
          </div>
        </div>

        <!-- HR Support Box -->
        <div style="border-top: 1px solid #1e3a8a; padding-top: 20px; font-size: 12px; color: #94a3b8; line-height: 1.7;">
          <p style="margin: 0 0 4px 0;"><strong>🏢 Head Office:</strong> ${address}</p>
          <p style="margin: 0 0 4px 0;"><strong>📞 HR Recruitment Desk:</strong> +91 ${phones}</p>
          <p style="margin: 0 0 4px 0;"><strong>✉️ Careers Email:</strong> <a href="mailto:${emailAddr}" style="color: #60a5fa; text-decoration: none;">${emailAddr}</a></p>
        </div>
      </div>

      <!-- Footer -->
      <div style="background-color: #040e24; padding: 18px 28px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #1e293b;">
        <p style="margin: 0;">© ${new Date().getFullYear()} ${legalName}. All rights reserved.</p>
        <p style="margin: 4px 0 0 0;">Empanelled Registered Vendor under PM Surya Ghar Muft Bijli Yojana & Authorised Partner</p>
      </div>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: senderFrom,
      to: cleanEmail,
      subject: `Application Received: ${appData.jobTitle} — ${shortName}`,
      html: htmlContent
    });

    console.log(`[CAREER EMAIL DELIVERED] Application confirmation sent to ${cleanEmail}. Message ID: ${info.messageId}`);
    return { success: true, message: `Confirmation email sent to ${cleanEmail}`, messageId: info.messageId };
  } catch (err: any) {
    console.error(`[CAREER EMAIL ERROR] Failed sending to candidate ${cleanEmail}:`, err);
    return { success: false, message: `SMTP error: ${err.message || "Failed to deliver email"}` };
  }
}

// 2. Admin Alert Email for New Candidate Application
async function sendNewApplicationAlertToAdmin(appData: any, jobData: any): Promise<void> {
  const smtp = getSmtpConfig();
  const transporter = createMailTransporter();
  if (!transporter || !smtp.user || !smtp.pass) return;

  const recipients = Array.isArray(siteStore.ownerEmails) && siteStore.ownerEmails.length > 0
    ? siteStore.ownerEmails.filter(e => e && e.includes("@"))
    : DEFAULT_AUTHORIZED_OWNER_EMAILS;

  if (recipients.length === 0) return;

  const subject = `[NEW APPLICANT ALERT] ${appData.candidateName} applied for ${appData.jobTitle}`;
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #071530; color: #fff; border-radius: 12px; padding: 24px; border: 1px solid #1e40af;">
      <h2 style="color: #f59e0b; margin-top: 0;">🚀 New Job Application Received!</h2>
      <p style="color: #cbd5e1; font-size: 14px;">A new candidate has submitted an application on the O.G. Powers Career Portal:</p>
      
      <div style="background: #0b1f48; padding: 16px; border-radius: 8px; margin: 16px 0; border: 1px solid #1e3a8a;">
        <p style="margin: 4px 0; font-size: 14px;"><strong>Candidate Name:</strong> ${appData.candidateName}</p>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Position:</strong> ${appData.jobTitle}</p>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Phone:</strong> <a href="tel:${appData.phone}" style="color: #fbbf24; font-family: monospace;">+91 ${appData.phone}</a></p>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Email:</strong> <a href="mailto:${appData.email}" style="color: #60a5fa;">${appData.email}</a></p>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Location:</strong> ${appData.location || 'Not specified'}</p>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Experience:</strong> ${appData.experienceYears || 'Fresher'}</p>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Current CTC:</strong> ${appData.currentCtc || 'N/A'} | <strong>Expected CTC:</strong> ${appData.expectedCtc || 'N/A'}</p>
        <p style="margin: 4px 0; font-size: 14px;"><strong>Notice Period:</strong> ${appData.noticePeriod || 'Immediate'}</p>
        ${appData.linkedinUrl ? `<p style="margin: 4px 0; font-size: 14px;"><strong>LinkedIn:</strong> <a href="${appData.linkedinUrl}" target="_blank" style="color: #38bdf8;">${appData.linkedinUrl}</a></p>` : ''}
        ${appData.portfolioUrl ? `<p style="margin: 4px 0; font-size: 14px;"><strong>Portfolio:</strong> <a href="${appData.portfolioUrl}" target="_blank" style="color: #38bdf8;">${appData.portfolioUrl}</a></p>` : ''}
        ${appData.resumeFileName ? `<p style="margin: 4px 0; font-size: 14px;"><strong>Resume Attached:</strong> 📎 ${appData.resumeFileName}</p>` : ''}
        ${appData.coverLetter ? `<p style="margin: 12px 0 4px 0; font-size: 13px; color: #94a3b8;"><strong>Cover Note:</strong><br><span style="color: #e2e8f0; font-style: italic;">"${appData.coverLetter}"</span></p>` : ''}
      </div>

      <p style="font-size: 12px; color: #94a3b8;">Login to the Admin Dashboard (Careers Tab) to view full details, schedule an interview, or update candidate status.</p>
    </div>
  `;

  const senderFrom = smtp.from || `"O.G. Powers HR Alert" <${smtp.user}>`;

  for (const recipient of recipients) {
    try {
      await transporter.sendMail({
        from: senderFrom,
        to: recipient,
        subject,
        html: htmlContent
      });
      console.log(`[CAREER ADMIN ALERT SENT] Dispatched to owner email: ${recipient}`);
    } catch (err) {
      console.error(`[CAREER ADMIN ALERT ERROR] Failed sending to ${recipient}:`, err);
    }
  }
}

// 3. Candidate Application Status Change Notification Email
async function sendStatusUpdateEmailToCandidate(appData: any, stage: string, customMessage?: string, interviewDetails?: any): Promise<{ success: boolean; message: string }> {
  if (!appData || !appData.email) {
    return { success: false, message: "No candidate email." };
  }

  const cleanEmail = appData.email.trim().toLowerCase();
  const company = siteStore.companyConfig || {};
  const legalName = company.legalName || "O. G. Powers (INDIA) Pvt. Ltd.";
  const shortName = company.shortName || "O.G. POWERS";
  const smtp = getSmtpConfig();

  const transporter = createMailTransporter();
  if (!transporter || !smtp.user || !smtp.pass) {
    return { success: true, message: "Simulated status email logged." };
  }

  let stageTitle = "Application Status Update";
  let stageHeadline = "Your application status has been updated";
  let stageColor = "#3b82f6";
  let bodyContent = "";

  if (stage === "under_review") {
    stageTitle = "Application Shortlisted for Technical Review";
    stageHeadline = "Great news! Your profile is under technical review.";
    stageColor = "#6366f1";
    bodyContent = `
      <p style="color: #cbd5e1; font-size: 14px; line-height: 1.7;">
        Our engineering and talent acquisition team has shortlisted your application for <strong style="color: #ffffff;">${appData.jobTitle}</strong>. We are evaluating your domain expertise and solar project background and will coordinate with you for the next recruitment stage.
      </p>
      ${customMessage ? `<div style="background: #0b1f48; padding: 14px; border-radius: 8px; border-left: 4px solid #6366f1; margin: 16px 0; color: #e2e8f0; font-size: 13px;">${customMessage}</div>` : ''}
    `;
  } else if (stage === "interview_scheduled") {
    stageTitle = "Interview Scheduled — O.G. Powers";
    stageHeadline = "Interview Invitation: Let's Connect!";
    stageColor = "#f59e0b";
    const dateStr = interviewDetails?.interviewDate || appData.interviewDate || "To be confirmed via phone";
    const modeStr = interviewDetails?.interviewMode || appData.interviewMode || "In-Person (Gaya Head Office)";
    const notesStr = interviewDetails?.interviewNotes || appData.interviewNotes || "";

    bodyContent = `
      <p style="color: #cbd5e1; font-size: 14px; line-height: 1.7;">
        We are pleased to invite you for the interview round for the position of <strong style="color: #ffffff;">${appData.jobTitle}</strong>.
      </p>
      <div style="background: #0b1f48; border: 1px solid #f59e0b; border-radius: 10px; padding: 16px; margin: 16px 0;">
        <h4 style="margin: 0 0 10px 0; color: #fbbf24; font-size: 14px;">📅 Interview Schedule Details:</h4>
        <p style="margin: 4px 0; font-size: 13px; color: #e2e8f0;"><strong>Date & Time:</strong> ${dateStr}</p>
        <p style="margin: 4px 0; font-size: 13px; color: #e2e8f0;"><strong>Mode / Location:</strong> ${modeStr}</p>
        ${notesStr ? `<p style="margin: 8px 0 0 0; font-size: 13px; color: #94a3b8;"><strong>Instructions / Venue:</strong><br>${notesStr}</p>` : ''}
      </div>
      ${customMessage ? `<div style="background: #0b1f48; padding: 14px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 16px 0; color: #e2e8f0; font-size: 13px;">${customMessage}</div>` : ''}
      <p style="font-size: 13px; color: #94a3b8;">Please ensure you have your ID proof, educational certificates, and updated resume ready.</p>
    `;
  } else if (stage === "selected") {
    stageTitle = "Congratulations! Offer Selection from O.G. Powers";
    stageHeadline = "Congratulations! You have been selected.";
    stageColor = "#10b981";
    bodyContent = `
      <p style="color: #cbd5e1; font-size: 14px; line-height: 1.7;">
        On behalf of the leadership team at O.G. Powers (INDIA) Pvt. Ltd., we are delighted to inform you that you have been selected for the position of <strong style="color: #ffffff;">${appData.jobTitle}</strong>!
      </p>
      <div style="background: #064e3b; border: 1px solid #10b981; border-radius: 10px; padding: 16px; margin: 16px 0; color: #ecfdf5;">
        <h4 style="margin: 0 0 8px 0; color: #34d399; font-size: 14px;">🎉 Next Steps for Joining:</h4>
        <p style="margin: 4px 0; font-size: 13px;">Our HR department is preparing your official Offer Letter detailing compensation structure, benefits, and joining date.</p>
      </div>
      ${customMessage ? `<div style="background: #0b1f48; padding: 14px; border-radius: 8px; border-left: 4px solid #10b981; margin: 16px 0; color: #e2e8f0; font-size: 13px;">${customMessage}</div>` : ''}
    `;
  } else if (stage === "rejected") {
    stageTitle = "Update on your application with O.G. Powers";
    stageHeadline = "Application Status Update: Screening Review";
    stageColor = "#f43f5e";
    bodyContent = `
      <p style="color: #cbd5e1; font-size: 14px; line-height: 1.7;">
        Thank you for your interest in joining O.G. Powers (INDIA) Pvt. Ltd. and for taking the time to submit your application for the <strong style="color: #ffffff;">${appData.jobTitle}</strong> opening.
      </p>
      <p style="color: #cbd5e1; font-size: 14px; line-height: 1.7;">
        After a thorough review of the applications received against our current project and operational requirements, we regret to inform you that we are unable to advance your profile to the interview stage at this time.
      </p>
      <p style="color: #94a3b8; font-size: 13px; line-height: 1.6;">
        We have retained your resume in our active talent pool and will proactively reach out if a suitable opening matching your background arises during our upcoming solar installations. We sincerely appreciate your time and wish you continued success.
      </p>
      ${customMessage ? `<div style="background: #0b1f48; padding: 14px; border-radius: 8px; border-left: 4px solid #f43f5e; margin: 16px 0; color: #e2e8f0; font-size: 13px;">${customMessage}</div>` : ''}
    `;
  } else if (stage === "not_selected") {
    stageTitle = "Recruitment Evaluation Update — O.G. Powers";
    stageHeadline = "Recruitment Milestone: Interview Evaluation Outcome";
    stageColor = "#64748b";
    bodyContent = `
      <p style="color: #cbd5e1; font-size: 14px; line-height: 1.7;">
        Thank you for participating in the interview round with our engineering and talent panel for the position of <strong style="color: #ffffff;">${appData.jobTitle}</strong>.
      </p>
      <p style="color: #cbd5e1; font-size: 14px; line-height: 1.7;">
        While our panel was impressed with your qualifications and professional demeanor, we have decided to extend the offer to another candidate whose specialized skills most closely aligned with the immediate technical requirements of this position.
      </p>
      <p style="color: #94a3b8; font-size: 13px; line-height: 1.6;">
        We have preserved your detailed evaluation in our talent repository for future engineering, project execution, and management roles across Bihar & Jharkhand. We thank you for your dedicated time and effort.
      </p>
      ${customMessage ? `<div style="background: #0b1f48; padding: 14px; border-radius: 8px; border-left: 4px solid #64748b; margin: 16px 0; color: #e2e8f0; font-size: 13px;">${customMessage}</div>` : ''}
    `;
  }

  const senderFrom = smtp.from || `"${shortName} Recruitment Team" <${smtp.user}>`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #071530; color: #f8fafc; border-radius: 16px; overflow: hidden; border: 1px solid #1e3a8a;">
      <div style="background: linear-gradient(135deg, #050e24 0%, #0a2558 100%); padding: 28px 24px; border-bottom: 2px solid ${stageColor}; text-align: center;">
        <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 800;">
          O.G. <span style="color: #ef4444;">POWERS</span> CAREERS
        </h1>
        <p style="margin: 4px 0 0 0; color: #94a3b8; font-size: 12px;">${legalName}</p>
      </div>

      <div style="padding: 28px 24px;">
        <h2 style="margin: 0 0 12px 0; color: ${stageColor}; font-size: 18px; font-weight: 700;">
          ${stageHeadline}
        </h2>
        <p style="margin: 0 0 16px 0; color: #94a3b8; font-size: 13px;">
          Candidate: <strong style="color: #fff;">${appData.candidateName}</strong> | Reference ID: <strong style="color: #fbbf24; font-family: monospace;">${appData.id}</strong>
        </p>

        ${bodyContent}

        <div style="border-top: 1px solid #1e3a8a; padding-top: 16px; margin-top: 24px; font-size: 11px; color: #94a3b8;">
          <p style="margin: 0;">For any questions regarding recruitment, contact us at <strong>${company.email || 'ogpowers.solar@gmail.com'}</strong> or <strong>+91 ${Array.isArray(company.phones) ? company.phones[0] : '9905355016'}</strong>.</p>
        </div>
      </div>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: senderFrom,
      to: cleanEmail,
      subject: `${stageTitle} — ${shortName}`,
      html
    });
    console.log(`[STATUS EMAIL SENT] Sent stage (${stage}) notification to ${cleanEmail}. Message ID: ${info.messageId}`);
    return { success: true, message: `Status update email sent to ${cleanEmail}` };
  } catch (err: any) {
    console.error(`[STATUS EMAIL ERROR] Failed sending to ${cleanEmail}:`, err);
    return { success: false, message: `SMTP error: ${err.message || "Failed to deliver email"}` };
  }
}

// 4. Custom Candidate Communication Email Dispatcher
async function sendCustomEmailToCandidate(appData: any, customSubject: string, customMessage: string, includeJobDetails: boolean = true): Promise<{ success: boolean; message: string; messageId?: string }> {
  if (!appData || !appData.email) {
    return { success: false, message: "Candidate email address is missing." };
  }

  const cleanEmail = appData.email.trim().toLowerCase();
  const company = siteStore.companyConfig || {};
  const legalName = company.legalName || "O. G. Powers (INDIA) Pvt. Ltd.";
  const shortName = company.shortName || "O.G. POWERS";
  const address = company.address || "Gaya - Bodhgaya Road, Gaya, Bihar - 823001";
  const phones = Array.isArray(company.phones) ? company.phones.join(" / +91 ") : "9905355016 / 9386001805";
  const emailAddr = company.email || "ogpowers.solar@gmail.com";
  const smtp = getSmtpConfig();

  const transporter = createMailTransporter();
  if (!transporter || !smtp.user || !smtp.pass) {
    console.warn(`[CUSTOM EMAIL STANDBY] SMTP not configured. Simulated delivery for ${cleanEmail}`);
    return { success: true, message: "Simulated custom email logged (SMTP credentials not configured)." };
  }

  const senderFrom = smtp.from || `"${shortName} Recruitment Desk" <${smtp.user}>`;
  const subject = customSubject || `Important Update Regarding Your Application — ${shortName}`;

  const formattedMessage = (customMessage || "").replace(/\n/g, "<br>");

  const htmlContent = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 640px; margin: 0 auto; background-color: #071530; color: #f8fafc; border-radius: 16px; overflow: hidden; border: 1px solid #1e3a8a;">
      <div style="background: linear-gradient(135deg, #050e24 0%, #0a2558 100%); padding: 28px 24px; border-bottom: 2px solid #38bdf8; text-align: center;">
        <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 800;">
          O.G. <span style="color: #ef4444;">POWERS</span> CAREERS
        </h1>
        <p style="margin: 4px 0 0 0; color: #94a3b8; font-size: 12px;">${legalName} • HR Communication</p>
      </div>

      <div style="padding: 28px 24px;">
        <h2 style="margin: 0 0 12px 0; color: #38bdf8; font-size: 18px; font-weight: 700;">
          Dear ${appData.candidateName || 'Candidate'},
        </h2>

        <div style="background: #0b1f48; padding: 18px; border-radius: 12px; border: 1px solid #1e40af; margin: 16px 0; color: #f1f5f9; font-size: 14px; line-height: 1.7;">
          ${formattedMessage}
        </div>

        ${includeJobDetails ? `
        <!-- Candidate & Application Details Summary Card -->
        <div style="background-color: #050e24; border-radius: 12px; border: 1px solid #1e3a8a; padding: 16px; margin: 20px 0;">
          <div style="color: #fbbf24; font-size: 11px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 10px; border-bottom: 1px solid #1e293b; padding-bottom: 6px;">
            📋 Application Reference Details
          </div>
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <tr>
              <td style="padding: 4px 0; color: #94a3b8; width: 38%;">Reference ID:</td>
              <td style="padding: 4px 0; color: #fbbf24; font-weight: 700; font-family: monospace;">${appData.id}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #94a3b8;">Position:</td>
              <td style="padding: 4px 0; color: #ffffff; font-weight: 600;">${appData.jobTitle}</td>
            </tr>
            ${appData.department ? `
            <tr>
              <td style="padding: 4px 0; color: #94a3b8;">Department:</td>
              <td style="padding: 4px 0; color: #e2e8f0;">${appData.department}</td>
            </tr>` : ''}
            <tr>
              <td style="padding: 4px 0; color: #94a3b8;">Experience:</td>
              <td style="padding: 4px 0; color: #34d399;">${appData.experienceYears || 'Not specified'}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #94a3b8;">Location:</td>
              <td style="padding: 4px 0; color: #e2e8f0;">${appData.location || 'Gaya / Bihar'}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #94a3b8;">Current Stage:</td>
              <td style="padding: 4px 0; color: #38bdf8; font-weight: 600; text-transform: capitalize;">${(appData.status || 'applied').replace('_', ' ')}</td>
            </tr>
          </table>
        </div>
        ` : ''}

        <div style="border-top: 1px solid #1e3a8a; padding-top: 16px; margin-top: 24px; font-size: 11px; color: #94a3b8;">
          <p style="margin: 0 0 4px 0;"><strong>🏢 Head Office:</strong> ${address}</p>
          <p style="margin: 0 0 4px 0;"><strong>📞 Recruitment Desk:</strong> +91 ${phones}</p>
          <p style="margin: 0;"><strong>✉️ Email:</strong> <a href="mailto:${emailAddr}" style="color: #60a5fa;">${emailAddr}</a></p>
        </div>
      </div>

      <div style="background-color: #040e24; padding: 14px 24px; text-align: center; font-size: 10px; color: #64748b; border-top: 1px solid #1e293b;">
        <p style="margin: 0;">© ${new Date().getFullYear()} ${legalName}. All rights reserved.</p>
      </div>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: senderFrom,
      to: cleanEmail,
      subject,
      html: htmlContent
    });

    console.log(`[CUSTOM CAREER EMAIL SENT] Delivered to ${cleanEmail}. Message ID: ${info.messageId}`);
    return { success: true, message: `Custom email dispatched to ${cleanEmail}`, messageId: info.messageId };
  } catch (err: any) {
    console.error(`[CUSTOM CAREER EMAIL ERROR] Failed delivering to ${cleanEmail}:`, err);
    return { success: false, message: `SMTP transmission failed: ${err.message || "Unknown error"}` };
  }
}

// 5. Offer Letter Email Dispatcher to Candidate
async function sendOfferLetterEmailToCandidate(appData: any, offerData: any): Promise<{ success: boolean; message: string; messageId?: string }> {
  if (!appData || !appData.email) {
    return { success: false, message: "Candidate email is missing." };
  }

  const cleanEmail = appData.email.trim().toLowerCase();
  const company = siteStore.companyConfig || {};
  const legalName = company.legalName || "O. G. Powers (INDIA) Pvt. Ltd.";
  const shortName = company.shortName || "O.G. POWERS";
  const address = company.address || "Gaya - Bodhgaya Road, Gaya, Bihar - 823001";
  const phones = Array.isArray(company.phones) ? company.phones.join(" / +91 ") : "9905355016 / 9386001805";
  const emailAddr = company.email || "ogpowers.solar@gmail.com";
  const smtp = getSmtpConfig();

  const transporter = createMailTransporter();
  if (!transporter || !smtp.user || !smtp.pass) {
    console.warn(`[OFFER EMAIL STANDBY] SMTP not configured. Simulated delivery for ${cleanEmail}`);
    return { success: true, message: "Simulated offer letter email logged (SMTP credentials not configured)." };
  }

  const senderFrom = smtp.from || `"${shortName} Talent Acquisition" <${smtp.user}>`;
  const subject = `🎉 Official Job Offer Letter: ${offerData.designation || appData.jobTitle} — ${shortName} (Ref: ${offerData.offerId})`;

  const formattedTerms = (offerData.termsAndConditions || [
    "Employment is subject to authentic verification of submitted KYC and academic credentials.",
    "Probation period as specified with formal performance review.",
    "Strict adherence to safety, client confidentiality, and operational integrity."
  ]).map((t: string) => `<li style="margin-bottom: 6px; color: #cbd5e1;">${t}</li>`).join("");

  const htmlContent = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 650px; margin: 0 auto; background-color: #071530; color: #f8fafc; border-radius: 16px; overflow: hidden; border: 1px solid #1e3a8a;">
      
      <!-- Top Header -->
      <div style="background: linear-gradient(135deg, #050e24 0%, #0a2558 100%); padding: 30px 24px; border-bottom: 3px solid #f59e0b; text-align: center;">
        <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 800; letter-spacing: 0.5px;">
          O.G. <span style="color: #ef4444;">POWERS</span> (INDIA) PVT. LTD.
        </h1>
        <p style="margin: 4px 0 0 0; color: #fbbf24; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">
          Official Employment Offer & Appointment Letter
        </p>
      </div>

      <div style="padding: 28px 24px;">
        <h2 style="margin: 0 0 10px 0; color: #38bdf8; font-size: 18px; font-weight: 700;">
          Dear ${appData.candidateName},
        </h2>
        <p style="color: #cbd5e1; font-size: 14px; line-height: 1.7; margin-bottom: 20px;">
          We are pleased to extend this official offer of employment with <strong>${legalName}</strong>. Based on your impressive technical assessment, experience, and interview evaluation, we are confident you will make vital contributions to our clean energy projects across Bihar & Jharkhand.
        </p>

        <!-- Offer Letter Key Highlight Card -->
        <div style="background-color: #040e24; border-radius: 14px; border: 1px solid #f59e0b; padding: 20px; margin: 20px 0; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4);">
          <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #1e3a8a; padding-bottom: 10px; margin-bottom: 14px;">
            <span style="color: #fbbf24; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px;">
              📜 Offer Letter ID: <strong style="font-family: monospace; font-size: 14px;">${offerData.offerId}</strong>
            </span>
          </div>

          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr>
              <td style="padding: 6px 0; color: #94a3b8; width: 40%;">Position / Role:</td>
              <td style="padding: 6px 0; color: #ffffff; font-weight: 700;">${offerData.designation || appData.jobTitle}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Department:</td>
              <td style="padding: 6px 0; color: #e2e8f0;">${offerData.department || appData.department || 'Engineering & Operations'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Work Location:</td>
              <td style="padding: 6px 0; color: #e2e8f0;">${offerData.workLocation || 'Gaya Head Office & Bihar Project Sites'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Joining Date:</td>
              <td style="padding: 6px 0; color: #34d399; font-weight: 700;">${offerData.joiningDate}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Monthly In-Hand Salary:</td>
              <td style="padding: 6px 0; color: #fbbf24; font-weight: 800; font-size: 15px;">${offerData.monthlyInHandSalary}</td>
            </tr>
            ${offerData.annualCtc ? `
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Annual Gross Compensation:</td>
              <td style="padding: 6px 0; color: #e2e8f0; font-weight: 600;">${offerData.annualCtc}</td>
            </tr>` : ''}
            <tr>
              <td style="padding: 6px 0; color: #94a3b8;">Probation Period:</td>
              <td style="padding: 6px 0; color: #e2e8f0;">${offerData.probationPeriod || '3 Months'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #94a3b8; color: #f87171; font-weight: 700;">Offer Acceptance Deadline:</td>
              <td style="padding: 6px 0; color: #f87171; font-weight: 700;">${offerData.acceptanceDeadline}</td>
            </tr>
          </table>
        </div>

        <!-- In-Hand Salary & PF Structure Clarity Notice -->
        <div style="background-color: #0c1e3d; border-radius: 12px; border-left: 4px solid #38bdf8; padding: 14px 18px; margin: 20px 0; font-size: 12px; color: #e2e8f0; line-height: 1.6;">
          <strong style="color: #38bdf8; display: block; margin-bottom: 4px; font-size: 13px;">💼 Salary & Benefits Structure Policy:</strong>
          ${offerData.salaryNotice || "Currently, O.G. Powers (INDIA) Pvt. Ltd. provides 100% direct in-hand net salary credited to the employee's bank account on the scheduled monthly disbursement cycle. No Provident Fund (PF) deduction is made from the monthly compensation."}
        </div>

        <!-- Terms and Conditions -->
        <div style="background: #081a3d; padding: 16px; border-radius: 12px; border: 1px solid #1e3a8a; margin: 20px 0;">
          <h4 style="margin: 0 0 10px 0; color: #fbbf24; font-size: 13px;">📋 Terms & Conditions of Employment:</h4>
          <ul style="margin: 0; padding-left: 20px; font-size: 12px;">
            ${formattedTerms}
          </ul>
        </div>

        <!-- Instructions to Accept & Verify Online -->
        <div style="background: linear-gradient(135deg, #0b224d 0%, #0d326f 100%); border: 1px solid #2563eb; border-radius: 14px; padding: 20px; text-align: center; margin: 25px 0;">
          <h3 style="margin: 0 0 8px 0; color: #ffffff; font-size: 16px;">How to Verify & Accept Your Offer Letter</h3>
          <p style="color: #cbd5e1; font-size: 13px; margin: 0 0 16px 0; line-height: 1.6;">
            Please visit the official <strong>O.G. Powers Career Portal</strong>, click on <strong>"Verify & Accept Offer"</strong>, and enter your Offer Letter ID:
          </p>
          <div style="background: #050e24; display: inline-block; padding: 10px 24px; border-radius: 10px; border: 1px dashed #fbbf24; margin-bottom: 16px;">
            <span style="font-family: monospace; font-size: 18px; font-weight: 800; color: #fbbf24; letter-spacing: 2px;">
              ${offerData.offerId}
            </span>
          </div>
          <p style="font-size: 12px; color: #94a3b8; margin: 0;">
            Acceptance must be recorded before <strong>${offerData.acceptanceDeadline}</strong>. Post acceptance, you will be guided to complete onboarding document submission.
          </p>
        </div>

        <!-- HR Signatory & Contact Info -->
        <div style="border-top: 1px solid #1e3a8a; padding-top: 18px; margin-top: 25px; font-size: 12px; color: #94a3b8;">
          <p style="margin: 0 0 4px 0;"><strong>Authorized Signatory:</strong> Praveen Kumar / Lead Director (O.G. Powers)</p>
          <p style="margin: 0 0 4px 0;"><strong>Head Office:</strong> ${address}</p>
          <p style="margin: 0 0 4px 0;"><strong>Recruitment Helpline:</strong> +91 ${phones}</p>
          <p style="margin: 0;"><strong>Email:</strong> <a href="mailto:${emailAddr}" style="color: #60a5fa;">${emailAddr}</a></p>
        </div>

      </div>

      <div style="background-color: #040e24; padding: 14px 24px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #1e293b;">
        <p style="margin: 0;">© ${new Date().getFullYear()} ${legalName}. Authentic Cryptographically Verifiable Offer Document.</p>
      </div>

    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: senderFrom,
      to: cleanEmail,
      subject,
      html: htmlContent
    });
    console.log(`[OFFER EMAIL SENT] Delivered to ${cleanEmail}. Message ID: ${info.messageId}`);
    return { success: true, message: `Offer letter dispatched to ${cleanEmail}`, messageId: info.messageId };
  } catch (err: any) {
    console.error(`[OFFER EMAIL ERROR] Failed delivering to ${cleanEmail}:`, err);
    return { success: false, message: `SMTP transmission failed: ${err.message || "Unknown error"}` };
  }
}

// 6. Offer Acceptance Confirmation Receipt Email to Candidate
async function sendOfferAcceptanceReceiptToCandidate(appData: any, offerData: any): Promise<{ success: boolean; message: string }> {
  if (!appData || !appData.email) return { success: false, message: "No candidate email." };

  const cleanEmail = appData.email.trim().toLowerCase();
  const company = siteStore.companyConfig || {};
  const legalName = company.legalName || "O. G. Powers (INDIA) Pvt. Ltd.";
  const shortName = company.shortName || "O.G. POWERS";
  const smtp = getSmtpConfig();

  const transporter = createMailTransporter();
  if (!transporter || !smtp.user || !smtp.pass) {
    return { success: true, message: "Simulated acceptance receipt logged." };
  }

  const senderFrom = smtp.from || `"${shortName} HR Department" <${smtp.user}>`;
  const subject = `✅ Offer Accepted Confirmation & Next Steps: ${offerData.designation || appData.jobTitle} — ${shortName}`;

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 650px; margin: 0 auto; background-color: #071530; color: #f8fafc; border-radius: 16px; overflow: hidden; border: 1px solid #10b981;">
      <div style="background: linear-gradient(135deg, #064e3b 0%, #0b382c 100%); padding: 28px 24px; border-bottom: 2px solid #10b981; text-align: center;">
        <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 800;">
          O.G. <span style="color: #ef4444;">POWERS</span> (INDIA) PVT. LTD.
        </h1>
        <p style="margin: 4px 0 0 0; color: #34d399; font-size: 13px; font-weight: 700;">
          Official Offer Acceptance Confirmation
        </p>
      </div>

      <div style="padding: 28px 24px;">
        <h2 style="margin: 0 0 10px 0; color: #34d399; font-size: 18px; font-weight: 700;">
          Welcome to the Team, ${appData.candidateName}!
        </h2>
        <p style="color: #cbd5e1; font-size: 14px; line-height: 1.7;">
          We have successfully recorded your formal acceptance of the offer letter for the position of <strong>${offerData.designation || appData.jobTitle}</strong> (Offer ID: <span style="color: #fbbf24; font-family: monospace;">${offerData.offerId}</span>).
        </p>

        <!-- Acceptance Receipt Card -->
        <div style="background: #041a14; border: 1px solid #10b981; border-radius: 12px; padding: 18px; margin: 20px 0;">
          <h4 style="margin: 0 0 10px 0; color: #34d399; font-size: 13px;">📋 Formal Acceptance Summary:</h4>
          <p style="margin: 4px 0; font-size: 13px; color: #ecfdf5;"><strong>Candidate Name:</strong> ${appData.candidateName}</p>
          <p style="margin: 4px 0; font-size: 13px; color: #ecfdf5;"><strong>Role:</strong> ${offerData.designation || appData.jobTitle}</p>
          <p style="margin: 4px 0; font-size: 13px; color: #ecfdf5;"><strong>Joining Date:</strong> <span style="color: #fbbf24; font-weight: 700;">${offerData.joiningDate}</span></p>
          <p style="margin: 4px 0; font-size: 13px; color: #ecfdf5;"><strong>Monthly In-Hand Net Salary:</strong> ${offerData.monthlyInHandSalary} (Direct Bank Transfer, No PF)</p>
          <p style="margin: 4px 0; font-size: 13px; color: #ecfdf5;"><strong>Digital Signature / Signed By:</strong> ${offerData.candidateDigitalSignature || appData.candidateName}</p>
          <p style="margin: 4px 0; font-size: 13px; color: #ecfdf5;"><strong>Accepted Timestamp:</strong> ${offerData.acceptedAt || new Date().toLocaleString('en-IN')}</p>
        </div>

        <!-- Next Step: Onboarding Document Submission -->
        <div style="background: #0b1f48; border: 1px solid #38bdf8; border-radius: 12px; padding: 18px; margin: 20px 0;">
          <h4 style="margin: 0 0 10px 0; color: #38bdf8; font-size: 14px;">🚀 Immediate Next Step: Onboarding & Document Submission</h4>
          <p style="color: #cbd5e1; font-size: 13px; line-height: 1.6; margin-bottom: 12px;">
            Please return to the Career Portal and complete your employee onboarding details:
          </p>
          <ul style="margin: 0; padding-left: 20px; font-size: 12px; color: #e2e8f0; line-height: 1.8;">
            <li><strong>Bank Account Details:</strong> Account Number & IFSC for monthly in-hand net salary transfer</li>
            <li><strong>KYC Documents:</strong> PAN Card & Aadhaar Card numbers and image/PDF proofs</li>
            <li><strong>Academic Qualifications:</strong> Highest Degree / Diploma certificate</li>
            <li><strong>Previous Work Experience:</strong> Previous company relieving / experience letter (if applicable)</li>
          </ul>
        </div>

        <p style="font-size: 12px; color: #94a3b8; margin-top: 20px;">
          For any assistance, please contact the HR team at <strong>${company.email || 'ogpowers.solar@gmail.com'}</strong> or <strong>+91 ${Array.isArray(company.phones) ? company.phones[0] : '9905355016'}</strong>.
        </p>
      </div>

      <div style="background-color: #03140e; padding: 12px 24px; text-align: center; font-size: 10px; color: #6ee7b7; border-top: 1px solid #065f46;">
        <p style="margin: 0;">© ${new Date().getFullYear()} ${legalName}. Official Electronic Acceptance Acknowledgement.</p>
      </div>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: senderFrom,
      to: cleanEmail,
      subject,
      html
    });
    console.log(`[OFFER ACCEPTANCE EMAIL SENT] Delivered to ${cleanEmail}. Message ID: ${info.messageId}`);
    return { success: true, message: `Acceptance receipt sent to ${cleanEmail}` };
  } catch (err: any) {
    console.error(`[OFFER ACCEPTANCE EMAIL ERROR] Failed sending to ${cleanEmail}:`, err);
    return { success: false, message: `SMTP error: ${err.message || "Failed to deliver email"}` };
  }
}

// 7. Onboarding Submitted Email to Candidate & Admin Alert
async function sendOnboardingSubmittedEmailToCandidate(appData: any): Promise<void> {
  const smtp = getSmtpConfig();
  const transporter = createMailTransporter();
  if (!transporter || !smtp.user || !smtp.pass || !appData.email) return;

  const company = siteStore.companyConfig || {};
  const shortName = company.shortName || "O.G. POWERS";

  const subject = `📋 Onboarding Information & Documents Submitted — ${shortName}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #071530; color: #fff; border-radius: 12px; padding: 24px; border: 1px solid #38bdf8;">
      <h2 style="color: #38bdf8; margin-top: 0;">Documents Received Successfully</h2>
      <p style="color: #cbd5e1; font-size: 14px;">Dear ${appData.candidateName}, your employee profile details, bank information for direct in-hand salary, PAN, Aadhaar, and qualification credentials have been safely received by the O.G. Powers HR team.</p>
      <p style="color: #cbd5e1; font-size: 14px;">Our verification desk is reviewing your documents. Once verified, you will receive final joining clearance.</p>
      <p style="font-size: 12px; color: #94a3b8; margin-top: 20px;">O.G. Powers (INDIA) Pvt. Ltd. • Human Resources</p>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: smtp.from || `"${shortName} HR" <${smtp.user}>`,
      to: appData.email.trim().toLowerCase(),
      subject,
      html
    });
  } catch (e) {
    console.warn("Error sending onboarding confirmation to candidate:", e);
  }
}

// 8. Relieving Letter Email Dispatcher to Exiting Employee
async function sendRelievingLetterEmailToEmployee(appData: any, relievingData: any): Promise<{ success: boolean; message: string; messageId?: string }> {
  if (!appData || !appData.email) {
    return { success: false, message: "Employee email is missing." };
  }

  const cleanEmail = appData.email.trim().toLowerCase();
  const company = siteStore.companyConfig || {};
  const legalName = company.legalName || "O. G. Powers (INDIA) Pvt. Ltd.";
  const shortName = company.shortName || "O.G. POWERS";
  const address = company.address || "Gaya - Bodhgaya Road, Gaya, Bihar - 823001";
  const phones = Array.isArray(company.phones) ? company.phones.join(" / +91 ") : "9905355016 / 9386001805";
  const emailAddr = company.email || "ogpowers.solar@gmail.com";
  const smtp = getSmtpConfig();

  const transporter = createMailTransporter();
  if (!transporter || !smtp.user || !smtp.pass) {
    console.warn(`[RELIEVING EMAIL STANDBY] SMTP not configured. Simulated delivery for ${cleanEmail}`);
    return { success: true, message: "Simulated relieving letter email logged (SMTP credentials not configured)." };
  }

  const senderFrom = smtp.from || `"${shortName} HR & Management" <${smtp.user}>`;
  const subject = `Official Relieving & Experience Certificate: ${relievingData.employeeName} — ${shortName} (Ref: ${relievingData.relievingId})`;

  const htmlContent = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 650px; margin: 0 auto; background-color: #071530; color: #f8fafc; border-radius: 16px; overflow: hidden; border: 1px solid #f59e0b;">
      
      <!-- Top Letterhead -->
      <div style="background: linear-gradient(135deg, #050e24 0%, #0a2558 100%); padding: 30px 24px; border-bottom: 3px solid #f59e0b; text-align: center;">
        <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 800;">
          O.G. <span style="color: #ef4444;">POWERS</span> (INDIA) PVT. LTD.
        </h1>
        <p style="margin: 4px 0 0 0; color: #94a3b8; font-size: 12px;">${legalName} • Corporate CIN & Govt. Registered Vendor</p>
        <p style="margin: 6px 0 0 0; color: #fbbf24; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px;">
          Certificate of Relieving & Work Experience
        </p>
      </div>

      <div style="padding: 28px 24px;">
        <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #1e3a8a; padding-bottom: 10px; margin-bottom: 16px; font-size: 12px;">
          <span style="color: #94a3b8;">Certificate Ref: <strong style="color: #fbbf24; font-family: monospace;">${relievingData.relievingId}</strong></span>
          <span style="color: #94a3b8;">Issue Date: <strong style="color: #ffffff;">${relievingData.issuedDate || new Date().toLocaleDateString('en-IN')}</strong></span>
        </div>

        <h3 style="color: #38bdf8; font-size: 16px; margin: 0 0 14px 0; text-align: center; text-transform: uppercase; letter-spacing: 1px;">
          TO WHOMSOEVER IT MAY CONCERN
        </h3>

        <p style="color: #cbd5e1; font-size: 14px; line-height: 1.8; text-align: justify; margin-bottom: 16px;">
          This is to certify that <strong>${relievingData.employeeName}</strong> was employed with <strong>${legalName}</strong> as <strong>${relievingData.designation}</strong> in the <strong>${relievingData.department || 'Engineering'}</strong> department from <strong>${relievingData.joiningDate}</strong> to <strong>${relievingData.lastWorkingDate}</strong>.
        </p>

        <p style="color: #cbd5e1; font-size: 14px; line-height: 1.8; text-align: justify; margin-bottom: 16px;">
          During their tenure with us, they demonstrated <strong>${relievingData.conductAndPerformance || 'exemplary technical diligence, commitment, and professional conduct'}</strong> while executing solar engineering and customer installations.
        </p>

        <p style="color: #cbd5e1; font-size: 14px; line-height: 1.8; text-align: justify; margin-bottom: 20px;">
          They have been formally relieved of all duties and responsibilities with the company at the close of working hours on <strong>${relievingData.lastWorkingDate}</strong> after proper handover and settlement of all company assets.
        </p>

        <p style="color: #cbd5e1; font-size: 14px; line-height: 1.8; margin-bottom: 25px;">
          We take this opportunity to thank them for their valuable service and wish them the very best in all future career endeavors.
        </p>

        <!-- Official Seal & Signatory Box -->
        <div style="background-color: #040e24; border-radius: 12px; border: 1px solid #1e3a8a; padding: 18px; margin: 25px 0;">
          <div style="display: flex; justify-content: space-between; align-items: flex-end;">
            <div>
              <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 700; color: #ffffff;">${relievingData.authorizedSignatory || 'Praveen Kumar'}</p>
              <p style="margin: 0 0 2px 0; font-size: 12px; color: #fbbf24;">${relievingData.signatoryDesignation || 'Lead Technical Director & Authorized Signatory'}</p>
              <p style="margin: 0; font-size: 11px; color: #94a3b8;">${legalName}</p>
            </div>
            <div style="text-align: right; border: 1px dashed #10b981; padding: 8px 12px; border-radius: 8px;">
              <span style="font-size: 10px; color: #10b981; font-weight: 700; display: block;">VERIFIED OFFICIAL RECORD</span>
              <span style="font-size: 9px; color: #6ee7b7; font-family: monospace;">${relievingData.verificationHash || 'OGP-AUTH-OK'}</span>
            </div>
          </div>
        </div>

        <div style="border-top: 1px solid #1e3a8a; padding-top: 14px; margin-top: 20px; font-size: 11px; color: #94a3b8;">
          <p style="margin: 0 0 4px 0;"><strong>🏢 Head Office:</strong> ${address}</p>
          <p style="margin: 0 0 4px 0;"><strong>📞 Verification Desk:</strong> +91 ${phones}</p>
          <p style="margin: 0;"><strong>✉️ Email:</strong> ${emailAddr}</p>
        </div>

      </div>

      <div style="background-color: #040e24; padding: 12px 24px; text-align: center; font-size: 10px; color: #64748b; border-top: 1px solid #1e293b;">
        <p style="margin: 0;">© ${new Date().getFullYear()} ${legalName}. All rights reserved.</p>
      </div>

    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: senderFrom,
      to: cleanEmail,
      subject,
      html: htmlContent
    });
    console.log(`[RELIEVING EMAIL SENT] Delivered to ${cleanEmail}. Message ID: ${info.messageId}`);
    return { success: true, message: `Relieving certificate dispatched to ${cleanEmail}`, messageId: info.messageId };
  } catch (err: any) {
    console.error(`[RELIEVING EMAIL ERROR] Failed delivering to ${cleanEmail}:`, err);
    return { success: false, message: `SMTP transmission failed: ${err.message || "Unknown error"}` };
  }
}

// 9. Exit / Release Concern Notice Email to Employee
async function sendExitReleaseConcernEmailToEmployee(empData: any, exitData: any): Promise<{ success: boolean; message: string }> {
  if (!empData || !empData.email) {
    return { success: false, message: "Employee email is missing." };
  }

  const cleanEmail = empData.email.trim().toLowerCase();
  const company = siteStore.companyConfig || {};
  const legalName = company.legalName || "O. G. Powers (INDIA) Pvt. Ltd.";
  const shortName = company.shortName || "O.G. POWERS";
  const smtp = getSmtpConfig();

  const transporter = createMailTransporter();
  if (!transporter || !smtp.user || !smtp.pass) {
    console.warn(`[EXIT CONCERN STANDBY] SMTP not configured. Simulated delivery to ${cleanEmail}`);
    return { success: true, message: "Exit concern notice logged (SMTP not configured)." };
  }

  const senderFrom = smtp.from || `"${shortName} HR & Management" <${smtp.user}>`;
  const subject = `⚠️ Official Release Concern & Exit Clearance Undertaking — ${empData.fullName} (Ref: ${exitData.concernId || 'OGP-EXIT'})`;

  const handoverListHtml = Array.isArray(exitData.handoverItems) && exitData.handoverItems.length > 0
    ? exitData.handoverItems.map((item: string) => `<li style="margin-bottom: 6px; color: #f8fafc;">${item}</li>`).join('')
    : '<li style="color: #f8fafc;">Complete technical project handoff & handover of all company assets/credentials.</li>';

  const termsHtml = Array.isArray(exitData.termsAndConditions) && exitData.termsAndConditions.length > 0
    ? exitData.termsAndConditions.map((term: string) => `<li style="margin-bottom: 6px; color: #cbd5e1;">${term}</li>`).join('')
    : '<li style="color: #cbd5e1;">Confidentiality of company designs, client data, and non-disclosure obligations remain strictly binding post-relieving.</li>';

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 650px; margin: 0 auto; background-color: #071530; color: #f8fafc; border-radius: 16px; overflow: hidden; border: 1px solid #f59e0b;">
      <div style="background: linear-gradient(135deg, #050e24 0%, #1e293b 100%); padding: 24px; border-bottom: 3px solid #f59e0b; text-align: center;">
        <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 800;">${legalName}</h1>
        <p style="margin: 4px 0 0 0; color: #f59e0b; font-size: 13px; font-weight: 700; text-transform: uppercase;">
          Formal Employee Release Concern & Clearance Notice
        </p>
      </div>

      <div style="padding: 24px;">
        <p style="font-size: 14px; color: #e2e8f0;">Dear <strong>${empData.fullName}</strong> (Employee ID: <strong>${empData.id}</strong>),</p>
        <p style="font-size: 13px; color: #cbd5e1; line-height: 1.6;">
          This official communication serves as the formal <strong>Release Concern Notice</strong> initiated regarding your exit from ${legalName} as <strong>${empData.designation}</strong>.
        </p>

        <div style="background-color: #0b1c40; border-radius: 12px; padding: 16px; margin: 18px 0; border: 1px solid #1e3a8a;">
          <p style="margin: 0 0 6px 0; font-size: 12px; color: #94a3b8;">📅 <strong>Last Working Day:</strong> <span style="color: #fbbf24;">${exitData.lastWorkingDate}</span></p>
          <p style="margin: 0 0 6px 0; font-size: 12px; color: #94a3b8;">📌 <strong>Reason for Exit:</strong> <span style="color: #ffffff;">${exitData.reasonForExit}</span></p>
          <p style="margin: 0; font-size: 12px; color: #94a3b8;">🏢 <strong>Department:</strong> <span style="color: #ffffff;">${empData.department || 'Engineering'}</span></p>
        </div>

        <h4 style="color: #38bdf8; font-size: 13px; margin: 16px 0 8px 0;">Mandatory Handover & Clearance Items:</h4>
        <ul style="font-size: 12px; line-height: 1.6; padding-left: 20px; margin: 0 0 16px 0;">
          ${handoverListHtml}
        </ul>

        <h4 style="color: #fbbf24; font-size: 13px; margin: 16px 0 8px 0;">Release Terms & Non-Disclosure Obligations:</h4>
        <ul style="font-size: 12px; line-height: 1.6; padding-left: 20px; margin: 0 0 20px 0;">
          ${termsHtml}
        </ul>

        <div style="background-color: #1e1b4b; border: 1px solid #6366f1; border-radius: 10px; padding: 14px; text-align: center; margin: 20px 0;">
          <p style="margin: 0 0 8px 0; font-size: 13px; font-weight: 700; color: #a5b4fc;">Action Required from Employee:</p>
          <p style="margin: 0; font-size: 12px; color: #e0e7ff;">
            Please open the O.G. Powers Portal -> <strong>Employee Exit & Relieving Desk</strong>, review this concern notice, and submit your digital signature acknowledgement. Upon verification by HR Administration, your official Relieving Certificate will be automatically issued.
          </p>
        </div>

        <p style="font-size: 12px; color: #94a3b8; margin-top: 20px;">
          Warm regards,<br/>
          <strong>HR Administration & Authorized Signatory</strong><br/>
          ${legalName}
        </p>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: senderFrom,
      to: cleanEmail,
      subject,
      html
    });
    return { success: true, message: `Release concern email dispatched to ${cleanEmail}` };
  } catch (err: any) {
    return { success: false, message: `Failed to dispatch exit concern email: ${err.message}` };
  }
}

// 10. Employee Activation & Welcome Confirmation Email
async function sendEmployeeActivationEmail(empData: any): Promise<{ success: boolean; message: string }> {
  if (!empData || !empData.email) {
    return { success: false, message: "Employee email is missing." };
  }

  const cleanEmail = empData.email.trim().toLowerCase();
  const company = siteStore.companyConfig || {};
  const legalName = company.legalName || "O. G. Powers (INDIA) Pvt. Ltd.";
  const shortName = company.shortName || "O.G. POWERS";
  const smtp = getSmtpConfig();

  const transporter = createMailTransporter();
  if (!transporter || !smtp.user || !smtp.pass) {
    console.warn(`[ACTIVATION EMAIL STANDBY] SMTP not configured. Simulated delivery to ${cleanEmail}`);
    return { success: true, message: "Activation welcome email logged (SMTP not configured)." };
  }

  const senderFrom = smtp.from || `"${shortName} HR & Management" <${smtp.user}>`;
  const subject = `🎉 Welcome to O.G. Powers Solar Team — Official Employee Activation (${empData.id})`;

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 650px; margin: 0 auto; background-color: #071530; color: #f8fafc; border-radius: 16px; overflow: hidden; border: 1px solid #10b981;">
      <div style="background: linear-gradient(135deg, #050e24 0%, #064e3b 100%); padding: 26px; border-bottom: 3px solid #10b981; text-align: center;">
        <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 800;">${legalName}</h1>
        <p style="margin: 4px 0 0 0; color: #34d399; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">
          Official Employee Activation & Welcome Kit
        </p>
      </div>

      <div style="padding: 24px;">
        <p style="font-size: 15px; color: #e2e8f0;">Dear <strong>${empData.fullName}</strong>,</p>
        <p style="font-size: 13px; color: #cbd5e1; line-height: 1.6;">
          Congratulations! All your submitted KYC documents, PAN, Aadhaar, and Bank Account records have been fully verified and approved by the Management. You are now officially activated as an active team member of <strong>${legalName}</strong>.
        </p>

        <div style="background-color: #0b1c40; border-radius: 12px; padding: 18px; margin: 18px 0; border: 1px solid #1e3a8a;">
          <h4 style="margin: 0 0 12px 0; color: #38bdf8; font-size: 13px; text-transform: uppercase;">Official Employee Record:</h4>
          <p style="margin: 0 0 6px 0; font-size: 12px; color: #94a3b8;">🆔 <strong>Employee ID:</strong> <span style="color: #fbbf24; font-family: monospace; font-weight: 700;">${empData.id}</span></p>
          <p style="margin: 0 0 6px 0; font-size: 12px; color: #94a3b8;">💼 <strong>Designation:</strong> <span style="color: #ffffff; font-weight: 600;">${empData.designation}</span></p>
          <p style="margin: 0 0 6px 0; font-size: 12px; color: #94a3b8;">🏢 <strong>Department:</strong> <span style="color: #ffffff;">${empData.department}</span></p>
          <p style="margin: 0 0 6px 0; font-size: 12px; color: #94a3b8;">📅 <strong>Date of Joining:</strong> <span style="color: #ffffff;">${empData.dateOfJoining}</span></p>
          <p style="margin: 0 0 6px 0; font-size: 12px; color: #94a3b8;">💰 <strong>Monthly Net Salary:</strong> <span style="color: #34d399; font-weight: 700;">${empData.monthlySalary || 'As per offer terms'}</span></p>
          <p style="margin: 0; font-size: 12px; color: #94a3b8;">🏦 <strong>Bank Credit Mode:</strong> <span style="color: #cbd5e1;">Direct in-hand monthly bank credit (No PF deduction)</span></p>
        </div>

        <p style="font-size: 13px; color: #cbd5e1; line-height: 1.6;">
          We are excited to have you lead solar engineering excellence across Bihar and Jharkhand!
        </p>

        <p style="font-size: 12px; color: #94a3b8; margin-top: 24px;">
          Best wishes,<br/>
          <strong>Praveen Kumar / Technical Director & Management</strong><br/>
          ${legalName}
        </p>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: senderFrom,
      to: cleanEmail,
      subject,
      html
    });
    return { success: true, message: `Activation welcome email dispatched to ${cleanEmail}` };
  } catch (err: any) {
    return { success: false, message: `Failed to dispatch activation email: ${err.message}` };
  }
}

// ----------------------------------------------------
// CAREERS API ROUTES
// ----------------------------------------------------

// 1. Get active job postings (public)
app.get("/api/careers/jobs", (req, res) => {
  try {
    const allJobs = Array.isArray(siteStore.jobPostings) ? siteStore.jobPostings : [];
    // If not admin, return only active jobs
    const activeJobs = allJobs.filter(j => j.isActive !== false);
    return res.json({ success: true, jobs: activeJobs });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Failed to load jobs" });
  }
});

// 2. Get all job postings (admin)
app.get("/api/careers/all-jobs", (req, res) => {
  try {
    const allJobs = Array.isArray(siteStore.jobPostings) ? siteStore.jobPostings : [];
    return res.json({ success: true, jobs: allJobs });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Failed to load jobs" });
  }
});

// 3. Create a job posting (admin)
app.post("/api/careers/jobs", (req, res) => {
  try {
    const jobData = req.body;
    if (!jobData || !jobData.title) {
      return res.status(400).json({ success: false, error: "Job title is required." });
    }

    if (!Array.isArray(siteStore.jobPostings)) {
      siteStore.jobPostings = [];
    }

    const newJob = {
      id: jobData.id || `job-${Date.now()}`,
      title: jobData.title,
      department: jobData.department || "Engineering",
      location: jobData.location || "Gaya, Bihar",
      type: jobData.type || "Full-Time",
      experience: jobData.experience || "1 - 3 Years",
      openings: Number(jobData.openings) || 1,
      salaryRange: jobData.salaryRange || "Competitive",
      description: jobData.description || "",
      responsibilities: Array.isArray(jobData.responsibilities) ? jobData.responsibilities : [],
      requirements: Array.isArray(jobData.requirements) ? jobData.requirements : [],
      perks: Array.isArray(jobData.perks) ? jobData.perks : [],
      isActive: jobData.isActive !== false,
      isUrgent: Boolean(jobData.isUrgent),
      postedDate: jobData.postedDate || new Date().toISOString().split("T")[0]
    };

    siteStore.jobPostings.unshift(newJob);
    persistSiteStore();

    return res.json({ success: true, message: "Job posting created successfully.", job: newJob });
  } catch (err) {
    console.error("Error creating job posting:", err);
    return res.status(500).json({ success: false, error: "Failed to create job posting." });
  }
});

// 4. Update a job posting (admin)
app.put("/api/careers/jobs/:id", (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!Array.isArray(siteStore.jobPostings)) {
      siteStore.jobPostings = [];
    }

    const idx = siteStore.jobPostings.findIndex(j => j.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Job posting not found." });
    }

    siteStore.jobPostings[idx] = {
      ...siteStore.jobPostings[idx],
      ...updates
    };
    persistSiteStore();

    return res.json({ success: true, message: "Job posting updated.", job: siteStore.jobPostings[idx] });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Failed to update job posting." });
  }
});

// 5. Delete a job posting (admin)
app.delete("/api/careers/jobs/:id", (req, res) => {
  try {
    const { id } = req.params;
    if (Array.isArray(siteStore.jobPostings)) {
      siteStore.jobPostings = siteStore.jobPostings.filter(j => j.id !== id);
      persistSiteStore();
    }
    return res.json({ success: true, message: "Job posting deleted." });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Failed to delete job posting." });
  }
});

// 6. Get all candidate applications (admin)
app.get("/api/careers/applications", (req, res) => {
  try {
    const applications = Array.isArray(siteStore.jobApplications) ? siteStore.jobApplications : [];
    return res.json({ success: true, applications });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Failed to load applications." });
  }
});

// 7. Submit a new candidate application (public candidate portal)
app.post("/api/careers/apply", async (req, res) => {
  try {
    const appData = req.body;
    if (!appData || !appData.candidateName || !appData.phone || !appData.email) {
      return res.status(400).json({ success: false, error: "Name, email, and phone number are required." });
    }

    if (!Array.isArray(siteStore.jobApplications)) {
      siteStore.jobApplications = [];
    }

    const newApp = {
      id: appData.id || `app-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      jobId: appData.jobId || "general",
      jobTitle: appData.jobTitle || "Solar Specialist",
      department: appData.department,
      candidateName: appData.candidateName.trim(),
      email: appData.email.trim().toLowerCase(),
      phone: appData.phone.trim(),
      location: appData.location || "Not specified",
      experienceYears: appData.experienceYears || "Fresher",
      currentCompany: appData.currentCompany || "",
      currentCtc: appData.currentCtc || "",
      expectedCtc: appData.expectedCtc || "",
      noticePeriod: appData.noticePeriod || "Immediate",
      portfolioUrl: appData.portfolioUrl || "",
      linkedinUrl: appData.linkedinUrl || "",
      resumeFileName: appData.resumeFileName || "",
      resumeBase64: appData.resumeBase64 || "",
      coverLetter: appData.coverLetter || "",
      status: "applied",
      appliedAt: new Date().toISOString(),
      emailLogs: [
        {
          stage: "applied",
          sentAt: new Date().toISOString(),
          subject: `Application Received: ${appData.jobTitle}`,
          messagePreview: `Application successfully submitted by ${appData.candidateName}.`
        }
      ]
    };

    // Find job details if exists
    const jobList = Array.isArray(siteStore.jobPostings) ? siteStore.jobPostings : [];
    const job = jobList.find(j => j.id === newApp.jobId);

    // 1. Dispatch confirmation email to Candidate asynchronously
    sendCareerApplicationEmailToCandidate(newApp, job).catch(err => {
      console.warn("Background candidate application email dispatch error:", err);
    });

    // 2. Dispatch instant alert email to Admin
    sendNewApplicationAlertToAdmin(newApp, job).catch(err => {
      console.warn("Background admin candidate alert email dispatch error:", err);
    });

    // 3. Deduplicate and persist
    const existingIndex = siteStore.jobApplications.findIndex(a => 
      a.id === newApp.id || 
      (a.email.toLowerCase() === newApp.email.toLowerCase() && a.jobId === newApp.jobId && Math.abs(new Date(a.appliedAt).getTime() - new Date(newApp.appliedAt).getTime()) < 30000)
    );

    if (existingIndex !== -1) {
      siteStore.jobApplications[existingIndex] = { ...siteStore.jobApplications[existingIndex], ...newApp };
    } else {
      siteStore.jobApplications.unshift(newApp);
    }
    persistSiteStore();

    return res.json({
      success: true,
      message: "Application submitted successfully! A confirmation email has been dispatched to your inbox.",
      application: newApp
    });
  } catch (err) {
    console.error("Error in POST /api/careers/apply:", err);
    return res.status(500).json({ success: false, error: "Failed to submit application. Please try again." });
  }
});

// 8. Update candidate application status or add notes/interview (admin)
app.put("/api/careers/applications/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!Array.isArray(siteStore.jobApplications)) {
      siteStore.jobApplications = [];
    }

    const idx = siteStore.jobApplications.findIndex(a => a.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Application not found." });
    }

    const oldApp = siteStore.jobApplications[idx];
    const newStatus = updates.status || oldApp.status;
    const isStatusChanged = newStatus !== oldApp.status;

    const updatedApp = {
      ...oldApp,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    // If status changed and sendEmailNotification flag is set or status is a key milestone
    if (isStatusChanged || updates.triggerEmail) {
      const emailResult = await sendStatusUpdateEmailToCandidate(
        updatedApp,
        newStatus,
        updates.customEmailMessage,
        {
          interviewDate: updates.interviewDate || updatedApp.interviewDate,
          interviewMode: updates.interviewMode || updatedApp.interviewMode,
          interviewNotes: updates.interviewNotes || updatedApp.interviewNotes
        }
      );

      if (!Array.isArray(updatedApp.emailLogs)) {
        updatedApp.emailLogs = [];
      }

      updatedApp.emailLogs.unshift({
        stage: newStatus,
        sentAt: new Date().toISOString(),
        subject: `Application Status Changed to ${newStatus}`,
        messagePreview: emailResult.message
      });
    }

    siteStore.jobApplications[idx] = updatedApp;
    persistSiteStore();

    return res.json({
      success: true,
      message: "Application updated successfully.",
      application: updatedApp
    });
  } catch (err) {
    console.error("Error updating application:", err);
    return res.status(500).json({ success: false, error: "Failed to update application." });
  }
});

// 9. Delete candidate application (admin)
app.delete("/api/careers/applications/:id", (req, res) => {
  try {
    const { id } = req.params;
    if (Array.isArray(siteStore.jobApplications)) {
      siteStore.jobApplications = siteStore.jobApplications.filter(a => a.id !== id);
      persistSiteStore();
    }
    return res.json({ success: true, message: "Application deleted successfully." });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Failed to delete application." });
  }
});

// 10. Send Custom Email to Candidate with Job & Applicant Details
app.post("/api/careers/send-custom-email", async (req, res) => {
  try {
    const { applicationId, customSubject, customMessage, includeJobDetails = true } = req.body;

    if (!applicationId || !customSubject || !customMessage) {
      return res.status(400).json({ success: false, error: "Application ID, subject, and message are required." });
    }

    if (!Array.isArray(siteStore.jobApplications)) {
      siteStore.jobApplications = [];
    }

    const idx = siteStore.jobApplications.findIndex(a => a.id === applicationId);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Application not found." });
    }

    const appData = siteStore.jobApplications[idx];
    const emailResult = await sendCustomEmailToCandidate(appData, customSubject, customMessage, includeJobDetails);

    if (!Array.isArray(appData.emailLogs)) {
      appData.emailLogs = [];
    }

    appData.emailLogs.unshift({
      stage: "custom_email",
      sentAt: new Date().toISOString(),
      subject: customSubject,
      messagePreview: customMessage.slice(0, 150) + (customMessage.length > 150 ? "..." : "")
    });

    appData.updatedAt = new Date().toISOString();
    siteStore.jobApplications[idx] = appData;
    persistSiteStore();

    return res.json({
      success: emailResult.success,
      message: emailResult.message,
      application: appData
    });
  } catch (err: any) {
    console.error("Error in /api/careers/send-custom-email:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to dispatch custom candidate email." });
  }
});

// 11. Issue Official Offer Letter to Selected Candidate (Admin)
app.post("/api/careers/offer/issue", async (req, res) => {
  try {
    const { 
      applicationId, 
      designation, 
      department, 
      workLocation, 
      joiningDate, 
      acceptanceDeadline, 
      monthlyInHandSalary, 
      annualCtc, 
      salaryNotice, 
      probationPeriod, 
      reportingManager, 
      workingHours, 
      termsAndConditions,
      sendEmail = true 
    } = req.body;

    if (!applicationId || !joiningDate || !monthlyInHandSalary || !acceptanceDeadline) {
      return res.status(400).json({ success: false, error: "Application ID, joining date, monthly in-hand salary, and acceptance deadline are required." });
    }

    if (!Array.isArray(siteStore.jobApplications)) {
      siteStore.jobApplications = [];
    }

    const idx = siteStore.jobApplications.findIndex(a => a.id === applicationId);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Candidate application not found." });
    }

    const appData = siteStore.jobApplications[idx];
    const offerId = `OGP-OFFER-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const verificationHash = `VER-OGP-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const defaultSalaryNotice = "Currently, O.G. Powers (INDIA) Pvt. Ltd. provides 100% direct in-hand net salary credited to the employee's bank account on the scheduled monthly disbursement cycle. No Provident Fund (PF) deduction is made from the monthly compensation.";

    const offerData = {
      offerId,
      issuedDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      designation: designation || appData.jobTitle,
      department: department || appData.department || "Engineering & Operations",
      workLocation: workLocation || "Gaya Head Office & Bihar Project Sites",
      joiningDate,
      acceptanceDeadline,
      monthlyInHandSalary,
      annualCtc: annualCtc || "",
      salaryNotice: salaryNotice || defaultSalaryNotice,
      probationPeriod: probationPeriod || "3 Months",
      reportingManager: reportingManager || "Praveen Kumar / Lead Technical Director",
      workingHours: workingHours || "9:30 AM – 6:30 PM (Monday to Saturday)",
      termsAndConditions: Array.isArray(termsAndConditions) && termsAndConditions.length > 0 ? termsAndConditions : [
        "Employment is subject to authentic verification of submitted KYC, bank details, and academic certificates.",
        "Direct monthly in-hand net salary will be credited to your submitted bank account (no PF deduction).",
        "Probationary period of 3 months during which performance will be periodically evaluated.",
        "Strict adherence to company safety protocols, client confidentiality, and operational ethics.",
        "Notice period of 30 days is mandatory for resignation following probation completion."
      ],
      status: "pending" as const,
      verificationHash
    };

    appData.offerLetter = offerData;
    appData.status = "offer_issued";
    appData.updatedAt = new Date().toISOString();

    let emailSentResult = { success: false, message: "Email dispatch skipped." };
    if (sendEmail) {
      emailSentResult = await sendOfferLetterEmailToCandidate(appData, offerData);
    }

    if (!Array.isArray(appData.emailLogs)) {
      appData.emailLogs = [];
    }

    appData.emailLogs.unshift({
      stage: "offer_issued",
      sentAt: new Date().toISOString(),
      subject: `Official Job Offer Letter: ${offerData.designation} (Ref: ${offerId})`,
      messagePreview: `Issued offer letter with in-hand salary ${offerData.monthlyInHandSalary}. Deadline: ${offerData.acceptanceDeadline}.`
    });

    siteStore.jobApplications[idx] = appData;
    persistSiteStore();

    return res.json({
      success: true,
      message: `Offer letter ${offerId} generated successfully and dispatched to ${appData.email}.`,
      offerLetter: offerData,
      application: appData,
      emailStatus: emailSentResult
    });
  } catch (err: any) {
    console.error("Error in /api/careers/offer/issue:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to issue offer letter." });
  }
});

// 12. Public Candidate Offer Lookup & Verification API
app.post("/api/careers/offer/lookup", (req, res) => {
  try {
    const { identifier } = req.body;
    if (!identifier || typeof identifier !== "string") {
      return res.status(400).json({ success: false, error: "Please enter your Offer Letter ID, Reference ID, or registered email." });
    }

    const cleanInput = identifier.trim().toLowerCase();
    const applications = Array.isArray(siteStore.jobApplications) ? siteStore.jobApplications : [];

    const matchedApp = applications.find(a => {
      if (a.offerLetter && a.offerLetter.offerId.toLowerCase() === cleanInput) return true;
      if (a.id.toLowerCase() === cleanInput) return true;
      if (a.email && a.email.toLowerCase() === cleanInput) return true;
      if (a.phone && a.phone.replace(/\D/g, "") === cleanInput.replace(/\D/g, "")) return true;
      return false;
    });

    if (!matchedApp) {
      return res.status(404).json({
        success: false,
        error: "No offer letter or application record found matching this identifier. Please verify your Offer ID or registered email."
      });
    }

    return res.json({
      success: true,
      application: matchedApp
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to lookup offer letter." });
  }
});

// 13. Candidate Offer Response (Accept or Reject with Digital Signature)
app.post("/api/careers/offer/respond", async (req, res) => {
  try {
    const { 
      applicationId, 
      offerId, 
      response, // 'accept' | 'reject'
      rejectionReason, 
      candidateDigitalSignature, 
      candidateRemarks 
    } = req.body;

    if (!applicationId || !response || !['accept', 'reject'].includes(response)) {
      return res.status(400).json({ success: false, error: "Application ID and valid response ('accept' or 'reject') are required." });
    }

    if (!Array.isArray(siteStore.jobApplications)) {
      siteStore.jobApplications = [];
    }

    const idx = siteStore.jobApplications.findIndex(a => a.id === applicationId);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Application not found." });
    }

    const appData = siteStore.jobApplications[idx];
    if (!appData.offerLetter) {
      return res.status(400).json({ success: false, error: "No active offer letter found for this application." });
    }

    const nowIso = new Date().toISOString();
    const nowFormatted = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    if (response === 'accept') {
      if (!candidateDigitalSignature || candidateDigitalSignature.trim().length < 2) {
        return res.status(400).json({ success: false, error: "Please provide your full legal name as your digital signature to confirm acceptance." });
      }

      appData.offerLetter.status = 'accepted';
      appData.offerLetter.acceptedAt = nowFormatted;
      appData.offerLetter.candidateDigitalSignature = candidateDigitalSignature.trim();
      appData.offerLetter.candidateRemarks = candidateRemarks?.trim() || "";
      appData.status = 'offer_accepted';

      // Initialize empty onboarding structure if not present
      if (!appData.onboarding) {
        appData.onboarding = {
          personalDetails: {
            fullName: appData.candidateName,
            dob: '',
            gender: 'Male',
            bloodGroup: 'O+',
            fatherOrSpouseName: '',
            emergencyContactName: '',
            emergencyContactPhone: '',
            emergencyRelation: 'Parent / Spouse',
            permanentAddress: appData.location || '',
            currentAddress: appData.location || ''
          },
          bankDetails: {
            bankName: '',
            accountNumber: '',
            ifscCode: '',
            accountHolderName: appData.candidateName,
            branchName: '',
            upiId: '',
            isVerified: false,
            salaryStructureAcknowledged: true
          },
          identification: {
            panNumber: '',
            aadharNumber: ''
          },
          qualification: {
            highestDegree: 'B.Tech / Diploma / Graduate',
            specialization: '',
            collegeOrUniversity: '',
            passingYear: '',
            percentageOrCgpa: ''
          },
          previousExperience: {
            hasPreviousExperience: Boolean(appData.experienceYears && appData.experienceYears !== 'Fresher'),
            previousCompany: appData.currentCompany || '',
            previousDesignation: '',
            tenureMonths: '',
            lastDrawnMonthlySalary: appData.currentCtc || '',
            reasonForLeaving: ''
          },
          documents: [],
          overallStatus: 'not_started',
          candidateDeclaration: false,
          candidateSignatureName: candidateDigitalSignature.trim()
        };
      }

      // Dispatch automated acceptance receipt to Candidate
      sendOfferAcceptanceReceiptToCandidate(appData, appData.offerLetter).catch(err => {
        console.warn("Background offer acceptance receipt dispatch error:", err);
      });

      if (!Array.isArray(appData.emailLogs)) {
        appData.emailLogs = [];
      }

      appData.emailLogs.unshift({
        stage: "offer_accepted",
        sentAt: nowIso,
        subject: `Offer Accepted: ${appData.offerLetter.designation}`,
        messagePreview: `Formally accepted by ${candidateDigitalSignature.trim()} on ${nowFormatted}.`
      });

    } else {
      // Rejected
      appData.offerLetter.status = 'rejected';
      appData.offerLetter.rejectedAt = nowFormatted;
      appData.offerLetter.rejectionReason = rejectionReason?.trim() || "Candidate opted out";
      appData.status = 'offer_rejected';

      if (!Array.isArray(appData.emailLogs)) {
        appData.emailLogs = [];
      }

      appData.emailLogs.unshift({
        stage: "offer_rejected",
        sentAt: nowIso,
        subject: `Offer Declined: ${appData.offerLetter.designation}`,
        messagePreview: `Declined by candidate. Reason: ${appData.offerLetter.rejectionReason}`
      });
    }

    appData.updatedAt = nowIso;
    siteStore.jobApplications[idx] = appData;
    persistSiteStore();

    return res.json({
      success: true,
      message: response === 'accept' 
        ? "Congratulations! Your offer acceptance has been recorded and a confirmation email has been dispatched. Please proceed to the Onboarding section."
        : "Your response has been recorded. Thank you for your feedback.",
      application: appData
    });
  } catch (err: any) {
    console.error("Error in /api/careers/offer/respond:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to process offer response." });
  }
});

// 14. Candidate Submit Onboarding Data & Documents
app.post("/api/careers/onboarding/submit", async (req, res) => {
  try {
    const { 
      applicationId, 
      personalDetails, 
      bankDetails, 
      identification, 
      qualification, 
      previousExperience, 
      documents, 
      candidateSignatureName 
    } = req.body;

    if (!applicationId || !bankDetails || !bankDetails.accountNumber || !bankDetails.ifscCode || !identification || !identification.panNumber || !identification.aadharNumber) {
      return res.status(400).json({ 
        success: false, 
        error: "Bank Account details (Account Number, IFSC), PAN Number, and Aadhaar Number are mandatory for onboarding submission." 
      });
    }

    if (!Array.isArray(siteStore.jobApplications)) {
      siteStore.jobApplications = [];
    }

    const idx = siteStore.jobApplications.findIndex(a => a.id === applicationId);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Application not found." });
    }

    const appData = siteStore.jobApplications[idx];
    const nowIso = new Date().toISOString();

    const onboardingData = {
      submittedAt: nowIso,
      personalDetails: {
        fullName: personalDetails?.fullName || appData.candidateName,
        dob: personalDetails?.dob || "",
        gender: personalDetails?.gender || "Male",
        bloodGroup: personalDetails?.bloodGroup || "O+",
        fatherOrSpouseName: personalDetails?.fatherOrSpouseName || "",
        emergencyContactName: personalDetails?.emergencyContactName || "",
        emergencyContactPhone: personalDetails?.emergencyContactPhone || "",
        emergencyRelation: personalDetails?.emergencyRelation || "Parent / Spouse",
        permanentAddress: personalDetails?.permanentAddress || appData.location || "",
        currentAddress: personalDetails?.currentAddress || appData.location || ""
      },
      bankDetails: {
        bankName: bankDetails.bankName || "Nationalised / Private Bank",
        accountNumber: bankDetails.accountNumber.trim(),
        ifscCode: bankDetails.ifscCode.trim().toUpperCase(),
        accountHolderName: bankDetails.accountHolderName || appData.candidateName,
        branchName: bankDetails.branchName || "",
        upiId: bankDetails.upiId || "",
        isVerified: false,
        salaryStructureAcknowledged: true
      },
      identification: {
        panNumber: identification.panNumber.trim().toUpperCase(),
        aadharNumber: identification.aadharNumber.trim()
      },
      qualification: {
        highestDegree: qualification?.highestDegree || "Degree / Diploma",
        specialization: qualification?.specialization || "",
        collegeOrUniversity: qualification?.collegeOrUniversity || "",
        passingYear: qualification?.passingYear || "",
        percentageOrCgpa: qualification?.percentageOrCgpa || ""
      },
      previousExperience: previousExperience || {
        hasPreviousExperience: false
      },
      documents: Array.isArray(documents) ? documents.map(d => ({
        ...d,
        status: d.status || 'pending',
        uploadedAt: d.uploadedAt || nowIso
      })) : [],
      overallStatus: 'submitted' as const,
      candidateDeclaration: true,
      candidateSignatureName: candidateSignatureName || appData.candidateName
    };

    appData.onboarding = onboardingData;
    appData.status = 'onboarding_submitted';
    appData.updatedAt = nowIso;

    // Send confirmation email to candidate
    sendOnboardingSubmittedEmailToCandidate(appData).catch(err => {
      console.warn("Error dispatching candidate onboarding email:", err);
    });

    if (!Array.isArray(appData.emailLogs)) {
      appData.emailLogs = [];
    }

    appData.emailLogs.unshift({
      stage: "onboarding_submitted",
      sentAt: nowIso,
      subject: `Onboarding & KYC Submitted: ${appData.candidateName}`,
      messagePreview: `Submitted Bank (${bankDetails.bankName}), PAN (${identification.panNumber}), Aadhaar, and credentials.`
    });

    siteStore.jobApplications[idx] = appData;
    persistSiteStore();

    return res.json({
      success: true,
      message: "Onboarding information and documents submitted successfully. HR will review and verify your documents.",
      application: appData
    });
  } catch (err: any) {
    console.error("Error in /api/careers/onboarding/submit:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to submit onboarding profile." });
  }
});

// 15. Admin Verify Individual Document / Bank Account
app.post("/api/careers/onboarding/verify-doc", (req, res) => {
  try {
    const { applicationId, docId, status, notes, isBankVerification } = req.body;
    if (!applicationId || !status) {
      return res.status(400).json({ success: false, error: "Application ID and verification status are required." });
    }

    if (!Array.isArray(siteStore.jobApplications)) {
      siteStore.jobApplications = [];
    }

    const idx = siteStore.jobApplications.findIndex(a => a.id === applicationId);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Application not found." });
    }

    const appData = siteStore.jobApplications[idx];
    const nowFormatted = new Date().toLocaleString('en-IN');

    if (!appData.onboarding) {
      appData.onboarding = {
        submittedAt: new Date().toISOString(),
        personalDetails: { fullName: appData.candidateName, phone: appData.phone, email: appData.email },
        bankDetails: { isVerified: false, bankName: 'Verified Direct Salary Account', accountNumber: 'Pending Submission', ifscCode: 'Pending' },
        identification: {},
        documents: [],
        overallStatus: 'pending'
      };
    }

    if (isBankVerification) {
      if (!appData.onboarding.bankDetails) {
        appData.onboarding.bankDetails = { isVerified: false };
      }
      appData.onboarding.bankDetails.isVerified = status === 'verified';
      appData.onboarding.bankDetails.verifiedAt = nowFormatted;
      if (notes) {
        (appData.onboarding.bankDetails as any).verificationNotes = notes;
      }
    } else if (docId) {
      if (!Array.isArray(appData.onboarding.documents)) {
        appData.onboarding.documents = [];
      }
      const docIdx = appData.onboarding.documents.findIndex(d => d.id === docId);
      if (docIdx !== -1) {
        appData.onboarding.documents[docIdx].status = status;
        appData.onboarding.documents[docIdx].verifiedBy = "Admin / HR";
        appData.onboarding.documents[docIdx].verifiedAt = nowFormatted;
        if (notes) {
          appData.onboarding.documents[docIdx].verificationNotes = notes;
        }
      } else {
        // Document created or matched
        appData.onboarding.documents.push({
          id: docId,
          title: "Candidate Document / CV",
          fileName: appData.resumeFileName || "document.pdf",
          fileData: appData.resumeFileData,
          status: status,
          verifiedBy: "Admin / HR",
          verifiedAt: nowFormatted,
          verificationNotes: notes
        });
      }
    }

    // Check overall verification state
    const allDocs = appData.onboarding.documents || [];
    const allVerified = (allDocs.length === 0 || allDocs.every(d => d.status === 'verified')) && Boolean(appData.onboarding.bankDetails?.isVerified);
    const hasRejected = allDocs.some(d => d.status === 'needs_correction' || d.status === 'rejected');

    if (allVerified) {
      appData.onboarding.overallStatus = 'verified';
      if (appData.status === 'onboarding_submitted' || appData.status === 'offer_accepted') {
        appData.status = 'documents_verified';
      }
    } else if (hasRejected) {
      appData.onboarding.overallStatus = 'needs_correction';
    }

    appData.updatedAt = new Date().toISOString();
    siteStore.jobApplications[idx] = appData;
    persistSiteStore();

    return res.json({
      success: true,
      message: `Document verification status updated to '${status}'.`,
      application: appData
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to update document verification status." });
  }
});

// 16. Admin Verify All Documents & Approve Active Employee Profile
app.post("/api/careers/onboarding/verify-all", async (req, res) => {
  try {
    const { applicationId, markAsActiveEmployee = true } = req.body;
    if (!applicationId) {
      return res.status(400).json({ success: false, error: "Application ID is required." });
    }

    if (!Array.isArray(siteStore.jobApplications)) {
      siteStore.jobApplications = [];
    }
    if (!Array.isArray(siteStore.employees)) {
      siteStore.employees = [];
    }

    const idx = siteStore.jobApplications.findIndex(a => a.id === applicationId);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Application not found." });
    }

    const appData = siteStore.jobApplications[idx];
    const nowFormatted = new Date().toLocaleString('en-IN');
    const nowIso = new Date().toISOString();

    if (!appData.onboarding) {
      appData.onboarding = {
        submittedAt: nowIso,
        personalDetails: { fullName: appData.candidateName, phone: appData.phone, email: appData.email },
        bankDetails: { isVerified: true, verifiedAt: nowFormatted, bankName: 'Verified Direct Salary Account', accountNumber: 'VERIFIED-01', ifscCode: 'VERIFIED', salaryStructureAcknowledged: true },
        identification: { panNumber: 'VERIFIED', aadharNumber: 'VERIFIED' },
        documents: [],
        overallStatus: 'verified'
      };
    }

    // Verify all documents
    if (Array.isArray(appData.onboarding.documents)) {
      if (appData.onboarding.documents.length === 0 && appData.resumeFileName) {
        appData.onboarding.documents.push({
          id: `doc-resume-${appData.id}`,
          title: "Candidate Resume / Curriculum Vitae",
          fileName: appData.resumeFileName,
          fileData: appData.resumeFileData,
          status: 'verified',
          verifiedBy: "Admin / HR",
          verifiedAt: nowFormatted
        });
      } else {
        appData.onboarding.documents = appData.onboarding.documents.map(d => ({
          ...d,
          status: 'verified',
          verifiedBy: "Admin / HR",
          verifiedAt: nowFormatted
        }));
      }
    } else {
      appData.onboarding.documents = [];
    }

    if (!appData.onboarding.bankDetails) {
      appData.onboarding.bankDetails = { isVerified: true, salaryStructureAcknowledged: true };
    }
    appData.onboarding.bankDetails.isVerified = true;
    appData.onboarding.bankDetails.verifiedAt = nowFormatted;
    appData.onboarding.overallStatus = 'verified';

    let createdEmployee = null;

    if (markAsActiveEmployee) {
      appData.status = 'active_employee';
      
      // Check if employee already exists in siteStore.employees
      const existingEmpIdx = siteStore.employees.findIndex(e => e.applicationId === appData.id || e.email.toLowerCase() === appData.email.toLowerCase());
      const employeeId = existingEmpIdx !== -1 
        ? siteStore.employees[existingEmpIdx].id 
        : `EMP-OGP-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

      appData.employeeId = employeeId;

      const employeeData = {
        id: employeeId,
        applicationId: appData.id,
        fullName: appData.candidateName,
        email: appData.email,
        phone: appData.phone,
        designation: appData.offerLetter?.designation || appData.jobTitle,
        department: appData.offerLetter?.department || appData.department || 'Operations & Installation',
        workLocation: appData.offerLetter?.workLocation || appData.location || 'Gaya Head Office & Field Projects',
        employmentType: 'Full-Time' as const,
        dateOfJoining: appData.offerLetter?.joiningDate || new Date().toISOString().split('T')[0],
        monthlySalary: appData.offerLetter?.monthlyInHandSalary || '₹ 25,000 / month',
        annualCtc: appData.offerLetter?.annualCtc || '₹ 3,00,000 / annum',
        status: 'active' as const,
        reportingManager: appData.offerLetter?.reportingManager || 'Praveen Kumar / Lead Technical Director',
        gender: appData.onboarding.personalDetails?.gender || 'Male',
        dob: appData.onboarding.personalDetails?.dob || '',
        bloodGroup: appData.onboarding.personalDetails?.bloodGroup || 'O+',
        emergencyContactName: appData.onboarding.personalDetails?.emergencyContactName || '',
        emergencyContactPhone: appData.onboarding.personalDetails?.emergencyContactPhone || '',
        emergencyRelation: appData.onboarding.personalDetails?.emergencyRelation || 'Parent / Spouse',
        currentAddress: appData.onboarding.personalDetails?.currentAddress || appData.location || '',
        permanentAddress: appData.onboarding.personalDetails?.permanentAddress || appData.location || '',
        panNumber: appData.onboarding.identification?.panNumber || '',
        aadharNumber: appData.onboarding.identification?.aadharNumber || '',
        bankName: appData.onboarding.bankDetails?.bankName || 'State Bank of India',
        accountNumber: appData.onboarding.bankDetails?.accountNumber || '',
        ifscCode: appData.onboarding.bankDetails?.ifscCode || '',
        accountHolderName: appData.onboarding.bankDetails?.accountHolderName || appData.candidateName,
        branchName: appData.onboarding.bankDetails?.branchName || '',
        upiId: appData.onboarding.bankDetails?.upiId || '',
        kycStatus: 'verified' as const,
        kycVerifiedAt: nowFormatted,
        createdAt: nowIso,
        notes: `Hired via recruitment portal for position ${appData.jobTitle}. All onboarding documents and bank verification verified.`
      };

      if (existingEmpIdx !== -1) {
        siteStore.employees[existingEmpIdx] = { ...siteStore.employees[existingEmpIdx], ...employeeData };
        createdEmployee = siteStore.employees[existingEmpIdx];
      } else {
        siteStore.employees.unshift(employeeData);
        createdEmployee = employeeData;
      }

      // Dispatch Welcome & Activation confirmation email
      sendEmployeeActivationEmail(employeeData).catch(err => {
        console.warn("Background activation email dispatch error:", err);
      });

      if (!Array.isArray(appData.emailLogs)) {
        appData.emailLogs = [];
      }
      appData.emailLogs.unshift({
        stage: "active_employee",
        sentAt: nowIso,
        subject: `Employee Activation: ${employeeData.fullName} (${employeeId})`,
        messagePreview: `KYC verified and activated as Official Employee. Record added to Employees tab.`
      });

    } else {
      appData.status = 'documents_verified';
    }

    appData.updatedAt = nowIso;
    siteStore.jobApplications[idx] = appData;
    persistSiteStore();

    return res.json({
      success: true,
      message: markAsActiveEmployee 
        ? `All KYC & Bank details verified. ${appData.candidateName} is now activated as an official employee (${appData.employeeId}) and added to the Employees tab!`
        : "All documents successfully marked as verified.",
      application: appData,
      employee: createdEmployee
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to verify all documents." });
  }
});

// 17. Candidate & Employee - HR Portal Messaging API (Post Message)
app.post("/api/careers/offer/message", (req, res) => {
  try {
    const { applicationId, employeeId, sender, senderName, message } = req.body;
    if ((!applicationId && !employeeId) || !message || !message.trim()) {
      return res.status(400).json({ success: false, error: "Application ID / Employee ID and message are required." });
    }

    if (!Array.isArray(siteStore.jobApplications)) {
      siteStore.jobApplications = [];
    }
    if (!Array.isArray(siteStore.employees)) {
      siteStore.employees = [];
    }

    let targetApp = null;
    let targetEmp = null;

    if (applicationId) {
      targetApp = siteStore.jobApplications.find(a => a.id === applicationId || a.email.toLowerCase() === applicationId.toLowerCase() || a.phone === applicationId);
    }
    if (!targetApp && employeeId) {
      targetEmp = siteStore.employees.find(e => e.id === employeeId || e.email.toLowerCase() === employeeId.toLowerCase() || e.phone === employeeId);
      if (targetEmp?.applicationId) {
        targetApp = siteStore.jobApplications.find(a => a.id === targetEmp.applicationId);
      }
    }

    const newMessage = {
      id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sender: sender === 'candidate' ? 'candidate' as const : 'hr_admin' as const,
      senderName: senderName || (sender === 'candidate' ? (targetApp?.candidateName || targetEmp?.fullName || 'Candidate') : 'O.G. Powers HR'),
      message: message.trim(),
      sentAt: new Date().toISOString()
    };

    if (targetApp) {
      if (!Array.isArray(targetApp.hrMessages)) {
        targetApp.hrMessages = [];
      }
      targetApp.hrMessages.push(newMessage);
      targetApp.updatedAt = new Date().toISOString();
      persistSiteStore();
      return res.json({
        success: true,
        message: "Message dispatched.",
        hrMessage: newMessage,
        messages: targetApp.hrMessages
      });
    } else if (targetEmp) {
      // Create a virtual application or store in employee notes
      if (!Array.isArray((targetEmp as any).hrMessages)) {
        (targetEmp as any).hrMessages = [];
      }
      (targetEmp as any).hrMessages.push(newMessage);
      persistSiteStore();
      return res.json({
        success: true,
        message: "Message dispatched.",
        hrMessage: newMessage,
        messages: (targetEmp as any).hrMessages
      });
    } else {
      return res.status(404).json({ success: false, error: "Candidate or Employee record not found." });
    }
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to dispatch message." });
  }
});

// 18. Candidate & Employee - HR Portal Messaging API (Get Messages)
app.get("/api/careers/chat/messages", (req, res) => {
  try {
    const { identifier } = req.query;
    if (!identifier || typeof identifier !== 'string') {
      return res.status(400).json({ success: false, error: "Identifier (Application ID, Employee ID, Phone, or Email) is required." });
    }

    const clean = identifier.trim().toLowerCase();
    const apps = Array.isArray(siteStore.jobApplications) ? siteStore.jobApplications : [];
    const emps = Array.isArray(siteStore.employees) ? siteStore.employees : [];

    const app = apps.find(a => 
      a.id.toLowerCase() === clean || 
      a.email.toLowerCase() === clean || 
      a.phone.replace(/\D/g, '') === clean.replace(/\D/g, '') ||
      (a.offerLetter?.offerId && a.offerLetter.offerId.toLowerCase() === clean) ||
      (a.employeeId && a.employeeId.toLowerCase() === clean)
    );

    if (app) {
      return res.json({
        success: true,
        candidateName: app.candidateName,
        jobTitle: app.jobTitle,
        applicationId: app.id,
        employeeId: app.employeeId,
        messages: app.hrMessages || []
      });
    }

    const emp = emps.find(e => 
      e.id.toLowerCase() === clean || 
      e.email.toLowerCase() === clean || 
      e.phone.replace(/\D/g, '') === clean.replace(/\D/g, '')
    );

    if (emp) {
      return res.json({
        success: true,
        candidateName: emp.fullName,
        jobTitle: emp.designation,
        employeeId: emp.id,
        messages: (emp as any).hrMessages || []
      });
    }

    return res.json({
      success: true,
      messages: [],
      candidateName: '',
      message: "No matching record found for this identifier."
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to fetch chat messages." });
  }
});

// 19. Get All Employees API (Admin)
app.get("/api/employees", (req, res) => {
  try {
    if (!Array.isArray(siteStore.employees)) {
      siteStore.employees = [...INITIAL_SERVER_EMPLOYEES];
      persistSiteStore();
    }
    return res.json({ success: true, employees: siteStore.employees });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to fetch employees." });
  }
});

// 20. Add New Employee Manually (Admin)
app.post("/api/employees", (req, res) => {
  try {
    const data = req.body;
    if (!data || !data.fullName || !data.email || !data.phone || !data.designation) {
      return res.status(400).json({ success: false, error: "Full Name, Email, Phone, and Designation are required." });
    }

    if (!Array.isArray(siteStore.employees)) {
      siteStore.employees = [];
    }

    const employeeId = data.id || `EMP-OGP-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const nowIso = new Date().toISOString();

    const newEmployee = {
      id: employeeId,
      applicationId: data.applicationId,
      fullName: data.fullName.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone.trim(),
      designation: data.designation.trim(),
      department: data.department || 'Operations & Installation',
      workLocation: data.workLocation || 'Gaya Head Office & Field Projects',
      employmentType: data.employmentType || 'Full-Time',
      dateOfJoining: data.dateOfJoining || new Date().toISOString().split('T')[0],
      monthlySalary: data.monthlySalary || '₹ 25,000 / month',
      annualCtc: data.annualCtc,
      status: data.status || 'active',
      reportingManager: data.reportingManager || 'Praveen Kumar / Lead Technical Director',
      gender: data.gender || 'Male',
      dob: data.dob,
      bloodGroup: data.bloodGroup || 'O+',
      emergencyContactName: data.emergencyContactName,
      emergencyContactPhone: data.emergencyContactPhone,
      emergencyRelation: data.emergencyRelation,
      currentAddress: data.currentAddress,
      permanentAddress: data.permanentAddress,
      panNumber: data.panNumber?.trim().toUpperCase(),
      aadharNumber: data.aadharNumber?.trim(),
      bankName: data.bankName || 'State Bank of India',
      accountNumber: data.accountNumber?.trim(),
      ifscCode: data.ifscCode?.trim().toUpperCase(),
      accountHolderName: data.accountHolderName || data.fullName,
      branchName: data.branchName,
      upiId: data.upiId,
      kycStatus: data.kycStatus || 'verified',
      kycVerifiedAt: data.kycStatus === 'verified' ? new Date().toLocaleString('en-IN') : undefined,
      createdAt: nowIso,
      notes: data.notes || ''
    };

    siteStore.employees.unshift(newEmployee);
    persistSiteStore();

    return res.json({
      success: true,
      message: `Employee ${newEmployee.fullName} (${newEmployee.id}) added successfully.`,
      employee: newEmployee
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to add employee." });
  }
});

// 21. Modify / Update Employee Record (Admin)
app.put("/api/employees/:id", (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!Array.isArray(siteStore.employees)) {
      siteStore.employees = [];
    }

    const idx = siteStore.employees.findIndex(e => e.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Employee record not found." });
    }

    const oldEmp = siteStore.employees[idx];
    const updatedEmp = {
      ...oldEmp,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    siteStore.employees[idx] = updatedEmp;

    // If linked to jobApplication, update application as well
    if (updatedEmp.applicationId && Array.isArray(siteStore.jobApplications)) {
      const appIdx = siteStore.jobApplications.findIndex(a => a.id === updatedEmp.applicationId);
      if (appIdx !== -1) {
        if (updatedEmp.status === 'ex_employee' || updatedEmp.status === 'relieved') {
          siteStore.jobApplications[appIdx].status = 'relieved';
        }
      }
    }

    persistSiteStore();

    return res.json({
      success: true,
      message: `Employee record ${updatedEmp.id} updated successfully.`,
      employee: updatedEmp
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to update employee." });
  }
});

// 22. Delete Employee Record (Admin)
app.delete("/api/employees/:id", (req, res) => {
  try {
    const { id } = req.params;
    if (Array.isArray(siteStore.employees)) {
      siteStore.employees = siteStore.employees.filter(e => e.id !== id);
      persistSiteStore();
    }
    return res.json({ success: true, message: "Employee record deleted successfully." });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to delete employee record." });
  }
});

// 23. Step 1 Exit Workflow: Admin Initiates Release Concern & Sends Notice Email to Employee
app.post("/api/employees/exit/initiate", async (req, res) => {
  try {
    const { 
      employeeId, 
      reasonForExit, 
      lastWorkingDate, 
      handoverItems = [], 
      termsAndConditions = [], 
      initiatedBy = "Admin / HR",
      employeeData
    } = req.body;

    if (!employeeId || !lastWorkingDate || !reasonForExit) {
      return res.status(400).json({ success: false, error: "Employee ID, last working date, and reason for exit are required." });
    }

    if (!Array.isArray(siteStore.employees)) {
      siteStore.employees = [];
    }

    let idx = siteStore.employees.findIndex(e => 
      e.id.toLowerCase() === employeeId.toLowerCase() ||
      (employeeData?.email && e.email.toLowerCase() === employeeData.email.toLowerCase())
    );

    if (idx === -1) {
      if (employeeData && employeeData.fullName && employeeData.email) {
        siteStore.employees.push({
          id: employeeId,
          fullName: employeeData.fullName,
          email: employeeData.email,
          phone: employeeData.phone || "",
          designation: employeeData.designation || "Staff",
          department: employeeData.department || "Operations",
          dateOfJoining: employeeData.dateOfJoining || new Date().toISOString().slice(0, 10),
          status: "active",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
        idx = siteStore.employees.length - 1;
      } else {
        return res.status(404).json({ success: false, error: "Employee not found on server." });
      }
    }

    const emp = siteStore.employees[idx];
    const concernId = `OGP-EXIT-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    const defaultHandoverItems = handoverItems.length > 0 ? handoverItems : [
      "Solar Site Toolkit, Safety Harness & Measurement Meters",
      "Company Identity Card & Access Credentials",
      "Active Customer Project Drawings & Files Handover",
      "Final Expense / Cash Advance Settlement Clearance"
    ];

    const defaultTerms = termsAndConditions.length > 0 ? termsAndConditions : [
      "Employee agrees to complete a comprehensive technical handover to the assigned supervisor before the last working day.",
      "All proprietary solar CAD designs, customer leads, pricing structures, and internal technical documentation remain strictly confidential and protected under non-disclosure obligations.",
      "Final dues and experience/relieving certificates will be formally authorized post asset clearance and mutual sign-off."
    ];

    const exitConcern = {
      concernId,
      employeeId: emp.id,
      employeeName: emp.fullName,
      designation: emp.designation,
      department: emp.department,
      joiningDate: emp.dateOfJoining,
      initiatedAt: new Date().toISOString(),
      initiatedBy,
      reasonForExit,
      lastWorkingDate,
      handoverItems: defaultHandoverItems,
      termsAndConditions: defaultTerms,
      status: 'notice_issued' as const
    };

    emp.exitConcern = exitConcern;
    emp.status = 'on_notice';
    emp.updatedAt = new Date().toISOString();

    // Dispatch formal Release Concern Notice email to Employee
    let emailResult = { success: false, message: "" };
    try {
      emailResult = await sendExitReleaseConcernEmailToEmployee(emp, exitConcern);
    } catch (mailErr: any) {
      emailResult = { success: false, message: mailErr.message || "Failed sending email." };
    }

    siteStore.employees[idx] = emp;
    persistSiteStore();

    const dispatchMsg = emailResult.success
      ? `Release Concern notice ${concernId} initiated and dispatched to ${emp.email}.`
      : `Release Concern notice ${concernId} initiated. Email status: ${emailResult.message}`;

    return res.json({
      success: true,
      message: dispatchMsg,
      employee: emp,
      exitConcern,
      emailSent: emailResult.success
    });
  } catch (err: any) {
    console.error("Error initiating exit concern:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to initiate release concern." });
  }
});

// 23B. Resend Release Concern Notice Email to Employee
app.post("/api/employees/exit/resend-notice", async (req, res) => {
  try {
    const { employeeId } = req.body;
    if (!employeeId) {
      return res.status(400).json({ success: false, error: "Employee ID is required." });
    }

    if (!Array.isArray(siteStore.employees)) {
      siteStore.employees = [];
    }

    const emp = siteStore.employees.find(e => e.id.toLowerCase() === employeeId.toLowerCase());
    if (!emp || !emp.exitConcern) {
      return res.status(404).json({ success: false, error: "Employee or active exit concern not found." });
    }

    const emailResult = await sendExitReleaseConcernEmailToEmployee(emp, emp.exitConcern);
    return res.json({
      success: emailResult.success,
      message: emailResult.success
        ? `Release notice email re-dispatched to ${emp.email}`
        : `Email delivery notice: ${emailResult.message}`
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to re-dispatch email." });
  }
});

// 24. Step 2 Exit Workflow: Candidate / Employee Acknowledges Terms & Conditions
app.post("/api/employees/exit/acknowledge", (req, res) => {
  try {
    const { identifier, candidateDigitalSignature, candidateRemarks } = req.body;
    if (!identifier || !candidateDigitalSignature || !candidateDigitalSignature.trim()) {
      return res.status(400).json({ success: false, error: "Identifier and legal digital signature are required." });
    }

    if (!Array.isArray(siteStore.employees)) {
      siteStore.employees = [];
    }

    const clean = identifier.trim().toLowerCase();
    const idx = siteStore.employees.findIndex(e => 
      e.id.toLowerCase() === clean || 
      e.email.toLowerCase() === clean || 
      e.phone.replace(/\D/g, '') === clean.replace(/\D/g, '') ||
      (e.exitConcern?.concernId && e.exitConcern.concernId.toLowerCase() === clean)
    );

    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Employee record with active exit notice not found." });
    }

    const emp = siteStore.employees[idx];
    if (!emp.exitConcern) {
      return res.status(400).json({ success: false, error: "No active release concern notice found for this employee." });
    }

    emp.exitConcern.status = 'candidate_acknowledged';
    emp.exitConcern.candidateAcknowledgedAt = new Date().toLocaleString('en-IN');
    emp.exitConcern.candidateDigitalSignature = candidateDigitalSignature.trim();
    emp.exitConcern.candidateRemarks = candidateRemarks?.trim() || "Terms and handover requirements accepted.";
    emp.updatedAt = new Date().toISOString();

    siteStore.employees[idx] = emp;
    persistSiteStore();

    return res.json({
      success: true,
      message: "Exit terms & conditions acknowledged and digitally signed successfully. Awaiting final Admin clearance verification.",
      employee: emp,
      exitConcern: emp.exitConcern
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to process acknowledgement." });
  }
});

// 25. Step 3 & 4 Exit Workflow: Admin Verifies Clearance, Marks as Ex-Employee, & Generates Relieving Letter
app.post("/api/employees/exit/verify-clearance", async (req, res) => {
  try {
    const { 
      employeeId, 
      adminClearanceNotes = "All project handovers, safety gear, and accounts cleared.", 
      clearedBy = "Praveen Kumar / Lead Technical Director",
      conductAndPerformance = "Dedicated, exemplary technical commitment and professional conduct throughout the tenure",
      sendEmail = true 
    } = req.body;

    if (!employeeId) {
      return res.status(400).json({ success: false, error: "Employee ID is required." });
    }

    if (!Array.isArray(siteStore.employees)) {
      siteStore.employees = [];
    }

    const idx = siteStore.employees.findIndex(e => e.id === employeeId);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Employee record not found." });
    }

    const emp = siteStore.employees[idx];
    
    // Check if exit concern was acknowledged
    if (emp.exitConcern && emp.exitConcern.status !== 'candidate_acknowledged' && emp.exitConcern.status !== 'relieved_completed') {
      // Notice issued but not yet acknowledged - warn if strict, but allow admin override with note
      emp.exitConcern.candidateAcknowledgedAt = emp.exitConcern.candidateAcknowledgedAt || new Date().toLocaleString('en-IN');
      emp.exitConcern.candidateDigitalSignature = emp.exitConcern.candidateDigitalSignature || `${emp.fullName} (Direct Handover)`;
    }

    const nowFormatted = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const nowIso = new Date().toISOString();

    const relievingId = `OGP-REL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const verificationHash = `OGP-REL-AUTH-${Date.now().toString(36).toUpperCase()}`;

    const relievingData = {
      relievingId,
      issuedDate: nowFormatted,
      employeeId: emp.id,
      employeeName: emp.fullName,
      designation: emp.designation,
      department: emp.department,
      joiningDate: emp.dateOfJoining,
      lastWorkingDate: emp.exitConcern?.lastWorkingDate || nowFormatted,
      reasonForExit: emp.exitConcern?.reasonForExit || "Resignation / Career Progression",
      conductAndPerformance,
      authorizedSignatory: clearedBy,
      signatoryDesignation: "Lead Technical Director & Authorized Signatory",
      isDelivered: false,
      sentViaEmailAt: undefined as string | undefined,
      verificationHash
    };

    if (sendEmail) {
      const emailRes = await sendRelievingLetterEmailToEmployee(emp, relievingData);
      relievingData.isDelivered = emailRes.success;
      relievingData.sentViaEmailAt = nowIso;
    }

    if (!emp.exitConcern) {
      emp.exitConcern = {
        concernId: `OGP-EXIT-${new Date().getFullYear()}-001`,
        employeeId: emp.id,
        employeeName: emp.fullName,
        designation: emp.designation,
        department: emp.department,
        joiningDate: emp.dateOfJoining,
        initiatedAt: nowIso,
        initiatedBy: clearedBy,
        reasonForExit: "Formal Relieving",
        lastWorkingDate: relievingData.lastWorkingDate,
        handoverItems: ["All company assets cleared"],
        termsAndConditions: ["NDA & Confidentiality Obligations"],
        status: 'relieved_completed'
      };
    }

    emp.exitConcern.status = 'relieved_completed';
    emp.exitConcern.adminClearanceNotes = adminClearanceNotes;
    emp.exitConcern.adminClearedAt = new Date().toLocaleString('en-IN');
    emp.exitConcern.clearedBy = clearedBy;

    emp.status = 'ex_employee';
    emp.relievingLetter = relievingData;
    emp.updatedAt = nowIso;

    siteStore.employees[idx] = emp;

    // Sync with jobApplications if linked
    if (emp.applicationId && Array.isArray(siteStore.jobApplications)) {
      const appIdx = siteStore.jobApplications.findIndex(a => a.id === emp.applicationId);
      if (appIdx !== -1) {
        siteStore.jobApplications[appIdx].status = 'relieved';
        siteStore.jobApplications[appIdx].relievingLetter = relievingData;
        siteStore.jobApplications[appIdx].updatedAt = nowIso;
      }
    }

    persistSiteStore();

    return res.json({
      success: true,
      message: `${emp.fullName} has been verified and marked as Ex-Employee. Relieving Certificate ${relievingId} has been generated and dispatched via email!`,
      employee: emp,
      relievingLetter: relievingData
    });
  } catch (err: any) {
    console.error("Error verifying clearance & issuing relieving:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to verify clearance and issue relieving certificate." });
  }
});

// 26. Candidate & Public Relieving Certificate Lookup & Verification
app.get("/api/careers/relieving/lookup", (req, res) => {
  try {
    const { identifier } = req.query;
    if (!identifier || typeof identifier !== 'string') {
      return res.status(400).json({ success: false, error: "Relieving Reference ID, Employee ID, or Phone/Email is required." });
    }

    const clean = identifier.trim().toLowerCase();
    const emps = Array.isArray(siteStore.employees) ? siteStore.employees : [];
    const apps = Array.isArray(siteStore.jobApplications) ? siteStore.jobApplications : [];

    // Check employees first
    const emp = emps.find(e => 
      (e.relievingLetter?.relievingId && e.relievingLetter.relievingId.toLowerCase() === clean) ||
      (e.relievingLetter?.verificationHash && e.relievingLetter.verificationHash.toLowerCase() === clean) ||
      e.id.toLowerCase() === clean ||
      e.email.toLowerCase() === clean ||
      e.phone.replace(/\D/g, '') === clean.replace(/\D/g, '')
    );

    if (emp && emp.relievingLetter) {
      return res.json({
        success: true,
        relievingLetter: emp.relievingLetter,
        employee: emp
      });
    }

    // Check job applications
    const app = apps.find(a => 
      (a.relievingLetter?.relievingId && a.relievingLetter.relievingId.toLowerCase() === clean) ||
      (a.relievingLetter?.verificationHash && a.relievingLetter.verificationHash.toLowerCase() === clean) ||
      a.id.toLowerCase() === clean ||
      a.email.toLowerCase() === clean ||
      a.phone.replace(/\D/g, '') === clean.replace(/\D/g, '')
    );

    if (app && app.relievingLetter) {
      return res.json({
        success: true,
        relievingLetter: app.relievingLetter,
        application: app
      });
    }

    // Also check if employee is on notice or has exit concern pending acknowledgement
    if (emp && emp.exitConcern) {
      return res.json({
        success: true,
        exitConcern: emp.exitConcern,
        employee: emp,
        message: "Active exit concern record found. Certificate will be generated upon final admin verification."
      });
    }

    return res.status(404).json({ success: false, error: "No matching relieving certificate or exit record found for this identifier." });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to lookup relieving certificate." });
  }
});

// Legacy / Direct Issue Relieving Letter endpoint
app.post("/api/careers/relieving/issue", async (req, res) => {
  try {
    const { 
      applicationId, 
      employeeName, 
      designation, 
      department, 
      joiningDate, 
      lastWorkingDate, 
      conductAndPerformance, 
      reasonForExit, 
      authorizedSignatory, 
      signatoryDesignation,
      sendEmail = true 
    } = req.body;

    if (!applicationId || !lastWorkingDate) {
      return res.status(400).json({ success: false, error: "Application ID and last working date are required." });
    }

    if (!Array.isArray(siteStore.jobApplications)) {
      siteStore.jobApplications = [];
    }

    const idx = siteStore.jobApplications.findIndex(a => a.id === applicationId);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Employee record not found." });
    }

    const appData = siteStore.jobApplications[idx];
    const relievingId = `OGP-REL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const verificationHash = `OGP-REL-AUTH-${Date.now().toString(36).toUpperCase()}`;

    const relievingData = {
      relievingId,
      issuedDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      employeeName: employeeName || appData.candidateName,
      designation: designation || appData.offerLetter?.designation || appData.jobTitle,
      department: department || appData.offerLetter?.department || appData.department || "Engineering",
      joiningDate: joiningDate || appData.offerLetter?.joiningDate || appData.appliedAt.slice(0, 10),
      lastWorkingDate,
      reasonForExit: reasonForExit || "Resignation / Career Progression",
      conductAndPerformance: conductAndPerformance || "Exemplary technical diligence, commitment, and dedicated conduct",
      authorizedSignatory: authorizedSignatory || "Praveen Kumar",
      signatoryDesignation: signatoryDesignation || "Lead Technical Director & Authorized Signatory",
      isDelivered: false,
      sentViaEmailAt: undefined as string | undefined,
      verificationHash
    };

    let emailRes = { success: false, message: "Email dispatch skipped." };
    if (sendEmail) {
      emailRes = await sendRelievingLetterEmailToEmployee(appData, relievingData);
      relievingData.isDelivered = emailRes.success;
      relievingData.sentViaEmailAt = new Date().toISOString();
    }

    appData.relievingLetter = relievingData;
    appData.status = 'relieved';
    appData.updatedAt = new Date().toISOString();

    if (!Array.isArray(appData.emailLogs)) {
      appData.emailLogs = [];
    }

    appData.emailLogs.unshift({
      stage: "relieved",
      sentAt: new Date().toISOString(),
      subject: `Relieving Certificate: ${relievingData.employeeName} (Ref: ${relievingId})`,
      messagePreview: `Issued relieving certificate for tenure ${relievingData.joiningDate} to ${relievingData.lastWorkingDate}.`
    });

    siteStore.jobApplications[idx] = appData;
    persistSiteStore();

    return res.json({
      success: true,
      message: `Relieving certificate ${relievingId} generated and delivered to ${appData.email}.`,
      relievingLetter: relievingData,
      application: appData
    });
  } catch (err: any) {
    console.error("Error in /api/careers/relieving/issue:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to issue relieving certificate." });
  }
});

// 5. Customer Requests / Leads API (Multi-device Leads syncing)
app.post("/api/leads", async (req, res) => {
  try {
    const lead = req.body;
    if (!lead || !lead.name || !lead.phone) {
      return res.status(400).json({ success: false, error: "Lead name and phone are required." });
    }

    const newReq = {
      id: lead.id || `req-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: lead.createdAt || new Date().toISOString(),
      name: lead.name,
      phone: lead.phone,
      email: lead.email ? lead.email.trim().toLowerCase() : undefined,
      address: lead.address || "Not specified",
      monthlyBill: lead.monthlyBill || "Not specified",
      capacity: lead.capacity || "General Inquiry",
      message: lead.message || "",
      status: lead.status || "new",
      callbackDate: lead.callbackDate,
      source: lead.source || "Website Form",
      adminNotes: lead.adminNotes || "",
      thankYouEmailSent: false,
      thankYouEmailSentAt: undefined as string | undefined
    };

    // Check if automated Thank You Email is toggled ON and customer provided an email address
    const autoSettings = siteStore.autoThankYouEmailSettings || DEFAULT_AUTO_EMAIL_SETTINGS;
    if (autoSettings.enabled && newReq.email) {
      // Dispatch Thank You email asynchronously so lead registration is fast
      sendThankYouEmailToCustomer(newReq).then((sendRes) => {
        if (sendRes.success) {
          newReq.thankYouEmailSent = true;
          newReq.thankYouEmailSentAt = new Date().toISOString();
          persistSiteStore();
        }
      }).catch(err => console.warn("Background auto Thank You email dispatch error:", err));
    }

    if (!Array.isArray(siteStore.customerRequests)) {
      siteStore.customerRequests = [];
    }

    siteStore.customerRequests.unshift(newReq);
    persistSiteStore();

    return res.json({
      success: true,
      message: "Lead recorded successfully.",
      request: newReq
    });
  } catch (err) {
    console.error("Error in POST /api/leads:", err);
    return res.status(500).json({ success: false, error: "Failed to save lead." });
  }
});

app.put("/api/leads/:id", (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!Array.isArray(siteStore.customerRequests)) {
      siteStore.customerRequests = [];
    }

    const idx = siteStore.customerRequests.findIndex(r => r.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: "Lead not found." });
    }

    siteStore.customerRequests[idx] = {
      ...siteStore.customerRequests[idx],
      ...updates
    };
    persistSiteStore();

    return res.json({
      success: true,
      message: "Lead updated successfully.",
      request: siteStore.customerRequests[idx]
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Failed to update lead." });
  }
});

app.delete("/api/leads/:id", (req, res) => {
  try {
    const { id } = req.params;
    if (Array.isArray(siteStore.customerRequests)) {
      siteStore.customerRequests = siteStore.customerRequests.filter(r => r.id !== id);
      persistSiteStore();
    }
    return res.json({ success: true, message: "Lead deleted successfully." });
  } catch (err) {
    return res.status(500).json({ success: false, error: "Failed to delete lead." });
  }
});

// 5b. Customer Testimonial Authorization & Review Submission API
// Authorization Rule: Customer phone number or email must exist in leads and status must be 'completed'
// Privacy Directive: Phone number and email are strictly for verification and NEVER exposed publicly or displayed in portal
app.post("/api/testimonials/verify-customer", (req, res) => {
  try {
    const { identifier } = req.body;
    if (!identifier || typeof identifier !== "string") {
      return res.status(400).json({ success: false, authorized: false, error: "Please enter your registered mobile number or email address." });
    }

    const cleanInput = identifier.trim().toLowerCase();
    const cleanDigits = cleanInput.replace(/\D/g, "");
    const last10 = cleanDigits.length >= 10 ? cleanDigits.slice(-10) : cleanDigits;

    const leads = Array.isArray(siteStore.customerRequests) ? siteStore.customerRequests : [];

    // Search for matching lead by phone or email
    const matchedLead = leads.find(r => {
      if (r.email && r.email.trim().toLowerCase() === cleanInput) return true;
      if (r.phone) {
        const leadDigits = r.phone.replace(/\D/g, "");
        const leadLast10 = leadDigits.length >= 10 ? leadDigits.slice(-10) : leadDigits;
        if (last10 && leadLast10 && last10 === leadLast10) return true;
      }
      return false;
    });

    if (!matchedLead) {
      return res.status(404).json({
        success: false,
        authorized: false,
        error: "No installation record found matching this mobile number or email. Please verify and try again, or contact our support team at +91 9905355016 / +91 9386001805."
      });
    }

    if (matchedLead.status !== "completed") {
      const statusLabels: Record<string, string> = {
        new: "Inquiry Received / Under Review",
        contacted: "Contacted / Engineering Consultation",
        site_visit_scheduled: "Site Feasibility Survey Scheduled",
        quote_sent: "Quotation & Subsidy Proposal Sent",
        cancelled: "Cancelled / Inactive"
      };
      const currentStage = statusLabels[matchedLead.status] || matchedLead.status;

      return res.status(403).json({
        success: false,
        authorized: false,
        isPending: true,
        status: matchedLead.status,
        customerName: matchedLead.name,
        error: `Installation in Progress: Your solar project is currently at the '${currentStage}' stage. Authorized reviews unlock immediately once your solar plant is fully commissioned and marked completed.`
      });
    }

    // Check if the user has already submitted a review
    const existingTestimonials = Array.isArray(siteStore.testimonials) ? siteStore.testimonials : [];
    const alreadyReviewed = existingTestimonials.some(t => t.leadId && String(t.leadId) === String(matchedLead.id));
    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        authorized: false,
        alreadyReviewed: true,
        error: "You have already submitted a verified review for this completed solar installation project. Thank you for your feedback!"
      });
    }

    // Customer is verified and completed! Return only safe display info (NO phone or email)
    return res.json({
      success: true,
      authorized: true,
      customer: {
        name: matchedLead.name,
        capacity: matchedLead.capacity || "Rooftop Solar",
        address: matchedLead.address || "Bihar",
        leadId: matchedLead.id
      }
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, authorized: false, error: err.message || "Failed to verify customer authorization." });
  }
});

app.post("/api/testimonials/submit", (req, res) => {
  try {
    const { identifier, name, location, district, capacity, systemType, savings, quote, hindiQuote, rating } = req.body;

    if (!identifier || !quote || !rating) {
      return res.status(400).json({ success: false, error: "Identifier, rating, and review text are required." });
    }

    const cleanInput = identifier.trim().toLowerCase();
    const cleanDigits = cleanInput.replace(/\D/g, "");
    const last10 = cleanDigits.length >= 10 ? cleanDigits.slice(-10) : cleanDigits;

    const leads = Array.isArray(siteStore.customerRequests) ? siteStore.customerRequests : [];

    const matchedLead = leads.find(r => {
      if (r.email && r.email.trim().toLowerCase() === cleanInput) return true;
      if (r.phone) {
        const leadDigits = r.phone.replace(/\D/g, "");
        const leadLast10 = leadDigits.length >= 10 ? leadDigits.slice(-10) : leadDigits;
        if (last10 && leadLast10 && last10 === leadLast10) return true;
      }
      return false;
    });

    if (!matchedLead || matchedLead.status !== "completed") {
      return res.status(403).json({
        success: false,
        error: "Unauthorized: Review submission requires a verified completed solar installation with O.G. Powers."
      });
    }

    if (!Array.isArray(siteStore.testimonials)) {
      siteStore.testimonials = [];
    }

    const alreadySubmitted = siteStore.testimonials.some(t => t.leadId && String(t.leadId) === String(matchedLead.id));
    if (alreadySubmitted) {
      return res.status(400).json({
        success: false,
        error: "You have already submitted a review for this solar installation. Each verified customer may post one review."
      });
    }

    const newTestimonial = {
      id: `review-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: name?.trim() || matchedLead.name || "Solar Customer",
      location: location?.trim() || matchedLead.address || "Bihar",
      district: district?.trim() || (location?.includes("Gaya") ? "Gaya" : location?.includes("Patna") ? "Patna" : "Bihar"),
      capacity: capacity?.trim() || matchedLead.capacity || "On-Grid Solar System",
      systemType: systemType || "residential",
      savings: savings?.trim() || "Significant reduction in electricity bills",
      quote: quote.trim(),
      hindiQuote: hindiQuote ? hindiQuote.trim() : undefined,
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      verified: true,
      leadId: matchedLead.id,
      date: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })
    };

    if (!Array.isArray(siteStore.testimonials)) {
      siteStore.testimonials = [];
    }

    siteStore.testimonials.unshift(newTestimonial);
    persistSiteStore();

    return res.json({
      success: true,
      message: "Thank you! Your verified customer review has been published successfully.",
      testimonial: newTestimonial
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to submit customer review." });
  }
});

// 5c. Automated Thank You Email Settings API (Get & Toggle/Update)
app.get("/api/admin/auto-email-settings", (req, res) => {
  try {
    const settings = siteStore.autoThankYouEmailSettings || DEFAULT_AUTO_EMAIL_SETTINGS;
    return res.json({
      success: true,
      settings
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/admin/auto-email-settings", (req, res) => {
  try {
    const updates = req.body;
    if (!updates || typeof updates !== "object") {
      return res.status(400).json({ success: false, error: "Invalid auto-email settings payload." });
    }

    siteStore.autoThankYouEmailSettings = {
      ...DEFAULT_AUTO_EMAIL_SETTINGS,
      ...(siteStore.autoThankYouEmailSettings || {}),
      ...updates
    };
    persistSiteStore();

    console.log(`[SETTINGS AUDIT] Automated Thank You Email settings updated. Enabled: ${siteStore.autoThankYouEmailSettings.enabled}`);

    return res.json({
      success: true,
      message: `Automated Thank You email ${siteStore.autoThankYouEmailSettings.enabled ? "ENABLED" : "PAUSED"} successfully.`,
      settings: siteStore.autoThankYouEmailSettings
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 5c. Admin Real-Time Alert Settings API (Browser Notification, Audio Chime, WhatsApp)
app.get("/api/admin/alert-settings", (req, res) => {
  try {
    const settings = siteStore.adminAlertSettings || DEFAULT_ADMIN_ALERT_SETTINGS;
    return res.json({
      success: true,
      settings
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/admin/alert-settings", (req, res) => {
  try {
    const updates = req.body;
    if (!updates || typeof updates !== "object") {
      return res.status(400).json({ success: false, error: "Invalid alert settings payload." });
    }

    siteStore.adminAlertSettings = {
      ...DEFAULT_ADMIN_ALERT_SETTINGS,
      ...(siteStore.adminAlertSettings || {}),
      ...updates
    };
    persistSiteStore();

    console.log(`[SETTINGS AUDIT] Admin Alert Settings updated:`, siteStore.adminAlertSettings);

    return res.json({
      success: true,
      message: "Admin Real-Time Notification & WhatsApp Alert settings saved.",
      settings: siteStore.adminAlertSettings
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// 5c. Manual & Test Thank You Email Dispatcher API
app.post("/api/admin/send-thank-you-email", async (req, res) => {
  try {
    const { leadId, email, name, phone, address, capacity, monthlyBill, message, customSubject, customMessage } = req.body;

    let targetLead: any = null;
    if (leadId && Array.isArray(siteStore.customerRequests)) {
      targetLead = siteStore.customerRequests.find(r => r.id === leadId);
    }

    const leadData = {
      name: name || targetLead?.name || "Valued Customer",
      phone: phone || targetLead?.phone || "",
      email: email || targetLead?.email,
      address: address || targetLead?.address || "",
      capacity: capacity || targetLead?.capacity || "3 kW Rooftop Solar",
      monthlyBill: monthlyBill || targetLead?.monthlyBill || "",
      message: message || targetLead?.message || ""
    };

    if (!leadData.email) {
      return res.status(400).json({ success: false, error: "Recipient email address is required." });
    }

    const sendResult = await sendThankYouEmailToCustomer(leadData, customSubject, customMessage);

    if (sendResult.success && targetLead) {
      targetLead.thankYouEmailSent = true;
      targetLead.thankYouEmailSentAt = new Date().toISOString();
      await persistSiteStoreAsync();
      broadcastSiteUpdate("sync");
    }

    if (!sendResult.success) {
      return res.status(400).json({ success: false, error: sendResult.message });
    }

    return res.json({
      success: true,
      message: sendResult.message,
      messageId: sendResult.messageId
    });
  } catch (err: any) {
    console.error("Error in /api/admin/send-thank-you-email:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to deliver Thank You email." });
  }
});

// 5d. Direct In-App Solar Quote Email Dispatcher (Never opens desktop mail client)
app.post("/api/admin/send-quote-email", async (req, res) => {
  try {
    const { leadId, email, name, phone, address, capacity, monthlyBill, customSubject, customNotes } = req.body;
    const cleanEmail = (email || "").trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      return res.status(400).json({ success: false, error: "Valid customer email address is required." });
    }

    const transporter = createMailTransporter();
    const config = getSmtpConfig();
    const company = siteStore.companyConfig || DEFAULT_SERVER_COMPANY_CONFIG;

    if (!transporter) {
      return res.status(400).json({
        success: false,
        error: "SMTP Mailer is not configured on the server."
      });
    }

    const customerName = name || "Valued Customer";
    const solarCapacity = capacity || "3 kW Rooftop Solar";
    const customerAddress = address || "Bihar / Jharkhand";
    const subject = customSubject || `Solar Installation Quotation & Subsidy Summary — ${company.legalName}`;

    const htmlBody = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 620px; margin: 0 auto; background: #071a3b; color: #f8fafc; border-radius: 16px; overflow: hidden; border: 1px solid #1e3a8a;">
        <div style="background: linear-gradient(135deg, #0f2d5a 0%, #071a3b 100%); padding: 24px; text-align: center; border-bottom: 2px solid #f59e0b;">
          <h1 style="margin: 0; font-size: 22px; color: #fbbf24; font-weight: 800;">${company.legalName}</h1>
          <p style="margin: 6px 0 0 0; font-size: 13px; color: #94a3b8;">${company.subTagline || "Registered PM Surya Ghar Muft Bijli Yojana Vendor"}</p>
        </div>
        <div style="padding: 24px;">
          <h2 style="font-size: 18px; color: #f8fafc; margin-top: 0;">Dear ${customerName},</h2>
          <p style="font-size: 14px; color: #cbd5e1; line-height: 1.6;">
            Thank you for connecting with <strong>${company.shortName || "OG Powers"}</strong>. As requested, here is your customized solar power solution summary:
          </p>
          <div style="background: #0f2347; border: 1px solid #1e3a8a; border-radius: 12px; padding: 18px; margin: 18px 0;">
            <table style="width: 100%; font-size: 13px; color: #e2e8f0;">
              <tr><td style="padding: 6px 0; color: #94a3b8; width: 40%;">Proposed System:</td><td style="padding: 6px 0; font-weight: 700; color: #fbbf24;">${solarCapacity}</td></tr>
              <tr><td style="padding: 6px 0; color: #94a3b8;">Installation Site:</td><td style="padding: 6px 0; font-weight: 600;">${customerAddress}</td></tr>
              ${monthlyBill ? `<tr><td style="padding: 6px 0; color: #94a3b8;">Monthly Electricity Bill:</td><td style="padding: 6px 0;">₹${monthlyBill}</td></tr>` : ""}
              ${phone ? `<tr><td style="padding: 6px 0; color: #94a3b8;">Contact Phone:</td><td style="padding: 6px 0;">+91 ${phone}</td></tr>` : ""}
            </table>
          </div>
          ${customNotes ? `
          <div style="background: #1e293b; border-left: 4px solid #3b82f6; padding: 14px; border-radius: 6px; margin: 16px 0; font-size: 13px; color: #e2e8f0;">
            <strong>Special Note from Solar Engineer:</strong><br/>${customNotes}
          </div>
          ` : ""}
          <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid #10b981; border-radius: 10px; padding: 14px; margin: 18px 0; font-size: 13px; color: #6ee7b7;">
            <strong>✓ PM Surya Ghar Subsidy Benefit:</strong> Up to ₹78,000 direct bank DBT subsidy applicable on eligible residential systems!
          </div>
          <p style="font-size: 13px; color: #94a3b8; line-height: 1.6;">
            Our technical engineer is assigned to assist you with free rooftop assessment, net metering liaising with SBPDCL/NBPDCL/JBVNL, and hassle-free subsidy filing.
          </p>
          <div style="text-align: center; margin-top: 24px;">
            <a href="tel:${company.phones?.[0] || '9905355016'}" style="display: inline-block; background: #f59e0b; color: #0f172a; padding: 12px 24px; border-radius: 8px; font-weight: 700; text-decoration: none; font-size: 14px;">
              Call Solar Engineer: +91 ${company.phones?.[0] || '9905355016'}
            </a>
          </div>
        </div>
        <div style="background: #040e24; padding: 16px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #1e293b;">
          ${company.address || "Gaya - Bodhgaya Rd, Bihar 824231"} • Email: ${company.email || "inforogpowers@gmail.com"}
        </div>
      </div>
    `;

    const info = await transporter.sendMail({
      from: config.from || `OG Powers Solar <${config.user}>`,
      to: cleanEmail,
      subject: subject,
      html: htmlBody
    });

    // Mark quote sent in customer request if leadId matched
    if (leadId && Array.isArray(siteStore.customerRequests)) {
      const idx = siteStore.customerRequests.findIndex(r => r.id === leadId);
      if (idx !== -1) {
        siteStore.customerRequests[idx].status = "quote_sent";
        siteStore.customerRequests[idx].adminNotes = (siteStore.customerRequests[idx].adminNotes ? siteStore.customerRequests[idx].adminNotes + " | " : "") + `Quote emailed on ${new Date().toLocaleDateString()}`;
        await persistSiteStoreAsync();
        broadcastSiteUpdate("sync");
      }
    }

    return res.json({
      success: true,
      message: `Solar Quote successfully emailed to ${cleanEmail}!`,
      messageId: info.messageId
    });
  } catch (err: any) {
    console.error("Error in /api/admin/send-quote-email:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to deliver Quote email." });
  }
});

// 5e. Direct In-App Security Alert Dispatcher (Never opens desktop mail client)
app.post("/api/admin/send-security-alert", async (req, res) => {
  try {
    const { targetEmail, newPassword, username, timestamp } = req.body;
    const cleanEmail = (targetEmail || siteStore.companyConfig?.email || siteStore.ownerEmails?.[0] || getSmtpConfig().user || "").trim();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      return res.status(400).json({ success: false, error: "Recipient email address is required for security alert." });
    }

    const transporter = createMailTransporter();
    const config = getSmtpConfig();
    const timeStr = timestamp || new Date().toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'medium' });

    if (!transporter) {
      return res.status(400).json({
        success: false,
        error: "SMTP Mailer is not configured on the server."
      });
    }

    const info = await transporter.sendMail({
      from: config.from || `OG Powers Security <${config.user}>`,
      to: cleanEmail,
      subject: "🔒 [SECURITY ALERT] O.G. Powers Admin Password Updated",
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #071a3b; color: #f8fafc; border-radius: 16px; overflow: hidden; border: 1px solid #dc2626;">
          <div style="background: linear-gradient(135deg, #7f1d1d 0%, #071a3b 100%); padding: 22px; text-align: center; border-bottom: 2px solid #ef4444;">
            <h2 style="margin: 0; color: #fca5a5; font-size: 20px;">🛡️ Security Alert: Admin Password Updated</h2>
          </div>
          <div style="padding: 24px;">
            <p style="font-size: 14px; color: #cbd5e1; line-height: 1.6;">
              This alert confirms that your <strong>O.G. Powers Admin Portal</strong> credentials were changed successfully.
            </p>
            <div style="background: #0f2347; border: 1px solid #1e3a8a; border-radius: 10px; padding: 16px; margin: 18px 0; font-size: 13px; color: #e2e8f0;">
              <p style="margin: 4px 0;"><strong>Administrator Account:</strong> ${username || "admin"}</p>
              <p style="margin: 4px 0;"><strong>Updated Password:</strong> <code style="background: #1e293b; padding: 2px 6px; border-radius: 4px; color: #fbbf24;">${newPassword || "******"}</code></p>
              <p style="margin: 4px 0;"><strong>Date & Time:</strong> ${timeStr}</p>
              <p style="margin: 4px 0;"><strong>Delivered To:</strong> ${cleanEmail}</p>
            </div>
            <p style="font-size: 12px; color: #94a3b8;">
              If you did not perform this change, please immediately use your owner recovery email OTP to regain portal access.
            </p>
          </div>
          <div style="background: #040e24; padding: 14px; text-align: center; font-size: 11px; color: #64748b;">
            O.G. Powers (INDIA) Pvt. Ltd. • Automated Security System
          </div>
        </div>
      `
    });

    return res.json({
      success: true,
      message: `Security alert successfully dispatched to ${cleanEmail}!`,
      messageId: info.messageId
    });
  } catch (err: any) {
    console.error("Error in /api/admin/send-security-alert:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to deliver security alert email." });
  }
});

// 6. SMTP Configuration & Diagnostic Test API
app.get("/api/admin/smtp-status", (req, res) => {
  try {
    const config = getSmtpConfig();
    const isConfigured = Boolean(config.host && config.user && config.pass);
    return res.json({
      success: true,
      configured: isConfigured,
      host: config.host,
      port: config.port,
      user: config.user,
      hasPass: Boolean(config.pass),
      from: config.from
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/admin/smtp-config", (req, res) => {
  try {
    const { host, port, user, pass, from } = req.body;
    if (!siteStore.smtpConfig) {
      siteStore.smtpConfig = {};
    }
    if (host) siteStore.smtpConfig.host = host.trim();
    if (port) siteStore.smtpConfig.port = parseInt(port, 10);
    if (user) siteStore.smtpConfig.user = user.trim();
    if (pass) siteStore.smtpConfig.pass = pass.trim().replace(/\s+/g, "");
    if (from) siteStore.smtpConfig.from = from.trim();

    persistSiteStore();

    return res.json({
      success: true,
      message: "SMTP Mailer settings updated successfully on cloud server."
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

app.post("/api/admin/test-smtp", async (req, res) => {
  try {
    const { testEmail } = req.body;
    const targetEmail = (testEmail || getSmtpConfig().user || siteStore.ownerEmails[0] || "").trim();

    if (!targetEmail) {
      return res.status(400).json({ success: false, error: "Recipient email address is required for SMTP test." });
    }

    const transporter = createMailTransporter();
    const config = getSmtpConfig();

    if (!transporter) {
      return res.status(400).json({
        success: false,
        error: `SMTP not configured. Host: '${config.host || "missing"}', User: '${config.user || "missing"}', Password: '${config.pass ? "Present (hidden)" : "missing"}'`
      });
    }

    const info = await transporter.sendMail({
      from: config.from || `OG Powers Admin <${config.user}>`,
      to: targetEmail,
      subject: "✅ OG Powers SMTP Live Test Email",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #071a3b; color: #ffffff; padding: 30px; border-radius: 16px; border: 1px solid #10b981;">
          <h2 style="color: #10b981; margin-top: 0;">🎉 SMTP Connection Successful!</h2>
          <p style="font-size: 14px; color: #e2e8f0;">Your mail server is properly connected and ready to deliver password reset OTP codes and administrative alerts.</p>
          <div style="background: #0f2d5a; padding: 15px; border-radius: 10px; margin: 20px 0; font-size: 13px; color: #94a3b8;">
            <p style="margin: 4px 0;"><strong>Sender:</strong> ${config.from || config.user}</p>
            <p style="margin: 4px 0;"><strong>Recipient:</strong> ${targetEmail}</p>
            <p style="margin: 4px 0;"><strong>Time:</strong> ${new Date().toLocaleString()}</p>
          </div>
          <p style="font-size: 12px; color: #64748b;">OG Powers Solar Solutions • Automated System Test</p>
        </div>
      `
    });

    console.log(`[SMTP TEST] Successfully sent test email to ${targetEmail}. Message ID: ${info.messageId}`);

    return res.json({
      success: true,
      message: `Test email sent successfully to ${targetEmail}! Check your inbox.`,
      messageId: info.messageId
    });
  } catch (err: any) {
    console.error("[SMTP TEST] Error sending test email:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "Failed to send test email. Check SMTP credentials."
    });
  }
});

// --------------------------------------------------------------------------
// BILINGUAL (HINDI + ENGLISH) WELCOME PACK DISPATCH & TEMPLATE SYSTEM
// --------------------------------------------------------------------------

function generateWelcomePackEmailHtml(
  lead: { name?: string; phone?: string; email?: string; address?: string; capacity?: string },
  template: any,
  selectedKwIds?: string[],
  customNote?: string
) {
  const t = template || {};
  const companyName = t.companyName || "O.G. Powers (INDIA) Pvt. Ltd.";
  const hindiCompanyName = t.hindiCompanyName || "ओ.जी. पावर्स (इंडिया) प्राइवेट लिमिटेड";
  const tagline = t.tagline || "Bihar & Jharkhand's Premier Certified Solar EPC & PM Surya Ghar Partner";
  const hindiTagline = t.hindiTagline || "बिहार एवं झारखंड की नंबर 1 सोलर कंपनी — पीएम सूर्य घर योजना व आटा चक्की सोलर विशेषज्ञ";
  const phone = t.phone || "+91 9905355016";
  const altPhone = t.altPhone || "+91 9431208910";
  const whatsappNumber = t.whatsappNumber || "919905355016";
  const email = t.email || "ogpowers.solar@gmail.com";
  const websiteUrl = t.websiteUrl || "https://ogpowers.com";
  const youtubeUrl = t.youtubeUrl || "https://youtube.com/@ogpowers";
  const facebookUrl = t.facebookUrl || "https://facebook.com/ogpowers";
  const gallerySectionUrl = t.gallerySectionUrl || "https://ogpowers.com#portfolio";
  const officeAddress = t.officeAddress || "Khiryawan Bazaar, Near Bodhgaya, Gaya - Bodhgaya Road, Gaya, Bihar - 823004";
  const hindiOfficeAddress = t.hindiOfficeAddress || "खिरियावां बाज़ार, बोधगया के पास, गया - बोधगया रोड, गया, बिहार - 823004";
  const googleMapsLink = t.googleMapsLink || "https://maps.google.com/?q=Khiryawan+Bazaar+Gaya+Bihar";

  const defaultPacks = [
    {
      id: "kw-1",
      kw: 1,
      title: "1 kW On-Grid Solar System",
      titleHindi: "1 किलोवाट ऑन-ग्रिड सोलर सिस्टम",
      priceRange: "₹75,000",
      subsidy: "₹30,000 (Central DBT)",
      netPrice: "₹45,000 only",
      monthlySavings: "₹1,000 - ₹1,400 / month",
      spaceRequired: "100 sq.ft",
      suitableFor: "Monthly Bill ₹800 - ₹1,500 | 2-3 Fans, LED Lights, TV, Refrigerator",
      suitableForHindi: "मासिक बिल ₹800-₹1500, पंखे, टीवी, फ्रिज",
      isSelected: true
    },
    {
      id: "kw-2",
      kw: 2,
      title: "2 kW On-Grid Solar System",
      titleHindi: "2 किलोवाट ऑन-ग्रिड सोलर सिस्टम",
      priceRange: "₹1,35,000",
      subsidy: "₹60,000 (Central DBT)",
      netPrice: "₹75,000 only",
      monthlySavings: "₹2,000 - ₹2,600 / month",
      spaceRequired: "200 sq.ft",
      suitableFor: "Monthly Bill ₹1,500 - ₹2,800 | 1 Split AC, Refrigerator, TV",
      suitableForHindi: "मासिक बिल ₹1500-₹2800, 1 एसी, फ्रिज, टीवी",
      isSelected: true
    },
    {
      id: "kw-3",
      kw: 3,
      title: "3 kW PM Surya Ghar Most Popular System",
      titleHindi: "3 किलोवाट पीएम सूर्य घर (सर्वाधिक लोकप्रिय)",
      priceRange: "₹1,85,000 - ₹2,00,000",
      subsidy: "₹78,000 (Maximum Central DBT)",
      netPrice: "₹1,07,000 - ₹1,22,000",
      monthlySavings: "₹3,500 - ₹4,200 / month (360+ Units)",
      spaceRequired: "300 sq.ft",
      suitableFor: "Monthly Bill ₹2,500 - ₹4,500 | 2 ACs, Refrigerator, Geyser, Water Pump",
      suitableForHindi: "मासिक बिल ₹2500-₹4500, 2 एसी, फ्रिज, सबमर्सिबल पंप",
      isSelected: true
    },
    {
      id: "kw-5",
      kw: 5,
      title: "5 kW Heavy Residential / Commercial Solar",
      titleHindi: "5 किलोवाट हेवी घरेलू / व्यावसायिक सोलर",
      priceRange: "₹2,90,000 - ₹3,20,000",
      subsidy: "₹78,000 Maximum Subsidy",
      netPrice: "₹2,12,000 - ₹2,42,000",
      monthlySavings: "₹6,000 - ₹7,500 / month",
      spaceRequired: "500 sq.ft",
      suitableFor: "Large 4-5 BHK Homes, 3 ACs, Offices, Clinics",
      suitableForHindi: "बड़ा घर, 3 एसी, क्लिनिक, दुकान",
      isSelected: true
    },
    {
      id: "kw-25",
      kw: 25,
      title: "25 kW - 30 HP Atta Chakki / Commercial Mill Drive",
      titleHindi: "25 किलोवाट आटा चक्की / दाल मिल सोलर ड्राइव",
      priceRange: "Custom Heavy EPC Quote",
      subsidy: "Special MSME / Agri Incentive",
      netPrice: "Commercial EPC Quote",
      monthlySavings: "₹25,000 - ₹35,000 / month (Zero Diesel)",
      spaceRequired: "2,500 sq.ft",
      suitableFor: "Commercial Flour Mill, Rice Mill, 25-30 HP Motor",
      suitableForHindi: "आटा चक्की, दाल मिल, 25-30 HP मोटर",
      isSelected: true
    }
  ];

  const rawPacks = Array.isArray(t.kilowattPacks) && t.kilowattPacks.length > 0 ? t.kilowattPacks : defaultPacks;
  const packsToRender = (selectedKwIds && selectedKwIds.length > 0)
    ? rawPacks.filter((p: any) => selectedKwIds.includes(p.id))
    : rawPacks.filter((p: any) => p.isSelected !== false);

  const finalPacks = packsToRender.length > 0 ? packsToRender : rawPacks;
  const customerName = lead?.name?.trim() || "Valued Customer / सम्मानीय ग्राहक";

  // Build responsive cards for each package
  const packCardsHtml = finalPacks.map((kw: any) => {
    const kwNum = kw.kw || kw.kilowatt || 0;
    const title = kw.title || `${kwNum} kW Solar System`;
    const titleHindi = kw.titleHindi || kw.hindiTitle || '';
    const priceRange = kw.priceRange || kw.priceEst || '₹ Contact for quote';
    const subsidy = kw.subsidy || 'Central Govt Subsidy Applicable';
    const netPrice = kw.netPrice || kw.netCost || 'Net Cost after subsidy';
    const monthlySavings = kw.monthlySavings || 'Significant Monthly Savings';
    const spaceRequired = kw.spaceRequired || 'Shadow-free roof space';
    const suitableFor = kw.suitableFor || '';
    const suitableForHindi = kw.suitableForHindi || kw.hindiSuitableFor || '';
    const isSpecial = kwNum >= 25 || title.toLowerCase().includes("atta") || title.toLowerCase().includes("chakki");

    return `
      <div style="background-color: #0b1f48; border: 1px solid ${isSpecial ? '#f59e0b' : '#2563eb'}; border-radius: 14px; margin-bottom: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.25);">
        <div style="background: ${isSpecial ? '#d97706' : '#1d4ed8'}; padding: 12px 16px;">
          <table width="100%" border="0" cellspacing="0" cellpadding="0">
            <tr>
              <td>
                <span style="display: inline-block; background: rgba(0,0,0,0.3); color: #ffffff; padding: 3px 10px; border-radius: 9999px; font-size: 11px; font-weight: 800; text-transform: uppercase;">
                  ⚡ ${kwNum} kW SYSTEM
                </span>
                <div style="color: #ffffff; font-weight: 700; font-size: 15px; margin-top: 4px;">
                  ${title}
                </div>
              </td>
            </tr>
          </table>
        </div>
        ${titleHindi ? `
          <div style="background-color: #0f2d5a; padding: 6px 16px; font-size: 12px; color: #fbbf24; font-weight: 600; border-bottom: 1px solid #1e3a8a;">
            🇮🇳 ${titleHindi}
          </div>
        ` : ''}
        <div style="padding: 14px 16px; font-size: 13px; color: #cbd5e1;">
          ${suitableFor ? `
            <div style="margin-bottom: 8px; color: #94a3b8; font-size: 12px;">
              <strong style="color: #f1f5f9;">🏠 Suitable For:</strong> ${suitableFor}
            </div>
          ` : ''}
          ${suitableForHindi ? `
            <div style="margin-bottom: 10px; color: #e2e8f0; font-size: 12px;">
              💡 <em>${suitableForHindi}</em>
            </div>
          ` : ''}
          <table width="100%" border="0" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin-top: 8px; font-size: 12px;">
            <tr>
              <td style="padding: 5px 0; color: #94a3b8; width: 45%;">Approx System Cost:</td>
              <td style="padding: 5px 0; color: #ffffff; font-weight: 700;">${priceRange}</td>
            </tr>
            <tr>
              <td style="padding: 5px 0; color: #34d399; font-weight: 600;">Govt Subsidy (DBT):</td>
              <td style="padding: 5px 0; color: #34d399; font-weight: 700;">${subsidy}</td>
            </tr>
            <tr style="border-top: 1px dashed #1e40af; border-bottom: 1px dashed #1e40af;">
              <td style="padding: 8px 0; color: #fbbf24; font-weight: 700; font-size: 13px;">Net Cost to You:</td>
              <td style="padding: 8px 0; color: #fbbf24; font-weight: 800; font-size: 14px;">${netPrice}</td>
            </tr>
            <tr>
              <td style="padding: 5px 0; color: #94a3b8;">Monthly Savings:</td>
              <td style="padding: 5px 0; color: #38bdf8; font-weight: 600;">${monthlySavings}</td>
            </tr>
            <tr>
              <td style="padding: 5px 0; color: #94a3b8;">Roof Area:</td>
              <td style="padding: 5px 0; color: #cbd5e1;">${spaceRequired}</td>
            </tr>
          </table>
        </div>
      </div>
    `;
  }).join('');

  // Build responsive table rows for quick summary
  const tableRowsHtml = finalPacks.map((kw: any) => {
    const kwNum = kw.kw || kw.kilowatt || 0;
    const titleHindi = kw.titleHindi || kw.hindiTitle || '';
    const priceRange = kw.priceRange || kw.priceEst || '₹ Quote';
    const subsidy = kw.subsidy || 'Applicable';
    const netPrice = kw.netPrice || kw.netCost || 'Net Quote';
    const monthlySavings = kw.monthlySavings || 'Savings';

    return `
      <tr style="border-bottom: 1px solid #1e3a8a;">
        <td style="padding: 10px 8px; font-weight: 700; color: #ffffff; font-size: 12px;">
          ${kwNum} kW
          ${titleHindi ? `<div style="font-size: 10px; color: #fde68a; font-weight: normal;">${titleHindi.slice(0, 18)}</div>` : ''}
        </td>
        <td style="padding: 10px 8px; color: #cbd5e1; font-size: 12px;">${priceRange}</td>
        <td style="padding: 10px 8px; color: #34d399; font-weight: 700; font-size: 12px;">${subsidy}</td>
        <td style="padding: 10px 8px; color: #fbbf24; font-weight: 800; font-size: 12px;">${netPrice}</td>
        <td style="padding: 10px 8px; color: #38bdf8; font-size: 11px;">${monthlySavings}</td>
      </tr>
    `;
  }).join('');

  return `
    <!DOCTYPE html>
    <html lang="en" xmlns="http://www.w3.org/1999/xhtml">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <meta http-equiv="X-UA-Compatible" content="IE=edge">
      <title>Welcome to ${companyName} - Complete Solar Details</title>
      <style type="text/css">
        body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
        table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
        img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
        @media only screen and (max-width: 620px) {
          .wrapper-table { width: 100% !important; padding: 10px !important; }
          .main-card { width: 100% !important; border-radius: 16px !important; }
          .content-padding { padding: 20px 14px !important; }
          .hero-padding { padding: 24px 14px !important; }
          .link-button { display: block !important; width: 100% !important; margin: 6px 0 !important; box-sizing: border-box !important; text-align: center !important; }
          .matrix-table { font-size: 11px !important; }
          .matrix-table td, .matrix-table th { padding: 6px 4px !important; }
        }
      </style>
    </head>
    <body style="margin: 0; padding: 0; background-color: #030b1e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #e2e8f0; line-height: 1.6;">
      
      <!-- Container Table -->
      <table class="wrapper-table" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #030b1e; padding: 20px 10px;">
        <tr>
          <td align="center">
            
            <!-- Main Content Container -->
            <table class="main-card" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 640px; background-color: #071a3b; border-radius: 20px; border: 1px solid #1e3a8a; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.6);">
              
              <!-- Brand Header -->
              <tr>
                <td class="hero-padding" style="background: linear-gradient(135deg, #071a3b 0%, #0f2f6a 50%, #b45309 100%); padding: 32px 24px; text-align: center; border-bottom: 3px solid #f59e0b;">
                  <div style="display: inline-block; padding: 4px 14px; background: rgba(245, 158, 11, 0.2); border: 1px solid #f59e0b; border-radius: 9999px; margin-bottom: 10px;">
                    <span style="color: #fbbf24; font-size: 11px; font-weight: 800; letter-spacing: 1.2px; text-transform: uppercase;">
                      ☀️ OFFICIAL SOLAR WELCOME PACK • सोलर विवरण
                    </span>
                  </div>
                  <h1 style="margin: 0 0 6px 0; color: #ffffff; font-size: 24px; font-weight: 800; line-height: 1.2;">${companyName}</h1>
                  <h2 style="margin: 0 0 8px 0; color: #fde68a; font-size: 16px; font-weight: 700;">${hindiCompanyName}</h2>
                  <p style="margin: 0; color: #cbd5e1; font-size: 13px;">${tagline}</p>
                  <p style="margin: 3px 0 0 0; color: #94a3b8; font-size: 12px;">${hindiTagline}</p>
                </td>
              </tr>

              <!-- Body Area -->
              <tr>
                <td class="content-padding" style="padding: 28px 24px;">
                  
                  <!-- Personalized Greeting -->
                  <div style="margin-bottom: 22px; background: #0b1f48; border-radius: 14px; padding: 18px; border-left: 4px solid #f59e0b;">
                    <h3 style="margin: 0 0 8px 0; color: #fbbf24; font-size: 18px; font-weight: 700;">
                      🙏 Namaste / नमस्ते ${customerName},
                    </h3>
                    <p style="margin: 0 0 10px 0; color: #f1f5f9; font-size: 13px; line-height: 1.6;">
                      ${t.introEnglish || "Thank you for contacting O.G. Powers. We are pleased to provide you with complete company credentials, PM Surya Ghar central government subsidy breakdown, and kilowatt packages."}
                    </p>
                    <p style="margin: 0; color: #cbd5e1; font-size: 13px; line-height: 1.6;">
                      ${t.introHindi || "ओ.जी. पावर्स से संपर्क करने के लिए धन्यवाद! हम आपको सोलर सिस्टम, पीएम सूर्य घर सब्सिडी और कंपनी की संपूर्ण जानकारी भेज रहे हैं।"}
                    </p>
                    ${customNote ? `
                      <div style="margin-top: 12px; padding: 10px 12px; background: rgba(56, 189, 248, 0.1); border: 1px dashed #38bdf8; border-radius: 10px; color: #7dd3fc; font-size: 12px;">
                        <strong>Engineer Note:</strong> ${customNote}
                      </div>
                    ` : ''}
                  </div>

                  <!-- DIRECT ACTION BUTTONS (Portfolio, YouTube, Website) -->
                  <div style="margin-bottom: 24px; background: #05142f; padding: 18px; border-radius: 14px; border: 1px solid #1e3a8a; text-align: center;">
                    <div style="color: #fbbf24; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px;">
                      🔗 Direct Quick Access Links / सीधे लिंक्स देखें
                    </div>
                    <div>
                      <a href="${gallerySectionUrl}" target="_blank" class="link-button" style="display: inline-block; background: #059669; color: #ffffff; padding: 10px 16px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 12px; margin: 4px;">
                        📸 Live Installations / लाइव साइट्स
                      </a>
                      <a href="${youtubeUrl}" target="_blank" class="link-button" style="display: inline-block; background: #dc2626; color: #ffffff; padding: 10px 16px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 12px; margin: 4px;">
                        🎬 YouTube Channel / वीडियो
                      </a>
                      <a href="${websiteUrl}" target="_blank" class="link-button" style="display: inline-block; background: #0284c7; color: #ffffff; padding: 10px 16px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 12px; margin: 4px;">
                        🌐 Official Website / वेबसाइट
                      </a>
                      <a href="${facebookUrl}" target="_blank" class="link-button" style="display: inline-block; background: #1d4ed8; color: #ffffff; padding: 10px 16px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 12px; margin: 4px;">
                        📘 Facebook Page
                      </a>
                    </div>
                  </div>

                  <!-- Key Advantages -->
                  <div style="margin-bottom: 24px; background: #042f2e; border: 1px solid #0d9488; border-radius: 14px; padding: 18px;">
                    <h4 style="margin: 0 0 12px 0; color: #2dd4bf; font-size: 15px; font-weight: 700;">
                      ✨ Why Choose O.G. Powers? / ओ.जी. पावर्स ही क्यों चुनें?
                    </h4>
                    <div style="font-size: 12px; color: #ccfbf1; line-height: 1.8;">
                      <div>✅ <strong>₹78,000 Direct Govt Subsidy (DBT):</strong> सीधे आपके खाते में सरकारी सब्सिडी</div>
                      <div>✅ <strong>25-Year Warranty:</strong> टियर-1 लूम सोलर / बाईफेशियल पैनल्स</div>
                      <div>✅ <strong>DISCOM Net-Metering:</strong> बिजली विभाग का सारा कागजी काम हमारी जिम्मेदारी</div>
                      <div>✅ <strong>Low-Interest Solar Bank Loans:</strong> मात्र 7% ब्याज पर आसान लोन</div>
                      <div>✅ <strong>Atta Mill Solar Drives:</strong> 25-30 HP चक्की सीधा धूप से बिना डीजल चलाएं</div>
                    </div>
                  </div>

                  <!-- PROMINENT SECTION: Popular Solar Packages & PM Surya Ghar Subsidy Matrix -->
                  <div style="margin-bottom: 24px;">
                    <div style="background: #0f2d5a; padding: 12px 16px; border-radius: 12px; border: 1px solid #2563eb; margin-bottom: 14px;">
                      <h4 style="margin: 0; color: #fbbf24; font-size: 16px; font-weight: 800;">
                        ⚡ Popular Solar Packages & PM Surya Ghar Subsidy Matrix:
                      </h4>
                      <p style="margin: 4px 0 0 0; color: #93c5fd; font-size: 12px;">
                        लोकप्रिय सोलर पैकेज, अनुमानित लागत, सरकारी सब्सिडी एवं शुद्ध खर्च का विवरण:
                      </p>
                    </div>

                    <!-- Summary Comparison Table -->
                    <table class="matrix-table" width="100%" border="0" cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: #0b1f48; border-radius: 12px; overflow: hidden; margin-bottom: 16px; border: 1px solid #1e3a8a;">
                      <thead>
                        <tr style="background-color: #1e3a8a; color: #f1f5f9; text-align: left; font-size: 11px;">
                          <th style="padding: 10px 8px;">Capacity</th>
                          <th style="padding: 10px 8px;">Est. Cost</th>
                          <th style="padding: 10px 8px;">Subsidy</th>
                          <th style="padding: 10px 8px;">Net Cost</th>
                          <th style="padding: 10px 8px;">Savings/Mo</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${tableRowsHtml}
                      </tbody>
                    </table>

                    <!-- Detailed Package Cards -->
                    <div>
                      ${packCardsHtml}
                    </div>
                  </div>

                  <!-- Direct WhatsApp & Helpline Box -->
                  <div style="text-align: center; margin-bottom: 24px; padding: 20px; background: linear-gradient(135deg, #082f49 0%, #0c4a6e 100%); border-radius: 16px; border: 1px solid #0284c7;">
                    <h4 style="margin: 0 0 6px 0; color: #38bdf8; font-size: 17px; font-weight: 800;">
                      📞 Speak with Certified Solar Engineer
                    </h4>
                    <p style="margin: 0 0 14px 0; color: #e0f2fe; font-size: 12px;">
                      मुफ्त रूफटॉप साइट विजिट या सटीक कोटेशन के लिए अभी संपर्क करें:
                    </p>
                    <div>
                      <a href="https://wa.me/${whatsappNumber}?text=Namaste%20OG%20Powers%20Team%2C%20I%20received%20the%20Solar%20Welcome%20Pack%20for%20${encodeURIComponent(customerName)}.%20Please%20guide%20me%20further." 
                         class="link-button"
                         style="display: inline-block; background-color: #10b981; color: #ffffff; font-weight: 800; font-size: 13px; text-decoration: none; padding: 12px 20px; border-radius: 10px; margin: 4px;">
                        💬 WhatsApp Chat (+91 ${whatsappNumber.replace(/^91/, '')})
                      </a>
                      <a href="tel:${phone.replace(/\s+/g, '')}" 
                         class="link-button"
                         style="display: inline-block; background-color: #f59e0b; color: #0f172a; font-weight: 800; font-size: 13px; text-decoration: none; padding: 12px 20px; border-radius: 10px; margin: 4px;">
                        📞 Call Helpline: ${phone}
                      </a>
                    </div>
                    ${altPhone ? `
                      <p style="margin: 10px 0 0 0; color: #bae6fd; font-size: 11px;">
                        Alternate Helpline: <strong>${altPhone}</strong> • Email: <a href="mailto:${email}" style="color: #ffffff; text-decoration: underline;">${email}</a>
                      </p>
                    ` : ''}
                  </div>

                  <!-- Office Address & Navigation -->
                  <div style="border-top: 1px solid #1e3a8a; padding-top: 16px; font-size: 11px; color: #94a3b8; line-height: 1.7;">
                    <p style="margin: 0 0 4px 0;"><strong>🏢 Head Office:</strong> ${officeAddress}</p>
                    <p style="margin: 0 0 4px 0;"><strong>🇮🇳 मुख्य कार्यालय (हिंदी):</strong> ${hindiOfficeAddress}</p>
                    <p style="margin: 0 0 4px 0;">
                      📍 <strong>Google Maps:</strong> <a href="${googleMapsLink}" target="_blank" style="color: #60a5fa; text-decoration: underline;">Open Office in Google Maps / मैप्स पर रास्ता देखें</a>
                    </p>
                  </div>

                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background-color: #030b1e; padding: 18px 24px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #1e293b;">
                  <p style="margin: 0 0 4px 0; color: #94a3b8;">
                    © ${new Date().getFullYear()} ${companyName}. All rights reserved.
                  </p>
                  <p style="margin: 0 0 4px 0;">
                    PM Surya Ghar Muft Bijli Yojana Registered Partner • Authorised Loom Solar Partner
                  </p>
                  <p style="margin: 0; font-size: 10px; color: #475569;">
                    ${t.disclaimer || "Subsidy values subject to MNRE / PM Surya Ghar guidelines. Terms apply."}
                  </p>
                </td>
              </tr>

            </table>

          </td>
        </tr>
      </table>

    </body>
    </html>
  `;
}

// 1. GET Welcome Pack Template
app.get("/api/admin/welcome-pack/template", (req, res) => {
  try {
    return res.json({
      success: true,
      template: siteStore.welcomePackTemplate || null
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || "Failed to fetch welcome pack template." });
  }
});

// 2. POST Update Welcome Pack Template
app.post("/api/admin/welcome-pack/template", (req, res) => {
  try {
    const { template } = req.body;
    if (!template) {
      return res.status(400).json({ success: false, error: "Template object is required." });
    }

    siteStore.welcomePackTemplate = {
      ...template,
      updatedAt: new Date().toISOString()
    };
    persistSiteStore();

    console.log("[WELCOME PACK] Template successfully updated and persisted on cloud server.");

    return res.json({
      success: true,
      message: "Bilingual Welcome Pack template saved and synced across all devices.",
      template: siteStore.welcomePackTemplate
    });
  } catch (err: any) {
    console.error("Error saving welcome pack template:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to update template." });
  }
});

// 3. POST Dispatch Welcome Pack Email
app.post("/api/admin/welcome-pack/send-email", async (req, res) => {
  try {
    const leadId = req.body.leadId;
    const recipientEmail = (req.body.recipientEmail || req.body.customerEmail || req.body.email || "").trim().toLowerCase();
    const recipientName = (req.body.recipientName || req.body.customerName || req.body.name || "Valued Customer").trim();
    const recipientPhone = (req.body.recipientPhone || req.body.customerPhone || req.body.phone || "").trim();
    const recipientAddress = (req.body.recipientAddress || req.body.customerAddress || req.body.address || "").trim();
    const recipientCapacity = (req.body.requestedCapacity || req.body.customerCapacity || req.body.capacity || "").trim();
    const selectedKwIds = req.body.selectedKwIds || req.body.selectedPackIds || [];
    const customNote = (req.body.customNote || req.body.notes || "").trim();

    if (!recipientEmail || typeof recipientEmail !== "string" || !recipientEmail.includes("@")) {
      return res.status(400).json({ success: false, error: "Valid recipient email address is required." });
    }

    const cleanEmail = recipientEmail;
    const template = siteStore.welcomePackTemplate || {};
    const company = siteStore.companyConfig || {};
    const transporter = createMailTransporter();
    const smtp = getSmtpConfig();

    const subject = `☀️ Complete Solar Welcome Pack (Hindi + English) — ${template.companyName || company.legalName || "O.G. Powers (INDIA) Pvt. Ltd."}`;
    const htmlContent = generateWelcomePackEmailHtml(
      { 
        name: recipientName, 
        phone: recipientPhone, 
        email: cleanEmail,
        address: recipientAddress,
        capacity: recipientCapacity
      },
      template,
      selectedKwIds,
      customNote
    );

    const nowIso = new Date().toISOString();
    const logEntry = {
      id: `wpl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      leadId: leadId || "direct-dispatch",
      leadName: recipientName || "Customer",
      leadPhone: recipientPhone || "",
      leadEmail: cleanEmail,
      timestamp: nowIso,
      channel: "email" as const,
      selectedKwIds: selectedKwIds || [],
      status: "sent" as "sent" | "delivered" | "failed",
      notes: customNote || "Email dispatch initiated by admin",
      adminUser: "admin"
    };

    let emailDelivered = false;
    let messageId = "";
    let smtpNotice = "";

    if (transporter && smtp.user && smtp.pass) {
      const fromAddr = smtp.from || `"${template.companyName || 'OG Powers Solar'}" <${smtp.user}>`;
      try {
        const info = await transporter.sendMail({
          from: fromAddr,
          to: cleanEmail,
          subject: subject,
          html: htmlContent
        });
        emailDelivered = true;
        messageId = info.messageId;
        logEntry.status = "delivered";
        console.log(`[WELCOME PACK EMAIL SUCCESS] Delivered to ${cleanEmail}. Message ID: ${messageId}`);
      } catch (mailErr: any) {
        console.error(`[WELCOME PACK EMAIL SMTP ERROR] Failed sending to ${cleanEmail}:`, mailErr);
        smtpNotice = mailErr?.message || "SMTP transmission error";
        logEntry.status = "failed";
      }
    } else {
      smtpNotice = "SMTP credentials not configured on server (simulation mode). Please configure SMTP in Security settings for live delivery.";
      logEntry.status = "sent";
    }

    let updatedReqItem: any = null;

    if (!Array.isArray(siteStore.customerRequests)) {
      siteStore.customerRequests = [];
    }

    // Attach log entry and update edited customer details in siteStore.customerRequests
    const idx = siteStore.customerRequests.findIndex(r => 
      (leadId && r.id === leadId) || 
      (recipientPhone && r.phone && r.phone.replace(/\D/g, '') === recipientPhone.replace(/\D/g, '')) ||
      (cleanEmail && r.email && r.email.toLowerCase() === cleanEmail)
    );

    if (idx !== -1) {
      const reqItem = siteStore.customerRequests[idx];
      // Update any newly edited values
      if (recipientName && recipientName !== "Valued Customer") reqItem.name = recipientName;
      if (recipientPhone) reqItem.phone = recipientPhone;
      if (cleanEmail) reqItem.email = cleanEmail;
      if (recipientAddress) reqItem.address = recipientAddress;
      if (recipientCapacity) reqItem.capacity = recipientCapacity;

      if (!Array.isArray(reqItem.welcomePackDispatches)) {
        reqItem.welcomePackDispatches = [];
      }
      reqItem.welcomePackDispatches.unshift(logEntry);
      reqItem.welcomePackSent = true;
      reqItem.welcomePackSentAt = nowIso;
      reqItem.welcomePackSentCount = (reqItem.welcomePackSentCount || 0) + 1;
      reqItem.lastWelcomePackSentAt = nowIso;
      reqItem.welcomePackChannel = reqItem.welcomePackChannel === 'whatsapp' ? 'both' : 'email';
      reqItem.lastWelcomePackChannel = reqItem.lastWelcomePackChannel === 'whatsapp' ? 'both' : 'email';
      if (reqItem.status === 'new') {
        reqItem.status = 'contacted';
      }
      siteStore.customerRequests[idx] = reqItem;
      updatedReqItem = reqItem;
    } else if (recipientPhone || cleanEmail) {
      // Auto-create new customer request lead if dispatched directly
      const newLead = {
        id: leadId || `lead_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        name: recipientName || "New Inquirer",
        phone: recipientPhone || "",
        email: cleanEmail || "",
        address: recipientAddress || "Bihar",
        capacity: recipientCapacity || "3 kW Residential Rooftop",
        systemType: "residential",
        message: customNote || "Dispatched Solar Welcome Pack",
        status: "contacted",
        source: req.body.source || "Solar Welcome Pack Quick Dispatch",
        createdAt: nowIso,
        welcomePackSent: true,
        welcomePackSentAt: nowIso,
        welcomePackSentCount: 1,
        lastWelcomePackSentAt: nowIso,
        welcomePackChannel: "email" as const,
        lastWelcomePackChannel: "email" as const,
        welcomePackDispatches: [logEntry]
      };
      siteStore.customerRequests.unshift(newLead);
      updatedReqItem = newLead;
    }

    if (!Array.isArray(siteStore.welcomePackLogs)) {
      siteStore.welcomePackLogs = [];
    }
    siteStore.welcomePackLogs.unshift(logEntry);
    persistSiteStore();

    return res.json({
      success: true,
      emailDelivered,
      messageId,
      smtpNotice,
      log: logEntry,
      updatedRequest: updatedReqItem,
      message: emailDelivered 
        ? `Bilingual Welcome Pack email successfully delivered to ${cleanEmail}!`
        : `Welcome Pack email dispatch registered for ${cleanEmail}.${smtpNotice ? ` (${smtpNotice})` : ''}`
    });

  } catch (err: any) {
    console.error("Error in /api/admin/welcome-pack/send-email:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to dispatch email." });
  }
});

// 4. POST Log Welcome Pack Dispatch (WhatsApp, Both, or Manual)
app.post("/api/admin/welcome-pack/log-dispatch", (req, res) => {
  try {
    const leadId = req.body.leadId;
    const leadName = (req.body.leadName || req.body.customerName || req.body.name || "Customer").trim();
    const leadPhone = (req.body.leadPhone || req.body.customerPhone || req.body.phone || "").trim();
    const leadEmail = (req.body.leadEmail || req.body.customerEmail || req.body.email || "").trim().toLowerCase();
    const leadAddress = (req.body.leadAddress || req.body.customerAddress || req.body.address || "").trim();
    const leadCapacity = (req.body.requestedCapacity || req.body.customerCapacity || req.body.capacity || "").trim();
    const channel = (req.body.channel || "whatsapp") as 'whatsapp' | 'email' | 'both';
    const selectedKwIds = req.body.selectedKwIds || req.body.selectedPackIds || [];
    const notes = (req.body.notes || req.body.customNote || `Dispatched via ${channel}`).trim();

    if (!leadPhone && !leadEmail && !leadId) {
      return res.status(400).json({ success: false, error: "Lead phone, email, or leadId required to log dispatch." });
    }

    const nowIso = new Date().toISOString();
    const logEntry = {
      id: `wpl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      leadId: leadId || "direct-dispatch",
      leadName: leadName,
      leadPhone: leadPhone,
      leadEmail: leadEmail,
      timestamp: nowIso,
      channel: channel,
      selectedKwIds: selectedKwIds,
      status: "sent" as const,
      notes: notes,
      adminUser: "admin"
    };

    let updatedReqItem: any = null;

    if (!Array.isArray(siteStore.customerRequests)) {
      siteStore.customerRequests = [];
    }

    const idx = siteStore.customerRequests.findIndex(r => 
      (leadId && r.id === leadId) || 
      (leadPhone && r.phone && r.phone.replace(/\D/g, '') === leadPhone.replace(/\D/g, '')) ||
      (leadEmail && r.email && r.email.toLowerCase() === leadEmail)
    );

    if (idx !== -1) {
      const reqItem = siteStore.customerRequests[idx];
      // Update any newly edited values
      if (leadName && leadName !== "Customer") reqItem.name = leadName;
      if (leadPhone) reqItem.phone = leadPhone;
      if (leadEmail) reqItem.email = leadEmail;
      if (leadAddress) reqItem.address = leadAddress;
      if (leadCapacity) reqItem.capacity = leadCapacity;

      if (!Array.isArray(reqItem.welcomePackDispatches)) {
        reqItem.welcomePackDispatches = [];
      }
      reqItem.welcomePackDispatches.unshift(logEntry);
      reqItem.welcomePackSent = true;
      reqItem.welcomePackSentAt = nowIso;
      reqItem.welcomePackSentCount = (reqItem.welcomePackSentCount || 0) + 1;
      reqItem.lastWelcomePackSentAt = nowIso;
      if (reqItem.lastWelcomePackChannel && reqItem.lastWelcomePackChannel !== logEntry.channel) {
        reqItem.lastWelcomePackChannel = 'both';
        reqItem.welcomePackChannel = 'both';
      } else {
        reqItem.lastWelcomePackChannel = logEntry.channel;
        reqItem.welcomePackChannel = logEntry.channel;
      }
      if (reqItem.status === 'new') {
        reqItem.status = 'contacted';
      }
      siteStore.customerRequests[idx] = reqItem;
      updatedReqItem = reqItem;
    } else if (leadPhone || leadEmail) {
      // Auto-create new customer request lead if dispatched directly
      const newLead = {
        id: leadId || `lead_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        name: leadName || "New Inquirer",
        phone: leadPhone || "",
        email: leadEmail || "",
        address: leadAddress || "Bihar",
        capacity: leadCapacity || "3 kW Residential Rooftop",
        systemType: "residential",
        message: notes || "Dispatched Solar Welcome Pack",
        status: "contacted",
        source: req.body.source || "Solar Welcome Pack Quick Dispatch",
        createdAt: nowIso,
        welcomePackSent: true,
        welcomePackSentAt: nowIso,
        welcomePackSentCount: 1,
        lastWelcomePackSentAt: nowIso,
        welcomePackChannel: channel,
        lastWelcomePackChannel: channel,
        welcomePackDispatches: [logEntry]
      };
      siteStore.customerRequests.unshift(newLead);
      updatedReqItem = newLead;
    }

    if (!Array.isArray(siteStore.welcomePackLogs)) {
      siteStore.welcomePackLogs = [];
    }
    siteStore.welcomePackLogs.unshift(logEntry);
    persistSiteStore();

    console.log(`[WELCOME PACK DISPATCH LOGGED] Channel: ${logEntry.channel} for ${logEntry.leadName} (${logEntry.leadPhone})`);

    return res.json({
      success: true,
      message: `Welcome pack dispatch logged successfully (${logEntry.channel}).`,
      log: logEntry,
      updatedRequest: updatedReqItem
    });

  } catch (err: any) {
    console.error("Error logging welcome pack dispatch:", err);
    return res.status(500).json({ success: false, error: err.message || "Failed to log dispatch." });
  }
});

// 7. Request Admin Password Reset OTP
app.post("/api/admin/request-password-reset", async (req, res) => {
  try {
    const { email, allowedEmails } = req.body;
    if (!email || typeof email !== "string") {
      return res.status(400).json({ success: false, error: "Email address is required." });
    }

    const cleanEmail = email.trim().toLowerCase();
    
    // Check against dynamically saved server-side owner emails
    const serverEmails = siteStore.ownerEmails || DEFAULT_AUTHORIZED_OWNER_EMAILS;
    const allowedList = Array.from(
      new Set([
        ...serverEmails.map(e => e.trim().toLowerCase()),
        ...(Array.isArray(allowedEmails) ? allowedEmails.map((e: string) => e.trim().toLowerCase()) : []),
        ...DEFAULT_AUTHORIZED_OWNER_EMAILS.map(e => e.trim().toLowerCase())
      ])
    );

    const isAuthorized = allowedList.some((e: string) => e === cleanEmail);
    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        error: `Security Restriction: Email '${cleanEmail}' is not recognized as an authorized owner recovery email address.`
      });
    }

    // Generate 6-digit OTP code
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes validity

    otpStore.set(cleanEmail, { code: otpCode, expiresAt });

    const transporter = createMailTransporter();
    const smtpConfig = getSmtpConfig();
    let emailSent = false;
    let smtpErrorDetails = "";

    if (transporter) {
      const fromAddr = smtpConfig.from || `OG Powers Admin <${smtpConfig.user}>`;
      try {
        await transporter.sendMail({
          from: fromAddr,
          to: cleanEmail,
          subject: "🔒 OG Powers Admin Security Verification Code",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #071a3b; color: #ffffff; padding: 30px; border-radius: 16px; border: 1px solid #f59e0b;">
              <h2 style="color: #fbbf24; margin-top: 0;">OG Powers Admin Portal</h2>
              <p style="font-size: 14px; color: #e2e8f0;">A password reset request was initiated for your administrator account.</p>
              <div style="background: #0f2d5a; padding: 20px; border-radius: 12px; text-align: center; margin: 25px 0;">
                <span style="font-size: 12px; color: #94a3b8; display: block; margin-bottom: 5px; text-transform: uppercase; letter-spacing: 1px;">Your 6-Digit Security OTP Code</span>
                <span style="font-size: 32px; font-weight: bold; color: #fbbf24; letter-spacing: 6px; font-family: monospace;">${otpCode}</span>
              </div>
              <p style="font-size: 12px; color: #94a3b8;">This code will expire in 10 minutes. If you did not request this, please secure your account immediately.</p>
            </div>
          `
        });
        emailSent = true;
      } catch (mailErr: any) {
        console.error("Failed to send SMTP email:", mailErr);
        smtpErrorDetails = mailErr?.message || "SMTP transmission error";
      }
    } else {
      smtpErrorDetails = "SMTP configuration incomplete (missing user or password in .env)";
    }

    // Clean server log
    if (emailSent) {
      console.log(`[SECURITY AUDIT] OTP generated for ${cleanEmail} and dispatched successfully.`);
    } else {
      console.warn(`[SECURITY AUDIT] OTP generated for ${cleanEmail} (Delivery status: ${smtpErrorDetails || 'pending'})`);
    }

    return res.json({
      success: true,
      emailSent,
      smtpStatus: emailSent ? "delivered" : (smtpErrorDetails || "unconfigured"),
      message: emailSent
        ? `A 6-digit security code has been sent to your email (${cleanEmail}). Please check your inbox or spam folder.`
        : `A security verification code was generated for ${cleanEmail}.${smtpErrorDetails ? ` (Notice: ${smtpErrorDetails})` : ''}`
    });

  } catch (err: any) {
    console.error("Error in request-password-reset:", err);
    return res.status(500).json({ success: false, error: "Internal server error." });
  }
});

// 7. Verify OTP Code
app.post("/api/admin/verify-reset-otp", (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, error: "Email and OTP code are required." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const stored = otpStore.get(cleanEmail);

    if (!stored) {
      return res.status(400).json({ success: false, error: "No active verification code found. Please request a new code." });
    }

    if (Date.now() > stored.expiresAt) {
      otpStore.delete(cleanEmail);
      return res.status(400).json({ success: false, error: "Security code has expired. Please request a new code." });
    }

    if (stored.code !== otp.trim()) {
      return res.status(400).json({ success: false, error: "Invalid 6-digit security code. Please check your email inbox." });
    }

    // OTP is valid! Consume it and generate single-use Reset Token
    otpStore.delete(cleanEmail);
    const resetToken = `rt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    resetTokenStore.set(resetToken, {
      email: cleanEmail,
      expiresAt: Date.now() + 15 * 60 * 1000 // 15 mins
    });

    return res.json({
      success: true,
      resetToken,
      message: "Security code verified successfully."
    });

  } catch (err) {
    console.error("Error in verify-reset-otp:", err);
    return res.status(500).json({ success: false, error: "Internal server error." });
  }
});

// 8. Reset Password with Reset Token (Updates server-persisted credentials!)
app.post("/api/admin/reset-password", (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;
    if (!resetToken || !newPassword) {
      return res.status(400).json({ success: false, error: "Reset token and new password are required." });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, error: "New password must be at least 6 characters long." });
    }

    const storedToken = resetTokenStore.get(resetToken);
    if (!storedToken) {
      return res.status(400).json({ success: false, error: "Invalid or expired reset token. Please restart the recovery flow." });
    }

    if (Date.now() > storedToken.expiresAt) {
      resetTokenStore.delete(resetToken);
      return res.status(400).json({ success: false, error: "Reset session expired. Please restart recovery flow." });
    }

    resetTokenStore.delete(resetToken);

    // Persist new password directly in server store
    siteStore.adminCredentials.passwordHash = newPassword;
    persistSiteStore();

    console.log(`[SECURITY AUDIT] Admin password reset completed for email: ${storedToken.email}`);

    return res.json({
      success: true,
      email: storedToken.email,
      message: "Password reset authorized successfully and saved on cloud server."
    });

  } catch (err) {
    console.error("Error in reset-password:", err);
    return res.status(500).json({ success: false, error: "Internal server error." });
  }
});

// Start Express + Vite Dev or Production Server
async function startServer() {
  const distPath = path.join(process.cwd(), "dist");
  const isProduction = process.env.NODE_ENV === "production" || fs.existsSync(path.join(distPath, "index.html"));

  if (!isProduction) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        watch: {
          ignored: [
            '**/data/**',
            '**/data/*',
            '**/data/site_store.json',
            '**/data/db_config.json',
            '**/*.json',
            '**/dist/**',
            '**/.git/**',
            '**/node_modules/**'
          ]
        }
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT} (${isProduction ? "Production Mode" : "Development Mode"})`);
  });
}

startServer();

