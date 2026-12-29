import clsx from "clsx";

// Plain (non-client) button class helper so BOTH server and client components
// can style a link/element as a button. <Button> (a client component) and any
// server component that renders a button-styled <Link> share this exact set of
// classes instead of hand-duplicating them.

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-brand text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-hover hover:shadow-md hover:shadow-brand/25",
  secondary: "bg-surface border border-border text-foreground hover:bg-surface-hover hover:border-border/70",
  ghost: "text-foreground hover:bg-surface-hover",
  danger: "bg-danger/10 text-danger hover:bg-danger/20",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "text-sm px-3 py-1.5 gap-1.5",
  md: "text-sm px-4 py-2 gap-2",
};

export function buttonClasses(
  variant: ButtonVariant = "secondary",
  size: ButtonSize = "sm",
  className?: string,
): string {
  return clsx(
    "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150 active:scale-[0.98]",
    "disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 disabled:shadow-none",
    variantClasses[variant],
    sizeClasses[size],
    className,
  );
}
