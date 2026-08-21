import fs from "fs";
import path from "path";
import { Pool, PoolConfig } from "pg";
import { MongoClient, MongoClientOptions, Db } from "mongodb";

export type DatabaseType = "local" | "postgres" | "sql" | "mongodb";
export type EnvironmentType = "development" | "production";

export interface DatabaseConfig {
  type: DatabaseType;
  environment: EnvironmentType;
  postgresUrl?: string;
  mongodbUri?: string;
  databaseName?: string;
  autoMigrateOnConnect?: boolean;
}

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

export interface SiteStore {
  ownerEmails: string[];
  adminCredentials: { username: string; passwordHash: string };
  smtpConfig?: {
    host?: string;
    port?: number;
    user?: string;
    pass?: string;
    from?: string;
  };
  autoThankYouEmailSettings?: any;
  adminAlertSettings?: any;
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

export class DatabaseManager {
  private config: DatabaseConfig;
  private dataDir: string;
  private storeFile: string;
  private configFile: string;
  
  // PostgreSQL connection
  private pgPool: Pool | null = null;
  
  // MongoDB connection
  private mongoClient: MongoClient | null = null;
  private mongoDb: Db | null = null;

  private isConnected = false;
  private lastStatusMessage = "Initialized local storage.";
  private lastLatencyMs = 0;

  constructor(baseDir = process.cwd()) {
    this.dataDir = path.join(baseDir, "data");
    this.storeFile = path.join(this.dataDir, "site_store.json");
    this.configFile = path.join(this.dataDir, "db_config.json");

    // Initialize configuration from disk or environment
    this.config = this.loadInitialConfig();
  }

  private buildMongoClientOptions(uri: string, relaxedSsl = false): MongoClientOptions {
    const options: MongoClientOptions = {
      connectTimeoutMS: 10000,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      minPoolSize: 0,
      retryWrites: true,
    };

    if (relaxedSsl) {
      options.tls = true;
      options.tlsAllowInvalidCertificates = true;
    }

    return options;
  }

