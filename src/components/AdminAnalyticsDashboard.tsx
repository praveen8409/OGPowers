import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, 
  PieChart, Pie, Cell, Tooltip, Legend, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { 
  TrendingUp, Users, Calendar, ArrowUpRight, 
  Clock, Sparkles, Download, RefreshCw, Zap, Building2, 
  MapPin, Layers, Activity, PhoneCall, CheckCircle2,
  FileSpreadsheet, FileJson, SunMedium, Flame, Percent, Check
} from 'lucide-react';
import { CustomerRequest, CompanyConfig } from '../types';

interface AdminAnalyticsDashboardProps {
  customerRequests: CustomerRequest[];
  companyConfig: CompanyConfig;
  onNavigateToLeads?: (statusFilter?: string) => void;
}

// Color Palette for Charts matching dark luxury theme
const COLORS = {
  amber: '#f59e0b',
  blue: '#3b82f6',
  emerald: '#10b981',
  purple: '#8b5cf6',
  cyan: '#06b6d4',
  rose: '#f43f5e',
  indigo: '#6366f1',
  slate: '#64748b',
  orange: '#f97316'
};

const PIE_COLORS = [
  '#f59e0b', // Amber
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#8b5cf6', // Purple
  '#06b6d4', // Cyan
  '#f43f5e', // Rose
  '#f97316'  // Orange
];

