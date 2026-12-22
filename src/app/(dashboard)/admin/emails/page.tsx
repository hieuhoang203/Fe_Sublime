"use client";

import { useState } from "react";
import { AXIOS_API } from "@/api/api.service";
import { Button } from "@/components/ui/button";
import {
  Mail,
  Send,
  Sparkles,
  CheckCircle2,
  Loader2,
  Music,
} from "lucide-react";
import { cn } from "@/lib/utils";

const EMAIL_PRESETS = [
  {
    id: "announcement",
    label: "Platform Announcement",
    badge: "Sublime Update",
    subject: "New on Sublime: Audio FX Studio & Live Jam Rooms!",
    headline: "Your listening experience just leveled up.",
    message:
      "We just launched Real-time Audio FX (Slowed + Reverb, 8D Audio, Bass Boost), Ambient Sound Mixer, and Live Jam Rooms on Sublime.\n\nJump in now and experience your favorite tracks in a whole new dimension.",
    ctaLabel: "Explore Sublime",
    ctaUrl: "http://localhost:3000",
  },
  {
    id: "new-release",
    label: "New Release Spotlight",
    badge: "New Release Friday",
    subject: "Fresh tracks just dropped on Sublime!",
    headline: "New music curated for your vibe.",
    message:
      "Our featured artists just dropped brand-new singles this week. Open Sublime to stream the latest releases, pin your favorite Song Moments, and update your Sound DNA.",
    ctaLabel: "Listen Now",
    ctaUrl: "http://localhost:3000",
  },
  {
    id: "artist-invite",
    label: "Artist Invitation",
    badge: "Sublime for Artists",
    subject: "You're invited to publish on Sublime for Artists",
    headline: "Share your sound with the world.",
    message:
      "Upload lossless tracks & cover art directly via Artist Studio, customize your profile, and connect directly with fans through Song Moments and Live Jam sessions.",
    ctaLabel: "Open Artist Studio",
    ctaUrl: "http://localhost:3000/register",
  },
];

