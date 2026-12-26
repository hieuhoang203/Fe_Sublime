"use client";

import * as React from "react";
import { AXIOS_API, ArtistDirectoryItem } from "@/api/api.service";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils";
import { Search, ChevronDown, Check, X, Mic2, Users } from "lucide-react";

interface ArtistCollabPickerProps {
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
  label?: string;
}

export function ArtistCollabPicker({
  selectedIds,
  onChange,
  disabled = false,
  label = "Collaborating / Featured Artists",
}: ArtistCollabPickerProps) {
  const { user } = useAuth();
  const [artists, setArtists] = React.useState<ArtistDirectoryItem[]>([]);
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    AXIOS_API.ARTIST.getAll()
      .then((res) => {
        if (res.result?.status && res.data) {
          setArtists(res.data.filter((a) => a.id !== user?.id));
        }
      })
      .catch(() => setArtists([]));
  }, [user?.id]);

  React.useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return artists;
    return artists.filter((a) => a.name.toLowerCase().includes(q));
  }, [artists, search]);

  const selectedArtists = React.useMemo(
    () =>
      selectedIds
        .map((id) => artists.find((a) => a.id === id))
        .filter((a): a is ArtistDirectoryItem => Boolean(a)),
    [selectedIds, artists]
  );

  const toggleArtist = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  return (
    <div className="space-y-1.5" ref={containerRef}>
      <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] flex items-center gap-1.5">
        <Users className="h-3.5 w-3.5 text-[#1ed760]" />
        <span>{label}</span>
      </label>

      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen((p) => !p)}
          className={cn(
            "h-11 w-full px-3.5 rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 text-sm text-left flex items-center justify-between gap-2 transition-colors focus:outline-none focus:border-[#1ed760] focus:ring-1 focus:ring-[#1ed760] disabled:opacity-50",
            open && "border-[#1ed760] ring-1 ring-[#1ed760]"
          )}
        >
          <div className="flex items-center gap-2 min-w-0">
            {selectedArtists.length === 0 ? (
              <span className="text-[#7a7a7a] truncate">
                Invite co-artists (optional — they&apos;ll receive a notification)
              </span>
            ) : (
              <>
                <span className="text-white truncate">
                  {selectedArtists[0].name}
                </span>
                {selectedArtists.length > 1 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#1ed760]/15 text-[#1ed760] text-[11px] font-bold shrink-0">
                    +{selectedArtists.length - 1}
                  </span>
                )}
              </>
            )}
          </div>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-[#b3b3b3] shrink-0 transition-transform duration-200",
              open && "rotate-180 text-white"
            )}
          />
        </button>

        {open && (
          <div className="absolute z-50 w-full mt-1.5 bg-[#242424] border border-white/10 rounded-lg shadow-2xl overflow-hidden">
            <div className="p-2 border-b border-white/[0.08]">
              <div className="relative flex items-center">
                <Search className="absolute left-3 h-3.5 w-3.5 text-[#7a7a7a]" />
                <input
                  type="text"
                  placeholder="Search active artists..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  autoFocus
                  className="w-full h-9 pl-8 pr-8 rounded-md bg-[#121212] border border-white/10 focus:border-[#1ed760] text-xs text-white placeholder:text-[#7a7a7a] focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-2.5 text-[#7a7a7a] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-56 overflow-y-auto py-1">
              {filtered.length === 0 ? (
                <div className="py-5 text-center text-xs text-[#a7a7a7]">
                  {artists.length === 0
                    ? "No other active artists on Sublime yet."
                    : "No matching artists found."}
                </div>
              ) : (
                filtered.map((artist) => {
                  const selected = selectedIds.includes(artist.id);
                  return (
                    <button
                      key={artist.id}
                      type="button"
                      onClick={() => toggleArtist(artist.id)}
                      className={cn(
                        "w-full flex items-center justify-between gap-3 px-3.5 py-2 text-sm text-left transition-colors",
                        selected
                          ? "bg-[#1ed760]/15 text-[#1ed760] font-semibold"
                          : "text-[#e5e5e5] hover:bg-white/10 hover:text-white"
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-[#121212] overflow-hidden shrink-0 flex items-center justify-center">
                          {artist.avatar ? (
                            <img
                              src={artist.avatar}
                              alt={artist.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Mic2 className="h-3.5 w-3.5 text-[#b3b3b3]" />
                          )}
                        </div>
                        <span className="truncate">{artist.name}</span>
                      </div>
                      <span
                        className={cn(
                          "w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors",
                          selected
                            ? "bg-[#1ed760] border-[#1ed760] text-black"
                            : "border-white/25"
                        )}
                      >
                        {selected && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {selectedArtists.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {selectedArtists.map((a) => (
            <span
              key={a.id}
              className="inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-0.5 rounded-full bg-white/[0.08] border border-white/10 text-xs font-medium text-white"
            >
              <span className="w-4 h-4 rounded-full bg-[#1ed760]/20 overflow-hidden flex items-center justify-center shrink-0">
                {a.avatar ? (
                  <img
                    src={a.avatar}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Mic2 className="h-2.5 w-2.5 text-[#1ed760]" />
                )}
              </span>
              <span>{a.name}</span>
              <button
                type="button"
                disabled={disabled}
                onClick={() => toggleArtist(a.id)}
                className="text-[#b3b3b3] hover:text-white"
                aria-label={`Remove ${a.name}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
