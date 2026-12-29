import clsx from "clsx";
import { Button } from "./Button";

// Centralized data-state rendering — every list/section in the app uses
// <QueryState> instead of re-implementing loading/empty/error branches per
// component (PART 6 of the implementation brief: every dashboard component
// must handle Loading/Empty/Success/Error/Not-connected/Pending/Unverified/
// No-data — the last four are content-specific and handled by each section's
// own empty-state copy; the first four are handled here, once).

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx("animate-pulse rounded-md bg-surface-hover", className)} />;
}

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border py-10 text-center">
      {icon && <div className="mb-1 text-muted" aria-hidden="true">{icon}</div>}
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      {action && (
        <Button size="sm" variant="secondary" className="mt-2" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-2 rounded-lg border border-danger/30 bg-danger/5 py-8 text-center">
      <p className="text-sm font-medium text-danger">Something went wrong</p>
      <p className="max-w-sm text-sm text-muted">{message ?? "Please try again."}</p>
      {onRetry && (
        <Button size="sm" variant="secondary" className="mt-2" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

export function QueryState<T>({
  isLoading,
  isError,
  error,
  data,
  onRetry,
  empty,
  loadingFallback,
  children,
}: {
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
  data: T | undefined;
  onRetry?: () => void;
  empty?: { title: string; description?: string; action?: { label: string; onClick: () => void } };
  loadingFallback?: React.ReactNode;
  children: (data: T) => React.ReactNode;
}) {
  if (isLoading) return <>{loadingFallback ?? <ListSkeleton />}</>;
  if (isError) return <ErrorState message={error instanceof Error ? error.message : undefined} onRetry={onRetry} />;

  const isEmptyArray = Array.isArray(data) && data.length === 0;
  if (data === undefined || data === null || isEmptyArray) {
    if (empty) return <EmptyState {...empty} />;
    return null;
  }

  return <>{children(data)}</>;
}
