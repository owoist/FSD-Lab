import type { LucideIcon } from "lucide-react";

// Shared heading block for public content pages.
export default function PageIntro({
  icon: Icon,
  eyebrow,
  title,
  children,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-center gap-2 text-sm font-medium uppercase tracking-wide text-emerald-500">
        <Icon className="size-4" />
        {eyebrow}
      </div>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
        {children}
      </p>
    </section>
  );
}

export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <article className={`rounded-2xl border border-border/70 bg-card p-5 sm:p-6 ${className}`}>
      {children}
    </article>
  );
}
