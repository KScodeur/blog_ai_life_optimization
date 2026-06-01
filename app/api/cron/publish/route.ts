import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const secret = searchParams.get("secret");

    const expectedSecret = process.env.CRON_SECRET;
    
    // Simple verification check to secure the endpoint
    if (expectedSecret && secret !== expectedSecret) {
      return NextResponse.json({ error: "Unauthorized cron execution." }, { status: 401 });
    }

    // Create bypass RLS admin client
    const supabase = createAdminClient();

    // Query all scheduled posts where scheduled_at is past or equal to now
    const now = new Date().toISOString();
    const { data: postsToPublish, error: selectError } = await supabase
      .from("posts")
      .select("id, title, slug")
      .eq("status", "scheduled")
      .lte("scheduled_at", now);

    if (selectError) {
      throw new Error(`Select error: ${selectError.message}`);
    }

    if (!postsToPublish || postsToPublish.length === 0) {
      return NextResponse.json({ message: "No scheduled posts are due for publication at this time." });
    }

    const idsToPublish = postsToPublish.map((p: any) => p.id);

    // Update their status and set published_at
    const { error: updateError } = await supabase
      .from("posts")
      .update({
        status: "published",
        published_at: now,
        updated_at: now,
      })
      .in("id", idsToPublish);

    if (updateError) {
      throw new Error(`Update error: ${updateError.message}`);
    }

    // Revalidate main page cache
    revalidatePath("/");
    postsToPublish.forEach((p: any) => {
      revalidatePath(`/blog/${p.slug}`);
    });

    return NextResponse.json({
      message: `Successfully published ${postsToPublish.length} scheduled articles.`,
      published: postsToPublish.map((p: any) => ({ title: p.title, slug: p.slug })),
    });
  } catch (err: any) {
    console.error("Cron publication failure:", err);
    return NextResponse.json(
      { error: err.message || "Failed to execute publication cron task" },
      { status: 500 }
    );
  }
}
