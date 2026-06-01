"use client";

import { useEffect, useRef } from "react";

interface AnalyticsTrackerProps {
  postId?: string;
}

export default function AnalyticsTracker({ postId }: AnalyticsTrackerProps) {
  const isInitialized = useRef(false);

  useEffect(() => {
    // Prevent run in SSR or multiple runs in strict mode
    if (typeof window === "undefined" || isInitialized.current) return;
    isInitialized.current = true;

    // Get or create persistent visitor ID
    let visitorId = localStorage.getItem("optimized_life_visitor_id");
    if (!visitorId) {
      visitorId = "vis_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      localStorage.setItem("optimized_life_visitor_id", visitorId);
    }

    // Create session ID for this page load
    const sessionId = "sess_" + Math.random().toString(36).substring(2, 15);
    const referrer = document.referrer || null;
    const userAgent = navigator.userAgent;

    // 1. Log Page View
    const logPageView = async () => {
      try {
        await fetch("/api/analytics", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            event_type: "view",
            post_id: postId || null,
            visitor_id: visitorId,
            session_id: sessionId,
            referrer,
            user_agent: userAgent,
          }),
        });
      } catch (err) {
        console.warn("Failed to log page view analytics:", err);
      }
    };

    logPageView();

    // 2. Log periodic read pings (every 10 seconds of active reading)
    let totalActiveSeconds = 0;
    const PING_INTERVAL = 10; // seconds

    const sendPing = async () => {
      // Only log if the document is active and page is focused
      if (document.visibilityState !== "visible") return;

      try {
        await fetch("/api/analytics", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            event_type: "ping",
            post_id: postId || null,
            visitor_id: visitorId,
            session_id: sessionId,
            duration_seconds: PING_INTERVAL,
          }),
        });
        totalActiveSeconds += PING_INTERVAL;
      } catch (err) {
        console.warn("Failed to log reading ping analytics:", err);
      }
    };

    const intervalId = setInterval(sendPing, PING_INTERVAL * 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, [postId]);

  return null;
}