  private readEnvFallback(): Record<string, string> {
    const res: Record<string, string> = {};
    for (const fileName of [".env", ".env.example"]) {
      const p = path.join(process.cwd(), fileName);
      if (fs.existsSync(p)) {
        try {
          const content = fs.readFileSync(p, "utf-8");
          for (const line of content.split("\n")) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith("#")) continue;
            const eqIdx = trimmed.indexOf("=");
            if (eqIdx !== -1) {
              const k = trimmed.slice(0, eqIdx).trim();
              let v = trimmed.slice(eqIdx + 1).trim();
              if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
                v = v.slice(1, -1);
              }
              if (!res[k] && v) res[k] = v;
            }
          }
        } catch (_) {}
      }
    }
    return res;
  }

  private formatMongoError(errMessage: string): string {
    if (errMessage.includes("SSL alert number 80") || errMessage.includes("tlsv1 alert internal error")) {
      return "MongoDB Atlas TLS/IP Whitelist Error (SSL Alert 80): MongoDB Atlas rejected the connection during TLS handshake. Compass works because your computer IP is whitelisted. To allow this cloud application, in MongoDB Atlas go to 'Network Access' -> '+ Add IP Address' -> select 'Allow Access from Anywhere' (0.0.0.0/0).";
    }
    if (errMessage.includes("Server selection timed out") || errMessage.includes("ETIMEDOUT")) {
      return `MongoDB Connection Timeout: Could not reach cluster. Check your network access IP whitelist in Atlas (allow 0.0.0.0/0). (${errMessage})`;
    }
    if (errMessage.includes("Authentication failed") || errMessage.includes("auth failed")) {
      return `MongoDB Authentication Error: Incorrect database username or password in connection string. (${errMessage})`;
    }
    return `MongoDB Connection Error: ${errMessage}`;
  }

  private loadInitialConfig(): DatabaseConfig {
    const fallbackEnv = this.readEnvFallback();
    const defaultMongoUri = "mongodb+srv://praveenkumarbca2018_db_user:UnqcuLpa6apt5woJ@cluster0.rbmoh3l.mongodb.net/";
    const defaultDbName = "ogpowers_db";

    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }
      if (fs.existsSync(this.configFile)) {
        const saved = JSON.parse(fs.readFileSync(this.configFile, "utf-8"));
        const rawType = (saved.type || process.env.DATABASE_TYPE || fallbackEnv.DATABASE_TYPE || "mongodb") as DatabaseType;
        const postgresUrl = saved.postgresUrl || process.env.POSTGRES_URL || process.env.DATABASE_URL || fallbackEnv.POSTGRES_URL || fallbackEnv.DATABASE_URL || "";
        const mongodbUri = saved.mongodbUri || process.env.MONGODB_URI || process.env.MONGO_URL || fallbackEnv.MONGODB_URI || fallbackEnv.MONGO_URL || defaultMongoUri;

        // Fallback to local if connection strings are not present for external DBs
        const finalType: DatabaseType = (rawType === "postgres" || rawType === "sql") && postgresUrl
          ? "postgres"
          : (rawType === "mongodb" || mongodbUri)
          ? "mongodb"
          : "local";

        return {
          type: finalType,
          environment: saved.environment || (process.env.NODE_ENV === "production" ? "production" : "development"),
          postgresUrl,
          mongodbUri,
          databaseName: saved.databaseName || process.env.DB_NAME || fallbackEnv.DB_NAME || defaultDbName,
          autoMigrateOnConnect: saved.autoMigrateOnConnect !== false
        };
      }
    } catch (err) {
      console.warn("Could not read db_config.json:", err);
    }

    // Default configuration from environment variables / fallback
    const rawType = (process.env.DATABASE_TYPE?.toLowerCase() || fallbackEnv.DATABASE_TYPE?.toLowerCase() || "mongodb") as DatabaseType;
    const env = (process.env.NODE_ENV === "production" || process.env.APP_ENV === "production" || fallbackEnv.APP_ENV?.toLowerCase() === "production") ? "production" : "development";
    const pgUrl = process.env.POSTGRES_URL || process.env.DATABASE_URL || fallbackEnv.POSTGRES_URL || fallbackEnv.DATABASE_URL || "";
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URL || fallbackEnv.MONGODB_URI || fallbackEnv.MONGO_URL || defaultMongoUri;

    const finalType: DatabaseType = (rawType === "postgres" || rawType === "sql") && pgUrl
      ? "postgres"
      : (rawType === "mongodb" || mongoUri)
      ? "mongodb"
      : "local";
    
    return {
      type: finalType,
      environment: env,
      postgresUrl: pgUrl,
      mongodbUri: mongoUri,
      databaseName: process.env.DB_NAME || fallbackEnv.DB_NAME || defaultDbName,
      autoMigrateOnConnect: true
    };
  }

  public saveConfig(newConfig: Partial<DatabaseConfig>) {
    this.config = { ...this.config, ...newConfig };
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }
      fs.writeFileSync(this.configFile, JSON.stringify(this.config, null, 2), "utf-8");
    } catch (err) {
      console.error("Error saving db_config.json:", err);
    }
  }

  public getConfig(): DatabaseConfig {
    return { ...this.config };
  }

  /**
   * Connect to the active database based on configuration
   */
  public async initialize(defaultStoreData: SiteStore): Promise<SiteStore> {
    const type = this.config.type;
    console.log(`[DATABASE] Initializing database manager with mode: ${type} (Env: ${this.config.environment})`);

    if (type === "postgres" || type === "sql") {
      try {
        const loaded = await this.connectPostgres(this.config.postgresUrl || "", defaultStoreData);
        if (loaded) {
          return loaded;
        }
      } catch (err: any) {
        console.error("[DATABASE] Failed initializing PostgreSQL, falling back to local store:", err.message);
        this.isConnected = false;
        this.lastStatusMessage = `PostgreSQL Connection Error: ${err.message}. Falling back to local store.`;
      }
    } else if (type === "mongodb") {
      try {
        const loaded = await this.connectMongo(this.config.mongodbUri || "", this.config.databaseName || "ogpowers_db", defaultStoreData);
        if (loaded) {
          return loaded;
        }
      } catch (err: any) {
        console.log(`[DATABASE] Notice: MongoDB connection could not be verified (${err.message}). Defaulting smoothly to persistent local store.`);
        this.isConnected = false;
        this.lastStatusMessage = `MongoDB Offline: ${err.message}. Seamlessly using local persistent store.`;
      }
    }

    // Default: Local JSON store
    this.isConnected = true;
    this.lastStatusMessage = "Active: Local Persistent JSON Storage (Dev Mode).";
    return this.loadLocalStore(defaultStoreData);
  }

  /**
   * Test a PostgreSQL or MongoDB connection string without applying it
   */
  public async testConnection(type: DatabaseType, connectionString: string, databaseName?: string): Promise<{ success: boolean; message: string; latencyMs: number; host?: string }> {
    const start = Date.now();
    if (type === "postgres" || type === "sql") {
      if (!connectionString) {
        return { success: false, message: "PostgreSQL Connection URL is required.", latencyMs: 0 };
      }
      let clientPool: Pool | null = null;
      try {
        const isSsl = connectionString.includes("sslmode=require") || connectionString.includes(".render.com") || connectionString.includes(".neon.tech") || connectionString.includes(".supabase.co") || connectionString.includes("amazonaws.com") || connectionString.includes("azure.com");
        const poolConfig: PoolConfig = {
          connectionString,
          connectionTimeoutMillis: 7000,
          ssl: isSsl ? { rejectUnauthorized: false } : undefined
        };
        clientPool = new Pool(poolConfig);
        const res = await clientPool.query("SELECT NOW() as current_time, version() as version;");
        const latency = Date.now() - start;
        const host = connectionString.split("@")[1]?.split("/")[0] || "PostgreSQL Server";
        await clientPool.end();
        return {
          success: true,
          message: `Successfully connected to PostgreSQL! (Server time: ${res.rows[0]?.current_time})`,
          latencyMs: latency,
          host
        };
      } catch (err: any) {
        if (clientPool) {
          try { await clientPool.end(); } catch (_) {}
        }
        return {
          success: false,
          message: `PostgreSQL connection failed: ${err.message}`,
          latencyMs: Date.now() - start
        };
      }
    } else if (type === "mongodb") {
      if (!connectionString) {
        return { success: false, message: "MongoDB URI is required.", latencyMs: 0 };
      }
      let client: MongoClient | null = null;
      try {
        const opts = this.buildMongoClientOptions(connectionString, false);
        client = new MongoClient(connectionString, opts);
        await client.connect();
        const db = client.db(databaseName || "ogpowers_db");
        await db.command({ ping: 1 });
        const latency = Date.now() - start;
        const host = connectionString.split("@")[1]?.split("/")[0]?.split("?")[0] || "MongoDB Cluster";
        await client.close();
        return {
          success: true,
          message: "Successfully connected to MongoDB Cluster & Pinged Database!",
          latencyMs: latency,
          host
        };
      } catch (err: any) {
        if (client) {
          try { await client.close(); } catch (_) {}
        }
        // Retry with relaxed options
        try {
          const relaxedOpts = this.buildMongoClientOptions(connectionString, true);
          client = new MongoClient(connectionString, relaxedOpts);
          await client.connect();
          const db = client.db(databaseName || "ogpowers_db");
          await db.command({ ping: 1 });
          const latency = Date.now() - start;
          const host = connectionString.split("@")[1]?.split("/")[0]?.split("?")[0] || "MongoDB Cluster";
          await client.close();
          return {
            success: true,
            message: "Successfully connected to MongoDB Cluster with TLS Resilience & Pinged Database!",
            latencyMs: latency,
            host
          };
        } catch (retryErr: any) {
          if (client) {
            try { await client.close(); } catch (_) {}
          }
          return {
            success: false,
            message: this.formatMongoError(retryErr.message || err.message),
            latencyMs: Date.now() - start
          };
        }
      }
    } else {
      return {
        success: true,
        message: "Local filesystem storage is operational.",
        latencyMs: 1,
        host: "Local Container Storage"
      };
    }
  }

  /**
   * Initialize and connect to PostgreSQL
   */
  private async connectPostgres(connectionString: string, fallbackStore: SiteStore): Promise<SiteStore | null> {
    if (!connectionString) {
      throw new Error("PostgreSQL connection string is empty.");
    }
    const start = Date.now();
    const isSsl = connectionString.includes("sslmode=require") || connectionString.includes(".render.com") || connectionString.includes(".neon.tech") || connectionString.includes(".supabase.co") || connectionString.includes("amazonaws.com") || connectionString.includes("azure.com");
    
    // Close existing pool if any
    if (this.pgPool) {
      try { await this.pgPool.end(); } catch (_) {}
    }

    this.pgPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 8000,
      ssl: isSsl ? { rejectUnauthorized: false } : undefined
    });

    // Verify connectivity
    await this.pgPool.query("SELECT NOW();");
    this.lastLatencyMs = Date.now() - start;

    // Create tables if they do not exist
    await this.initPostgresSchema();

    // Load store data from PostgreSQL
    const store = await this.loadPostgresStore(fallbackStore);
    this.isConnected = true;
    this.lastStatusMessage = `Connected to PostgreSQL Production Database. Latency: ${this.lastLatencyMs}ms.`;
    return store;
  }

  /**
   * Setup PostgreSQL Schema & Tables
   */
  private async initPostgresSchema() {
    if (!this.pgPool) return;

    const query = `
      CREATE TABLE IF NOT EXISTS site_store (
        store_key VARCHAR(64) PRIMARY KEY,
        data JSONB NOT NULL,
        last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS customer_requests (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(255),
        phone VARCHAR(64),
        email VARCHAR(255),
        address TEXT,
        status VARCHAR(64),
        data JSONB NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS employees (
        id VARCHAR(64) PRIMARY KEY,
        full_name VARCHAR(255),
        email VARCHAR(255),
        phone VARCHAR(64),
        designation VARCHAR(255),
        department VARCHAR(255),
        status VARCHAR(64),
        data JSONB NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS job_applications (
        id VARCHAR(64) PRIMARY KEY,
        job_id VARCHAR(64),
        candidate_name VARCHAR(255),
        email VARCHAR(255),
        phone VARCHAR(64),
        status VARCHAR(64),
        data JSONB NOT NULL,
        applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS job_postings (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(255),
        department VARCHAR(255),
        location VARCHAR(255),
        status VARCHAR(64),
        data JSONB NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS solar_packages (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(255),
        capacity VARCHAR(64),
        data JSONB NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS gallery_items (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(255),
        category VARCHAR(64),
        data JSONB NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS services (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(255),
        data JSONB NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS testimonials (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(255),
        rating INT,
        data JSONB NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS discount_offers (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(255),
        data JSONB NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS lead_magnets (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(255),
        data JSONB NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS showcase_offers (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(255),
        data JSONB NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    await this.pgPool.query(query);
  }

  /**
   * Load store from PostgreSQL
   */
  private async loadPostgresStore(fallbackStore: SiteStore): Promise<SiteStore> {
    if (!this.pgPool) return fallbackStore;

    const res = await this.pgPool.query("SELECT data, last_updated FROM site_store WHERE store_key = 'master_site_store' LIMIT 1;");
    if (res.rows && res.rows.length > 0 && res.rows[0].data) {
      const data = res.rows[0].data as SiteStore;
      console.log(`[DATABASE] Loaded master store from PostgreSQL (${data.customerRequests?.length || 0} leads, ${data.employees?.length || 0} employees).`);
      return {
        ...fallbackStore,
        ...data,
        companyConfig: {
          ...(fallbackStore.companyConfig || {}),
          ...(data.companyConfig || {}),
          phones: Array.isArray(data.companyConfig?.phones) && data.companyConfig.phones.length > 0
            ? data.companyConfig.phones
            : (fallbackStore.companyConfig?.phones || ["9905355016", "9386001805"])
        }
      };
    }

    // If empty in PostgreSQL, migrate fallback store into PostgreSQL automatically
    console.log("[DATABASE] PostgreSQL store empty. Seeding initial data from local store...");
    await this.persistToPostgres(fallbackStore);
    return fallbackStore;
  }

  /**
   * Connect to MongoDB
   */
  private async connectMongo(uri: string, databaseName: string, fallbackStore: SiteStore): Promise<SiteStore | null> {
    if (!uri || !uri.trim()) {
      throw new Error("MongoDB URI is empty.");
    }
    const cleanUri = uri.trim();
    const start = Date.now();

    if (this.mongoClient) {
      try { await this.mongoClient.close(); } catch (_) {}
    }

    let client: MongoClient | null = null;
    let connected = false;

    // Try standard connection options first
    try {
      const opts = this.buildMongoClientOptions(cleanUri, false);
      client = new MongoClient(cleanUri, opts);
      await client.connect();
      connected = true;
    } catch (firstErr: any) {
      if (client) {
        try { await client.close(); } catch (_) {}
      }
      
      // Retry with relaxed TLS options if needed
      try {
        const relaxedOpts = this.buildMongoClientOptions(cleanUri, true);
        client = new MongoClient(cleanUri, relaxedOpts);
        await client.connect();
        connected = true;
      } catch (secondErr: any) {
        if (client) {
          try { await client.close(); } catch (_) {}
        }
        throw new Error(secondErr.message || firstErr.message || "Connection failed");
      }
    }

    if (!connected || !client) {
      throw new Error("Could not establish MongoDB connection.");
    }

    this.mongoClient = client;
    this.mongoDb = this.mongoClient.db(databaseName || "ogpowers_db");
    await this.mongoDb.command({ ping: 1 });
    this.lastLatencyMs = Date.now() - start;

    // Load store from MongoDB
    const store = await this.loadMongoStore(fallbackStore);
    this.isConnected = true;
    this.lastStatusMessage = `Connected to MongoDB Database '${databaseName}'. Latency: ${this.lastLatencyMs}ms.`;
    return store;
  }

  /**
   * Load store from MongoDB
   */
  private async loadMongoStore(fallbackStore: SiteStore): Promise<SiteStore> {
    if (!this.mongoDb) return fallbackStore;

    const col = this.mongoDb.collection("site_store");
    const doc = await col.findOne({ _id: "master_site_store" as any });
    if (doc && doc.data) {
      const data = doc.data as SiteStore;
      console.log(`[DATABASE] Loaded master store from MongoDB (${data.customerRequests?.length || 0} leads, ${data.employees?.length || 0} employees).`);
      return {
        ...fallbackStore,
        ...data,
        companyConfig: {
          ...(fallbackStore.companyConfig || {}),
          ...(data.companyConfig || {}),
          phones: Array.isArray(data.companyConfig?.phones) && data.companyConfig.phones.length > 0
            ? data.companyConfig.phones
            : (fallbackStore.companyConfig?.phones || ["9905355016", "9386001805"])
        }
      };
    }

    // If empty in MongoDB, seed initial data
    console.log("[DATABASE] MongoDB store empty. Seeding initial data from local store...");
    await this.persistToMongo(fallbackStore);
    return fallbackStore;
  }

  /**
   * Local file store loader
   */
  private loadLocalStore(defaultStore: SiteStore): SiteStore {
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }
      if (fs.existsSync(this.storeFile)) {
        const raw = fs.readFileSync(this.storeFile, "utf-8");
        const parsed = JSON.parse(raw);
        return {
          ...defaultStore,
          ...parsed,
          companyConfig: {
            ...(defaultStore.companyConfig || {}),
            ...(parsed.companyConfig || {}),
            phones: Array.isArray(parsed.companyConfig?.phones) && parsed.companyConfig.phones.length > 0
              ? parsed.companyConfig.phones
              : (defaultStore.companyConfig?.phones || ["9905355016", "9386001805"])
          }
        };
      }
    } catch (err) {
      console.error("[DATABASE] Error reading local site_store.json:", err);
    }
    this.persistToLocal(defaultStore);
    return defaultStore;
  }

  /**
   * Save store to the active database (Postgres, Mongo, or Local)
   */
  public async persistStore(store: SiteStore): Promise<boolean> {
    store.lastUpdated = new Date().toISOString();

    // Always mirror to local file as immediate local cache
    this.persistToLocal(store);

    const type = this.config.type;
    if (type === "postgres" || type === "sql") {
      if (!this.pgPool || !this.isConnected) {
        const pgUrl = this.config.postgresUrl || process.env.POSTGRES_URL || process.env.DATABASE_URL || "";
        if (pgUrl) {
          try {
            await this.connectPostgres(pgUrl, store);
          } catch (connErr: any) {
            console.warn("[DATABASE] PostgreSQL reconnect attempt:", connErr.message);
          }
        }
      }
      if (this.pgPool && this.isConnected) {
        try {
          await this.persistToPostgres(store);
          return true;
        } catch (err: any) {
          console.error("[DATABASE] Error saving to PostgreSQL:", err.message);
          this.lastStatusMessage = `Save error (Postgres): ${err.message}`;
        }
      }
    } else if (type === "mongodb") {
      if (!this.mongoDb || !this.isConnected) {
        const mongoUri = this.config.mongodbUri || process.env.MONGODB_URI || "mongodb+srv://praveenkumarbca2018_db_user:UnqcuLpa6apt5woJ@cluster0.rbmoh3l.mongodb.net/";
        try {
          await this.connectMongo(mongoUri, this.config.databaseName || "ogpowers_db", store);
        } catch (connErr: any) {
          console.warn("[DATABASE] MongoDB reconnect attempt:", connErr.message);
        }
      }
      if (this.mongoDb && this.isConnected) {
        try {
          await this.persistToMongo(store);
          return true;
        } catch (err: any) {
          console.error("[DATABASE] Error saving to MongoDB:", err.message);
          this.lastStatusMessage = `Save error (MongoDB): ${err.message}`;
        }
      }
    }
    return true;
  }

  private persistToLocal(store: SiteStore): boolean {
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }
      fs.writeFileSync(this.storeFile, JSON.stringify(store, null, 2), "utf-8");
      return true;
    } catch (err) {
      console.error("[DATABASE] Error writing local site_store.json:", err);
      return false;
    }
  }

  private async persistToPostgres(store: SiteStore) {
    if (!this.pgPool) return;

    // Upsert into master site_store table
    const upsertMaster = `
      INSERT INTO site_store (store_key, data, last_updated)
      VALUES ('master_site_store', $1, NOW())
      ON CONFLICT (store_key)
      DO UPDATE SET data = $1, last_updated = NOW();
    `;
    await this.pgPool.query(upsertMaster, [JSON.stringify(store)]);

    // Synchronize individual customer requests table
    if (Array.isArray(store.customerRequests)) {
      for (const req of store.customerRequests.slice(0, 50)) {
        if (!req || !req.id) continue;
        const q = `
          INSERT INTO customer_requests (id, name, phone, email, address, status, data, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
          ON CONFLICT (id)
          DO UPDATE SET name = $2, phone = $3, email = $4, address = $5, status = $6, data = $7, updated_at = NOW();
        `;
        await this.pgPool.query(q, [
          req.id,
          req.name || "",
          req.phone || "",
          req.email || "",
          req.address || "",
          req.status || "new",
          JSON.stringify(req)
        ]).catch(() => {});
      }
    }

    // Synchronize employees table
    if (Array.isArray(store.employees)) {
      for (const emp of store.employees) {
        if (!emp || !emp.id) continue;
        const q = `
          INSERT INTO employees (id, full_name, email, phone, designation, department, status, data, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
          ON CONFLICT (id)
          DO UPDATE SET full_name = $2, email = $3, phone = $4, designation = $5, department = $6, status = $7, data = $8, updated_at = NOW();
        `;
        await this.pgPool.query(q, [
          emp.id,
          emp.fullName || emp.name || "",
          emp.email || "",
          emp.phone || "",
          emp.designation || "",
          emp.department || "",
          emp.status || "active",
          JSON.stringify(emp)
        ]).catch(() => {});
      }
    }

    // Synchronize job applications table
    if (Array.isArray(store.jobApplications)) {
      for (const app of store.jobApplications.slice(0, 50)) {
        if (!app || !app.id) continue;
        const q = `
          INSERT INTO job_applications (id, job_id, candidate_name, email, phone, status, data, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
          ON CONFLICT (id)
          DO UPDATE SET job_id = $2, candidate_name = $3, email = $4, phone = $5, status = $6, data = $7, updated_at = NOW();
        `;
        await this.pgPool.query(q, [
          app.id,
          app.jobId || "",
          app.candidateName || "",
          app.email || "",
          app.phone || "",
          app.status || "submitted",
          JSON.stringify(app)
        ]).catch(() => {});
      }
    }

    // Synchronize job postings table
    if (Array.isArray(store.jobPostings)) {
      for (const job of store.jobPostings) {
        if (!job || !job.id) continue;
        const q = `
          INSERT INTO job_postings (id, title, department, location, status, data, created_at)
          VALUES ($1, $2, $3, $4, $5, $6, NOW())
          ON CONFLICT (id)
          DO UPDATE SET title = $2, department = $3, location = $4, status = $5, data = $6;
        `;
        await this.pgPool.query(q, [
          job.id,
          job.title || "",
          job.department || "",
          job.location || "",
          job.isActive ? "active" : "inactive",
          JSON.stringify(job)
        ]).catch(() => {});
      }
    }

    // Synchronize solar packages table
    if (Array.isArray(store.solarPackages)) {
      for (let i = 0; i < store.solarPackages.length; i++) {
        const pkg = store.solarPackages[i];
        if (!pkg) continue;
        const pkgId = `pkg-${i}-${pkg.capacity?.replace(/[^a-zA-Z0-9]/g, "") || i}`;
        const q = `
          INSERT INTO solar_packages (id, name, capacity, data, updated_at)
          VALUES ($1, $2, $3, $4, NOW())
          ON CONFLICT (id)
          DO UPDATE SET name = $2, capacity = $3, data = $4, updated_at = NOW();
        `;
        await this.pgPool.query(q, [pkgId, pkg.name || "", pkg.capacity || "", JSON.stringify(pkg)]).catch(() => {});
      }
    }

    // Synchronize gallery items table
    if (Array.isArray(store.galleryItems)) {
      for (const item of store.galleryItems) {
        if (!item) continue;
        const itemId = String(item.id || `gal-${Date.now()}`);
        const q = `
          INSERT INTO gallery_items (id, title, category, data, updated_at)
          VALUES ($1, $2, $3, $4, NOW())
          ON CONFLICT (id)
          DO UPDATE SET title = $2, category = $3, data = $4, updated_at = NOW();
        `;
        await this.pgPool.query(q, [itemId, item.title || "", item.category || "", JSON.stringify(item)]).catch(() => {});
      }
    }

    // Synchronize testimonials table
    if (Array.isArray(store.testimonials)) {
      for (const t of store.testimonials) {
        if (!t) continue;
        const tId = String(t.id || `rev-${Date.now()}`);
        const q = `
          INSERT INTO testimonials (id, name, rating, data, updated_at)
          VALUES ($1, $2, $3, $4, NOW())
          ON CONFLICT (id)
          DO UPDATE SET name = $2, rating = $3, data = $4, updated_at = NOW();
        `;
        await this.pgPool.query(q, [tId, t.name || "", t.rating || 5, JSON.stringify(t)]).catch(() => {});
      }
    }
  }

  private async persistToMongo(store: SiteStore) {
    if (!this.mongoDb) return;

    // Upsert into master site_store collection
    const col = this.mongoDb.collection("site_store");
    await col.updateOne(
      { _id: "master_site_store" as any },
      { $set: { data: store, lastUpdated: new Date() } },
      { upsert: true }
    );

    // Sync collections for fast native MongoDB querying
    if (Array.isArray(store.customerRequests)) {
      const reqCol = this.mongoDb.collection("customer_requests");
      for (const req of store.customerRequests.slice(0, 50)) {
        if (!req || !req.id) continue;
        await reqCol.updateOne(
          { _id: req.id as any },
          { $set: { ...req, updatedAt: new Date() } },
          { upsert: true }
        ).catch(() => {});
      }
    }

    if (Array.isArray(store.employees)) {
      const empCol = this.mongoDb.collection("employees");
      for (const emp of store.employees) {
        if (!emp || !emp.id) continue;
        await empCol.updateOne(
          { _id: emp.id as any },
          { $set: { ...emp, updatedAt: new Date() } },
          { upsert: true }
        ).catch(() => {});
      }
    }

    if (Array.isArray(store.jobApplications)) {
      const appCol = this.mongoDb.collection("job_applications");
      for (const app of store.jobApplications.slice(0, 50)) {
        if (!app || !app.id) continue;
        await appCol.updateOne(
          { _id: app.id as any },
          { $set: { ...app, updatedAt: new Date() } },
          { upsert: true }
        ).catch(() => {});
      }
    }

    if (Array.isArray(store.jobPostings)) {
      const jobCol = this.mongoDb.collection("job_postings");
      for (const job of store.jobPostings) {
        if (!job || !job.id) continue;
        await jobCol.updateOne(
          { _id: job.id as any },
          { $set: { ...job, updatedAt: new Date() } },
          { upsert: true }
        ).catch(() => {});
      }
    }

    if (Array.isArray(store.testimonials)) {
      const testCol = this.mongoDb.collection("testimonials");
      for (const t of store.testimonials) {
        if (!t) continue;
        const tId = String(t.id || `rev-${Date.now()}`);
        await testCol.updateOne(
          { _id: tId as any },
          { $set: { ...t, updatedAt: new Date() } },
          { upsert: true }
        ).catch(() => {});
      }
    }

    if (Array.isArray(store.solarPackages)) {
      const pkgCol = this.mongoDb.collection("solar_packages");
      for (let i = 0; i < store.solarPackages.length; i++) {
        const pkg = store.solarPackages[i];
        if (!pkg) continue;
        const pkgId = `pkg-${i}`;
        await pkgCol.updateOne(
          { _id: pkgId as any },
          { $set: { ...pkg, updatedAt: new Date() } },
          { upsert: true }
        ).catch(() => {});
      }
    }

    if (Array.isArray(store.galleryItems)) {
      const galCol = this.mongoDb.collection("gallery_items");
      for (const item of store.galleryItems) {
        if (!item) continue;
        const itemId = String(item.id || `gal-${Date.now()}`);
        await galCol.updateOne(
          { _id: itemId as any },
          { $set: { ...item, updatedAt: new Date() } },
          { upsert: true }
        ).catch(() => {});
      }
    }
  }

  /**
   * Migrate all data from current memory/local store into the active database
   */
  public async migrateToActiveDatabase(currentStore: SiteStore): Promise<{ success: boolean; message: string }> {
    const type = this.config.type;
    if (type === "local") {
      this.persistToLocal(currentStore);
      return { success: true, message: "Local JSON data store verified and saved." };
    }

    try {
      if (type === "postgres" || type === "sql") {
        if (!this.pgPool) {
          await this.connectPostgres(this.config.postgresUrl || "", currentStore);
        }
        await this.persistToPostgres(currentStore);
        return {
          success: true,
          message: `Successfully migrated ${currentStore.customerRequests?.length || 0} leads, ${currentStore.employees?.length || 0} employees, and site configurations to PostgreSQL!`
        };
      } else if (type === "mongodb") {
        if (!this.mongoDb) {
          await this.connectMongo(this.config.mongodbUri || "", this.config.databaseName || "ogpowers_db", currentStore);
        }
        await this.persistToMongo(currentStore);
        return {
          success: true,
          message: `Successfully migrated ${currentStore.customerRequests?.length || 0} leads, ${currentStore.employees?.length || 0} employees, and site configurations to MongoDB!`
        };
      }
      return { success: false, message: "Unknown database type." };
    } catch (err: any) {
      return { success: false, message: `Migration error: ${err.message}` };
    }
  }

  /**
   * Get telemetry and connection status
   */
  public getStatus(store: SiteStore): DatabaseStatus {
    const type = this.config.type;
    let host = "Local JSON Cache";
    if (type === "postgres" || type === "sql") {
      host = this.config.postgresUrl?.split("@")[1]?.split("/")[0] || "PostgreSQL Cluster";
    } else if (type === "mongodb") {
      host = this.config.mongodbUri?.split("@")[1]?.split("/")[0]?.split("?")[0] || "MongoDB Cluster";
    }

    return {
      activeType: type,
      environment: this.config.environment,
      connected: this.isConnected,
      message: this.lastStatusMessage,
      host,
      databaseName: this.config.databaseName || "ogpowers_db",
      latencyMs: this.lastLatencyMs,
      stats: {
        customerRequests: store.customerRequests?.length || 0,
        employees: store.employees?.length || 0,
        jobApplications: store.jobApplications?.length || 0,
        jobPostings: store.jobPostings?.length || 0,
        solarPackages: store.solarPackages?.length || 0,
        galleryItems: store.galleryItems?.length || 0,
        testimonials: store.testimonials?.length || 0
      },
      lastSync: store.lastUpdated || new Date().toISOString()
    };
  }
}
