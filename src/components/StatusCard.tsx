import type { HealthLevel, HealthResult } from "@/types/health";

const LEVEL_STYLES: Record<HealthLevel, { dot: string; badge: string; label: string }> = {
  ok: {
    dot: "bg-success",
    badge: "bg-success/10 text-success ring-1 ring-success/30",
    label: "OK",
  },
  warn: {
    dot: "bg-warning",
    badge: "bg-warning/10 text-warning ring-1 ring-warning/30",
    label: "Atención",
  },
  error: {
    dot: "bg-danger",
    badge: "bg-danger/10 text-danger ring-1 ring-danger/30",
    label: "Error",
  },
};

interface StatusCardProps {
  title: string;
  result: HealthResult;
}

export function StatusCard({ title, result }: StatusCardProps) {
  const styles = LEVEL_STYLES[result.level];

  return (
    <div className="border-border bg-surface hover:border-primary/40 rounded-xl border p-4 shadow-sm transition-colors">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${styles.dot}`}
            aria-hidden
          />
          <h3 className="text-foreground text-sm font-medium">{title}</h3>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles.badge}`}
          role="status"
        >
          {result.label}
        </span>
      </div>
      <p className="text-muted mt-2 text-sm">{result.detail}</p>
    </div>
  );
}