export default function AdminAnalyticsDashboard({
  customerRequests,
  companyConfig,
  onNavigateToLeads
}: AdminAnalyticsDashboardProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '14d' | '30d' | '90d' | 'all'>('30d');
  const [granularity, setGranularity] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [activeMetricTab, setActiveMetricTab] = useState<'overview' | 'sources' | 'capacities' | 'geography'>('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Helper to extract kW number from capacity string (e.g., "3 kW Rooftop Solar", "25 kW Chakki Atta Mill")
  const parseCapacityKw = (capacityStr?: string): number => {
    if (!capacityStr) return 3; // Default typical residential
    const match = capacityStr.match(/(\d+(\.\d+)?)\s*kW/i);
    if (match && match[1]) {
      return parseFloat(match[1]);
    }
    if (capacityStr.toLowerCase().includes('atta') || capacityStr.toLowerCase().includes('mill')) {
      return 25;
    }
    return 3;
  };

  // Filter requests based on timeRange
  const filteredRequests = useMemo(() => {
    if (timeRange === 'all') return customerRequests;

    const now = new Date().getTime();
    const days = timeRange === '7d' ? 7 : timeRange === '14d' ? 14 : timeRange === '30d' ? 30 : 90;
    const cutoff = now - days * 24 * 60 * 60 * 1000;

    return customerRequests.filter(req => {
      const createdTime = new Date(req.createdAt).getTime();
      return isNaN(createdTime) || createdTime >= cutoff;
    });
  }, [customerRequests, timeRange]);

  // KPI Calculations
  const stats = useMemo(() => {
    const total = filteredRequests.length;
    const newLeads = filteredRequests.filter(r => r.status === 'new').length;
    const contacted = filteredRequests.filter(r => r.status === 'contacted').length;
    const siteVisits = filteredRequests.filter(r => r.status === 'site_visit_scheduled').length;
    const quotesSent = filteredRequests.filter(r => r.status === 'quote_sent').length;
    const completed = filteredRequests.filter(r => r.status === 'completed').length;
    const cancelled = filteredRequests.filter(r => r.status === 'cancelled').length;

    // Conversion rate: (completed / total) * 100
    const conversionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    // Pipeline engagement rate: ((contacted + siteVisits + quotesSent + completed) / total) * 100
    const engagementRate = total > 0 ? Math.round(((total - newLeads - cancelled) / total) * 100) : 0;

    // Estimated Solar Capacity Pipeline (in kW)
    const totalKwDemand = filteredRequests.reduce((acc, r) => acc + parseCapacityKw(r.capacity), 0);

    // Estimated Value Pipeline (approx ₹60,000 per kW on average for turn-key solar installations)
    const totalEstimatedValueLakhs = Math.round((totalKwDemand * 60000) / 100000);

    // Email capture rate
    const withEmail = filteredRequests.filter(r => Boolean(r.email)).length;
    const emailCaptureRate = total > 0 ? Math.round((withEmail / total) * 100) : 0;

    return {
      total,
      newLeads,
      contacted,
      siteVisits,
      quotesSent,
      completed,
      cancelled,
      conversionRate,
      engagementRate,
      totalKwDemand,
      totalEstimatedValueLakhs,
      emailCaptureRate,
      withEmail
    };
  }, [filteredRequests]);

  // 1. Time Series Chart Data (Trend over Time)
  const timeSeriesData = useMemo(() => {
    // Generate dates based on selected range
    const daysCount = timeRange === '7d' ? 7 : timeRange === '14d' ? 14 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 60;
    const dateMap = new Map<string, {
      date: string;
      label: string;
      inquiries: number;
      siteVisits: number;
      quotesSent: number;
      completed: number;
      totalKw: number;
    }>();

    const now = new Date();

    // Populate all buckets to ensure continuous chart line
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
      
      dateMap.set(dateKey, {
        date: dateKey,
        label,
        inquiries: 0,
        siteVisits: 0,
        quotesSent: 0,
        completed: 0,
        totalKw: 0
      });
    }

    // Tally actual customer requests
    filteredRequests.forEach(req => {
      const reqDate = req.createdAt ? req.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10);
      let bucket = dateMap.get(reqDate);

      if (!bucket) {
        // If outside the generated window (e.g. for 'all' time), create the entry
        const d = new Date(req.createdAt);
        const label = isNaN(d.getTime()) ? reqDate : d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
        bucket = {
          date: reqDate,
          label,
          inquiries: 0,
          siteVisits: 0,
          quotesSent: 0,
          completed: 0,
          totalKw: 0
        };
        dateMap.set(reqDate, bucket);
      }

      bucket.inquiries += 1;
      if (req.status === 'site_visit_scheduled') bucket.siteVisits += 1;
      if (req.status === 'quote_sent') bucket.quotesSent += 1;
      if (req.status === 'completed') bucket.completed += 1;
      bucket.totalKw += parseCapacityKw(req.capacity);
    });

    const rawArray = Array.from(dateMap.values()).sort((a, b) => a.date.localeCompare(b.date));

    // If weekly or monthly granularity is selected, aggregate entries
    if (granularity === 'weekly') {
      const weeklyMap = new Map<string, typeof rawArray[0]>();
      rawArray.forEach((item, index) => {
        const weekNum = Math.floor(index / 7);
        const weekKey = `W${weekNum + 1} (${item.label})`;
        if (!weeklyMap.has(weekKey)) {
          weeklyMap.set(weekKey, { ...item, label: weekKey });
        } else {
          const w = weeklyMap.get(weekKey)!;
          w.inquiries += item.inquiries;
          w.siteVisits += item.siteVisits;
          w.quotesSent += item.quotesSent;
          w.completed += item.completed;
          w.totalKw += item.totalKw;
        }
      });
      return Array.from(weeklyMap.values());
    }

    return rawArray;
  }, [filteredRequests, timeRange, granularity]);

  // 2. Acquisition Channel / Source Breakdown (Pie & Donut Chart Data)
  const sourceBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};

    filteredRequests.forEach(req => {
      let src = req.source || 'Website Contact Form';
      // Normalize source names
      if (src.includes('Calculator') || src.includes('Bill')) src = 'Solar Calculator';
      else if (src.includes('Site Visit') || src.includes('Inspection')) src = 'Site Visit Modal';
      else if (src.includes('Magnet') || src.includes('Downloaded')) src = 'Lead Magnet Guide';
      else if (src.includes('Special Offer') || src.includes('Showcase') || src.includes('Banner')) src = 'Special Offers';
      else if (src.includes('Manual') || src.includes('Admin')) src = 'Direct Admin Entry';
      else if (src.includes('Contact')) src = 'Direct Contact Form';

      counts[src] = (counts[src] || 0) + 1;
    });

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      percentage: filteredRequests.length > 0 ? Math.round((value / filteredRequests.length) * 100) : 0
    })).sort((a, b) => b.value - a.value);
  }, [filteredRequests]);

  // 3. Solar System Capacity Demand (Bar Chart Data)
  const capacityBreakdown = useMemo(() => {
    const bins = [
      { name: '1-2 kW Home', range: '1-2 kW', count: 0, totalKw: 0, description: 'Entry-Level Rooftop' },
      { name: '3 kW Subsidy', range: '3 kW', count: 0, totalKw: 0, description: 'Max PM Surya Ghar' },
      { name: '4-5 kW Medium', range: '4-5 kW', count: 0, totalKw: 0, description: 'Double Floor Home' },
      { name: '6-10 kW Large', range: '6-10 kW', count: 0, totalKw: 0, description: 'Commercial / Villa' },
      { name: '15-25+ kW Mill', range: '15-50 kW', count: 0, totalKw: 0, description: 'Chakki Atta Mill / Ind.' }
    ];

    filteredRequests.forEach(req => {
      const kw = parseCapacityKw(req.capacity);
      if (kw <= 2) {
        bins[0].count++;
        bins[0].totalKw += kw;
      } else if (kw === 3) {
        bins[1].count++;
        bins[1].totalKw += kw;
      } else if (kw <= 5) {
        bins[2].count++;
        bins[2].totalKw += kw;
      } else if (kw <= 10) {
        bins[3].count++;
        bins[3].totalKw += kw;
      } else {
        bins[4].count++;
        bins[4].totalKw += kw;
      }
    });

    return bins;
  }, [filteredRequests]);

  // 4. District / Geographic Distribution
  const geoBreakdown = useMemo(() => {
    const cityCounts: Record<string, number> = {};

    filteredRequests.forEach(req => {
      const addr = (req.address || '').toLowerCase();
      let city = 'Other Bihar / Jharkhand';

      if (addr.includes('gaya') || addr.includes('bodhgaya') || addr.includes('khiryawan') || addr.includes('tekari') || addr.includes('sherghati')) {
        city = 'Gaya & Bodhgaya';
      } else if (addr.includes('patna') || addr.includes('danapur') || addr.includes('kankarbagh') || addr.includes('bailey')) {
        city = 'Patna Urban & Rural';
      } else if (addr.includes('dhanbad') || addr.includes('bokaro') || addr.includes('jharia')) {
        city = 'Dhanbad & Bokaro (JH)';
      } else if (addr.includes('ranchi') || addr.includes('hatia') || addr.includes('kokar')) {
        city = 'Ranchi (JH)';
      } else if (addr.includes('muzaffarpur') || addr.includes('hajipur') || addr.includes('vaishali')) {
        city = 'Muzaffarpur & Hajipur';
      } else if (addr.includes('nawada') || addr.includes('warisaliganj') || addr.includes('hisua')) {
        city = 'Nawada District';
      } else if (addr.includes('aurangabad') || addr.includes('daudnagar')) {
        city = 'Aurangabad (Bihar)';
      } else if (addr.includes('jehanabad') || addr.includes('makhdumpur')) {
        city = 'Jehanabad';
      } else if (addr.includes('nalanda') || addr.includes('bihar sharif') || addr.includes('rajgir')) {
        city = 'Nalanda & Rajgir';
      }

      cityCounts[city] = (cityCounts[city] || 0) + 1;
    });

    return Object.entries(cityCounts)
      .map(([district, inquiries]) => ({
        district,
        inquiries,
        percentage: filteredRequests.length > 0 ? Math.round((inquiries / filteredRequests.length) * 100) : 0
      }))
      .sort((a, b) => b.inquiries - a.inquiries);
  }, [filteredRequests]);

  // 5. Lead Status Pipeline Funnel Data
  const funnelData = useMemo(() => {
    const total = filteredRequests.length || 1;
    return [
      { step: '1. Inquiries Received', count: stats.total, pct: 100, color: COLORS.blue },
      { step: '2. Contacted & Verified', count: stats.contacted + stats.siteVisits + stats.quotesSent + stats.completed, pct: Math.round(((stats.contacted + stats.siteVisits + stats.quotesSent + stats.completed) / total) * 100), color: COLORS.indigo },
      { step: '3. Site Visit Scheduled', count: stats.siteVisits + stats.quotesSent + stats.completed, pct: Math.round(((stats.siteVisits + stats.quotesSent + stats.completed) / total) * 100), color: COLORS.purple },
      { step: '4. Quotation Dispatched', count: stats.quotesSent + stats.completed, pct: Math.round(((stats.quotesSent + stats.completed) / total) * 100), color: COLORS.amber },
      { step: '5. Installation Completed', count: stats.completed, pct: Math.round((stats.completed / total) * 100), color: COLORS.emerald }
    ];
  }, [filteredRequests, stats]);

  // Custom Chart Tooltip Component
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#040d1f] border border-amber-400/40 rounded-xl p-3 shadow-2xl text-xs space-y-1.5 backdrop-blur-md">
          <p className="font-bold text-amber-300 border-b border-white/10 pb-1 font-mono">
            {label}
          </p>
          {payload.map((entry: any, index: number) => (
            <div key={`tooltip-${index}`} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                {entry.name}:
              </span>
              <span className="font-bold font-mono text-slate-100">
                {entry.value}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  // Export Analytics Summary
  const exportAnalyticsReport = (format: 'json' | 'csv') => {
    const summary = {
      generatedAt: new Date().toISOString(),
      company: companyConfig.legalName,
      timeRangeSelected: timeRange,
      totalInquiries: stats.total,
      newUnaddressed: stats.newLeads,
      siteVisitsScheduled: stats.siteVisits,
      quotesSent: stats.quotesSent,
      completedInstallations: stats.completed,
      conversionRatePercentage: stats.conversionRate,
      totalEstimatedKwDemand: stats.totalKwDemand,
      totalEstimatedPipelineLakhs: stats.totalEstimatedValueLakhs,
      acquisitionChannels: sourceBreakdown,
      geographicBreakdown: geoBreakdown,
      capacityBreakdown: capacityBreakdown
    };

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `og_powers_analytics_report_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      let csv = `OG Powers Solar - Real-Time Inquiries Analytics Report\n`;
      csv += `Generated,${summary.generatedAt}\n`;
      csv += `Time Range,${summary.timeRangeSelected}\n`;
      csv += `Total Inquiries,${summary.totalInquiries}\n`;
      csv += `Site Visits Scheduled,${summary.siteVisitsScheduled}\n`;
      csv += `Quotations Sent,${summary.quotesSent}\n`;
      csv += `Completed Installations,${summary.completedInstallations}\n`;
      csv += `Conversion Rate,${summary.conversionRatePercentage}%\n`;
      csv += `Total kW Demand,${summary.totalEstimatedKwDemand} kW\n`;
      csv += `Est. Pipeline Value,₹${summary.totalEstimatedPipelineLakhs} Lakhs\n\n`;

      csv += `Channel / Source,Inquiries,Percentage\n`;
      sourceBreakdown.forEach(s => {
        csv += `"${s.name}",${s.value},${s.percentage}%\n`;
      });

      csv += `\nDistrict / Region,Inquiries,Percentage\n`;
      geoBreakdown.forEach(g => {
        csv += `"${g.district}",${g.inquiries},${g.percentage}%\n`;
      });

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `og_powers_analytics_summary_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      
      {/* 1. TOP CONTROL BAR & REAL-TIME STATUS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-[#06183a] via-[#09224f] to-[#04122e] border border-amber-400/30 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0 shadow-glow-sun">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-display font-extrabold text-slate-100 flex items-center gap-2">
                Real-Time Leads & Inquiries Analytics
                <Sparkles className="w-4 h-4 text-amber-400" />
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                LIVE RECHARTS ENGINE
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Live interactive tracking of solar consultations, site visits, and system capacity demand across Bihar & Jharkhand.
            </p>
          </div>
        </div>

        {/* Filter Controls & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Time Range Selector */}
          <div className="flex items-center bg-navy-950/90 border border-white/15 rounded-xl p-1 text-xs">
            {(['7d', '14d', '30d', '90d', 'all'] as const).map(range => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                  timeRange === range
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {range === '7d' ? '7 Days' : range === '14d' ? '14 Days' : range === '30d' ? '30 Days' : range === '90d' ? '90 Days' : 'All Time'}
              </button>
            ))}
          </div>

          {/* Granularity Toggle */}
          <div className="flex items-center bg-navy-950/90 border border-white/15 rounded-xl p-1 text-xs">
            {(['daily', 'weekly'] as const).map(g => (
              <button
                key={g}
                onClick={() => setGranularity(g)}
                className={`px-2 py-1 rounded-lg font-semibold transition-all cursor-pointer capitalize ${
                  granularity === g
                    ? 'bg-blue-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          {/* Refresh Action */}
          <button
            onClick={handleRefresh}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 border border-white/15 transition-colors cursor-pointer"
            title="Refresh Live Analytics"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-amber-400' : ''}`} />
          </button>

          {/* Export Dropdown / Buttons */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => exportAnalyticsReport('csv')}
              className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Download CSV Summary"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">CSV</span>
            </button>
            <button
              onClick={() => exportAnalyticsReport('json')}
              className="px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Download JSON Report"
            >
              <FileJson className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. HIGH-IMPACT KPI METRIC CARDS (6 CARDS GRID) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Card 1: Total Inquiries */}
        <motion.div 
          whileHover={{ y: -2 }}
          onClick={() => onNavigateToLeads && onNavigateToLeads('all')}
          className="p-4 rounded-2xl bg-navy-950/80 border border-white/10 hover:border-amber-400/40 transition-all cursor-pointer space-y-1 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all"></div>
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold">Total Inquiries</span>
            <Users className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black font-mono text-slate-50">
            {stats.total}
          </div>
          <div className="text-[10px] text-amber-300/80 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            {stats.newLeads} new unhandled
          </div>
        </motion.div>

        {/* Card 2: Site Visits Scheduled */}
        <motion.div 
          whileHover={{ y: -2 }}
          onClick={() => onNavigateToLeads && onNavigateToLeads('site_visit_scheduled')}
          className="p-4 rounded-2xl bg-navy-950/80 border border-white/10 hover:border-purple-400/40 transition-all cursor-pointer space-y-1 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-16 h-16 bg-purple-500/5 rounded-full blur-xl group-hover:bg-purple-500/10 transition-all"></div>
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold">Site Surveys</span>
            <Calendar className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black font-mono text-slate-50">
            {stats.siteVisits}
          </div>
          <div className="text-[10px] text-purple-300 font-medium flex items-center gap-1">
            <ArrowUpRight className="w-3 h-3 text-purple-400" />
            {stats.total > 0 ? Math.round((stats.siteVisits / stats.total) * 100) : 0}% survey rate
          </div>
        </motion.div>

        {/* Card 3: Quotes Dispatched */}
        <motion.div 
          whileHover={{ y: -2 }}
          onClick={() => onNavigateToLeads && onNavigateToLeads('quote_sent')}
          className="p-4 rounded-2xl bg-navy-950/80 border border-white/10 hover:border-blue-400/40 transition-all cursor-pointer space-y-1 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-full blur-xl group-hover:bg-blue-500/10 transition-all"></div>
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold">Quotes Sent</span>
            <Building2 className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black font-mono text-slate-50">
            {stats.quotesSent}
          </div>
          <div className="text-[10px] text-blue-300 font-medium flex items-center gap-1">
            <span>In proposal phase</span>
          </div>
        </motion.div>

        {/* Card 4: Completed Installs */}
        <motion.div 
          whileHover={{ y: -2 }}
          onClick={() => onNavigateToLeads && onNavigateToLeads('completed')}
          className="p-4 rounded-2xl bg-navy-950/80 border border-white/10 hover:border-emerald-400/40 transition-all cursor-pointer space-y-1 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-all"></div>
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold">Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black font-mono text-emerald-300">
            {stats.completed}
          </div>
          <div className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
            <Flame className="w-3 h-3" />
            {stats.conversionRate}% win rate
          </div>
        </motion.div>

        {/* Card 5: Total kW Demand Pipeline */}
        <motion.div 
          whileHover={{ y: -2 }}
          className="p-4 rounded-2xl bg-navy-950/80 border border-white/10 hover:border-amber-400/40 transition-all space-y-1 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all"></div>
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold">Capacity Pipeline</span>
            <SunMedium className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black font-mono text-amber-300">
            {stats.totalKwDemand} <span className="text-xs font-sans text-slate-400">kW</span>
          </div>
          <div className="text-[10px] text-slate-400 font-medium">
            Solar array demand
          </div>
        </motion.div>

        {/* Card 6: Estimated Project Value */}
        <motion.div 
          whileHover={{ y: -2 }}
          className="p-4 rounded-2xl bg-navy-950/80 border border-white/10 hover:border-cyan-400/40 transition-all space-y-1 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/5 rounded-full blur-xl group-hover:bg-cyan-500/10 transition-all"></div>
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold">Est. Pipeline</span>
            <Zap className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black font-mono text-cyan-300">
            ₹{stats.totalEstimatedValueLakhs} <span className="text-xs font-sans text-slate-400">Lakh</span>
          </div>
          <div className="text-[10px] text-cyan-300/80 font-medium">
            Turnkey project value
          </div>
        </motion.div>
      </div>

      {/* 3. PRIMARY MAIN CHART: INCOMING LEADS & INQUIRIES OVER TIME (AreaChart / LineChart) */}
      <div className="p-6 rounded-3xl bg-navy-950/90 border border-white/10 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h4 className="font-display font-bold text-base text-slate-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-400" />
              Incoming Leads & Consultation Requests Volume Over Time
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Daily time-series distribution showing total inquiries vs. site surveys scheduled and closed deals.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-400"></span>
              <span className="text-slate-300 font-medium">Total Inquiries</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-blue-500"></span>
              <span className="text-slate-300 font-medium">Site Surveys</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
              <span className="text-slate-300 font-medium">Completed</span>
            </div>
          </div>
        </div>

        {/* Chart Canvas */}
        <div className="w-full h-72 sm:h-80 pt-2">
          {timeSeriesData.length === 0 ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 space-y-2">
              <Clock className="w-8 h-8 text-slate-500" />
              <p className="text-xs">No inquiry data recorded for this time window.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeriesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorInquiries" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.amber} stopOpacity={0.4}/>
                    <stop offset="95%" stopColor={COLORS.amber} stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorSiteVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.blue} stopOpacity={0.4}/>
                    <stop offset="95%" stopColor={COLORS.blue} stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.emerald} stopOpacity={0.4}/>
                    <stop offset="95%" stopColor={COLORS.emerald} stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" vertical={false} />
                <XAxis 
                  dataKey="label" 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#ffffff20' }}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#ffffff20' }}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="inquiries" 
                  name="Total Inquiries" 
                  stroke={COLORS.amber} 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#colorInquiries)" 
                  activeDot={{ r: 6, fill: COLORS.amber, stroke: '#fff', strokeWidth: 2 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="siteVisits" 
                  name="Site Surveys" 
                  stroke={COLORS.blue} 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#colorSiteVisits)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  name="Completed" 
                  stroke={COLORS.emerald} 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#colorCompleted)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 4. SECONDARY CHARTS GRID: SOURCE BREAKDOWN & CAPACITY DEMAND */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart A: Acquisition Channels & Lead Sources (Donut Pie Chart) */}
        <div className="p-6 rounded-3xl bg-navy-950/90 border border-white/10 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="border-b border-white/10 pb-3">
            <h4 className="font-display font-bold text-sm text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-400" />
              Lead Acquisition Channels & Sources
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Where customer inquiries originate (Calculator, Website Forms, Lead Magnets).
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 items-center pt-2">
            {/* Donut Chart */}
            <div className="h-56 w-full flex items-center justify-center">
              {sourceBreakdown.length === 0 ? (
                <p className="text-xs text-slate-500">No sources data.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sourceBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {sourceBreakdown.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Legend List */}
            <div className="space-y-2 text-xs">
              {sourceBreakdown.map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-2.5 h-2.5 rounded-full shrink-0" 
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} 
                    />
                    <span className="text-slate-200 truncate max-w-[130px] sm:max-w-[140px] font-medium" title={item.name}>
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="font-bold text-slate-100">{item.value}</span>
                    <span className="text-[10px] text-slate-400 font-semibold px-1.5 py-0.5 rounded bg-white/10">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chart B: System Capacity Demand Distribution (kW Distribution BarChart) */}
        <div className="p-6 rounded-3xl bg-navy-950/90 border border-white/10 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="border-b border-white/10 pb-3">
            <h4 className="font-display font-bold text-sm text-slate-100 flex items-center gap-2">
              <SunMedium className="w-4 h-4 text-amber-400" />
              Solar System Capacity Demand (kW)
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Breakdown of customer demand by system sizes & commercial mill drives.
            </p>
          </div>

          <div className="w-full h-56 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={capacityBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={{ stroke: '#ffffff20' }}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#ffffff20' }}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="count" 
                  name="Requests Count" 
                  fill={COLORS.amber} 
                  radius={[6, 6, 0, 0]}
                >
                  {capacityBreakdown.map((entry, index) => (
                    <Cell 
                      key={`bar-${index}`} 
                      fill={entry.name.includes('3 kW') ? COLORS.amber : entry.name.includes('Mill') ? COLORS.rose : COLORS.blue} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-white/5 text-[11px]">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <span className="text-amber-300 font-bold block">3 kW Most Popular</span>
              <span className="text-slate-400 text-[10px]">Eligible for ₹78,000 subsidy</span>
            </div>
            <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20">
              <span className="text-rose-300 font-bold block">Chakki Atta Mills</span>
              <span className="text-slate-400 text-[10px]">High ticket 15–25 kW drives</span>
            </div>
            <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 col-span-2 sm:col-span-1">
              <span className="text-blue-300 font-bold block">Total Demand</span>
              <span className="text-slate-400 text-[10px] font-mono">{stats.totalKwDemand} kW in pipeline</span>
            </div>
          </div>
        </div>

      </div>

      {/* 5. TERTIARY ROW: GEOGRAPHIC DISTRICTS & CONVERSION FUNNEL */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* District Breakdown (Horizontal Bar / List) */}
        <div className="p-6 rounded-3xl bg-navy-950/90 border border-white/10 shadow-xl space-y-4">
          <div className="border-b border-white/10 pb-3">
            <h4 className="font-display font-bold text-sm text-slate-100 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              Regional & District Inquiries Distribution
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Geographical distribution across Gaya, Patna, Dhanbad, and surrounding districts.
            </p>
          </div>

          <div className="space-y-3 pt-1">
            {geoBreakdown.map((item, index) => (
              <div key={item.district} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    {item.district}
                  </span>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="font-bold text-slate-100">{item.inquiries} leads</span>
                    <span className="text-[10px] text-emerald-300 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
                {/* Progress Bar */}
                <div className="w-full h-2 rounded-full bg-slate-800/80 overflow-hidden">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                    style={{ width: `${Math.max(item.percentage, 4)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Lead Conversion Funnel */}
        <div className="p-6 rounded-3xl bg-navy-950/90 border border-white/10 shadow-xl space-y-4">
          <div className="border-b border-white/10 pb-3">
            <h4 className="font-display font-bold text-sm text-slate-100 flex items-center gap-2">
              <Percent className="w-4 h-4 text-indigo-400" />
              Consultation Conversion Funnel & Velocity
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Progression pipeline from raw inquiry to successful solar plant installation.
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            {funnelData.map((stage, idx) => (
              <div key={stage.step} className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs shrink-0"
                    style={{ backgroundColor: `${stage.color}20`, color: stage.color }}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-200 block">{stage.step}</span>
                    <div className="w-32 sm:w-44 h-1.5 rounded-full bg-slate-800 mt-1 overflow-hidden">
                      <div 
                        className="h-full rounded-full" 
                        style={{ width: `${Math.max(stage.pct, 5)}%`, backgroundColor: stage.color }}
                      />
                    </div>
                  </div>
                </div>

                <div className="text-right font-mono">
                  <span className="font-bold text-slate-100 text-xs">{stage.count}</span>
                  <span className="text-[10px] text-slate-400 block">{stage.pct}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 6. RECENT ACTIVITY STREAM WITH TIME-SERIES TIMESTAMPS */}
      <div className="p-4 sm:p-6 rounded-3xl bg-navy-950/90 border border-white/10 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400 shrink-0" />
            <h4 className="font-display font-bold text-sm text-slate-100">
              Live Inquiries Stream & Real-Time Log
            </h4>
          </div>
          {onNavigateToLeads && (
            <button
              onClick={() => onNavigateToLeads('all')}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 cursor-pointer transition-colors self-start sm:self-auto"
            >
              <span>View All Customer Inquiries</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="divide-y divide-white/5">
          {filteredRequests.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">
              No recent inquiries logged in this timeframe.
            </div>
          ) : (
            filteredRequests.slice(0, 8).map(req => {
              const dateStr = new Date(req.createdAt).toLocaleString('en-IN', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });

              // Clean formatted status
              const formatStatus = (st: string) => {
                switch (st) {
                  case 'new': return { label: 'New Lead', cls: 'bg-red-500/20 text-red-300 border-red-500/30' };
                  case 'contacted': return { label: 'Contacted', cls: 'bg-blue-500/20 text-blue-300 border-blue-500/30' };
                  case 'site_visit_scheduled': return { label: 'Site Survey Scheduled', cls: 'bg-purple-500/20 text-purple-300 border-purple-500/30' };
                  case 'quote_sent': return { label: 'Quote Sent', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
                  case 'completed': return { label: 'Completed', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' };
                  case 'cancelled': return { label: 'Cancelled', cls: 'bg-slate-500/20 text-slate-400 border-slate-500/30' };
                  default: return { label: st.replace(/_/g, ' '), cls: 'bg-blue-500/20 text-blue-300 border-blue-500/30' };
                }
              };

              const statusInfo = formatStatus(req.status);

              return (
                <div 
                  key={req.id} 
                  className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs hover:bg-white/[0.02] -mx-1 sm:-mx-2 px-1 sm:px-2 rounded-xl transition-colors"
                >
                  {/* Left Side: Avatar + Customer Details */}
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-400 font-bold flex items-center justify-center shrink-0 mt-0.5 text-sm">
                      {req.name ? req.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    
                    <div className="min-w-0 flex-1 space-y-1.5">
                      {/* Name + Capacity Tag + Auto-Email Pill */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-100 text-sm truncate max-w-[200px] sm:max-w-none">
                          {req.name}
                        </span>
                        
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/10 text-slate-300 border border-white/10 shrink-0">
                          {req.capacity || 'Rooftop Solar'}
                        </span>
                        
                        {req.thankYouEmailSent && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0 flex items-center gap-1">
                            <Check className="w-2.5 h-2.5 text-emerald-400" />
                            <span>Email Sent</span>
                          </span>
                        )}
                      </div>

                      {/* Contact & Location Info - Responsive and wrap without overflow */}
                      <div className="flex items-center gap-x-3 gap-y-1 flex-wrap text-[11px] text-slate-300">
                        {/* Phone with click-to-call */}
                        <a 
                          href={`tel:${req.phone}`} 
                          className="font-mono font-bold text-amber-300 hover:text-amber-200 hover:underline flex items-center gap-1 shrink-0"
                        >
                          <PhoneCall className="w-3 h-3 text-amber-400 shrink-0" />
                          <span>+91 {req.phone}</span>
                        </a>

                        {/* Location / Address */}
                        {req.address && (
                          <span className="text-slate-400 flex items-center gap-1 min-w-0 break-words max-w-full">
                            <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                            <span className="truncate max-w-[180px] sm:max-w-md">{req.address}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Side / Mobile Bottom Row: Timestamp and Status Badge */}
                  <div className="flex items-center justify-between md:justify-end gap-3 shrink-0 pt-1.5 md:pt-0 border-t md:border-t-0 border-white/5">
                    <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
                      <Clock className="w-3 h-3 text-slate-500 shrink-0" />
                      <span>{dateStr}</span>
                    </div>

                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border shrink-0 whitespace-nowrap shadow-sm ${statusInfo.cls}`}>
                      {statusInfo.label}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
}
