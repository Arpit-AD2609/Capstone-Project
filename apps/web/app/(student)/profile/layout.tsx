import { Tabs } from "@/components/Tabs";

const PROFILE_TABS = [
  { href: "/profile", label: "Overview" },
  { href: "/profile/academic", label: "Academic" },
  { href: "/profile/skills", label: "Skills" },
  { href: "/profile/projects", label: "Projects" },
  { href: "/profile/experience", label: "Experience" },
  { href: "/profile/external-profiles", label: "External Profiles" },
  { href: "/profile/certifications", label: "Certifications" },
  { href: "/profile/hackathons", label: "Hackathons" },
  { href: "/profile/open-source", label: "Open Source" },
  { href: "/profile/resumes", label: "Resumes" },
];

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Student Profile</h1>
        <p className="text-sm text-muted">Your central Talent Profile — feeds eligibility, resumes, and prep.</p>
      </div>
      <Tabs items={PROFILE_TABS} />
      <div>{children}</div>
    </div>
  );
}
