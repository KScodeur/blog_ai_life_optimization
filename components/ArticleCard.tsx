import Link from "next/link";
import Image from "next/image";
import { Calendar, Clock, Eye, Cpu, Coins, GraduationCap, BookOpen } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Category {
  name: string;
  slug: string;
  color: string;
  icon: string;
}

interface Post {
  id: string;
  title: string;
  slug: string;
  meta_description: string;
  published_at: string | null;
  scheduled_at: string | null;
  featured_image: string | null;
  views_count: number;
  read_time_minutes: number;
  category: Category | null;
}

interface ArticleCardProps {
  post: Post;
  priority?: boolean;
}

export default function ArticleCard({ post, priority = false }: ArticleCardProps) {
  const getCategoryColor = (colorName: string) => {
    switch (colorName) {
      case "emerald":
        return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-900/30";
      case "amber":
        return "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border-amber-200/50 dark:border-amber-900/30";
      case "indigo":
        return "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400 border-indigo-200/50 dark:border-indigo-900/30";
      default:
        return "bg-zinc-50 text-zinc-700 dark:bg-zinc-800/30 dark:text-zinc-400 border-zinc-200/50 dark:border-zinc-700/30";
    }
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case "Cpu":
        return <Cpu className="w-3.5 h-3.5" />;
      case "Coins":
        return <Coins className="w-3.5 h-3.5" />;
      case "GraduationCap":
        return <GraduationCap className="w-3.5 h-3.5" />;
      default:
        return <BookOpen className="w-3.5 h-3.5" />;
    }
  };

  const publishDate = post.published_at || post.scheduled_at;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-card border border-zinc-200/60 dark:border-zinc-800/60 transition-all hover:-translate-y-1 hover:shadow-xl hover:border-zinc-300 dark:hover:border-zinc-700">
      {/* Featured Image */}
      <Link href={`/blog/${post.slug}`} className="relative aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
        {post.featured_image ? (
          <Image
            src={post.featured_image}
            alt={post.title}
            fill
            sizes="(max-w-7xl) 33vw, 100vw"
            priority={priority}
            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-tr from-indigo-500/20 via-purple-500/20 to-pink-500/20">
            <BookOpen className="h-10 w-10 text-zinc-400 dark:text-zinc-600 stroke-[1.5]" />
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 mb-3">
          {post.category && (
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getCategoryColor(post.category.color)}`}>
              {getCategoryIcon(post.category.icon)}
              {post.category.name}
            </span>
          )}
          
          <span className="flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500">
            <Clock className="w-3.5 h-3.5" />
            <span>{post.read_time_minutes} min read</span>
          </span>
        </div>

        <h3 className="text-xl font-bold leading-snug tracking-tight text-zinc-900 dark:text-zinc-50 group-hover:text-primary transition-colors line-clamp-2">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400 line-clamp-3">
          {post.meta_description}
        </p>

        {/* Footer info */}
        <div className="mt-auto pt-6 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-400 dark:text-zinc-500">
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formatDate(publishDate)}</span>
          </div>

          <div className="flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" />
            <span>{post.views_count} views</span>
          </div>
        </div>
      </div>
    </article>
  );
}
