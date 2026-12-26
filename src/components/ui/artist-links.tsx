"use client";

import Link from "next/link";
import { ArtistCredit } from "@/api/api.service";
import { cn } from "@/lib/utils";

interface ArtistLinksProps {
  artists?: ArtistCredit[];
  fallbackName?: string;
  fallbackId?: string | null;
  className?: string;
  linkClassName?: string;
}

/**
 * Renders Spotify-style comma-separated artist names where EVERY artist is an individual link
 * to `/user/artist/[id]` without triggering parent row click handlers.
 */
export function ArtistLinks({
  artists,
  fallbackName = "Unknown Artist",
  fallbackId,
  className,
  linkClassName,
}: ArtistLinksProps) {
  if (artists && artists.length > 0) {
    return (
      <span className={cn("inline-flex flex-wrap items-center", className)}>
        {artists.map((artist, idx) => (
          <span key={`${artist.id}-${idx}`} className="inline-flex items-center">
            {idx > 0 && <span className="mr-1">,</span>}
            <Link
              href={`/user/artist/${artist.id}`}
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "hover:text-white hover:underline transition-colors",
                linkClassName
              )}
            >
              {artist.name}
            </Link>
          </span>
        ))}
      </span>
    );
  }

  if (fallbackId) {
    return (
      <Link
        href={`/user/artist/${fallbackId}`}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "hover:text-white hover:underline transition-colors",
          className,
          linkClassName
        )}
      >
        {fallbackName}
      </Link>
    );
  }

  return <span className={className}>{fallbackName}</span>;
}
