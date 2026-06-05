"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { 
  BarChart3, 
  Eye, 
  Users, 
  Clock, 
  TrendingUp, 
  Loader2, 
  Globe, 
  Compass, 
  ArrowLeft 
} from "lucide-react";
import Link from "next/link";

interface ReferrerStat {
  source: string;
  count: number;
}

interface BrowserStat {
  browser: string;
  count: number;
}

interface DailyView {
  date: string;
  views: number;
}

const MOCK_DAILY_VIEWS: DailyView[] = [
  { date: "May 21", views: 45 },
  { date: "May 22", views: 78 },
  { date: "May 23", views: 62 },
  { date: "May 24", views: 90 },
  { date: "May 25", views: 120 },
  { date: "May 26", views: 145 },
  { date: "May 27", views: 110 },
  { date: "May 28", views: 165 },
  { date: "May 29", views: 210 },
  { date: "May 30", views: 245 },
  { date: "May 31", views: 289 },
  { date: "Jun 01", views: 320 },
];

const MOCK_REFERRERS: ReferrerStat[] = [
  { source: "Google Search", count: 489 },
  { source: "Direct Traffic", count: 284 },
  { source: "Twitter / X", count: 189 },
  { source: "LinkedIn", count: 112 },
  { source: "GitHub Discussions", count: 69 },
];

const MOCK_BROWSERS: BrowserStat[] = [
  { browser: "Chrome", count: 689 },
  { browser: "Safari", count: 242 },
  { browser: "Firefox", count: 120 },
  { browser: "Edge", count: 92 },
];

