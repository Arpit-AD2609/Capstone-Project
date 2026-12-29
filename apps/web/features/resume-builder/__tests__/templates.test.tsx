import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import type { GeneratedResume } from "@/features/student-profile/types";
import { RESUME_TEMPLATES, getTemplate } from "../templates/registry";

const RESUME: GeneratedResume = {
  header: {
    fullName: "Roshan Shaikh",
    email: "roshan@example.com",
    phone: "+91 90000 00000",
    location: "Pune, India",
    links: [{ label: "GitHub", url: "github.com/roshan" }],
  },
  summary: "Final-year CS student focused on full-stack and applied AI.",
  education: [
    { institution: "JSPM RSCOE", credential: "B.Tech, CSBS", location: "Pune", dates: "2022 - 2026", details: ["CGPA 8.6/10"] },
  ],
  experience: [
    { organization: "Infosys", role: "AI Intern", location: "Remote", dates: "2026", bullets: ["Built an ML pipeline for X."] },
  ],
  projects: [
    { name: "Job Tracker", techStack: "React, Node.js", dates: "2025", link: null, bullets: ["Shipped a Kanban board."] },
  ],
  skills: [{ category: "Languages", items: ["Python", "TypeScript"] }],
  achievements: ["Winner, Hackathon 2025"],
  certifications: [{ name: "ML & Its Applications", issuer: "NPTEL" }],
};

describe("resume templates", () => {
  it("exposes exactly the four registered templates", () => {
    expect(RESUME_TEMPLATES.map((t) => t.id)).toEqual(["jake", "compact", "dense", "modern"]);
  });

  it("getTemplate falls back to the first template for an unknown id", () => {
    expect(getTemplate(null).id).toBe("jake");
    expect(getTemplate("nope" as never).id).toBe("jake");
  });

  it.each(RESUME_TEMPLATES.map((t) => [t.id, t.Component] as const))(
    "%s renders the candidate's real content",
    (_id, Component) => {
      const { unmount } = render(<Component resume={RESUME} />);
      expect(screen.getByRole("heading", { name: "Roshan Shaikh" })).toBeInTheDocument();
      expect(screen.getByText(/Job Tracker/)).toBeInTheDocument();
      expect(screen.getByText(/Winner, Hackathon 2025/)).toBeInTheDocument();
      unmount();
    },
  );

  it("renders without crashing when whole sections are empty", () => {
    const bare: GeneratedResume = {
      header: { fullName: "Nobody", links: [] },
      education: [],
      experience: [],
      projects: [],
      skills: [],
      achievements: [],
      certifications: [],
    };
    const First = RESUME_TEMPLATES[0].Component;
    render(<First resume={bare} />);
    expect(screen.getByRole("heading", { name: "Nobody" })).toBeInTheDocument();
  });
});
