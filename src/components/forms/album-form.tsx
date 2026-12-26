"use client";

import * as React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CustomSelect } from "@/components/ui/custom-select";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { AXIOS_API } from "@/api/api.service";
import { uploadToCloudinary } from "@/lib/cloudinary-upload";
import { cn } from "@/lib/utils";
import {
  Disc3,
  ImagePlus,
  Search,
  X,
  ChevronDown,
  Check,
  Plus,
  Calendar,
  Hash,
  Clock,
  Tag,
  ShieldAlert,
  Loader2,
  Trash2,
} from "lucide-react";

export interface AlbumFormData {
  id?: string;
  title: string;
  artist: string;
  artistId?: string;
  releaseDate: string;
  genre?: string;
  genres: string[];
  description?: string;
  coverImage?: string;
  totalTracks?: number;
  duration?: string;
  status: "draft" | "published" | "archived";
  label?: string;
  copyright?: string;
  language?: string;
  explicit?: boolean;
  tags?: string[];
}

interface AlbumFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: AlbumFormData) => void;
  initialData?: Partial<AlbumFormData>;
  loading?: boolean;
}

interface SelectOption {
  value: string;
  label: string;
}

const STATUS_OPTIONS: SelectOption[] = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

const LANGUAGE_OPTIONS: SelectOption[] = [
  { value: "en", label: "English" },
  { value: "vi", label: "Vietnamese" },
  { value: "ko", label: "Korean" },
  { value: "ja", label: "Japanese" },
  { value: "zh", label: "Chinese" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "it", label: "Italian" },
  { value: "pt", label: "Portuguese" },
  { value: "other", label: "Other" },
];

const FIELD_LABEL_CLASS =
  "block text-[11px] font-bold uppercase tracking-wider text-[#b3b3b3]";

const INPUT_BASE_CLASS =
  "h-11 w-full rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 focus:border-[#1ed760] focus:ring-1 focus:ring-[#1ed760] px-3.5 text-sm text-white placeholder:text-[#7a7a7a] transition-colors duration-150 focus:outline-none disabled:opacity-50";

function normalizeInitialGenres(initialData?: Partial<AlbumFormData>): string[] {
  if (Array.isArray(initialData?.genres) && initialData.genres.length > 0) {
    return initialData.genres.map((g) => g.toLowerCase());
  }
  if (typeof initialData?.genre === "string" && initialData.genre.trim()) {
    return initialData.genre
      .split(",")
      .map((g) => g.trim().toLowerCase())
      .filter(Boolean);
  }
  return [];
}

function buildInitialState(
  initialData?: Partial<AlbumFormData>,
  defaultArtist = ""
): AlbumFormData {
  return {
    id: initialData?.id,
    title: initialData?.title || "",
    artist: initialData?.artist || defaultArtist,
    artistId: initialData?.artistId,
    releaseDate:
      initialData?.releaseDate || new Date().toISOString().split("T")[0],
    genres: normalizeInitialGenres(initialData),
    genre: initialData?.genre || "",
    description: initialData?.description || "",
    coverImage: initialData?.coverImage || "",
    totalTracks: initialData?.totalTracks ?? 0,
    duration: initialData?.duration || "",
    status: initialData?.status || "draft",
    label: initialData?.label || "",
    copyright: initialData?.copyright || "",
    language: initialData?.language || "en",
    explicit: Boolean(initialData?.explicit),
    tags: initialData?.tags ? [...initialData.tags] : [],
  };
}

