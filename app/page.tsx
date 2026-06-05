import Link from "next/link";
import { Cpu, Search, Sparkles, BookOpen, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import ArticleCard from "@/components/ArticleCard";
// Texte français en dur — i18n temporairement ignoré

const heroTitle = "Guides pratiques pour optimiser votre vie. Techniques, routines et workflows IA.";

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
    title: "Ultralearning avec les LLM : maîtriser l'économie avancée en 30 jours",
    slug: "ultralearning-llm-economie-30-jours",
    meta_description: "Un protocole d'optimisation utilisant l'ingénierie de prompt et le rappel actif pour assimiler des contenus complexes plus rapidement.",
    content: "Content",
    status: "published" as const,
    scheduled_at: null,
    published_at: new Date(Date.now() - 3600000 * 72).toISOString(),
    category_id: "3",
    featured_image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?q=80&w=800&auto=format&fit=crop",
    views_count: 289,
    read_time_minutes: 10,
    seo_keywords: ["apprentissage optimisé", "prompt engineering"],
    faq: [],
    category: {
      name: "Apprentissage optimisé",
      icon: "GraduationCap"
    }
  }
];

interface HomeProps {
  searchParams: Promise<{ q?: string; cat?: string }>;
}

export default async function Home(props: HomeProps) {
  // Await searchParams in Next.js 16
  const searchParams = await props.searchParams;
  const searchQuery = searchParams.q || "";
  const activeCategory = searchParams.cat || "";

  let posts = [];
  let categories = [];
  let dbActive = false;

  try {
    const supabase = await createClient();

    // Fetch categories
    const { data: catData } = await supabase.from("categories").select("*").order("name");
    categories = catData || [];

    // Query posts
    const nowStr = new Date().toISOString();
    let query = supabase
      .from("posts")
      .select("*, category:categories(*)")
      .eq("status", "published")
      .or(`scheduled_at.is.null,scheduled_at.lte.${nowStr}`);

    const { data: postsData } = await query.order("published_at", { ascending: false });

    if (postsData && postsData.length > 0) {
      posts = postsData;
      dbActive = true;
    }
  } catch (err) {
    console.warn("Could not query database for homepage, running with fallbacks:", err);
  }

  // Fallback to mock data if DB is empty
  if (posts.length === 0) {
    posts = MOCK_POSTS;
  }
  if (categories.length === 0) {
    categories = [
      { id: "1", name: "Productivité IA", slug: "ai-productivity", color: "emerald", icon: "Cpu" },
      { id: "2", name: "Générer des revenus", slug: "money-making", color: "amber", icon: "Coins" },
      { id: "3", name: "Apprentissage optimisé", slug: "learning-optimization", color: "indigo", icon: "GraduationCap" }
    ];
  }

  // Apply filters
  let filteredPosts = [...posts];
  if (activeCategory) {
    filteredPosts = filteredPosts.filter(
      (p) => p.category?.slug === activeCategory
    );
  }
  if (searchQuery) {
    const term = searchQuery.toLowerCase();
    filteredPosts = filteredPosts.filter(
      (p) =>
        p.title.toLowerCase().includes(term) ||
        p.meta_description.toLowerCase().includes(term)
    );
  }

  // Separate featured post (latest post matching current filter)
  const featuredPost = filteredPosts[0];
  const remainingPosts = filteredPosts.slice(1);

  return (
    <div className="flex-1 w-full bg-background flex flex-col items-center">
      {/* Hero section */}
      <section className="relative w-full overflow-hidden py-24 sm:py-32 px-4 sm:px-6 lg:px-8 border-b border-zinc-200/50 dark:border-zinc-800/40 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/10 via-background to-background">
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#e4e4e730_1px,transparent_1px),linear-gradient(to_bottom,#e4e4e730_1px,transparent_1px)] bg-[size:4rem_4rem] dark:bg-[linear-gradient(to_right,#27272a15_1px,transparent_1px),linear-gradient(to_bottom,#27272a15_1px,transparent_1px)]" />

        <div className="max-w-4xl mx-auto text-center space-y-8 animate-slide-up">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400 border border-indigo-200/40 dark:border-indigo-900/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Nouveautés</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-none bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-650 dark:from-zinc-50 dark:via-zinc-150 dark:to-zinc-300 bg-clip-text text-transparent">
            {heroTitle.split(". ").map((part, index) => (
              <span key={index}>
                {part}
                {index < heroTitle.split(". ").length - 1 ? "." : ""}
                {index === 0 ? <br className="hidden sm:inline" /> : null}
              </span>
            ))}
          </h1>

          <p className="max-w-2xl mx-auto text-lg sm:text-xl text-zinc-500 dark:text-zinc-400 font-normal leading-relaxed">
            Des guides, méthodes et workflows pour automatiser, apprendre et gagner du temps.
          </p>

          {/* Search bar */}
          <form method="GET" action="/" className="max-w-xl mx-auto relative flex items-center">
            <div className="absolute left-4 text-zinc-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              name="q"
              defaultValue={searchQuery}
              placeholder={"Rechercher des guides, sujets ou mots-clés..."}
              className="w-full pl-12 pr-28 py-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-card text-foreground placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent shadow-lg text-sm"
            />
            {activeCategory && <input type="hidden" name="cat" value={activeCategory} />}
            <button
              type="submit"
              className="absolute right-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-all shadow shadow-indigo-600/35 hover:scale-[1.02]"
            >
              Rechercher
            </button>
          </form>

          {/* Category Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Link
              href="/"
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${!activeCategory
                ? "bg-indigo-650 text-white border-transparent"
                : "bg-card text-zinc-600 border-zinc-200 hover:border-zinc-300 dark:text-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-700"
                }`}
            >
              Toutes les catégories
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/?cat=${cat.slug}${searchQuery ? `&q=${searchQuery}` : ""}`}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${activeCategory === cat.slug
                  ? "bg-indigo-600 text-white border-transparent shadow"
                  : "bg-card text-zinc-600 border-zinc-200 hover:border-zinc-300 dark:text-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-700"
                  }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Main post layout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full space-y-16">
        {/* Banner notifying DB state */}
        {!dbActive && (
          <div className="p-4 rounded-xl border border-dashed border-amber-250 bg-amber-50/50 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900/40 dark:text-amber-300 flex items-center justify-between gap-4 text-sm animate-pulse">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 flex-shrink-0" />
              <span><strong>Remarque : la base de données est vide</strong> Le site utilise un contenu de démonstration. Configurez Supabase pour voir le contenu réel.</span>
            </div>
            <Link href="/admin/dashboard" className="flex items-center gap-1 font-bold underline hover:no-underline">
              <span>Aller au tableau de bord</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {filteredPosts.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <BookOpen className="w-12 h-12 text-zinc-300 dark:text-zinc-650 mx-auto stroke-[1.5]" />
            <h3 className="text-xl font-semibold">Aucun résultat</h3>
            <p className="text-zinc-500 max-w-sm mx-auto text-sm">
              Aucun guide trouvé pour ces critères.
            </p>
            <Link href="/" className="inline-flex text-sm text-indigo-600 hover:underline">
              Retour à l’accueil
            </Link>
          </div>
        ) : (
          <>
            {/* Featured Post */}
            {featuredPost && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-zinc-400 tracking-wider uppercase">
                  En vedette
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 bg-card border border-zinc-200/50 dark:border-zinc-800/60 rounded-3xl p-6 lg:p-8 hover:shadow-xl transition-all">
                  {/* Large Image */}
                  <div className="lg:col-span-3 aspect-video relative rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                    <Link href={`/blog/${featuredPost.slug}`}>
                      {featuredPost.featured_image ? (
                        <img
                          src={featuredPost.featured_image}
                          alt={featuredPost.title}
                          className="object-cover w-full h-full hover:scale-[1.02] transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-indigo-500/10 to-pink-500/10">
                          <Cpu className="w-16 h-16 text-indigo-500/30" />
                        </div>
                      )}
                    </Link>
                  </div>

                  {/* Info */}
                  <div className="lg:col-span-2 flex flex-col justify-center space-y-4">
                    {featuredPost.category && (
                      <span className="inline-flex w-max px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">
                        {featuredPost.category.name}
                      </span>
                    )}

                    <h3 className="text-2xl lg:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 hover:text-primary transition-colors leading-tight">
                      <Link href={`/blog/${featuredPost.slug}`}>{featuredPost.title}</Link>
                    </h3>

                    <p className="text-zinc-500 dark:text-zinc-400 text-sm lg:text-base leading-relaxed">
                      {featuredPost.meta_description}
                    </p>

                    <div className="flex items-center gap-6 pt-4 text-xs text-zinc-400 dark:text-zinc-500">
                      <span>{new Date(featuredPost.published_at || featuredPost.scheduled_at || "").toLocaleDateString("fr-FR", { month: "short", day: "numeric", year: "numeric" })}</span>
                      <span>•</span>
                      <span>{featuredPost.read_time_minutes} min de lecture</span>
                      <span>•</span>
                      <span>{featuredPost.views_count} vues</span>
                    </div>

                    <div className="pt-4">
                      <Link
                        href={`/blog/${featuredPost.slug}`}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-650 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 group"
                      >
                        <span>Lire l'article</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Remaining Posts */}
            {remainingPosts.length > 0 && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-zinc-400 tracking-wider uppercase">
                  Derniers guides
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {remainingPosts.map((post) => (
                    <ArticleCard key={post.id} post={post} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
