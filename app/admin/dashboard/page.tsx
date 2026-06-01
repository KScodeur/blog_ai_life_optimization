import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { 
  Eye, 
  Users, 
  Clock, 
  TrendingUp, 
  Sparkles, 
  Plus, 
  FileText, 
  ArrowUpRight 
} from "lucide-react";

// Mock analytics data if DB is empty
const MOCK_STATS = {
  totalViews: 1143,
  uniqueVisitors: 814,
  avgReadTimeMin: 4.8,
  bounceRate: "24.5%",
  viewsHistory: [142, 189, 134, 155, 212, 310, 289, 342, 312, 289, 412, 450],
  topPosts: [
    { title: "The Ultimate AI Workflow: Save 15 Hours Every Week", slug: "ultimate-ai-workflow-save-hours", views: 342, category: "AI Productivity" },
    { title: "3 AI-Powered Side Hustles You Can Launch This Weekend", slug: "ai-side-hustles-launch-weekend", views: 512, category: "Money-Making" },
    { title: "Ultralearning with LLMs: Master Economics in 30 Days", slug: "ultralearning-with-llms-30-days", views: 289, category: "Learning Optimization" },
  ]
};

export default async function AdminDashboard() {
  const supabase = await createClient();

  // 1. Auth check
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/admin/login");
  }

  let stats = MOCK_STATS;
  let dbActive = false;

  try {
    // Attempt to pull real statistics from the DB
    // Get total views count
    const { count: totalViews } = await supabase
      .from("analytics_events")
      .select("*", { count: "exact", head: true })
      .eq("event_type", "view");

    // Get unique visitors count
    const { data: uniqueData } = await supabase
      .from("analytics_events")
      .select("visitor_id");
    
    const uniqueVisitors = new Set(uniqueData?.map(d => d.visitor_id)).size;

    // Get total read pings
    const { data: pings } = await supabase
      .from("analytics_events")
      .select("duration_seconds")
      .eq("event_type", "ping");

    const totalReadSeconds = pings?.reduce((sum, p) => sum + p.duration_seconds, 0) || 0;
    const avgReadTimeMin = uniqueVisitors > 0 
      ? Math.round((totalReadSeconds / 60 / uniqueVisitors) * 10) / 10 
      : 0;

    // Query top posts
    const { data: dbPosts } = await supabase
      .from("posts")
      .select("title, slug, views_count, category:categories(name)")
      .eq("status", "published")
      .order("views_count", { ascending: false })
      .limit(5);

    if (totalViews && totalViews > 0) {
      dbActive = true;
      
      // Calculate bounce rate (sessions with total views = 1 and 0 pings / total sessions)
      // Since this is a simple dashboard, we can approximate bounce rate
      const { data: sessionPings } = await supabase
        .from("analytics_events")
        .select("session_id, event_type");
        
      const sessionMap: { [key: string]: boolean } = {};
      sessionPings?.forEach(p => {
        if (p.event_type === "ping") {
          sessionMap[p.session_id] = true;
        }
      });
      const totalSessions = new Set(sessionPings?.map(s => s.session_id)).size;
      const activeSessions = Object.keys(sessionMap).length;
      const bouncedSessions = totalSessions - activeSessions;
      const bounceRate = totalSessions > 0 
        ? `${Math.round((bouncedSessions / totalSessions) * 1000) / 10}%` 
        : "0%";

      stats = {
        totalViews,
        uniqueVisitors,
        avgReadTimeMin,
        bounceRate,
        viewsHistory: [5, 12, 23, totalViews / 4, totalViews / 3, totalViews / 2, totalViews], // Simple interpolation
        topPosts: (dbPosts || []).map(p => ({
          title: p.title,
          slug: p.slug,
          views: p.views_count,
          category: (Array.isArray(p.category) ? p.category[0]?.name : (p.category as any)?.name) || "Uncategorized"
        }))
      };
    }
  } catch (err) {
    console.warn("Could not query DB analytics, using mocks:", err);
  }

  // Generate SVG area chart points
  const generateChartPoints = (data: number[]) => {
    const width = 600;
    const height = 180;
    const padding = 20;
    const maxValue = Math.max(...data, 10);
    const stepX = (width - padding * 2) / (data.length - 1);
    
    const points = data.map((val, idx) => {
      const x = padding + idx * stepX;
      const y = height - padding - ((val / maxValue) * (height - padding * 2));
      return { x, y };
    });

    const linePath = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ");
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;
    
    return { linePath, areaPath, points };
  };

  const chartData = generateChartPoints(stats.viewsHistory);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Dashboard
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            Overview of your blog platforms traffic, optimization, and content velocity.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/generator"
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow shadow-indigo-600/35 transition-all hover:scale-[1.02]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate with AI</span>
          </Link>
          
          <Link
            href="/admin/posts/new"
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-zinc-250 dark:border-zinc-800 bg-card hover:bg-zinc-50 dark:hover:bg-zinc-800/40 text-zinc-850 dark:text-zinc-200 text-xs font-semibold shadow-sm transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Article</span>
          </Link>
        </div>
      </div>

      {/* Database Warning */}
      {!dbActive && (
        <div className="p-4 rounded-xl border border-dashed border-amber-250 bg-amber-50/50 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900/40 dark:text-amber-300 flex items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 flex-shrink-0" />
            <span>Showing mock analytics. Setup your Supabase keys in `.env.local` and run the `supabase_schema.sql` script to record real statistics.</span>
          </div>
        </div>
      )}

      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1 */}
        <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-650 dark:bg-indigo-950/30 dark:text-indigo-400">
            <Eye className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
              Total Page Views
            </p>
            <p className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">
              {stats.totalViews.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-650 dark:bg-emerald-950/30 dark:text-emerald-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
              Unique Readers
            </p>
            <p className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">
              {stats.uniqueVisitors.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-650 dark:bg-amber-950/30 dark:text-amber-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
              Avg. Read Duration
            </p>
            <p className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">
              {stats.avgReadTimeMin} min
            </p>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-pink-50 text-pink-650 dark:bg-pink-950/30 dark:text-pink-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
              Bounce Rate
            </p>
            <p className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">
              {stats.bounceRate}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart Column */}
        <div className="lg:col-span-2 bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
              Views Trend
            </h2>
            <span className="text-xs text-zinc-450 dark:text-zinc-500">Last 12 Days</span>
          </div>

          {/* SVG line chart */}
          <div className="w-full relative">
            <svg
              viewBox="0 0 600 180"
              className="w-full h-auto overflow-visible select-none"
            >
              <defs>
                <linearGradient id="chart-area-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.00" />
                </linearGradient>
              </defs>

              {/* Grid lines */}
              <line x1="20" y1="20" x2="580" y2="20" stroke="rgba(120,120,120,0.06)" strokeWidth="1" />
              <line x1="20" y1="65" x2="580" y2="65" stroke="rgba(120,120,120,0.06)" strokeWidth="1" />
              <line x1="20" y1="110" x2="580" y2="110" stroke="rgba(120,120,120,0.06)" strokeWidth="1" />
              <line x1="20" y1="160" x2="580" y2="160" stroke="rgba(120,120,120,0.15)" strokeWidth="1" />

              {/* Area filled path */}
              <path d={chartData.areaPath} fill="url(#chart-area-grad)" />

              {/* Highlight stroke line */}
              <path
                d={chartData.linePath}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Points */}
              {chartData.points.map((p, i) => (
                <circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r="4.5"
                  className="fill-indigo-600 stroke-card stroke-2 hover:r-6 cursor-pointer transition-all"
                >
                  <title>{`Views: ${stats.viewsHistory[i]}`}</title>
                </circle>
              ))}
            </svg>
          </div>
        </div>

        {/* Top Content List */}
        <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Top Performing Strategies
          </h2>

          <div className="space-y-4">
            {stats.topPosts.map((post, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 p-3.5 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/35 transition-colors group"
              >
                <div className="space-y-1 overflow-hidden">
                  <p className="text-xs font-semibold text-indigo-650 dark:text-indigo-400 uppercase tracking-wider">
                    {post.category}
                  </p>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="text-sm font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-primary transition-colors line-clamp-1 flex items-center gap-1"
                  >
                    <span>{post.title}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">
                    {post.views}
                  </p>
                  <p className="text-xs text-zinc-400">views</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
