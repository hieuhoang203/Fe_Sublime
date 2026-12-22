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

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_AUDIO_BYTES = 50 * 1024 * 1024; // 50MB

/**
 * Signed Direct Upload to Cloudinary with exact folder routing:
 * - "song"        -> folder "songs"     (MP3/WAV/OGG/FLAC)
 * - "song-avatar" -> folder "avt-songs" (Song cover artwork)
 * - "user-avatar" -> folder "avt-users" (User/Artist/Admin avatars)
 */
export async function uploadToCloudinary(
  file: File,
  mediaType: MediaUploadType,
  onProgress?: (percent: number) => void
): Promise<CloudinaryUploadResult> {
  if (mediaType === "song") {
    if (!file.type.startsWith("audio/")) {
      throw new Error("Please select a valid audio file (MP3, WAV, OGG, FLAC).");
    }
    if (file.size > MAX_AUDIO_BYTES) {
      throw new Error("Audio file size must be 50MB or smaller.");
    }
  } else {
    if (!file.type.startsWith("image/")) {
      throw new Error("Please select a valid image file (JPG, PNG, WebP, GIF).");
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("Image file size must be 5MB or smaller.");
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

  // Step 2: Upload directly to Cloudinary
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