export function AlbumForm({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  loading = false,
}: AlbumFormProps) {
  const { user } = useAuth();
  const defaultArtistName = React.useMemo(() => {
    if (!user) return "";
    return (
      user.stageName ||
      `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
      ""
    );
  }, [user]);

  const [formData, setFormData] = React.useState<AlbumFormData>(() =>
    buildInitialState(initialData, defaultArtistName)
  );
  const [genreOptions, setGenreOptions] = React.useState<SelectOption[]>([]);
  const [uploadingCover, setUploadingCover] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [coverFile, setCoverFile] = React.useState<File | null>(null);
  const [coverPreview, setCoverPreview] = React.useState<string>("");
  const [tagInput, setTagInput] = React.useState("");
  const [showGenreDropdown, setShowGenreDropdown] = React.useState(false);
  const [genreSearchTerm, setGenreSearchTerm] = React.useState("");

  const genreDropdownRef = React.useRef<HTMLDivElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Fetch real genres from backend
  React.useEffect(() => {
    if (!open) return;
    AXIOS_API.GENRE.getAll()
      .then((res) => {
        if (res.result?.status && res.data) {
          setGenreOptions(
            res.data.map((g) => ({
              value: g.name.toLowerCase(),
              label: g.name,
            }))
          );
        }
      })
      .catch(() => setGenreOptions([]));
  }, [open]);

  // Reset form cleanly whenever dialog opens or initialData changes
  React.useEffect(() => {
    if (open) {
      const next = buildInitialState(initialData, defaultArtistName);
      setFormData(next);
      setCoverFile(null);
      setCoverPreview(next.coverImage || "");
      setErrors({});
      setUploadError(null);
      setTagInput("");
      setShowGenreDropdown(false);
      setGenreSearchTerm("");
    }
  }, [open, initialData, defaultArtistName]);

  // Close modal on Escape (unless dropdown is open first)
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showGenreDropdown) {
          setShowGenreDropdown(false);
          setGenreSearchTerm("");
        } else if (!loading) {
          onOpenChange(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, showGenreDropdown, loading, onOpenChange]);

  // Close genre dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        genreDropdownRef.current &&
        !genreDropdownRef.current.contains(event.target as Node)
      ) {
        setShowGenreDropdown(false);
        setGenreSearchTerm("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const updateField = <K extends keyof AlbumFormData>(
    field: K,
    value: AlbumFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as string]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as string];
        return next;
      });
    }
  };

  const filteredGenres = React.useMemo(() => {
    const q = genreSearchTerm.trim().toLowerCase();
    if (!q) return genreOptions;
    return genreOptions.filter((g) => g.label.toLowerCase().includes(q));
  }, [genreOptions, genreSearchTerm]);

  const selectedGenreObjects = React.useMemo(
    () =>
      formData.genres.map((val) => {
        const match = genreOptions.find((o) => o.value === val);
        return match || { value: val, label: val.charAt(0).toUpperCase() + val.slice(1) };
      }),
    [formData.genres, genreOptions]
  );

  const toggleGenre = (value: string) => {
    setFormData((prev) => {
      const exists = prev.genres.includes(value);
      const nextGenres = exists
        ? prev.genres.filter((v) => v !== value)
        : [...prev.genres, value];
      return { ...prev, genres: nextGenres };
    });
    if (errors.genres) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.genres;
        return next;
      });
    }
  };

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
    const previewUrl = URL.createObjectURL(file);
    setCoverPreview(previewUrl);
  };

  const handleRemoveCover = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCoverFile(null);
    setCoverPreview("");
    updateField("coverImage", "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAddTag = () => {
    const cleaned = tagInput.trim().toLowerCase();
    if (!cleaned) return;
    if (!formData.tags?.includes(cleaned)) {
      updateField("tags", [...(formData.tags || []), cleaned]);
    }
    setTagInput("");
  };

  const handleRemoveTag = (tagToRemove: string) => {
    updateField(
      "tags",
      (formData.tags || []).filter((t) => t !== tagToRemove)
    );
  };

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!formData.title.trim()) {
      nextErrors.title = "Album title is required";
    }
    if (!formData.artist.trim()) {
      nextErrors.artist = "Artist name is required";
    }
    if (!formData.releaseDate) {
      nextErrors.releaseDate = "Release date is required";
    }
    if (genreOptions.length > 0 && !formData.genres.length) {
      nextErrors.genres = "Please select at least one genre";
    }
    if (formData.totalTracks !== undefined && formData.totalTracks < 0) {
      nextErrors.totalTracks = "Total tracks cannot be negative";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const isBusy = loading || uploadingCover;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setUploadError(null);
    let finalCoverUrl = formData.coverImage || "";
    if (coverFile) {
      setUploadingCover(true);
      try {
        const uploaded = await uploadToCloudinary(coverFile, "album-avatar");
        finalCoverUrl = uploaded.url;
      } catch (err) {
        setUploadError(
          err instanceof Error ? err.message : "Failed to upload cover image."
        );
        setUploadingCover(false);
        return;
      } finally {
        setUploadingCover(false);
      }
    }

    const primaryGenreLabel = selectedGenreObjects.map((g) => g.label).join(", ");

    onSubmit({
      ...formData,
      title: formData.title.trim(),
      artist: formData.artist.trim(),
      genre: primaryGenreLabel,
      description: formData.description?.trim() || "",
      label: formData.label?.trim() || "",
      copyright: formData.copyright?.trim() || "",
      duration: formData.duration?.trim() || "",
      coverImage: finalCoverUrl,
    });
  };

  const isEditing = Boolean(initialData?.id);

  return (
    <Dialog open={open} onOpenChange={(next) => !loading && onOpenChange(next)}>
      <DialogContent className="max-w-3xl max-h-[90dvh] flex flex-col overflow-hidden p-0">
        {/* Sticky Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/[0.08] shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#1ed760]/15 border border-[#1ed760]/30 flex items-center justify-center shrink-0">
              <Disc3 className="h-5 w-5 text-[#1ed760]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold text-white tracking-tight truncate">
                {isEditing ? "Edit Album" : "Create New Album"}
              </h2>
              <p className="text-xs text-[#b3b3b3] truncate">
                {isEditing
                  ? "Update artwork, metadata, and release details."
                  : "Set up your album artwork, genres, and publishing details."}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => onOpenChange(false)}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full text-[#b3b3b3] hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form
          id="album-studio-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-6"
        >
          {uploadError && (
            <div className="p-3 rounded-lg bg-[#f15e6c]/15 border border-[#f15e6c]/40 text-xs text-[#f15e6c]">
              {uploadError}
            </div>
          )}
          {/* SECTION 1: Artwork + Primary Identity (Balanced 4 / 8 Split) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
            {/* Square Cover Art Dropzone */}
            <div className="sm:col-span-4 flex flex-col space-y-1.5">
              <span className={FIELD_LABEL_CLASS}>Album Cover</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleCoverSelect}
                disabled={loading}
                className="hidden"
              />
              <div
                role="button"
                tabIndex={0}
                onClick={() => !loading && fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (!loading) fileInputRef.current?.click();
                  }
                }}
                className="group relative aspect-square w-full max-w-[220px] sm:max-w-none mx-auto rounded-xl border-2 border-dashed border-white/15 hover:border-[#1ed760] bg-[#121212] overflow-hidden cursor-pointer flex flex-col items-center justify-center transition-colors"
              >
                {coverPreview ? (
                  <>
                    <img
                      src={coverPreview}
                      alt="Album cover preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-3 text-center">
                      <ImagePlus className="h-6 w-6 text-[#1ed760]" />
                      <span className="text-xs font-bold text-white">
                        Change Cover
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCover}
                      title="Remove cover"
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/75 hover:bg-[#f15e6c] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-4 space-y-2">
                    <div className="w-11 h-11 rounded-full bg-white/[0.06] group-hover:bg-[#1ed760]/15 flex items-center justify-center transition-colors">
                      <ImagePlus className="h-5 w-5 text-[#b3b3b3] group-hover:text-[#1ed760] transition-colors" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">
                        Upload Artwork
                      </p>
                      <p className="text-[11px] text-[#7a7a7a] mt-0.5">
                        JPG, PNG, WebP • 1:1
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Primary Info Fields */}
            <div className="sm:col-span-8 flex flex-col justify-between gap-4">
              {/* Album Title */}
              <div className="space-y-1.5">
                <label className={FIELD_LABEL_CLASS}>
                  Album Title <span className="text-[#f15e6c]">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Midnight Horizons"
                  value={formData.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  disabled={loading}
                  className={cn(
                    INPUT_BASE_CLASS,
                    errors.title &&
                      "border-[#f15e6c] focus:border-[#f15e6c] focus:ring-[#f15e6c]"
                  )}
                />
                {errors.title && (
                  <p className="text-xs text-[#f15e6c]">{errors.title}</p>
                )}
              </div>

              {/* Artist Name */}
              <div className="space-y-1.5">
                <label className={FIELD_LABEL_CLASS}>
                  Artist Name <span className="text-[#f15e6c]">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Stage name or artist"
                  value={formData.artist}
                  onChange={(e) => updateField("artist", e.target.value)}
                  disabled={loading}
                  className={cn(
                    INPUT_BASE_CLASS,
                    errors.artist &&
                      "border-[#f15e6c] focus:border-[#f15e6c] focus:ring-[#f15e6c]"
                  )}
                />
                {errors.artist && (
                  <p className="text-xs text-[#f15e6c]">{errors.artist}</p>
                )}
              </div>

              {/* Release Date + Status (Exact Symmetrical 2-Column Row) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className={FIELD_LABEL_CLASS}>
                    Release Date <span className="text-[#f15e6c]">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7a7a7a]" />
                    <input
                      type="date"
                      value={formData.releaseDate}
                      onChange={(e) =>
                        updateField("releaseDate", e.target.value)
                      }
                      disabled={loading}
                      style={{ colorScheme: "dark" }}
                      className={cn(
                        INPUT_BASE_CLASS,
                        "pl-10",
                        errors.releaseDate &&
                          "border-[#f15e6c] focus:border-[#f15e6c] focus:ring-[#f15e6c]"
                      )}
                    />
                  </div>
                  {errors.releaseDate && (
                    <p className="text-xs text-[#f15e6c]">
                      {errors.releaseDate}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className={FIELD_LABEL_CLASS}>
                    Status <span className="text-[#f15e6c]">*</span>
                  </label>
                  <CustomSelect
                    value={formData.status}
                    onChange={(val) =>
                      updateField(
                        "status",
                        val as "draft" | "published" | "archived"
                      )
                    }
                    options={STATUS_OPTIONS}
                    placeholder="Select status"
                    disabled={loading}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-white/[0.06]" />

          {/* SECTION 2: Genres, Language & Specs (Balanced 2x2 Grid) */}
          <div className="space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-white/90">
              Classification & Track Specs
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Genres Multi-Select */}
              <div className="space-y-1.5" ref={genreDropdownRef}>
                <label className={FIELD_LABEL_CLASS}>
                  Genres <span className="text-[#f15e6c]">*</span>
                </label>
                <div className="relative">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => setShowGenreDropdown((prev) => !prev)}
                    aria-expanded={showGenreDropdown}
                    aria-haspopup="listbox"
                    className={cn(
                      "h-11 w-full px-3.5 rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 text-sm text-left flex items-center justify-between gap-2 transition-colors duration-150 focus:outline-none focus:border-[#1ed760] focus:ring-1 focus:ring-[#1ed760]",
                      showGenreDropdown &&
                        "border-[#1ed760] ring-1 ring-[#1ed760]",
                      errors.genres &&
                        "border-[#f15e6c] focus:border-[#f15e6c] focus:ring-[#f15e6c]"
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {selectedGenreObjects.length === 0 ? (
                        <span className="text-[#7a7a7a] truncate">
                          Select one or more genres
                        </span>
                      ) : (
                        <>
                          <span className="text-white truncate">
                            {selectedGenreObjects[0].label}
                          </span>
                          {selectedGenreObjects.length > 1 && (
                            <span className="px-2 py-0.5 rounded-full bg-[#1ed760]/15 text-[#1ed760] text-[11px] font-bold shrink-0">
                              +{selectedGenreObjects.length - 1}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 text-[#b3b3b3] shrink-0 transition-transform duration-200",
                        showGenreDropdown && "rotate-180 text-white"
                      )}
                    />
                  </button>

                  {/* Searchable Multi-Select Popover */}
                  {showGenreDropdown && (
                    <div className="absolute z-50 w-full mt-1.5 bg-[#242424] border border-white/10 rounded-lg shadow-2xl overflow-hidden">
                      <div className="p-2 border-b border-white/[0.08]">
                        <div className="relative flex items-center">
                          <Search className="absolute left-3 h-3.5 w-3.5 text-[#7a7a7a]" />
                          <input
                            type="text"
                            placeholder="Search genres..."
                            value={genreSearchTerm}
                            onChange={(e) => setGenreSearchTerm(e.target.value)}
                            autoFocus
                            className="w-full h-9 pl-8 pr-8 rounded-md bg-[#121212] border border-white/10 focus:border-[#1ed760] text-xs text-white placeholder:text-[#7a7a7a] focus:outline-none"
                          />
                          {genreSearchTerm && (
                            <button
                              type="button"
                              onClick={() => setGenreSearchTerm("")}
                              className="absolute right-2.5 text-[#7a7a7a] hover:text-white"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="max-h-52 overflow-y-auto py-1">
                        {filteredGenres.length > 0 ? (
                          filteredGenres.map((genre) => {
                            const isSelected = formData.genres.includes(
                              genre.value
                            );
                            return (
                              <button
                                key={genre.value}
                                type="button"
                                onClick={() => toggleGenre(genre.value)}
                                className={cn(
                                  "w-full flex items-center justify-between gap-2.5 px-3.5 py-2 text-sm text-left transition-colors",
                                  isSelected
                                    ? "bg-[#1ed760]/15 text-[#1ed760] font-semibold"
                                    : "text-[#e5e5e5] hover:bg-white/10 hover:text-white"
                                )}
                              >
                                <span className="truncate">{genre.label}</span>
                                <span
                                  className={cn(
                                    "w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors",
                                    isSelected
                                      ? "bg-[#1ed760] border-[#1ed760] text-black"
                                      : "border-white/25"
                                  )}
                                >
                                  {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                                </span>
                              </button>
                            );
                          })
                        ) : (
                          <div className="py-5 text-center text-xs text-[#a7a7a7]">
                            No matching genres
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Selected Genre Chips */}
                {selectedGenreObjects.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedGenreObjects.map((g) => (
                      <span
                        key={g.value}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-white/10 text-xs font-medium text-white"
                      >
                        {g.label}
                        <button
                          type="button"
                          onClick={() => toggleGenre(g.value)}
                          className="text-[#b3b3b3] hover:text-white"
                          aria-label={`Remove ${g.label}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {errors.genres && (
                  <p className="text-xs text-[#f15e6c]">{errors.genres}</p>
                )}
              </div>

              {/* Language Select */}
              <div className="space-y-1.5">
                <label className={FIELD_LABEL_CLASS}>Language</label>
                <CustomSelect
                  value={formData.language || "en"}
                  onChange={(val) => updateField("language", val)}
                  options={LANGUAGE_OPTIONS}
                  placeholder="Select language"
                  disabled={loading}
                />
              </div>

              {/* Total Tracks */}
              <div className="space-y-1.5">
                <label className={FIELD_LABEL_CLASS}>Total Tracks</label>
                <div className="relative">
                  <Hash className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7a7a7a]" />
                  <input
                    type="number"
                    min={0}
                    placeholder="e.g. 10"
                    value={
                      formData.totalTracks !== undefined &&
                      formData.totalTracks > 0
                        ? String(formData.totalTracks)
                        : ""
                    }
                    onChange={(e) =>
                      updateField(
                        "totalTracks",
                        Math.max(0, parseInt(e.target.value, 10) || 0)
                      )
                    }
                    disabled={loading}
                    className={cn(INPUT_BASE_CLASS, "pl-10")}
                  />
                </div>
                {errors.totalTracks && (
                  <p className="text-xs text-[#f15e6c]">{errors.totalTracks}</p>
                )}
              </div>

              {/* Duration */}
              <div className="space-y-1.5">
                <label className={FIELD_LABEL_CLASS}>Total Duration</label>
                <div className="relative">
                  <Clock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7a7a7a]" />
                  <input
                    type="text"
                    placeholder="e.g. 42:30"
                    value={formData.duration || ""}
                    onChange={(e) => updateField("duration", e.target.value)}
                    disabled={loading}
                    className={cn(INPUT_BASE_CLASS, "pl-10")}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-white/[0.06]" />

          {/* SECTION 3: Publishing & Description */}
          <div className="space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-white/90">
              Publishing & Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className={FIELD_LABEL_CLASS}>Record Label</label>
                <input
                  type="text"
                  placeholder="e.g. Independent"
                  value={formData.label || ""}
                  onChange={(e) => updateField("label", e.target.value)}
                  disabled={loading}
                  className={INPUT_BASE_CLASS}
                />
              </div>

              <div className="space-y-1.5">
                <label className={FIELD_LABEL_CLASS}>Copyright</label>
                <input
                  type="text"
                  placeholder="e.g. © 2026 Artist Name"
                  value={formData.copyright || ""}
                  onChange={(e) => updateField("copyright", e.target.value)}
                  disabled={loading}
                  className={INPUT_BASE_CLASS}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className={FIELD_LABEL_CLASS}>Album Description</label>
              <textarea
                rows={3}
                placeholder="Share the story, inspiration, or credits behind this album..."
                value={formData.description || ""}
                onChange={(e) => updateField("description", e.target.value)}
                disabled={loading}
                className="w-full rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 focus:border-[#1ed760] focus:ring-1 focus:ring-[#1ed760] px-3.5 py-2.5 text-sm text-white placeholder:text-[#7a7a7a] transition-colors duration-150 focus:outline-none resize-none"
              />
            </div>

            {/* Symmetrical Bottom Row: Tags + Explicit Switch */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              {/* Tags */}
              <div className="space-y-1.5">
                <label className={FIELD_LABEL_CLASS}>Tags</label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7a7a7a]" />
                    <input
                      type="text"
                      placeholder="Type tag & press Enter..."
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddTag();
                        }
                      }}
                      disabled={loading}
                      className={cn(INPUT_BASE_CLASS, "pl-10")}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddTag}
                    disabled={!tagInput.trim() || loading}
                    className="h-11 px-3.5 rounded-lg bg-[#242424] hover:bg-[#2f2f2f] disabled:opacity-40 border border-white/10 text-xs font-bold text-white flex items-center gap-1 transition-colors shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </div>

                {formData.tags && formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {formData.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-white/10 text-xs text-white"
                      >
                        #{tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="text-[#b3b3b3] hover:text-white"
                          aria-label={`Remove ${tag}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Explicit Content Toggle (Pixel-aligned h-11 card matching Tags input) */}
              <div className="space-y-1.5">
                <label className={FIELD_LABEL_CLASS}>Content Advisory</label>
                <div
                  role="switch"
                  aria-checked={Boolean(formData.explicit)}
                  tabIndex={0}
                  onClick={() =>
                    !loading && updateField("explicit", !formData.explicit)
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      if (!loading)
                        updateField("explicit", !formData.explicit);
                    }
                  }}
                  className="h-11 px-3.5 rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 flex items-center justify-between gap-3 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ShieldAlert
                      className={cn(
                        "h-4 w-4 shrink-0 transition-colors",
                        formData.explicit ? "text-[#1ed760]" : "text-[#7a7a7a]"
                      )}
                    />
                    <span className="text-sm text-white truncate">
                      Explicit Content
                    </span>
                  </div>
                  <span
                    className={cn(
                      "relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200",
                      formData.explicit ? "bg-[#1ed760]" : "bg-[#3a3a3a]"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform duration-200 mt-0.5",
                        formData.explicit
                          ? "translate-x-[18px]"
                          : "translate-x-0.5"
                      )}
                    />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* Sticky Symmetrical Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-white/[0.08] bg-[#181818] shrink-0">
          <span className="hidden sm:inline text-xs text-[#7a7a7a]">
            Fields marked with <span className="text-[#f15e6c]">*</span> are
            required
          </span>
          <div className="flex items-center justify-end gap-2.5 w-full sm:w-auto">
            <Button
              type="button"
              variant="spotifySecondary"
              size="sm"
              disabled={loading}
              onClick={() => onOpenChange(false)}
              className="h-10 px-5"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="album-studio-form"
              variant="spotify"
              size="sm"
              disabled={isBusy}
              className="h-10 px-6"
            >
              {isBusy ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {uploadingCover ? "Uploading cover..." : "Saving..."}
                </span>
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Album"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
