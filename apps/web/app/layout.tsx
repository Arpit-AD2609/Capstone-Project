import type { Metadata } from "next";
import { QueryProvider } from "@/lib/query-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Placivo",
  description: "AI-powered campus placement intelligence and student talent ecosystem.",
};

// Runs before first paint so the stored theme is applied with no flash of the
// wrong colour scheme. Kept inline (not a component) for exactly that reason.
const THEME_INIT_SCRIPT = `
(function () {
  try {
    var stored = localStorage.getItem("placivo-theme");
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (stored === "dark" || (!stored && prefersDark)) {
      document.documentElement.classList.add("dark");
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
