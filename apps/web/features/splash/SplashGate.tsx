"use client";

// Decides whether the splash plays, and renders it as an overlay ON TOP of the
// real app (never instead of it). The app tree always mounts underneath, so
// data fetching / routing / auth are never blocked or delayed by the splash.
//
// Shows once per browser session (sessionStorage). First paint optimistically
// includes the splash so first-time visitors never see a flash of the dashboard
// before it; returning visitors have it retracted on mount.

import { useEffect, useState } from "react";
import { SplashScreen } from "./SplashScreen";
import { SPLASH_SEEN_KEY } from "./splash-content";

export function SplashGate({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SPLASH_SEEN_KEY) === "1";
    } catch {
      // storage unavailable — just play the splash
    }
    if (seen) setVisible(false);
  }, []);

  const handleExited = () => {
    try {
      sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <>
      {children}
      {visible && <SplashScreen onExited={handleExited} />}
    </>
  );
}
