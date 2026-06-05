"use client";

import { useState, useEffect, useTransition } from "react";
import { createCategory, deleteCategory, updateCategory } from "./actions";
import { createClient } from "@/lib/supabase/client";
import {
  Cpu,
  Coins,
  GraduationCap,
  BookOpen,
  Trash2,
  Plus,
  Loader2,
  AlertCircle,
  HelpCircle,
  Check, MessageCircle, Settings, Star
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string;
  icon: string;
}

const COLORS = ["emerald", "amber", "indigo", "violet", "rose", "blue"];
const ICONS = ["BookOpen", "HelpCircle", "MessageCircle", "Settings", "Star"];

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [activeColor, setActiveColor] = useState("indigo");
  const [activeIcon, setActiveIcon] = useState("BookOpen");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editDescription, setEditDescription] = useState<string | null>("");
  const [editColor, setEditColor] = useState("indigo");
  const [editIcon, setEditIcon] = useState("BookOpen");
  const [isPending, startTransition] = useTransition();

  const supabase = createClient();

  const loadCategories = async () => {
    try {
      const { data } = await supabase.from("categories").select("*").order("name");
      setCategories(data || []);
    } catch (err) {
      console.warn("Failed to load categories:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Quick auth check client-side (layout does it server side)
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = "/admin/login";
        return;
      }
      loadCategories();
    };
    checkAuth();
  }, []);

  const handleAddCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const formData = new FormData(e.currentTarget);
    formData.append("color", activeColor);
    formData.append("icon", activeIcon);

    startTransition(async () => {
      const result = await createCategory(formData);
      if (result && result.error) {
        setFormError(result.error);
      } else {
        // Clear inputs
        (e.target as HTMLFormElement).reset();
        setActiveColor("indigo");
        setActiveIcon("BookOpen");
        loadCategories();
      }
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category? Any posts attached will lose their category association.")) {
      return;
    }

    try {
      const result = await deleteCategory(id);
      if (result && result.error) {
        alert("Error: " + result.error);
      } else {
        loadCategories();
      }
    } catch (err) {
      alert("Failed to delete category");
    }
  };

  const handleStartEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditSlug(cat.slug);
    setEditDescription(cat.description || "");
    setEditColor(cat.color || "indigo");
    setEditIcon(cat.icon || "BookOpen");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditSlug("");
    setEditDescription("");
    setEditColor("indigo");
    setEditIcon("BookOpen");
  };

  const handleSaveEdit = async (id: string) => {
    const fd = new FormData();
    fd.append("name", editName);
    fd.append("slug", editSlug);
    fd.append("description", editDescription || "");
    fd.append("color", editColor);
    fd.append("icon", editIcon);

    startTransition(async () => {
      const result = await updateCategory(id, fd);
      if (result && result.error) {
        alert("Update error: " + result.error);
      } else {
        handleCancelEdit();
        loadCategories();
      }
    });
  };

  const iconMap: Record<string, React.ReactNode> = {
    Cpu: <Cpu className="w-5 h-5" />,
    Coins: <Coins className="w-5 h-5" />,
    GraduationCap: <GraduationCap className="w-5 h-5" />,
    HelpCircle: <HelpCircle className="w-5 h-5" />,
    BookOpen: <BookOpen className="w-5 h-5" />,
    MessageCircle: <MessageCircle className="w-5 h-5" />,
    Settings: <Settings className="w-5 h-5" />,
    Star: <Star className="w-5 h-5" />,
  };

  const getCategoryIcon = (iconName: string) => {
    return iconMap[iconName] ?? <BookOpen className="w-5 h-5" />;
  };

  const getCategoryColor = (colorName: string) => {
    switch (colorName) {
      case "emerald":
        return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-250/20";
      case "amber":
        return "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border-amber-250/20";
      case "indigo":
        return "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400 border-indigo-250/20";
      case "violet":
        return "bg-violet-50 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400 border-violet-250/20";
      case "rose":
        return "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 border-rose-250/20";
      default:
        return "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border-blue-250/20";
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
          Manage Categories
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">
          Add, adjust, or remove categories to structure your AI Optimization blueprints.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* List of categories */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Active Categories
          </h2>

          {loading ? (
            <div className="py-12 flex items-center justify-center text-zinc-500">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              <span>Loading Categories...</span>
            </div>
          ) : categories.length === 0 ? (
            <div className="p-8 border border-dashed rounded-2xl text-center text-zinc-400">
              <BookOpen className="w-8 h-8 mx-auto stroke-[1.5] mb-2" />
              <span>No categories created yet. Setup your first using the form.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-5 flex flex-col justify-between hover:shadow-md transition-shadow relative group"
                >
                  {editingId === cat.id ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="px-3 py-2 rounded-xl border border-zinc-200 bg-background text-foreground text-sm w-2/3"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(cat.id)}
                            className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="px-3 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2">
                        <input
                          type="text"
                          value={editSlug}
                          onChange={(e) => setEditSlug(e.target.value)}
                          className="px-3 py-2 rounded-xl border border-zinc-200 bg-background text-foreground text-sm"
                        />
                        <textarea
                          rows={2}
                          value={editDescription || ""}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="px-3 py-2 rounded-xl border border-zinc-200 bg-background text-foreground text-sm"
                        />

                        <div className="flex items-center gap-2">
                          {COLORS.map((col) => (
                            <button
                              key={col}
                              type="button"
                              onClick={() => setEditColor(col)}
                              className={`w-6 h-6 rounded-full border ${col === "emerald" ? "bg-emerald-500" :
                                  col === "amber" ? "bg-amber-500" :
                                    col === "indigo" ? "bg-indigo-500" :
                                      col === "violet" ? "bg-violet-500" :
                                        col === "rose" ? "bg-rose-500" : "bg-blue-500"
                                } ${editColor === col ? "ring-2 ring-primary ring-offset-2" : ""}`}
                            />
                          ))}

                          {ICONS.map((ico) => (
                            <button
                              key={ico}
                              type="button"
                              onClick={() => setEditIcon(ico)}
                              className={`p-2 rounded-xl border ${editIcon === ico ? "bg-indigo-600 text-white" : "bg-background text-zinc-500"}`}
                            >
                              {getCategoryIcon(ico)}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryColor(cat.color)}`}>
                          {getCategoryIcon(cat.icon)}
                          {cat.name}
                        </span>

                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(cat)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all"
                            title="Edit Category"
                          >
                            <Settings className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDelete(cat.id)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-650 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all cursor-pointer"
                            title="Delete Category"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                        Slug: /{cat.slug}
                      </p>

                      {cat.description && (
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                          {cat.description}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Create category Form */}
        <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl p-6 shadow-sm h-max space-y-6">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Create Category
          </h2>

          <form onSubmit={handleAddCategory} className="space-y-4">
            {formError && (
              <div className="flex items-center gap-2 p-3.5 rounded-xl bg-red-50 text-red-800 dark:bg-red-950/20 dark:text-red-400 border border-red-200/40 dark:border-red-900/35 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Name */}
            <div className="space-y-1.5">
              <label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                Category Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                placeholder="e.g. Health Optimization"
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            {/* Slug */}
            <div className="space-y-1.5">
              <label htmlFor="slug" className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                Slug URL Path
              </label>
              <input
                type="text"
                id="slug"
                name="slug"
                required
                placeholder="e.g. health-optimization"
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label htmlFor="description" className="text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                placeholder="Short explanation of what this topic discusses..."
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            {/* Color Selector */}
            <div className="space-y-2">
              <span className="block text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                Select Theme Color
              </span>
              <div className="flex items-center gap-2">
                {COLORS.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setActiveColor(col)}
                    className={`w-6 h-6 rounded-full border border-zinc-200 dark:border-zinc-800 cursor-pointer flex items-center justify-center transition-all ${col === "emerald" ? "bg-emerald-500" :
                        col === "amber" ? "bg-amber-500" :
                          col === "indigo" ? "bg-indigo-500" :
                            col === "violet" ? "bg-violet-500" :
                              col === "rose" ? "bg-rose-500" : "bg-blue-500"
                      } ${activeColor === col ? "ring-2 ring-primary ring-offset-2 scale-110" : ""}`}
                  >
                    {activeColor === col && <Check className="w-3.5 h-3.5 text-white" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Icon Selector */}
            <div className="space-y-2">
              <span className="block text-xs font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                Select Icon
              </span>
              <div className="flex items-center gap-2.5">
                {ICONS.map((ico) => (
                  <button
                    key={ico}
                    type="button"
                    onClick={() => setActiveIcon(ico)}
                    className={`p-2 rounded-xl border cursor-pointer transition-all ${activeIcon === ico
                        ? "bg-indigo-600 text-white border-transparent shadowScale"
                        : "bg-background text-zinc-500 border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
                      }`}
                  >
                    {getCategoryIcon(ico)}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-all shadow shadow-indigo-650/30 flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed hover:scale-[1.01] active:scale-[0.99] mt-6"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Adding Category...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Create Category</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
