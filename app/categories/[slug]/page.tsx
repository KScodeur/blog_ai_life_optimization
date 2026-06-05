import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Cpu, Coins, GraduationCap, BookOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import ArticleCard from "@/components/ArticleCard";
// Texte français en dur — i18n temporairement ignoré

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

// Fallback mock posts if DB is empty
const MOCK_POSTS = [
  {
    id: "mock-1",
    title: "Flux de travail IA ultime : récupérez 15 heures par semaine",
    slug: "ultimate-ai-workflow-save-hours",
    meta_description: "Apprenez à automatiser les réunions, les comptes rendus et les résumés avec ChatGPT et Zapier.",
    content: "Content",
    status: "published" as const,
    scheduled_at: null,
    published_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    category_id: "1",
    featured_image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop",
    views_count: 342,
    read_time_minutes: 6,
    seo_keywords: ["productivité IA", "automatisation Zapier"],
    faq: [],
    category: {
      name: "Productivité IA",
      slug: "ai-productivity",
      color: "emerald",
      icon: "Cpu"
    }
  },
  {
    id: "mock-2",
    title: "3 micro-activités IA pour générer des revenus ce week-end",
    slug: "ai-side-hustles-launch-weekend",
    meta_description: "Construisez des offres rapides de service, des sites de niche ou des outils automatisés à l'aide de l'IA.",
    content: "Content",
    status: "published" as const,
    scheduled_at: null,
    published_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    category_id: "2",
    featured_image: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?q=80&w=800&auto=format&fit=crop",
    views_count: 512,
    read_time_minutes: 8,
    seo_keywords: ["entrepreneuriat IA", "revenus passifs"],
    faq: [],
    category: {
      name: "Générer des revenus",
      slug: "money-making",
      color: "amber",
      icon: "Coins"
    }
  },
  {
    id: "mock-3",
    title: "Ultralearning avec les LLM : maîtrisez l'économie avancée en 30 jours",
    slug: "ultralearning-with-llms-30-days",
    meta_description: "Optimisez votre apprentissage grâce à des prompts actifs, des fiches de mémorisation et des simulations d'examen.",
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
      slug: "learning-optimization",
      color: "indigo",
      icon: "GraduationCap"
    }
  }
];

const MOCK_CATEGORIES = [
  { id: "1", name: "Productivité IA", slug: "ai-productivity", color: "emerald", icon: "Cpu", description: "Optimisez votre flux de travail et gagnez plusieurs heures chaque semaine avec des automatisations standard et des configurations LLM." },
  { id: "2", name: "Générer des revenus", slug: "money-making", color: "amber", icon: "Coins", description: "Lancez des projets générant des revenus, validez des modèles économiques et exécutez des micro-activités amplifiées par l'IA." },
  { id: "3", name: "Apprentissage optimisé", slug: "learning-optimization", color: "indigo", icon: "GraduationCap", description: "Maîtrisez des compétences complexes, compressez des documents et optimisez le rappel actif avec des systèmes de prompts IA." }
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
            <Link href="/" className="hover:text-indigo-600 transition-colors">Accueil</Link>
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
            <h3 className="text-xl font-semibold">Aucun guide publié pour le moment</h3>
            <p className="text-zinc-500 max-w-sm mx-auto text-sm">
              Nous travaillons à déployer des guides optimisés pour cette catégorie. Revenez bientôt ou abonnez-vous à notre newsletter.
            </p>
            <Link href="/" className="inline-flex text-sm text-indigo-600 hover:underline">
              Retour à l’accueil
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
