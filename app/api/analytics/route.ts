import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const { 
      event_type, 
      post_id, 
      visitor_id, 
      session_id, 
      duration_seconds, 
      referrer, 
      user_agent 
    } = await request.json();

    if (!event_type || !visitor_id || !session_id) {
      return NextResponse.json(
        { error: "Missing required analytics payload parameters." },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const { error } = await supabase.from("analytics_events").insert([
      {
        post_id: post_id || null,
        event_type,
        visitor_id,
        session_id,
        duration_seconds: duration_seconds || 0,
        referrer: referrer || null,
        user_agent: user_agent || null,
      },
    ]);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to log analytics event" },
      { status: 500 }
    );
  }
}
