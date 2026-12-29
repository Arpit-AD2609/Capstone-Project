import clsx from "clsx";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  // Lifts the card on hover — for cards that are themselves a click target
  // (e.g. wrapped in a <Link> or with an onClick), not passive display cards.
  interactive?: boolean;
}

export function Card({ className, interactive, children, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        "rounded-card border border-border bg-surface p-5 shadow-card transition-shadow duration-200",
        interactive && "hover:shadow-elevated hover:border-border/60",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
