import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { ChevronRight, Cpu, Coins, GraduationCap, BookOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import ArticleCard from "@/components/ArticleCard";
// Texte français en dur — i18n temporairement ignoré

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}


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
    console.warn("Could not query DB for category page:", err);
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

// Dynamic metadata for category pages: set title, description, canonical and robots
export async function generateMetadata(props: CategoryPageProps): Promise<Metadata> {
  const { slug } = await props.params;
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  try {
    const supabase = await (await import("@/lib/supabase/server")).createClient({ useCookies: false });
    const { data: catData } = await supabase.from("categories").select("name, description").eq("slug", slug).single();

    if (!catData) {
      return { title: `Catégorie | Kernoly Blog` };
    }

    const title = `${catData.name} | Kernoly Blog`;
    const description = catData.description || `Guides et articles pour ${catData.name}.`;
    const url = `${baseUrl}/categories/${slug}`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url,
        siteName: "Kernoly Blog",
      },
      twitter: {
        title,
        description,
      },
      alternates: {
        canonical: url,
      },
      robots: {
        index: true,
        follow: true,
      },
    };
  } catch (err) {
    return { title: `Catégorie | Kernoly Blog` };
  }
}
