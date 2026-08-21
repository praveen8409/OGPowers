import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Server, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  Zap, 
  ShieldCheck, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Layers, 
  Activity, 
  Copy, 
  Check, 
  Eye, 
  EyeOff, 
  HelpCircle,
  HardDrive,
  Cpu,
  Radio
} from 'lucide-react';
import { useSiteContext } from '../context/SiteContext';
import { DatabaseType, EnvironmentType } from '../types';

export default function AdminDatabaseTab() {
  const {
    dbStatus,
    dbConfig,
    fetchDatabaseStatus,
    testDatabaseConnection,
    configureDatabase,
    migrateToDatabase,
    pullFromDatabase,
    isLiveConnected,
    isServerSynced
  } = useSiteContext();

  // Local state for configuration form
  const [selectedType, setSelectedType] = useState<DatabaseType>('local');
  const [selectedEnv, setSelectedEnv] = useState<EnvironmentType>('development');
  const [postgresUrlInput, setPostgresUrlInput] = useState('');
  const [mongodbUriInput, setMongodbUriInput] = useState('');
  const [dbNameInput, setDbNameInput] = useState('ogpowers_db');
  const [autoMigrate, setAutoMigrate] = useState(true);

  // Security masking
  const [showPostgresSecret, setShowPostgresSecret] = useState(false);
  const [showMongoSecret, setShowMongoSecret] = useState(false);

  // Action states
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; latencyMs?: number; host?: string } | null>(null);
  
  const [isSwitching, setIsSwitching] = useState(false);
  const [switchFeedback, setSwitchFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const [isMigrating, setIsMigrating] = useState(false);
  const [migrateFeedback, setMigrateFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const [isPulling, setIsPulling] = useState(false);
  const [pullFeedback, setPullFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const [copiedKey, setCopiedKey] = useState('');

  // Sync initial values from context
  useEffect(() => {
    fetchDatabaseStatus();
  }, []);

  useEffect(() => {
    if (dbConfig) {
      setSelectedType(dbConfig.type || 'local');
      setSelectedEnv(dbConfig.environment || (dbConfig.type === 'local' ? 'development' : 'production'));
      if (dbConfig.databaseName) {
        setDbNameInput(dbConfig.databaseName);
      }
    }
  }, [dbConfig]);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2500);
  };

  const handleTestCurrent = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const connStr = selectedType === 'postgres' ? postgresUrlInput : selectedType === 'mongodb' ? mongodbUriInput : '';
      const res = await testDatabaseConnection(selectedType, connStr, dbNameInput);
      setTestResult(res);
    } catch (err: any) {
      setTestResult({ success: false, message: err.message || 'Connection test failed', latencyMs: 0 });
    } finally {
      setIsTesting(false);
    }
  };

  const handleApplyConfiguration = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSwitching(true);
    setSwitchFeedback(null);
    setTestResult(null);

    try {
      const res = await configureDatabase({
        type: selectedType,
        environment: selectedEnv,
        postgresUrl: postgresUrlInput ? postgresUrlInput.trim() : undefined,
        mongodbUri: mongodbUriInput ? mongodbUriInput.trim() : undefined,
        databaseName: dbNameInput.trim(),
        autoMigrateOnConnect: autoMigrate
      });

      setSwitchFeedback({
        success: res.success,
        message: res.message
      });
      await fetchDatabaseStatus();
    } catch (err: any) {
      setSwitchFeedback({
        success: false,
        message: err.message || 'Failed to update database configuration'
      });
    } finally {
      setIsSwitching(false);
    }
  };

  const handleMigrate = async () => {
    if (!confirm('This will write all current site records (leads, applications, employees, packages) into the active database. Proceed?')) {
      return;
    }
    setIsMigrating(true);
    setMigrateFeedback(null);
    try {
      const res = await migrateToDatabase();
      setMigrateFeedback(res);
    } catch (err: any) {
      setMigrateFeedback({ success: false, message: err.message || 'Migration failed' });
    } finally {
      setIsMigrating(false);
    }
  };

  const handlePull = async () => {
    setIsPulling(true);
    setPullFeedback(null);
    try {
      const res = await pullFromDatabase();
      setPullFeedback(res);
    } catch (err: any) {
      setPullFeedback({ success: false, message: err.message || 'Pull failed' });
    } finally {
      setIsPulling(false);
    }
  };

  const activeType = dbStatus?.activeType || 'local';
  const activeEnv = dbStatus?.environment || 'development';
  const isConnected = dbStatus?.connected ?? true;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-navy-900 via-navy-900/90 to-slate-900 border border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-slate-100">
                  External Database & Production Switcher
                </h2>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  activeEnv === 'production' 
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}>
                  {activeEnv}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Switch seamlessly between Local Dev Store and External Production Databases (PostgreSQL / MongoDB) with zero site refresh.
              </p>
            </div>
          </div>

          <button
            onClick={() => fetchDatabaseStatus()}
            className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Status</span>
          </button>
        </div>

        {/* Live Status Cards Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
          <div className="bg-navy-950/60 border border-white/5 rounded-xl p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Active Engine</div>
            <div className="text-sm font-bold text-slate-100 mt-1 flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {activeType === 'postgres' ? 'PostgreSQL (SQL)' : activeType === 'mongodb' ? 'MongoDB (NoSQL)' : 'Local File Store'}
              </span>
            </div>
          </div>

          <div className="bg-navy-950/60 border border-white/5 rounded-xl p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Connection State</div>
            <div className="text-sm font-bold mt-1 flex items-center gap-1.5">
              {isConnected ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Connected Active</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-amber-400">Fallback Local</span>
                </>
              )}
            </div>
          </div>

          <div className="bg-navy-950/60 border border-white/5 rounded-xl p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Latency / Response</div>
            <div className="text-sm font-bold text-slate-100 mt-1 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span>{dbStatus?.latencyMs !== undefined ? `${dbStatus.latencyMs} ms` : '< 1 ms (Local)'}</span>
            </div>
          </div>

          <div className="bg-navy-950/60 border border-white/5 rounded-xl p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Real-Time Sync</div>
            <div className="text-sm font-bold text-slate-100 mt-1 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="text-emerald-300">Live SSE Stream</span>
            </div>
          </div>
        </div>
      </div>

      {/* Switch Feedback Toast */}
      {switchFeedback && (
        <div className={`p-4 rounded-xl border flex items-start gap-3 ${
          switchFeedback.success
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
            : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
        }`}>
          {switchFeedback.success ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
          )}
          <div className="text-xs">
            <div className="font-bold">{switchFeedback.success ? 'Database Switched Successfully' : 'Notice'}</div>
            <p className="mt-0.5">{switchFeedback.message}</p>
          </div>
        </div>
      )}

      {/* Database Selection & Setup Form */}
      <form onSubmit={handleApplyConfiguration} className="bg-navy-900/70 border border-white/10 rounded-2xl p-5 sm:p-6 space-y-6">
        <div>
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Server className="w-4 h-4 text-amber-400" />
            <span>Select Target Database Engine</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Choose which database backend will process all modifications, additions, and deletions in real-time.
          </p>
        </div>

        {/* 3 Engine Cards Selector */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* 1. Local Store Card */}
          <div
            onClick={() => {
              setSelectedType('local');
              setSelectedEnv('development');
            }}
            className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
              selectedType === 'local'
                ? 'bg-amber-500/10 border-amber-500 text-slate-100 ring-1 ring-amber-500'
                : 'bg-navy-950/40 border-white/10 text-slate-300 hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="font-bold text-sm text-slate-100 flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-amber-400" />
                <span>Local File Store</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-semibold uppercase">
                Dev Default
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Fast local JSON file store (<code className="text-amber-300 text-[11px]">data/site_store.json</code>). Zero setup needed.
            </p>
            {activeType === 'local' && (
              <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-amber-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Currently Active</span>
              </div>
            )}
          </div>

          {/* 2. PostgreSQL Card */}
          <div
            onClick={() => {
              setSelectedType('postgres');
              setSelectedEnv('production');
            }}
            className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
              selectedType === 'postgres'
                ? 'bg-cyan-500/10 border-cyan-500 text-slate-100 ring-1 ring-cyan-500'
                : 'bg-navy-950/40 border-white/10 text-slate-300 hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="font-bold text-sm text-slate-100 flex items-center gap-2">
                <Database className="w-4 h-4 text-cyan-400" />
                <span>PostgreSQL (SQL)</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-semibold uppercase">
                Prod SQL
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Relational SQL database. Supports Supabase, Neon, Cloud SQL, AWS RDS, or local Postgres.
            </p>
            {activeType === 'postgres' && (
              <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-cyan-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Currently Active</span>
              </div>
            )}
          </div>

          {/* 3. MongoDB Card */}
          <div
            onClick={() => {
              setSelectedType('mongodb');
              setSelectedEnv('production');
            }}
            className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
              selectedType === 'mongodb'
                ? 'bg-emerald-500/10 border-emerald-500 text-slate-100 ring-1 ring-emerald-500'
                : 'bg-navy-950/40 border-white/10 text-slate-300 hover:border-white/20'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="font-bold text-sm text-slate-100 flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                <span>MongoDB (NoSQL)</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold uppercase">
                Prod NoSQL
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Document store. Supports MongoDB Atlas, Cosmos DB, AWS DocumentDB, or self-hosted Mongo.
            </p>
            {activeType === 'mongodb' && (
              <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Currently Active</span>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Connection Inputs */}
        {selectedType === 'postgres' && (
          <div className="space-y-4 pt-2 border-t border-white/10">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                PostgreSQL Connection URL (Production)
              </label>
              <div className="relative">
                <input
                  type={showPostgresSecret ? "text" : "password"}
                  value={postgresUrlInput}
                  onChange={(e) => setPostgresUrlInput(e.target.value)}
                  placeholder="postgresql://username:password@hostname:5432/ogpowers_db?sslmode=require"
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 pr-20 text-xs font-mono text-slate-100 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPostgresSecret(!showPostgresSecret)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-xs flex items-center gap-1 cursor-pointer"
                >
                  {showPostgresSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showPostgresSecret ? 'Hide' : 'Show'}</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Supports Standard PostgreSQL, Supabase, Neon, Cloud SQL, or AWS RDS.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <span className="text-[11px] text-slate-400 self-center">Templates:</span>
              <button
                type="button"
                onClick={() => setPostgresUrlInput('postgresql://postgres:postgres@localhost:5432/ogpowers_db')}
                className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-slate-300 text-[10px] font-mono border border-white/10"
              >
                Localhost Postgres
              </button>
              <button
                type="button"
                onClick={() => setPostgresUrlInput('postgresql://postgres.xxx:password@aws-0-ap-south-1.pooler.supabase.com:6543/postgres')}
                className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-slate-300 text-[10px] font-mono border border-white/10"
              >
                Supabase / Neon
              </button>
            </div>
          </div>
        )}

        {selectedType === 'mongodb' && (
          <div className="space-y-4 pt-2 border-t border-white/10">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                MongoDB Connection URI (Production)
              </label>
              <div className="relative">
                <input
                  type={showMongoSecret ? "text" : "password"}
                  value={mongodbUriInput}
                  onChange={(e) => setMongodbUriInput(e.target.value)}
                  placeholder="mongodb+srv://admin:password@cluster0.mongodb.net/ogpowers_db?retryWrites=true&w=majority"
                  className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2.5 pr-20 text-xs font-mono text-slate-100 focus:outline-none focus:border-emerald-400"
                />
                <button
                  type="button"
                  onClick={() => setShowMongoSecret(!showMongoSecret)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-xs flex items-center gap-1 cursor-pointer"
                >
                  {showMongoSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showMongoSecret ? 'Hide' : 'Show'}</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Supports MongoDB Atlas Cloud, Azure Cosmos DB for MongoDB, or self-hosted MongoDB instances.
              </p>
            </div>

            {/* MongoDB Atlas Cloud Whitelist Help Notice */}
            <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-3.5 text-xs text-emerald-200/90 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5 text-emerald-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Connected in Compass but failing here? (Atlas IP Access List)</span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-300">
                MongoDB Compass connects because your local computer's IP is already allowed. To allow this cloud application, you must add <strong className="text-amber-300 font-mono">0.0.0.0/0</strong> (Allow access from anywhere) in MongoDB Atlas:
              </p>
              <ol className="list-decimal list-inside text-[11px] space-y-0.5 text-slate-300 pl-1">
                <li>Log in to <a href="https://cloud.mongodb.com" target="_blank" rel="noopener noreferrer" className="text-emerald-400 underline font-semibold">MongoDB Atlas</a> and select your project.</li>
                <li>Under <strong>Security</strong> in the left sidebar, click <strong>Network Access</strong>.</li>
                <li>Click <strong>+ Add IP Address</strong>, then choose <strong>Allow Access from Anywhere (0.0.0.0/0)</strong>.</li>
                <li>Click <strong>Confirm</strong> (applies in ~10 seconds) and then click <em>Test Connection</em> below!</li>
              </ol>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <span className="text-[11px] text-slate-400 self-center">Templates:</span>
              <button
                type="button"
                onClick={() => setMongodbUriInput('mongodb://localhost:27017/ogpowers_db')}
                className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-slate-300 text-[10px] font-mono border border-white/10"
              >
                Localhost Mongo
              </button>
              <button
                type="button"
                onClick={() => setMongodbUriInput('mongodb+srv://ogadmin:password@cluster0.mongodb.net/ogpowers_db?retryWrites=true&w=majority')}
                className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-slate-300 text-[10px] font-mono border border-white/10"
              >
                MongoDB Atlas
              </button>
            </div>
          </div>
        )}

        {/* Database & Environment Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Database Name
            </label>
            <input
              type="text"
              value={dbNameInput}
              onChange={(e) => setDbNameInput(e.target.value)}
              placeholder="ogpowers_db"
              className="w-full bg-navy-950 border border-white/15 rounded-xl px-4 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Environment Mode
            </label>
            <select
              value={selectedEnv}
              onChange={(e) => setSelectedEnv(e.target.value as EnvironmentType)}
              className="w-full bg-navy-950 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
            >
              <option value="development">Development Mode</option>
              <option value="production">Production Mode (Live Cloud)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="autoMigrateCheck"
            checked={autoMigrate}
            onChange={(e) => setAutoMigrate(e.target.checked)}
            className="w-4 h-4 rounded text-amber-500 bg-navy-950 border-white/20 focus:ring-amber-400"
          />
          <label htmlFor="autoMigrateCheck" className="text-xs text-slate-300 cursor-pointer">
            Automatically migrate and copy existing site records to new database upon switching
          </label>
        </div>

        {/* Test Result Feedback Box */}
        {testResult && (
          <div className={`p-3.5 rounded-xl border flex items-center justify-between text-xs ${
            testResult.success 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}>
            <div className="flex items-center gap-2">
              {testResult.success ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertTriangle className="w-4 h-4 text-red-400" />}
              <span>{testResult.message}</span>
            </div>
            {testResult.latencyMs !== undefined && (
              <span className="font-mono text-[11px] font-bold">Latency: {testResult.latencyMs}ms</span>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {selectedType !== 'local' && (
            <button
              type="button"
              onClick={handleTestCurrent}
              disabled={isTesting}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/15 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Zap className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : 'text-amber-400'}`} />
              <span>{isTesting ? 'Testing Connection...' : 'Test Connection'}</span>
            </button>
          )}

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="submit"
              disabled={isSwitching}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-glow-sun transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isSwitching ? 'Activating Database...' : 'Activate & Switch Database'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Synchronization & Data Migration Operations */}
      <div className="bg-navy-900/70 border border-white/10 rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Data Synchronization & Backup Operations</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Manual tools to push dev snapshot into external database or pull fresh records directly from the database server.
          </p>
        </div>

        {/* Current Database Statistics */}
        <div className="bg-navy-950/60 border border-white/5 rounded-xl p-4">
          <div className="text-xs font-semibold text-slate-300 mb-3">Live Synced Record Totals:</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-white/5 rounded-lg p-2.5">
              <span className="text-slate-400 block text-[10px]">Customer Inquiries:</span>
              <span className="text-base font-bold text-amber-400">{dbStatus?.stats?.customerRequests ?? 0}</span>
            </div>
            <div className="bg-white/5 rounded-lg p-2.5">
              <span className="text-slate-400 block text-[10px]">Employees:</span>
              <span className="text-base font-bold text-cyan-400">{dbStatus?.stats?.employees ?? 0}</span>
            </div>
            <div className="bg-white/5 rounded-lg p-2.5">
              <span className="text-slate-400 block text-[10px]">Job Applications:</span>
              <span className="text-base font-bold text-emerald-400">{dbStatus?.stats?.jobApplications ?? 0}</span>
            </div>
            <div className="bg-white/5 rounded-lg p-2.5">
              <span className="text-slate-400 block text-[10px]">Solar Packages:</span>
              <span className="text-base font-bold text-purple-400">{dbStatus?.stats?.solarPackages ?? 0}</span>
            </div>
          </div>
        </div>

        {migrateFeedback && (
          <div className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
            migrateFeedback.success ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}>
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{migrateFeedback.message}</span>
          </div>
        )}

        {pullFeedback && (
          <div className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
            pullFeedback.success ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}>
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{pullFeedback.message}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={handleMigrate}
            disabled={isMigrating || activeType === 'local'}
            className="px-4 py-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-40"
          >
            <ArrowUpRight className={`w-4 h-4 ${isMigrating ? 'animate-spin' : ''}`} />
            <span>{isMigrating ? 'Exporting to Database...' : 'Push All Records to Active DB'}</span>
          </button>

          <button
            type="button"
            onClick={handlePull}
            disabled={isPulling}
            className="px-4 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-40"
          >
            <ArrowDownLeft className={`w-4 h-4 ${isPulling ? 'animate-spin' : ''}`} />
            <span>{isPulling ? 'Pulling from Database...' : 'Pull Fresh Snapshot from DB'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