export default function AdminEmailsPage() {
  const [selectedPreset, setSelectedPreset] = useState("announcement");
  const [to, setTo] = useState("hieuhv203@gmail.com");
  const [subject, setSubject] = useState(EMAIL_PRESETS[0].subject);
  const [badge, setBadge] = useState(EMAIL_PRESETS[0].badge);
  const [headline, setHeadline] = useState(EMAIL_PRESETS[0].headline);
  const [message, setMessage] = useState(EMAIL_PRESETS[0].message);
  const [ctaLabel, setCtaLabel] = useState(EMAIL_PRESETS[0].ctaLabel);
  const [ctaUrl, setCtaUrl] = useState(EMAIL_PRESETS[0].ctaUrl);

  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentInfo, setSentInfo] = useState<{ id: string; to: string } | null>(
    null
  );

  const applyPreset = (preset: (typeof EMAIL_PRESETS)[0]) => {
    setSelectedPreset(preset.id);
    setBadge(preset.badge);
    setSubject(preset.subject);
    setHeadline(preset.headline);
    setMessage(preset.message);
    setCtaLabel(preset.ctaLabel);
    setCtaUrl(preset.ctaUrl);
    setError(null);
    setSentInfo(null);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSentInfo(null);

    if (!to.trim() || !subject.trim() || !message.trim()) {
      setError("Please fill in recipient email, subject, and message.");
      return;
    }

    setSending(true);
    try {
      const res = await AXIOS_API.ADMIN_EMAIL.send({
        to: to.trim(),
        subject: subject.trim(),
        badge: badge.trim(),
        headline: headline.trim(),
        message: message.trim(),
        ctaLabel: ctaLabel.trim() || undefined,
        ctaUrl: ctaUrl.trim() || undefined,
      });

      if (!res.result?.status || !res.data) {
        throw new Error(
          res.result?.responseMessage || "Failed to send email via Resend."
        );
      }
      setSentInfo({ id: res.data.id, to: res.data.to });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send email via Resend."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#1ed760] flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5" />
            Resend Email Studio
          </span>
          <h1 className="text-3xl font-black tracking-tight text-white mt-0.5">
            Sublime Mail Composer
          </h1>
          <p className="text-sm text-[#b3b3b3] mt-1">
            Compose & send Spotify-themed dark-mode emails directly via Resend
            API with live preview.
          </p>
        </div>

        {/* Preset Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          {EMAIL_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors flex items-center gap-1.5",
                selectedPreset === p.id
                  ? "bg-white text-black"
                  : "bg-[#232323] text-white hover:bg-[#2a2a2a]"
              )}
            >
              <Sparkles className="h-3 w-3" />
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-md bg-[#f15e6c]/15 border border-[#f15e6c]/40 text-sm text-[#f15e6c]">
          {error}
        </div>
      )}

      {sentInfo && (
        <div className="p-3.5 rounded-md bg-[#1ed760]/15 border border-[#1ed760]/40 text-sm text-[#1ed760] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            Email delivered via Resend to <strong>{sentInfo.to}</strong> (ID:{" "}
            <code className="text-white">{sentInfo.id}</code>)
          </span>
        </div>
      )}

      {/* 2-Column Layout: Composer Form | Live Email Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        {/* Left: Composer Form */}
        <form
          onSubmit={handleSend}
          className="bg-[#181818] border border-white/[0.06] rounded-xl p-6 space-y-4"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
              Recipient Email *
            </label>
            <input
              type="email"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="recipient@domain.com"
              className="w-full form-input-enhanced"
            />
            <p className="text-[11px] text-[#a7a7a7]">
              Note: With Resend&apos;s default <code>onboarding@resend.dev</code>{" "}
              sender, test emails deliver to your Resend account email until a
              custom domain is verified.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
              Email Subject *
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject line..."
              className="w-full form-input-enhanced"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
                Top Badge
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="Sublime Update"
                className="w-full form-input-enhanced"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
                Headline
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Big bold headline"
                className="w-full form-input-enhanced"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
              Message Body *
            </label>
            <textarea
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your email message..."
              className="w-full rounded-md bg-[#121212] border border-[#727272] focus:border-white p-3.5 text-sm text-white placeholder:text-[#a7a7a7] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
                CTA Button Text
              </label>
              <input
                type="text"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                placeholder="Start Listening"
                className="w-full form-input-enhanced"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#b3b3b3] block">
                CTA Button URL
              </label>
              <input
                type="url"
                value={ctaUrl}
                onChange={(e) => setCtaUrl(e.target.value)}
                placeholder="http://localhost:3000"
                className="w-full form-input-enhanced"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              type="submit"
              variant="spotify"
              disabled={sending}
              className="h-11 px-8"
            >
              {sending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending via Resend...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Send className="h-4 w-4" />
                  Send Email
                </span>
              )}
            </Button>
          </div>
        </form>

        {/* Right: Live Dark-Mode Spotify Email Preview */}
        <div className="bg-black border border-white/10 rounded-xl p-6 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#b3b3b3] pb-2 border-b border-white/10">
            <span>Live Email Preview</span>
            <span className="truncate max-w-[260px] text-white font-medium">
              {subject || "(No subject)"}
            </span>
          </div>

          <div className="max-w-[520px] mx-auto bg-[#121212] rounded-2xl border border-[#262626] overflow-hidden shadow-2xl">
            {/* Green Accent Bar */}
            <div className="h-1 bg-gradient-to-r from-[#1db954] via-[#1ed760] to-emerald-400" />

            <div className="px-8 py-8 text-center space-y-5">
              {/* Brand */}
              <div className="inline-flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#1ed760] flex items-center justify-center">
                  <Music className="h-5 w-5 text-black" />
                </div>
                <span className="text-xl font-black tracking-tight text-white">
                  Sublime
                </span>
              </div>

              {/* Badge & Headline */}
              <div className="space-y-3">
                {badge && (
                  <span className="inline-block px-3.5 py-1 rounded-full bg-[#1ed760]/15 text-[#1ed760] text-[11px] font-extrabold uppercase tracking-wider">
                    {badge}
                  </span>
                )}
                <h2 className="text-2xl font-extrabold text-white tracking-tight leading-snug">
                  {headline || "Your Email Headline"}
                </h2>
              </div>

              {/* Body */}
              <p className="text-sm text-[#b3b3b3] leading-relaxed text-left whitespace-pre-line">
                {message || "Your email message will appear here..."}
              </p>

              {/* CTA */}
              {ctaLabel && (
                <div className="pt-2">
                  <span className="inline-block bg-[#1ed760] text-black font-extrabold text-sm px-8 py-3 rounded-full">
                    {ctaLabel}
                  </span>
                </div>
              )}

              {/* Footer */}
              <div className="pt-6 mt-4 border-t border-[#262626] text-[11px] text-[#737373] leading-relaxed">
                Sent with ♪ from <strong className="text-white">Sublime Music</strong>
                <br />
                Listening is everything.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
