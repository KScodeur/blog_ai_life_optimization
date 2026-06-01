"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { deletePost } from "./actions";
import { 
  FileText, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Calendar, 
  Eye, 
  Clock, 
  Loader2, 
  AlertCircle,
  ExternalLink 
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Post {
  id: string;
  title: string;
  slug: string;
  status: "draft" | "scheduled" | "published";
  scheduled_at: string | null;
  published_at: string | null;
  views_count: number;
  read_time_minutes: number;
  category: Category | null;
  created_at: string;
}

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const supabase = createClient();

  const loadData = async () => {
    try {
      // Load categories
      const { data: catData } = await supabase.from("categories").select("id, name, slug");
      setCategories(catData || []);

      // Load posts
      const { data: postsData } = await supabase
        .from("posts")
        .select("*, category:categories(id, name, slug)")
        .order("created_at", { ascending: false });
      
      setPosts(postsData || []);
    } catch (err) {
      console.warn("Failed to load posts data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = "/admin/login";
        return;
      }
      loadData();
    };
    checkAuth();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this blueprint? This action is permanent.")) {
      return;
    }

    try {
      const result = await deletePost(id);
      if (result && result.error) {
        alert("Error deleting post: " + result.error);
      } else {
        loadData();
      }
    } catch (err) {
      alert("Failed to delete post");
    }
  };

  const getStatusBadge = (post: Post) => {
    switch (post.status) {
      case "published":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-250/20">
            Published
          </span>
        );
      case "scheduled":
        return (
          <span className="inline-flex flex-col items-start gap-1">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400 border border-indigo-250/20">
              Scheduled
            </span>
            {post.scheduled_at && (
              <span className="text-[10px] text-zinc-450 dark:text-zinc-500 font-medium">
                {new Date(post.scheduled_at).toLocaleDateString()} at {new Date(post.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-200/50 dark:border-zinc-700/50">
            Draft
          </span>
        );
    }
  };

  // Filter posts
  const filteredPosts = posts.filter((post) => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || post.status === statusFilter;
    const matchesCategory = categoryFilter === "all" || post.category?.id === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Manage Blueprints
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            Configure SEO settings, edit content structure, or publish AI life optimizations.
          </p>
        </div>

        <Link
          href="/admin/posts/new"
          className="flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow shadow-indigo-650/30 transition-all hover:scale-[1.01]"
        >
          <Plus className="w-4 h-4" />
          <span>New Blueprint</span>
        </Link>
      </div>

      {/* Filters & search */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card border border-zinc-200/60 dark:border-zinc-800/60 p-4 rounded-2xl shadow-sm">
        {/* Search */}
        <div className="relative w-full md:max-w-xs flex items-center">
          <Search className="absolute left-3 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search titles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="published">Published</option>
          </select>

          {/* Category */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Posts Table/List */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-zinc-500 gap-2">
          <Loader2 className="w-8 h-8 animate-spin" />
          <span className="text-sm">Loading Blueprints...</span>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="py-20 border border-dashed rounded-3xl text-center space-y-3 bg-card border-zinc-200 dark:border-zinc-800">
          <FileText className="w-10 h-10 text-zinc-300 dark:text-zinc-650 mx-auto stroke-[1.5]" />
          <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200">No articles found</h3>
          <p className="text-zinc-550 dark:text-zinc-500 max-w-xs mx-auto text-xs">
            We couldn't find any articles matching your search query or active filter profiles.
          </p>
        </div>
      ) : (
        <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-3xl overflow-hidden shadow-sm">
          <div className="divide-y divide-zinc-200/50 dark:divide-zinc-800/40">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20 transition-colors"
              >
                {/* Title & info */}
                <div className="space-y-1.5 max-w-xl">
                  <div className="flex flex-wrap items-center gap-2">
                    {getStatusBadge(post)}
                    
                    {post.category && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 uppercase tracking-wider">
                        {post.category.name}
                      </span>
                    )}
                  </div>
                  
                  <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-150 leading-snug">
                    {post.title}
                  </h3>
                  
                  <div className="flex items-center gap-4 text-xs text-zinc-400 dark:text-zinc-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Created {new Date(post.created_at).toLocaleDateString()}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{post.read_time_minutes} min read</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{post.views_count} views</span>
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 sm:self-center">
                  {post.status === "published" && (
                    <Link
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background hover:bg-zinc-50 dark:hover:bg-zinc-800/40 text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white transition-all cursor-pointer"
                      title="View Article"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  )}

                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background hover:bg-zinc-50 dark:hover:bg-zinc-800/40 text-zinc-500 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 transition-all"
                    title="Edit Article"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Link>

                  <button
                    onClick={() => handleDelete(post.id)}
                    className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background hover:bg-red-50 dark:hover:bg-red-950/20 text-zinc-500 hover:text-red-650 dark:text-zinc-400 dark:hover:text-red-400 transition-all cursor-pointer"
                    title="Delete Article"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
