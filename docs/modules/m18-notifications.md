# M18 — Notifications

Notifies students about time-sensitive or status-changing placement events.

## Notification types
New job, deadline reminder, assessment, interview, application status, profile completion,
preparation reminders, certification status, admin announcements.

## Channels
In-app, email, push notifications where supported.

## Constraints (CLAUDE.md)
- New cross-module side effects (e.g. "job published → notify students") go through the
  in-process **domain event bus** (`apps/api/src/shared/events`), not a direct
  service-to-service call from `jobs` into `notifications`.
- Independent lifecycle — future extraction candidate per `docs/ARCHITECTURE.md`.

## Module mapping
- Backend: `apps/api/src/modules/notifications/`, triggered via `shared/events` subscriptions
- Frontend: `apps/web/features/notifications/`

## Related modules
- Publishers: [m08-job-opportunity-management.md](m08-job-opportunity-management.md), [m19-applications-tracking.md](m19-applications-tracking.md),
  [m16-ai-mock-interview.md](m16-ai-mock-interview.md), [m23-verification-layer.md](m23-verification-layer.md) — all emit domain events this module listens for

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M18 — Notifications"
