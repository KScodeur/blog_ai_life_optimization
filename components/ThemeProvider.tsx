"use client";

import { useEffect } from "react";

export default function ThemeProvider() {
    useEffect(() => {
        try {
            const saved = typeof window !== "undefined" ? localStorage.getItem("theme") : null;
            const prefersDark = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
            const root = document.documentElement;

            const isDark = saved === "dark" || (!saved && prefersDark);
            if (isDark) root.classList.add("dark");
            else root.classList.remove("dark");

            const mq = window.matchMedia("(prefers-color-scheme: dark)");
            const handler = (e: MediaQueryListEvent) => {
                const s = localStorage.getItem("theme");
                if (!s) {
                    if (e.matches) root.classList.add("dark");
                    else root.classList.remove("dark");
                }
            };

            if (mq.addEventListener) mq.addEventListener("change", handler);
            else mq.addListener(handler);

            return () => {
                if (mq.removeEventListener) mq.removeEventListener("change", handler);
                else mq.removeListener(handler);
            };
        } catch (err) {
            // ignore
        }
    }, []);

    return null;
}
