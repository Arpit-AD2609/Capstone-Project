import type { NextFunction, Request, Response } from "express";
import { prisma } from "../database/client";
import { config } from "../config";

/**
 * TEMPORARY stand-in for real T&P Admin authentication, mirroring
 * mock-auth.middleware.ts's approach for students. Attaches `req.adminId`
 * from a single seeded demo AdminUser (see prisma/seed.ts) the same way a
 * real JWT-auth + requireRole('TP_ADMIN') guard would.
 *
 * Mounted only on the companies/jobs routers (not globally) — those are the
 * only routes with an admin actor in this pass. Swapping this file for a
 * real admin auth + RBAC guard later is a one-file change per route mount.
 *
 * This must never be used as a model for production auth: it does not
 * verify any credential or role.
 */
let cachedDemoAdminId: string | null = null;

export async function mockAdminMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    if (!cachedDemoAdminId) {
      const admin = await prisma.adminUser.findUnique({
        where: { email: config.mockAdminEmail },
        select: { id: true },
      });

      if (!admin) {
        res.status(500).json({
          error: {
            code: "MOCK_ADMIN_MISSING",
            message:
              "No demo admin found. Run `pnpm db:seed` from the repository root (or `pnpm prisma:seed` inside apps/api) before using the admin API without real authentication.",
          },
        });
        return;
      }

      cachedDemoAdminId = admin.id;
    }

    req.adminId = cachedDemoAdminId;
    next();
  } catch (error) {
    next(error);
  }
}
