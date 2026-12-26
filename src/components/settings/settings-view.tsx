"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import { useNotifications } from "@/contexts/notification-context";
import { AXIOS_API } from "@/api/api.service";
import { uploadToCloudinary } from "@/lib/cloudinary-upload";
import { Button } from "@/components/ui/button";
import {
  User,
  Shield,
  SlidersHorizontal,
  Camera,
  CheckCircle2,
  Loader2,
  KeyRound,
  Bell,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PreferencesState {
  language: string;
  audioQuality: string;
  timezone: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  autoplayNext: boolean;
  explicitContent: boolean;
}

const DEFAULT_PREFS: PreferencesState = {
  language: "en",
  audioQuality: "high",
  timezone: "Asia/Ho_Chi_Minh",
  emailNotifications: true,
  pushNotifications: false,
  autoplayNext: true,
  explicitContent: true,
};

const PREFS_STORAGE_KEY = "sublime_preferences";

function SpotifyToggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 border-b border-white/[0.06] last:border-b-0">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="text-xs text-[#b3b3b3] mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white",
          checked ? "bg-[#1ed760]" : "bg-[#3e3e3e] hover:bg-[#525252]"
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-200 mt-0.5",
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          )}
        />
      </button>
    </div>
  );
}

function SpotifySelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-md bg-[#242424] hover:bg-[#2a2a2a] border border-white/10 focus:border-white h-11 pl-3.5 pr-10 text-sm font-medium text-white transition-colors focus:outline-none cursor-pointer"
        >
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              className="bg-[#242424] text-white"
            >
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#b3b3b3]" />
      </div>
    </div>
  );
}

