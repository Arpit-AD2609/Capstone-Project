// Augments Express's Request with the fields our middleware attach.
// Kept in `shared/middleware` (not scattered) so every module sees the same
// shape. When real auth (AUTH-004/009) replaces mock-auth.middleware.ts,
// only this file's source of truth changes, not every module's routes.
//
// Augmenting the global `Express` namespace (not the "express" module
// directly) is the pattern that actually reaches express-serve-static-core's
// Request interface, which is what RequestHandler/Router are typed against.
export {};

declare global {
  namespace Express {
    interface Request {
      studentId: string;
      // Only set on routes behind mockAdminMiddleware (companies, jobs) —
      // unlike studentId, not every route has an admin actor.
      adminId: string;
    }
  }
}
