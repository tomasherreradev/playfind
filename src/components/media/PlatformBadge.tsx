import Image from "next/image";
import { providerLogoUrl } from "@/integrations/tmdb/images";

interface PlatformBadgeProps {
  name: string;
  logoPath: string | null;
  highlighted?: boolean;
  size?: "sm" | "md";
}

/** Chip con el logo (y nombre opcional) de una plataforma. */
export function PlatformBadge({
  name,
  logoPath,
  highlighted = false,
  size = "sm",
}: PlatformBadgeProps) {
  const dimension = size === "md" ? 32 : 24;
  const logo = providerLogoUrl(logoPath);

  return (
    <span
      title={name}
      className={[
        "inline-flex items-center gap-1.5 rounded-md border px-1.5 py-1",
        highlighted
          ? "border-primary/60 bg-primary/15 ring-1 ring-primary/40"
          : "border-border bg-surface-2",
      ].join(" ")}
    >
      {logo ? (
        <Image
          src={logo}
          alt={name}
          width={dimension}
          height={dimension}
          className="rounded"
          unoptimized
        />
      ) : (
        <span className="text-muted text-xs">{name}</span>
      )}
    </span>
  );
}
