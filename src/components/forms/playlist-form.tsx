"use client";

import * as React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { uploadToCloudinary } from "@/lib/cloudinary-upload";
import { cn } from "@/lib/utils";
import {
  ListMusic,
  ImagePlus,
  Globe,
  Users,
  X,
  Plus,
  Tag,
  Loader2,
  Trash2,
} from "lucide-react";

export interface PlaylistFormData {
  id?: string;
  name: string;
  description?: string;
  coverImage?: string;
  isPublic: boolean;
  isCollaborative: boolean;
  tags?: string[];
}

interface PlaylistFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: PlaylistFormData) => void | Promise<void>;
  initialData?: Partial<PlaylistFormData>;
  loading?: boolean;
}

const FIELD_LABEL_CLASS =
  "block text-[11px] font-bold uppercase tracking-wider text-[#b3b3b3]";

const INPUT_BASE_CLASS =
  "h-11 w-full rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 focus:border-[#1ed760] focus:ring-1 focus:ring-[#1ed760] px-3.5 text-sm text-white placeholder:text-[#7a7a7a] transition-colors duration-150 focus:outline-none disabled:opacity-50";

export function PlaylistForm({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  loading = false,
}: PlaylistFormProps) {
  const [formData, setFormData] = React.useState<PlaylistFormData>({
    name: "",
    description: "",
    coverImage: "",
    isPublic: true,
    isCollaborative: false,
    tags: [],
  });
  const [errors, setErrors] = React.useState<{ name?: string }>({});
  const [coverFile, setCoverFile] = React.useState<File | null>(null);
  const [coverPreview, setCoverPreview] = React.useState<string>("");
  const [uploadingCover, setUploadingCover] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [tagInput, setTagInput] = React.useState("");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (open) {
      setFormData({
        id: initialData?.id,
        name: initialData?.name || "",
        description: initialData?.description || "",
        coverImage: initialData?.coverImage || "",
        isPublic:
          initialData?.isPublic !== undefined ? initialData.isPublic : true,
        isCollaborative: Boolean(initialData?.isCollaborative),
        tags: initialData?.tags ? [...initialData.tags] : [],
      });
      setCoverFile(null);
      setCoverPreview(initialData?.coverImage || "");
      setErrors({});
      setUploadError(null);
      setTagInput("");
    }
  }, [open, initialData]);

  const handleAddTag = () => {
    const cleaned = tagInput.trim().toLowerCase();
    if (!cleaned) return;
    if (!formData.tags?.includes(cleaned)) {
      setFormData((prev) => ({
        ...prev,
        tags: [...(prev.tags || []), cleaned],
      }));
    }
    setTagInput("");
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: (prev.tags || []).filter((t) => t !== tagToRemove),
    }));
  };

  const isBusy = loading || uploadingCover;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setErrors({ name: "Playlist name is required" });
      return;
    }

    setUploadError(null);
    let finalCoverUrl = formData.coverImage || "";
    if (coverFile) {
      setUploadingCover(true);
      try {
        const uploaded = await uploadToCloudinary(coverFile, "playlist-avatar");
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

    await onSubmit({
      ...formData,
      name: formData.name.trim(),
      description: formData.description?.trim() || "",
      coverImage: finalCoverUrl,
    });
  };

  const isEditing = Boolean(initialData?.id);

  return (
    <Dialog open={open} onOpenChange={(next) => !isBusy && onOpenChange(next)}>
      <DialogContent className="max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden p-0">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/[0.08] shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#1ed760]/15 border border-[#1ed760]/30 flex items-center justify-center shrink-0">
              <ListMusic className="h-5 w-5 text-[#1ed760]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold text-white tracking-tight truncate">
                {isEditing ? "Edit Playlist" : "Create New Playlist"}
              </h2>
              <p className="text-xs text-[#b3b3b3] truncate">
                {isEditing
                  ? "Update playlist details and visibility."
                  : "Organize your favorite Sublime tracks into a custom mix."}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => onOpenChange(false)}
            className="w-8 h-8 rounded-full text-[#b3b3b3] hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <form
          id="playlist-studio-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
        >
          {uploadError && (
            <div className="p-3 rounded-lg bg-[#f15e6c]/15 border border-[#f15e6c]/40 text-xs text-[#f15e6c]">
              {uploadError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
            {/* Cover */}
            <div className="sm:col-span-4 flex flex-col space-y-1.5">
              <span className={FIELD_LABEL_CLASS}>Cover Image</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                disabled={isBusy}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setCoverFile(f);
                    setCoverPreview(URL.createObjectURL(f));
                  }
                }}
                className="hidden"
              />
              <div
                role="button"
                tabIndex={0}
                onClick={() => !isBusy && fileInputRef.current?.click()}
                className="group relative aspect-square w-full max-w-[200px] sm:max-w-none mx-auto rounded-xl border-2 border-dashed border-white/15 hover:border-[#1ed760] bg-[#121212] overflow-hidden cursor-pointer flex flex-col items-center justify-center transition-colors"
              >
                {coverPreview ? (
                  <>
                    <img
                      src={coverPreview}
                      alt="Playlist cover"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
                      <ImagePlus className="h-5 w-5 text-[#1ed760]" />
                      <span className="text-xs font-bold text-white">Change</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCoverFile(null);
                        setCoverPreview("");
                        setFormData((p) => ({ ...p, coverImage: "" }));
                      }}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/75 hover:bg-[#f15e6c] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                ) : (
                  <div className="text-center p-3 space-y-1.5">
                    <ImagePlus className="h-6 w-6 text-[#b3b3b3] group-hover:text-[#1ed760] mx-auto transition-colors" />
                    <p className="text-xs font-bold text-white">Upload Cover</p>
                  </div>
                )}
              </div>
            </div>

            {/* Name & Description */}
            <div className="sm:col-span-8 flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <label className={FIELD_LABEL_CLASS}>
                  Playlist Name <span className="text-[#f15e6c]">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Late Night Coding"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData((p) => ({ ...p, name: e.target.value }));
                    if (errors.name) setErrors({});
                  }}
                  disabled={isBusy}
                  className={cn(
                    INPUT_BASE_CLASS,
                    errors.name && "border-[#f15e6c]"
                  )}
                />
                {errors.name && (
                  <p className="text-xs text-[#f15e6c]">{errors.name}</p>
                )}
              </div>

              <div className="space-y-1.5 flex-1 flex flex-col">
                <label className={FIELD_LABEL_CLASS}>Description</label>
                <textarea
                  rows={3}
                  placeholder="Add an optional description..."
                  value={formData.description || ""}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, description: e.target.value }))
                  }
                  disabled={isBusy}
                  className="w-full flex-1 rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 focus:border-[#1ed760] focus:ring-1 focus:ring-[#1ed760] px-3.5 py-2.5 text-sm text-white placeholder:text-[#7a7a7a] transition-colors focus:outline-none resize-none"
                />
              </div>
            </div>
          </div>

          {/* Privacy Toggles (Symmetrical 2-col) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              role="switch"
              aria-checked={formData.isPublic}
              tabIndex={0}
              onClick={() =>
                !isBusy &&
                setFormData((p) => ({ ...p, isPublic: !p.isPublic }))
              }
              className="h-12 px-3.5 rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 flex items-center justify-between gap-3 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Globe
                  className={cn(
                    "h-4 w-4 shrink-0",
                    formData.isPublic ? "text-[#1ed760]" : "text-[#7a7a7a]"
                  )}
                />
                <span className="text-sm font-medium text-white truncate">
                  Public Playlist
                </span>
              </div>
              <span
                className={cn(
                  "relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors",
                  formData.isPublic ? "bg-[#1ed760]" : "bg-[#3a3a3a]"
                )}
              >
                <span
                  className={cn(
                    "inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5",
                    formData.isPublic ? "translate-x-[18px]" : "translate-x-0.5"
                  )}
                />
              </span>
            </div>

            <div
              role="switch"
              aria-checked={formData.isCollaborative}
              tabIndex={0}
              onClick={() =>
                !isBusy &&
                setFormData((p) => ({
                  ...p,
                  isCollaborative: !p.isCollaborative,
                }))
              }
              className="h-12 px-3.5 rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 flex items-center justify-between gap-3 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Users
                  className={cn(
                    "h-4 w-4 shrink-0",
                    formData.isCollaborative ? "text-[#1ed760]" : "text-[#7a7a7a]"
                  )}
                />
                <span className="text-sm font-medium text-white truncate">
                  Collaborative
                </span>
              </div>
              <span
                className={cn(
                  "relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors",
                  formData.isCollaborative ? "bg-[#1ed760]" : "bg-[#3a3a3a]"
                )}
              >
                <span
                  className={cn(
                    "inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5",
                    formData.isCollaborative
                      ? "translate-x-[18px]"
                      : "translate-x-0.5"
                  )}
                />
              </span>
            </div>
          </div>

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
                  disabled={isBusy}
                  className={cn(INPUT_BASE_CLASS, "pl-10")}
                />
              </div>
              <button
                type="button"
                onClick={handleAddTag}
                disabled={!tagInput.trim() || isBusy}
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
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-white/[0.08] bg-[#181818] shrink-0">
          <Button
            type="button"
            variant="spotifySecondary"
            size="sm"
            disabled={isBusy}
            onClick={() => onOpenChange(false)}
            className="h-10 px-5"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="playlist-studio-form"
            variant="spotify"
            size="sm"
            disabled={isBusy}
            className="h-10 px-6"
          >
            {isBusy ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                {uploadingCover ? "Uploading..." : "Saving..."}
              </span>
            ) : isEditing ? (
              "Save Changes"
            ) : (
              "Create Playlist"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
