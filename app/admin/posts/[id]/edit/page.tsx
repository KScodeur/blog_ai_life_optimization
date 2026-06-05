import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PostEditor from "@/components/admin/PostEditor";

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage(props: EditPostPageProps) {
  // Await params in Next.js 16
  const { id } = await props.params;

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
    { id: "1", name: "AI Productivity" },
    { id: "2", name: "Money-Making" },
    { id: "3", name: "Learning Optimization" },
  ];

  // 3. Fetch post details
  const { data: post } = await supabase
    .from("posts")
    .select("*")
    .eq("id", id)
    .single();

  if (!post) {
    notFound();
  }

  return <PostEditor categories={categoriesList} post={post} />;
}
