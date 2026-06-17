import { gradientFor } from "@/lib/gradients";
import type { ListingPhoto } from "@/lib/types";

interface PhotoProps {
  photo?: ListingPhoto;
  className?: string;
  /** Show the mono caption label in the corner (mockup style). */
  showLabel?: boolean;
  rounded?: boolean;
}

/**
 * Styled gradient placeholder standing in for a listing photo. Reserves its own
 * box (no layout shift) and optionally shows the descriptive label.
 */
export function Photo({
  photo,
  className = "",
  showLabel = true,
  rounded = false,
}: PhotoProps) {
  return (
    <div
      className={`relative overflow-hidden bg-sand-100 ${rounded ? "rounded-2xl" : ""} ${className}`}
      style={{ background: gradientFor(photo?.gradient ?? "") }}
      role="img"
      aria-label={photo?.label ?? "Property photo"}
    >
      {showLabel && photo?.label ? (
        <span className="pointer-events-none absolute bottom-2 left-2.5 font-mono text-[10px] text-white/80">
          {photo.label}
        </span>
      ) : null}
    </div>
  );
}