export function SettingsView() {
  const { user, isAuthenticated, updateUserLocal } = useAuth();
  const { pushPermission, fcmToken, enableBrowserPush } = useNotifications();
  const [activeTab, setActiveTab] = useState<"profile" | "preferences" | "security">("profile");

  // Profile form state (from real AuthContext)
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [stageName, setStageName] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarProgress, setAvatarProgress] = useState(0);

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  // Preferences state (persisted in localStorage)
  const [prefs, setPrefs] = useState<PreferencesState>(DEFAULT_PREFS);
  const [prefsSaved, setPrefsSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setStageName(user.stageName || "");
      setBio(user.bio || "");
      setLocation(user.location || "");
      setAvatarUrl((user as any).avatar || "");
    }
  }, [user]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(PREFS_STORAGE_KEY);
      if (saved) {
        setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(saved) });
      }
    } catch {}
  }, []);

  const updatePref = <K extends keyof PreferencesState>(
    key: K,
    value: PreferencesState[K]
  ) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value };
      if (typeof window !== "undefined") {
        localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
      }
      return next;
    });
    setPrefsSaved(true);
    setTimeout(() => setPrefsSaved(false), 1800);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProfileErr(null);
    setProfileMsg(null);
    setAvatarUploading(true);
    setAvatarProgress(0);

    try {
      const uploaded = await uploadToCloudinary(file, "user-avatar", (pct) =>
        setAvatarProgress(pct)
      );
      setAvatarUrl(uploaded.url);
      const res = await AXIOS_API.INTERACTION.updateProfile({
        avatar: uploaded.url,
      });
      if (res.result?.status && res.data) {
        updateUserLocal(res.data);
        setProfileMsg("Avatar updated and saved to Cloudinary (avt-users).");
      }
    } catch (err) {
      setProfileErr(
        err instanceof Error ? err.message : "Failed to upload avatar."
      );
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErr(null);
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      const res = await AXIOS_API.INTERACTION.updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        stageName: stageName.trim(),
        bio: bio.trim(),
        location: location.trim(),
        avatar: avatarUrl || undefined,
      });
      if (!res.result?.status || !res.data) {
        throw new Error(res.result?.responseMessage || "Failed to save profile.");
      }
      updateUserLocal(res.data);
      setProfileMsg("Profile saved successfully.");
    } catch (err) {
      setProfileErr(
        err instanceof Error ? err.message : "Failed to save profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const initials = user
    ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() || "U"
    : "G";

  return (
    <div className="px-6 py-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-white">
          Settings
        </h1>
        <p className="text-sm text-[#b3b3b3] mt-1">
          Manage your profile, playback preferences, and account security.
        </p>
      </div>

      {/* Spotify Pill Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-4">
        {[
          { id: "profile" as const, label: "Profile", icon: User },
          { id: "preferences" as const, label: "Preferences", icon: SlidersHorizontal },
          { id: "security" as const, label: "Security", icon: Shield },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-colors",
              activeTab === tab.id
                ? "bg-white text-black"
                : "bg-[#232323] text-white hover:bg-[#2a2a2a]"
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PROFILE */}
      {activeTab === "profile" && (
        <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-6 space-y-6">
          {!isAuthenticated ? (
            <div className="text-center py-8 space-y-3">
              <p className="text-white font-bold">
                Sign in to manage your profile
              </p>
              <p className="text-sm text-[#b3b3b3]">
                Log in to edit your personal details and upload an avatar.
              </p>
              <Button variant="spotify" asChild>
                <Link href="/login">Log in</Link>
              </Button>
            </div>
          ) : (
            <>
              {profileErr && (
                <div className="p-3.5 rounded-md bg-[#f15e6c]/15 border border-[#f15e6c]/40 text-sm text-[#f15e6c]">
                  {profileErr}
                </div>
              )}
              {profileMsg && (
                <div className="p-3.5 rounded-md bg-[#1ed760]/15 border border-[#1ed760]/40 text-sm text-[#1ed760] flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{profileMsg}</span>
                </div>
              )}

              {/* Avatar Upload -> Cloudinary avt-users */}
              <div className="flex items-center gap-5">
                <label className="relative group cursor-pointer w-24 h-24 rounded-full overflow-hidden bg-[#242424] flex items-center justify-center shrink-0 border border-white/10">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={avatarUploading}
                    className="hidden"
                  />
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-black text-[#1ed760]">
                      {initials}
                    </span>
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[11px] font-bold">
                    {avatarUploading ? (
                      <span>{avatarProgress}%</span>
                    ) : (
                      <>
                        <Camera className="h-5 w-5 mb-0.5" />
                        <span>Change</span>
                      </>
                    )}
                  </div>
                </label>

                <div>
                  <h2 className="text-lg font-bold text-white">
                    {user?.stageName || `${user?.firstName} ${user?.lastName}`}
                  </h2>
                  <p className="text-sm text-[#b3b3b3]">{user?.email}</p>
                  <span className="inline-block mt-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#1ed760]/15 text-[#1ed760]">
                    {user?.role}
                  </span>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full form-input-enhanced"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full form-input-enhanced"
                    />
                  </div>
                </div>

                {user?.role === "ARTIST" && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
                      Stage Name
                    </label>
                    <input
                      type="text"
                      value={stageName}
                      onChange={(e) => setStageName(e.target.value)}
                      className="w-full form-input-enhanced"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
                    Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Hanoi, Vietnam"
                    className="w-full form-input-enhanced"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell listeners a bit about yourself..."
                    className="w-full rounded-md bg-[#121212] border border-[#727272] focus:border-white p-3 text-sm text-white placeholder:text-[#a7a7a7] focus:outline-none"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    variant="spotify"
                    disabled={savingProfile}
                  >
                    {savingProfile ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </span>
                    ) : (
                      "Save Profile"
                    )}
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      )}

      {/* TAB 2: PREFERENCES (Real Interactive Selects + Toggle Switches) */}
      {activeTab === "preferences" && (
        <div className="space-y-5">
          {prefsSaved && (
            <div className="p-3 rounded-md bg-[#1ed760]/15 border border-[#1ed760]/40 text-xs font-semibold text-[#1ed760] flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Preferences saved automatically
            </div>
          )}

          <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-5 w-5 text-[#1ed760]" />
              <h2 className="text-lg font-bold text-white">
                General & Playback
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SpotifySelect
                label="Language"
                value={prefs.language}
                onChange={(v) => updatePref("language", v)}
                options={[
                  { value: "en", label: "English" },
                  { value: "vi", label: "Tiếng Việt" },
                ]}
              />

              <SpotifySelect
                label="Audio Quality"
                value={prefs.audioQuality}
                onChange={(v) => updatePref("audioQuality", v)}
                options={[
                  { value: "high", label: "Very High (320 kbps)" },
                  { value: "normal", label: "Normal (160 kbps)" },
                  { value: "auto", label: "Automatic" },
                ]}
              />

              <SpotifySelect
                label="Time Zone"
                value={prefs.timezone}
                onChange={(v) => updatePref("timezone", v)}
                options={[
                  { value: "Asia/Ho_Chi_Minh", label: "Vietnam (UTC+7)" },
                  { value: "UTC", label: "UTC (UTC+0)" },
                  { value: "America/Los_Angeles", label: "Pacific Time (UTC-8)" },
                  { value: "Asia/Tokyo", label: "Tokyo (UTC+9)" },
                ]}
              />
            </div>
          </div>

          <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-6">
            <div className="flex items-center gap-2 mb-3">
              <Bell className="h-5 w-5 text-[#1ed760]" />
              <h2 className="text-lg font-bold text-white">
                Notifications & Listening
              </h2>
            </div>

            <SpotifyToggle
              checked={prefs.emailNotifications}
              onChange={(v) => updatePref("emailNotifications", v)}
              label="Email Notifications"
              description="Receive new releases, artist approvals, and Sound DNA updates via Resend."
            />
            <SpotifyToggle
              checked={Boolean(fcmToken && pushPermission === "granted") || prefs.pushNotifications}
              onChange={async (v) => {
                if (v) {
                  const ok = await enableBrowserPush();
                  updatePref("pushNotifications", ok);
                } else {
                  if (fcmToken) {
                    await AXIOS_API.NOTIFICATION.unregisterFcmToken(fcmToken).catch(() => {});
                  }
                  updatePref("pushNotifications", false);
                }
              }}
              label="Push Notifications (Firebase)"
              description={
                pushPermission === "denied"
                  ? "Browser notifications are blocked in your browser site settings."
                  : pushPermission === "granted" && fcmToken
                  ? "Connected to Firebase Cloud Messaging for real-time browser alerts."
                  : "Receive real-time browser push alerts for approvals, likes, follows, and new releases."
              }
            />
            <SpotifyToggle
              checked={prefs.autoplayNext}
              onChange={(v) => updatePref("autoplayNext", v)}
              label="Autoplay Similar Tracks"
              description="Keep the music playing automatically when your queue ends."
            />
            <SpotifyToggle
              checked={prefs.explicitContent}
              onChange={(v) => updatePref("explicitContent", v)}
              label="Allow Explicit Content"
              description="Play tracks tagged with explicit lyrics."
            />
          </div>
        </div>
      )}

      {/* TAB 3: SECURITY */}
      {activeTab === "security" && (
        <div className="bg-[#181818] border border-white/[0.06] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-[#1ed760]" />
            <h2 className="text-lg font-bold text-white">Account Security</h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-lg bg-[#121212] border border-white/[0.06]">
            <div>
              <p className="text-sm font-bold text-white">Password Reset via OTP</p>
              <p className="text-xs text-[#b3b3b3] mt-0.5">
                Reset your password securely using a 6-digit email OTP sent via Resend.
              </p>
            </div>
            <Button variant="spotifySecondary" size="sm" asChild>
              <Link href="/forgot-password">Change Password</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
