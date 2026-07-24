"use client";

import { useEffect } from "react";
import { startRealtime } from "@/lib/realtime";

/**
 * Mounts once in the authenticated app shell. Starts the Supabase Realtime
 * channel that keeps every store in sync across tabs/devices, and registers
 * the PWA service worker for offline shell caching.
 *
 * Renders nothing.
 */
export function RealtimeSync() {
  useEffect(() => {
    const stop = startRealtime();
    return () => stop();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    // Register the SW after window load so it doesn't block first paint.
    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // SW registration failure shouldn't break the app.
      });
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);

  return null;
}
