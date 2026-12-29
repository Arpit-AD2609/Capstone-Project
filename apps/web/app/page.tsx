import type { Metadata } from "next";
import { SplashGate } from "@/features/splash";
import { HomePage } from "@/features/home";

export const metadata: Metadata = {
  title: "PLACIVO — AI-Powered Campus Placement & Career Preparation",
  description:
    "PLACIVO connects verified campus placement opportunities to eligibility, a job-specific resume, and personalized preparation.",
};

// The public landing page. The splash animation plays here (once per browser
// session) and then reveals the page underneath — it is NOT mounted on the
// dashboard or any other route.
export default function RootPage() {
  return (
    <SplashGate>
      <HomePage />
    </SplashGate>
  );
}
