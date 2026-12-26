import axios from "axios";
import { AXIOS_API, MediaUploadType } from "@/api/api.service";

export type { MediaUploadType };

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  duration?: number;
  format?: string;
  bytes: number;
}

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB for images
const CHUNK_SIZE_BYTES = 20 * 1024 * 1024; // 20MB chunks for large audio files (unlimited total size)

/**
 * Signed Direct Upload to Cloudinary with exact folder routing:
 * - "song"        -> folder "songs"     (MP3/WAV/OGG/FLAC/M4A — unlimited size via auto chunking)
 * - "song-avatar" -> folder "avt-songs" (Song cover artwork)
 * - "user-avatar" -> folder "avt-users" (User/Artist/Admin avatars)
 */
export async function uploadToCloudinary(
  file: File,
  mediaType: MediaUploadType,
  onProgress?: (percent: number) => void
): Promise<CloudinaryUploadResult> {
  if (mediaType === "song") {
    const looksLikeAudio =
      file.type.startsWith("audio/") ||
      /\.(mp3|wav|ogg|flac|m4a|aac|opus|wma)$/i.test(file.name);
    if (!looksLikeAudio) {
      throw new Error(
        "Please select a valid audio file (MP3, WAV, OGG, FLAC, M4A)."
      );
    }
  } else {
    if (!file.type.startsWith("image/")) {
      throw new Error("Please select a valid image file (JPG, PNG, WebP, GIF).");
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("Image file size must be 10MB or smaller.");
    }
  }

  // Step 1: Obtain signed upload parameters from Backend
  const sigRes = await AXIOS_API.MEDIA.getUploadSignature(mediaType);
  if (!sigRes.result?.status || !sigRes.data) {
    throw new Error(
      sigRes.result?.responseMessage || "Failed to authorize upload."
    );
  }

  const { apiKey, timestamp, signature, folder, uploadUrl } = sigRes.data;

  // Step 2A: Use Cloudinary chunked upload for large audio files (> 20MB) so there is no size cap
  if (mediaType === "song" && file.size > CHUNK_SIZE_BYTES) {
    const uniqueUploadId = `sublime-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 10)}`;
    const totalSize = file.size;
    let start = 0;
    let finalPayload: any = null;

    while (start < totalSize) {
      const end = Math.min(start + CHUNK_SIZE_BYTES, totalSize);
      const chunk = file.slice(start, end);

      const formData = new FormData();
      formData.append("file", chunk, file.name);
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("signature", signature);
      formData.append("folder", folder);

      const chunkStart = start;
      const chunkRes = await axios.post(uploadUrl, formData, {
        headers: {
          "X-Unique-Upload-Id": uniqueUploadId,
          "Content-Range": `bytes ${chunkStart}-${end - 1}/${totalSize}`,
        },
        onUploadProgress: (event) => {
          if (onProgress) {
            const loadedTotal = Math.min(
              chunkStart + (event.loaded || 0),
              totalSize
            );
            onProgress(Math.round((loadedTotal * 100) / totalSize));
          }
        },
      });

      finalPayload = chunkRes.data;
      start = end;
    }

    onProgress?.(100);
    return {
      url: finalPayload.secure_url,
      publicId: finalPayload.public_id,
      duration:
        typeof finalPayload.duration === "number"
          ? Math.round(finalPayload.duration)
          : undefined,
      format: finalPayload.format,
      bytes: finalPayload.bytes ?? totalSize,
    };
  }

  // Step 2B: Standard single-request direct upload
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("signature", signature);
  formData.append("folder", folder);

  const uploadRes = await axios.post(uploadUrl, formData, {
    onUploadProgress: (event) => {
      if (event.total && onProgress) {
        const percent = Math.round((event.loaded * 100) / event.total);
        onProgress(percent);
      }
    },
  });

  const payload = uploadRes.data;
  return {
    url: payload.secure_url,
    publicId: payload.public_id,
    duration:
      typeof payload.duration === "number"
        ? Math.round(payload.duration)
        : undefined,
    format: payload.format,
    bytes: payload.bytes,
  };
}
