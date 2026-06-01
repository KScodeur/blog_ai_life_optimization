import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Cpu, Coins, GraduationCap, BookOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import ArticleCard from "@/components/ArticleCard";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

// Fallback mock posts if DB is empty
const MOCK_POSTS = [
  {
    id: "mock-1",
    title: "The Ultimate AI Workflow: How to Reclaim 15 Hours Every Single Week",
    slug: "ultimate-ai-workflow-save-hours",
    meta_description: "Discover the step-by-step automation blueprint using ChatGPT and Zapier to automate email, meeting summaries, and report generation.",
    content: "Content",
    status: "published" as const,
    scheduled_at: null,
    published_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    category_id: "1",
    featured_image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop",
    views_count: 342,
    read_time_minutes: 6,
    seo_keywords: ["AI productivity", "Zapier automation"],
    faq: [],
    category: {
      name: "AI Productivity",
      slug: "ai-productivity",
      color: "emerald",
      icon: "Cpu"
    }
  },
  {
    id: "mock-2",
    title: "3 AI-Powered Side Hustles You Can Build and Launch This Weekend",
    slug: "ai-side-hustles-launch-weekend",
    meta_description: "No code, no budget, just AI. Learn how to launch a digital asset store, a newsletter agency, or localized voiceover service using AI tools.",
    content: "Content",
    status: "published" as const,
    scheduled_at: null,
    published_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    category_id: "2",
    featured_image: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?q=80&w=800&auto=format&fit=crop",
    views_count: 512,
    read_time_minutes: 8,
    seo_keywords: ["AI business", "side hustle"],
    faq: [],
    category: {
      name: "Money-Making",
      slug: "money-making",
      color: "amber",
      icon: "Coins"
    }
  },
  {
    id: "mock-3",
    title: "Ultralearning with LLMs: How I Mastered Advanced Economics in 30 Days",
    slug: "ultralearning-with-llms-30-days",
    meta_description: "An optimization protocol using prompt engineering and active recall simulators to absorb college-level textbooks in record time.",
    content: "Content",
    status: "published" as const,
    scheduled_at: null,
    published_at: new Date(Date.now() - 3600000 * 72).toISOString(),
    category_id: "3",
    featured_image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?q=80&w=800&auto=format&fit=crop",
    views_count: 289,
    read_time_minutes: 10,
    seo_keywords: ["learning optimization", "prompt engineering"],
    faq: [],
    category: {
      name: "Learning Optimization",
      slug: "learning-optimization",
      color: "indigo",
      icon: "GraduationCap"
    }
  }
];

const MOCK_CATEGORIES = [
  { id: "1", name: "AI Productivity", slug: "ai-productivity", color: "emerald", icon: "Cpu", description: "Optimize your workflow and save hours every week using standard automations and LLM configurations." },
  { id: "2", name: "Money-Making", slug: "money-making", color: "amber", icon: "Coins", description: "Launch cash-flowing projects, validate business models, and execute side-hustles enabled by AI." },
  { id: "3", name: "Learning Optimization", slug: "learning-optimization", color: "indigo", icon: "GraduationCap", description: "Master difficult skills, compress textbooks, and optimize active recall with large language model prompt systems." }
];

export default async function CategoryPage(props: CategoryPageProps) {
  // Await params in Next.js 16
  const { slug } = await props.params;

  let category = null;
  let posts = [];

  try {
    const supabase = await createClient();
    
    // Fetch category
    const { data: catData } = await supabase
      .from("categories")
      .select("*")
      .eq("slug", slug)
      .single();

    if (catData) {
      category = catData;
      
      // Fetch posts for this category
      const nowStr = new Date().toISOString();
      const { data: postsData } = await supabase
        .from("posts")
        .select("*, category:categories(*)")
        .eq("category_id", category.id)
        .eq("status", "published")
        .or(`scheduled_at.is.null,scheduled_at.lte.${nowStr}`)
        .order("published_at", { ascending: false });

      posts = postsData || [];
    }
  } catch (err) {
    console.warn("Could not query DB for category page, using fallbacks:", err);
  }

  // Fallback to mock data if DB empty or not set up yet
  if (!category) {
    category = MOCK_CATEGORIES.find((c) => c.slug === slug) || null;
    if (category) {
      posts = MOCK_POSTS.filter((p) => p.category?.slug === slug);
    }
  }

  if (!category) {
    notFound();
  }

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case "Cpu":
        return <Cpu className="w-8 h-8" />;
      case "Coins":
        return <Coins className="w-8 h-8" />;
      case "GraduationCap":
        return <GraduationCap className="w-8 h-8" />;
      default:
        return <BookOpen className="w-8 h-8" />;
    }
  };

  const getCategoryColor = (colorName: string) => {
    switch (colorName) {
      case "emerald":
        return "from-emerald-500/10 to-teal-500/5 text-emerald-700 dark:text-emerald-400 border-emerald-500/20";
      case "amber":
        return "from-amber-500/10 to-orange-500/5 text-amber-700 dark:text-amber-400 border-amber-500/20";
      case "indigo":
        return "from-indigo-500/10 to-purple-500/5 text-indigo-700 dark:text-indigo-400 border-indigo-500/20";
      default:
        return "from-zinc-500/10 to-slate-500/5 text-zinc-700 dark:text-zinc-400 border-zinc-500/20";
    }
  };

  return (
    <div className="flex-1 w-full bg-background flex flex-col items-center">
      {/* Breadcrumbs and Hero banner */}
      <section className={`w-full py-16 px-4 sm:px-6 lg:px-8 border-b border-zinc-200/50 dark:border-zinc-800/40 bg-gradient-to-br ${getCategoryColor(category.color)}`}>
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-1 text-xs font-semibold text-zinc-455 uppercase tracking-wider">
            <Link href="/" className="hover:text-indigo-600 transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-zinc-600 dark:text-zinc-300">{category.name}</span>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-card border border-zinc-200/50 dark:border-zinc-800/50 shadow shadow-indigo-650/5">
              {getCategoryIcon(category.icon)}
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                {category.name}
              </h1>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm sm:text-base max-w-2xl leading-relaxed">
                {category.description}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Post Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        {posts.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <BookOpen className="w-12 h-12 text-zinc-300 dark:text-zinc-650 mx-auto stroke-[1.5]" />
            <h3 className="text-xl font-semibold">No blueprints published yet</h3>
            <p className="text-zinc-500 max-w-sm mx-auto text-sm">
              We are working on bringing optimized blueprints to this category. Subscribe to our newsletters or check back later!
            </p>
            <Link href="/" className="inline-flex text-sm text-indigo-600 hover:underline">
              Back to Home page
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <ArticleCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
