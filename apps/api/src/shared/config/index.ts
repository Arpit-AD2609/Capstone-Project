function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config = {
  env: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: required("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/placivo?schema=public"),
  storageDir: process.env.STORAGE_DIR ?? "uploads",
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:3000",
  // No auth yet (per instruction). This is the id of a seeded demo Student
  // that the mock-auth middleware attaches to every request as req.studentId.
  // Swapping in real authentication later is a one-line change to
  // shared/middleware/auth.middleware.ts, not a change to any module.
  mockStudentEmail: process.env.MOCK_STUDENT_EMAIL ?? "roshan.demo@placivo.dev",
  // Same TEMPORARY stand-in pattern as mockStudentEmail, for the T&P Admin
  // side — see shared/middleware/mock-admin-auth.middleware.ts.
  mockAdminEmail: process.env.MOCK_ADMIN_EMAIL ?? "tp-admin.demo@placivo.dev",
  // shared/ai-client's only target, per ARCHITECTURE.md §12.2 — internal-only,
  // service-token-authenticated, never called from anywhere but ai-client.
  aiServiceUrl: process.env.AI_SERVICE_URL ?? "http://localhost:8000",
  aiServiceToken: process.env.AI_SERVICE_TOKEN ?? "dev-local-token",
  // external-profiles/adapters/github.adapter.ts's only consumer of this —
  // optional: without it, repo/language stats still sync, just not the
  // contribution calendar (GitHub's GraphQL API requires auth for that).
  githubToken: process.env.GITHUB_TOKEN,
} as const;
