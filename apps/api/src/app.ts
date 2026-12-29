import "./shared/middleware/types";
import express from "express";
import cors from "cors";
import { config } from "./shared/config";
import { checkDatabaseHealth } from "./shared/database/client";
import { mockAuthMiddleware } from "./shared/middleware/mock-auth.middleware";
import { mockAdminMiddleware } from "./shared/middleware/mock-admin-auth.middleware";
import { errorMiddleware } from "./shared/middleware/error.middleware";

import { studentsRouter } from "./modules/students";
import { academicRouter } from "./modules/talent-profile/academic";
import { skillsRouter } from "./modules/talent-profile/skills";
import { projectsRouter } from "./modules/talent-profile/projects";
import { experienceRouter } from "./modules/talent-profile/experience";
import { certificationsRouter } from "./modules/talent-profile/certifications";
import { hackathonsRouter } from "./modules/talent-profile/hackathons";
import { openSourceRouter } from "./modules/talent-profile/open-source";
import { completenessRouter } from "./modules/talent-profile/completeness";
import { externalProfilesRouter } from "./modules/external-profiles";
import { resumesRouter } from "./modules/resumes";
import { dashboardRouter } from "./modules/dashboard";
import { companiesRouter } from "./modules/companies";
import { jobsRouter } from "./modules/jobs";
import { eligibilityRouter } from "./modules/eligibility";

export function createApp() {
  const app = express();

  app.use(cors({ origin: config.corsOrigin, credentials: true }));
  app.use(express.json());

  app.get("/health", async (_req, res) => {
    const dbHealthy = await checkDatabaseHealth();
    res.status(dbHealthy ? 200 : 503).json({ status: dbHealthy ? "ok" : "degraded", db: dbHealthy });
  });

  // Every route below stands in for what will later be a real
  // requireAuth + requireSelfOrAdmin guard (AUTH-009/010). For now,
  // mockAuthMiddleware attaches req.studentId from the seeded demo student —
  // see shared/middleware/mock-auth.middleware.ts for why, and CLAUDE.md §5
  // for the rule this satisfies (never trust a client-supplied studentId).
  app.use(mockAuthMiddleware);

  // Route mounting matches the API domains from PROJECT_SPECIFICATION.md §9
  // and ARCHITECTURE.md §9 — /profile/* for the Talent Profile, /dashboard
  // for the aggregate view.
  app.use("/api/profile", studentsRouter);
  app.use("/api/profile/academic", academicRouter);
  app.use("/api/profile/skills", skillsRouter);
  app.use("/api/profile/projects", projectsRouter);
  app.use("/api/profile/experience", experienceRouter);
  app.use("/api/profile/certifications", certificationsRouter);
  app.use("/api/profile/hackathons", hackathonsRouter);
  app.use("/api/profile/open-source", openSourceRouter);
  app.use("/api/profile/completeness", completenessRouter);
  app.use("/api/profile/external-platforms", externalProfilesRouter);
  app.use("/api/profile/resumes", resumesRouter);
  app.use("/api/dashboard", dashboardRouter);

  // T&P Admin routes — matches PROJECT_SPECIFICATION.md §9's canonical
  // unprefixed /companies, /jobs naming (not /admin/*, which is reserved for
  // /admin/evidence and /admin/audit). mockAdminMiddleware is scoped to just
  // these two routers, not global, since they're the only routes with an
  // admin actor in this pass — see mock-admin-auth.middleware.ts.
  app.use("/api/companies", mockAdminMiddleware, companiesRouter);
  app.use("/api/jobs", mockAdminMiddleware, jobsRouter);

  // Student-facing: published jobs enriched with this student's own
  // eligibility + skill gap. Not admin-gated — see eligibility.routes.ts.
  app.use("/api/eligibility", eligibilityRouter);

  app.use((req, res) => {
    res.status(404).json({ error: { code: "NOT_FOUND", message: `No route for ${req.method} ${req.path}` } });
  });

  app.use(errorMiddleware);

  return app;
}
