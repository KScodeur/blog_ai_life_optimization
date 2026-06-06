"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { deletePost } from "./actions";
import { FileText, Plus, Search, Edit2, Trash2, Loader2 } from "lucide-react";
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
      const { data: catData } = await supabase.from("categories").select("id, name, slug");
      setCategories(catData || []);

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
      await loadData();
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

  const filteredPosts = posts.filter((post) => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || post.status === statusFilter;
    const matchesCategory = categoryFilter === "all" || post.category?.id === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Gérer les articles
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">
            Configurez, éditez et publiez vos articles depuis le tableau de bord.
          </p>
        </div>

        <Link
          href="/admin/posts/new"
          className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/10 transition hover:bg-indigo-700"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvel article</span>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher un titre..."
            className="w-full rounded-2xl border border-zinc-200 bg-background px-10 py-3 text-sm text-foreground outline-none transition focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-2xl border border-zinc-200 bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
        >
          <option value="all">Tous les statuts</option>
          <option value="draft">Brouillon</option>
          <option value="scheduled">Planifié</option>
          <option value="published">Publié</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-2xl border border-zinc-200 bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
        >
          <option value="all">Toutes les catégories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="py-20 text-center text-zinc-500">
          <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin" />
          Chargement des articles...
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-200 bg-card p-12 text-center text-zinc-500">
          <FileText className="mx-auto mb-4 h-10 w-10" />
          <h2 className="mb-2 text-xl font-bold text-zinc-900 dark:text-zinc-100">Aucun article trouvé</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Aucun article ne correspond à votre recherche ou aux filtres sélectionnés.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-card shadow-sm">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-zinc-900 text-white uppercase tracking-[0.12em]">
              <tr>
                <th className="px-6 py-4">Titre</th>
                <th className="px-6 py-4">Catégorie</th>
                <th className="px-6 py-4">Statut</th>
                <th className="px-6 py-4">Créé le</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPosts.map((post) => (
                <tr key={post.id} className="border-t border-zinc-200 dark:border-zinc-800 last:border-b-0">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">{post.title}</div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">{post.slug}</div>
                  </td>
                  <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300">{post.category?.name || "Aucune"}</td>
                  <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300">{post.status}</td>
                  <td className="px-6 py-4 text-zinc-600 dark:text-zinc-300">{formatDate(post.created_at)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <Link
                        href={`/admin/posts/${post.id}/edit`}
                        className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(post.id)}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 dark:bg-red-950/20 dark:text-red-200 dark:hover:bg-red-900"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
