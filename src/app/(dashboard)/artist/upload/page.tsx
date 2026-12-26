"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import { AXIOS_API, AlbumItem, GenreItem } from "@/api/api.service";
import { ArtistCollabPicker } from "@/components/ui/artist-collab-picker";
import { uploadToCloudinary } from "@/lib/cloudinary-upload";
import {
  Upload,
  Music,
  Image as ImageIcon,
  CheckCircle2,
  Loader2,
  FileAudio,
  Calendar,
} from "lucide-react";

const INPUT_CLASS =
  "h-11 w-full rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 focus:border-[#1ed760] focus:ring-1 focus:ring-[#1ed760] px-3.5 text-sm text-white placeholder:text-[#7a7a7a] transition-colors focus:outline-none disabled:opacity-50";

export default function ArtistUpload() {
  const router = useRouter();
  const [genres, setGenres] = useState<GenreItem[]>([]);
  const [albums, setAlbums] = useState<AlbumItem[]>([]);
  const [name, setName] = useState("");
  const [genreId, setGenreId] = useState("");
  const [albumId, setAlbumId] = useState("");
  const [collaboratorIds, setCollaboratorIds] = useState<string[]>([]);
  const [releaseDate, setReleaseDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [description, setDescription] = useState("");
  const [lyrics, setLyrics] = useState("");

  // Files & Cloudinary upload state
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [audioProgress, setAudioProgress] = useState(0);
  const [coverProgress, setCoverProgress] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    AXIOS_API.GENRE.getAll()
      .then((res) => {
        if (res.result?.status && res.data) {
          setGenres(res.data);
        }
      })
      .catch(() => {});
    AXIOS_API.ALBUM.getMyAlbums()
      .then((res) => {
        if (res.result?.status && res.data) {
          setAlbums(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAudioFile(file);
    if (!name.trim()) {
      setName(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!name.trim()) {
      setError("Please enter a track title.");
      return;
    }
    if (!audioFile) {
      setError("Please select an audio file (MP3, WAV, OGG).");
      return;
    }

    setSubmitting(true);
    setAudioProgress(0);
    setCoverProgress(0);

    try {
      // 1. Direct signed upload of Audio -> Cloudinary folder "songs"
      const audioUploaded = await uploadToCloudinary(
        audioFile,
        "song",
        (pct) => setAudioProgress(pct)
      );

      // 2. Direct signed upload of Cover Art -> Cloudinary folder "avt-songs"
      let avatarUrl: string | undefined;
      if (coverFile) {
        const coverUploaded = await uploadToCloudinary(
          coverFile,
          "song-avatar",
          (pct) => setCoverProgress(pct)
        );
        avatarUrl = coverUploaded.url;
      }

      // 3. Save Song metadata to Spring Boot Backend
      const res = await AXIOS_API.SONG.createByArtist({
        name: name.trim(),
        audio: audioUploaded.url,
        avatar: avatarUrl,
        duration: audioUploaded.duration || 0,
        albumId: albumId || undefined,
        genreId: genreId || undefined,
        description: description.trim(),
        lyrics: lyrics.trim() || undefined,
        releaseDate,
        collaboratorIds: collaboratorIds.length > 0 ? collaboratorIds : undefined,
      });

      if (!res.result?.status) {
        throw new Error(res.result?.responseMessage || "Failed to save song.");
      }

      setSuccessMsg(
        "Track uploaded successfully! It is now pending admin approval."
      );
      setTimeout(() => router.push("/artist/songs"), 1200);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Upload failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="px-4 sm:px-6 py-5 sm:py-6 max-w-4xl mx-auto space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760]">
          Sublime for Artists
        </span>
        <h1 className="text-3xl font-black tracking-tight text-white mt-0.5">
          Upload Track
        </h1>
        <p className="text-sm text-[#b3b3b3] mt-1">
          Files upload directly to Cloudinary via signed authorization.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-md bg-[#f15e6c]/15 border border-[#f15e6c]/40 text-sm text-[#f15e6c]">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-md bg-[#1ed760]/15 border border-[#1ed760]/40 text-sm text-[#1ed760] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-[#181818] border border-white/[0.06] rounded-xl p-6 space-y-6"
      >
        {/* Top Row: Cover Art + Audio Dropzones */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Cover Art Picker */}
          <label className="group cursor-pointer flex flex-col items-center justify-center aspect-square rounded-lg border-2 border-dashed border-white/15 hover:border-[#1ed760] bg-[#121212] overflow-hidden relative transition-colors">
            <input
              type="file"
              accept="image/*"
              onChange={handleCoverChange}
              className="hidden"
              disabled={submitting}
            />
            {coverPreview ? (
              <img
                src={coverPreview}
                alt="Cover preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center p-4">
                <ImageIcon className="h-8 w-8 text-[#b3b3b3] group-hover:text-[#1ed760] mx-auto mb-2 transition-colors" />
                <p className="text-xs font-bold text-white">Cover Artwork</p>
                <p className="text-[11px] text-[#b3b3b3] mt-1">
                  JPG, PNG, WebP (max 10MB)
                </p>
              </div>
            )}
            {submitting && coverFile && (
              <div className="absolute inset-x-0 bottom-0 bg-black/75 p-2">
                <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1ed760] transition-all"
                    style={{ width: `${coverProgress}%` }}
                  />
                </div>
              </div>
            )}
          </label>

          {/* Audio File Picker + Metadata */}
          <div className="md:col-span-2 space-y-4">
            <label className="group cursor-pointer flex items-center gap-4 p-4 rounded-lg border-2 border-dashed border-white/15 hover:border-[#1ed760] bg-[#121212] transition-colors">
              <input
                type="file"
                accept="audio/*"
                onChange={handleAudioChange}
                className="hidden"
                disabled={submitting}
              />
              <div className="w-12 h-12 rounded-full bg-[#1ed760]/15 flex items-center justify-center shrink-0">
                {audioFile ? (
                  <FileAudio className="h-6 w-6 text-[#1ed760]" />
                ) : (
                  <Upload className="h-6 w-6 text-[#1ed760]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-white truncate">
                  {audioFile ? audioFile.name : "Select Audio File *"}
                </p>
                <p className="text-xs text-[#b3b3b3] mt-0.5">
                  {audioFile
                    ? `${(audioFile.size / (1024 * 1024)).toFixed(2)} MB`
                    : "MP3, WAV, OGG, FLAC, M4A (Unlimited size)"}
                </p>
              </div>
            </label>

            {submitting && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-[#b3b3b3]">
                  <span>Uploading audio to Cloudinary...</span>
                  <span className="text-[#1ed760] font-bold">
                    {audioProgress}%
                  </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1ed760] transition-all duration-150"
                    style={{ width: `${audioProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#b3b3b3] block">
                Track Title <span className="text-[#f15e6c]">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter track title"
                disabled={submitting}
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#b3b3b3] block">
                  Genre
                </label>
                <CustomSelect
                  value={genreId}
                  onChange={setGenreId}
                  disabled={submitting}
                  placeholder="Select genre"
                  options={[
                    { value: "", label: "No genre" },
                    ...genres.map((g) => ({ value: g.id, label: g.name })),
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#b3b3b3] block">
                  Album
                </label>
                <CustomSelect
                  value={albumId}
                  onChange={setAlbumId}
                  disabled={submitting}
                  placeholder="Single (no album)"
                  options={[
                    { value: "", label: "Single (no album)" },
                    ...albums.map((a) => ({ value: a.id, label: a.title })),
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#b3b3b3] block">
                  Release Date
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7a7a7a]" />
                  <input
                    type="date"
                    value={releaseDate}
                    onChange={(e) => setReleaseDate(e.target.value)}
                    disabled={submitting}
                    style={{ colorScheme: "dark" }}
                    className={`${INPUT_CLASS} pl-10`}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Collaborating / Featured Artists */}
        <ArtistCollabPicker
          selectedIds={collaboratorIds}
          onChange={setCollaboratorIds}
          disabled={submitting}
        />

        {/* Description & Lyrics */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#b3b3b3] block">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short story or credits for this track..."
              disabled={submitting}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#b3b3b3] block">
              Lyrics
            </label>
            <textarea
              rows={5}
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
              placeholder="Paste song lyrics here..."
              disabled={submitting}
              className="w-full rounded-lg bg-[#121212] border border-white/10 hover:border-white/25 focus:border-[#1ed760] focus:ring-1 focus:ring-[#1ed760] p-3.5 text-sm text-white placeholder:text-[#7a7a7a] focus:outline-none transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="spotifySecondary"
            disabled={submitting}
            onClick={() => router.push("/artist/songs")}
          >
            Cancel
          </Button>
          <Button type="submit" variant="spotify" disabled={submitting}>
            {submitting ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Music className="h-4 w-4" />
                Publish Track
              </span>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