export default function AnalyticsReportsPage() {
  const [loading, setLoading] = useState(true);
  const [dbActive, setDbActive] = useState(false);
  const [totalViews, setTotalViews] = useState(1143);
  const [uniqueVisitors, setUniqueVisitors] = useState(814);
  const [avgReadTime, setAvgReadTime] = useState(4.8);
  const [bounceRate, setBounceRate] = useState("24.5%");
  const [dailyViews, setDailyViews] = useState<DailyView[]>(MOCK_DAILY_VIEWS);
  const [referrers, setReferrers] = useState<ReferrerStat[]>(MOCK_REFERRERS);
  const [browsers, setBrowsers] = useState<BrowserStat[]>(MOCK_BROWSERS);

  const supabase = createClient();

  useEffect(() => {
    const loadAnalytics = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = "/admin/login";
        return;
      }

      try {
        // Query total page views
        const { count: viewCount } = await supabase
          .from("analytics_events")
          .select("*", { count: "exact", head: true })
          .eq("event_type", "view");

        if (viewCount && viewCount > 0) {
          setDbActive(true);
          setTotalViews(viewCount);

          // Get unique visitors count
          const { data: uniqueData } = await supabase
            .from("analytics_events")
            .select("visitor_id, referrer, user_agent, created_at");

          const visitorIds = uniqueData?.map((d) => d.visitor_id) || [];
          const uniqueCount = new Set(visitorIds).size;
          setUniqueVisitors(uniqueCount);

          // Get total read seconds from pings
          const { data: pings } = await supabase
            .from("analytics_events")
            .select("duration_seconds")
            .eq("event_type", "ping");

          const totalReadSeconds = pings?.reduce((sum, p) => sum + p.duration_seconds, 0) || 0;
          const avgMin = uniqueCount > 0 ? Math.round((totalReadSeconds / 60 / uniqueCount) * 10) / 10 : 0;
          setAvgReadTime(avgMin);

          // Calculate Referrers
          const refCounts: { [key: string]: number } = {};
          const browserCounts: { [key: string]: number } = {};
          
          uniqueData?.forEach((d) => {
            // Referrers
            let source = "Direct Traffic";
            if (d.referrer) {
              try {
                const url = new URL(d.referrer);
                source = url.hostname.replace("www.", "");
              } catch {
                source = d.referrer;
              }
            }
            refCounts[source] = (refCounts[source] || 0) + 1;

            // User Agent parsing for browsers
            const ua = d.user_agent ? d.user_agent.toLowerCase() : "";
            let browser = "Other";
            if (ua.includes("chrome") && !ua.includes("edg") && !ua.includes("opr")) browser = "Chrome";
            else if (ua.includes("safari") && !ua.includes("chrome")) browser = "Safari";
            else if (ua.includes("firefox")) browser = "Firefox";
            else if (ua.includes("edg")) browser = "Edge";
            browserCounts[browser] = (browserCounts[browser] || 0) + 1;
          });

          // Sort and set referrers
          const sortedRefs = Object.keys(refCounts)
            .map((source) => ({ source, count: refCounts[source] }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);
          setReferrers(sortedRefs.length > 0 ? sortedRefs : MOCK_REFERRERS);

          // Sort and set browsers
          const sortedBrowsers = Object.keys(browserCounts)
            .map((browser) => ({ browser, count: browserCounts[browser] }))
            .sort((a, b) => b.count - a.count);
          setBrowsers(sortedBrowsers.length > 0 ? sortedBrowsers : MOCK_BROWSERS);

          // Calculate Bounce Rate
          const { data: sessionData } = await supabase
            .from("analytics_events")
            .select("session_id, event_type");
            
          const activeSessions: { [key: string]: boolean } = {};
          sessionData?.forEach((s) => {
            if (s.event_type === "ping") activeSessions[s.session_id] = true;
          });
          const totalSess = new Set(sessionData?.map(s => s.session_id)).size;
          const activeSess = Object.keys(activeSessions).length;
          const bouncedSess = totalSess - activeSess;
          const rate = totalSess > 0 ? `${Math.round((bouncedSess / totalSess) * 1000) / 10}%` : "0%";
          setBounceRate(rate);

          // Build dynamic daily views history for the last 12 days
          const viewsByDate: { [key: string]: number } = {};
          uniqueData?.forEach((d) => {
            const dateStr = new Date(d.created_at).toLocaleDateString("en-US", { month: "short", day: "2-digit" });
            viewsByDate[dateStr] = (viewsByDate[dateStr] || 0) + 1;
          });

          const sortedDaily = Object.keys(viewsByDate)
            .map((date) => ({ date, views: viewsByDate[date] }))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .slice(-12);
            
          if (sortedDaily.length > 1) {
            setDailyViews(sortedDaily);
          }
        }
      } catch (err) {
        console.warn("Could not query DB analytics reports, using mocks:", err);
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, []);

  const getChartPoints = (data: DailyView[]) => {
    const width = 600;
    const height = 180;
    const padding = 20;
    const maxValue = Math.max(...data.map(d => d.views), 10);
    const stepX = (width - padding * 2) / (data.length - 1);
    
    const points = data.map((d, idx) => {
      const x = padding + idx * stepX;
      const y = height - padding - ((d.views / maxValue) * (height - padding * 2));
      return { x, y };
    });

    const linePath = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ");
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;
    
    return { linePath, areaPath, points };
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-zinc-500 gap-2">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span className="text-sm">Génération des rapports...</span>
      </div>
    );
  }

  const chart = getChartPoints(dailyViews);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          Rapports d'analyse
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">
          Journaux d'audit détaillés, parcours de clics et durées de lecture des visiteurs.
        </p>
      </div>

      {/* Warning */}
      {!dbActive && (
        <div className="p-4 rounded-xl border border-dashed border-amber-250 bg-amber-50/50 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900/40 dark:text-amber-300 flex items-center justify-between gap-4 text-sm">
          <span>Rapports de démonstration affichés. Connectez Supabase et visitez des articles publics pour générer de vraies données de trafic.</span>
        </div>
      )}

      {/* Grid overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-650 dark:bg-indigo-950/30 dark:text-indigo-400">
            <Eye className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Vues de page</p>
            <p className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">{totalViews.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-650 dark:bg-emerald-950/30 dark:text-emerald-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Lecteurs totaux</p>
            <p className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">{uniqueVisitors.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-650 dark:bg-amber-950/30 dark:text-amber-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Durée moyenne</p>
            <p className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">{avgReadTime} min</p>
          </div>
        </div>

        <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-pink-50 text-pink-650 dark:bg-pink-950/30 dark:text-pink-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Taux de rebond</p>
            <p className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">{bounceRate}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Daily Views history line chart */}
        <div className="lg:col-span-2 bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              <span>Historique des vues quotidiennes</span>
            </h2>
          </div>

          <div className="w-full">
            <svg viewBox="0 0 600 180" className="w-full h-auto overflow-visible select-none">
              <defs>
                <linearGradient id="reports-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Area */}
              <path d={chart.areaPath} fill="url(#reports-grad)" />

              {/* Line */}
              <path
                d={chart.linePath}
                fill="none"
                stroke="#6366f1"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Points */}
              {chart.points.map((p, idx) => (
                <g key={idx}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="4"
                    className="fill-indigo-500 stroke-card stroke-2 hover:r-5 cursor-pointer"
                  />
                  {/* Date labels at bottom */}
                  {idx % 2 === 0 && (
                    <text
                      x={p.x}
                      y="176"
                      textAnchor="middle"
                      className="text-[9px] fill-zinc-400 dark:fill-zinc-500 font-semibold"
                    >
                      {dailyViews[idx].date}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Referrers */}
        <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Globe className="w-5 h-5 text-emerald-600" />
            <span>Référents et sources</span>
          </h2>

          <div className="space-y-4">
            {referrers.map((ref, idx) => {
              const maxCount = Math.max(...referrers.map((r) => r.count), 1);
              const percentage = (ref.count / maxCount) * 100;
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-700 dark:text-zinc-300">{ref.source}</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-50">{ref.count} clics</span>
                  </div>
                  {/* Bar */}
                  <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${percentage}%` }}
                      className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Browsers breakdown */}
      <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-4 max-w-md">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
          <Compass className="w-5 h-5 text-indigo-650" />
          <span>Reader Browsers</span>
        </h2>

        <div className="grid grid-cols-2 gap-4">
          {browsers.map((b, i) => (
            <div key={i} className="p-3 bg-zinc-50 dark:bg-zinc-900/40 rounded-xl border border-zinc-200/50 dark:border-zinc-800/40 text-center">
              <span className="text-xs text-zinc-400 font-semibold uppercase tracking-wider">{b.browser}</span>
              <p className="text-xl font-extrabold text-zinc-800 dark:text-zinc-150 mt-1">{b.count}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
