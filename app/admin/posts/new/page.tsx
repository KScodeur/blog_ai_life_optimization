import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PostEditor from "@/components/admin/PostEditor";

export default async function NewPostPage() {
  const supabase = await createClient();

  // 1. Auth check
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/admin/login");
  }

  // 2. Fetch categories
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("name");

  const categoriesList = categories || [
    { id: "1", name: "Productivité IA" },
    { id: "2", name: "Génération de revenus" },
    { id: "3", name: "Optimisation de l'apprentissage" },
  ];

  return <PostEditor categories={categoriesList} post={null} />;
}
