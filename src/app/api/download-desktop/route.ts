import { NextRequest, NextResponse } from "next/server";

const GITHUB_OWNER = process.env.DESKTOP_GITHUB_OWNER || "hieuhoang203";
const GITHUB_REPO = process.env.DESKTOP_GITHUB_REPO || "Fe_Sublime";
const FALLBACK_SETUP_URL =
  process.env.NEXT_PUBLIC_DESKTOP_DOWNLOAD_URL ||
  `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest/download/Sublime.Setup.1.0.0.exe`;
const FALLBACK_PORTABLE_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest/download/Sublime-1.0.0-Portable.exe`;

interface GitHubAsset {
  name: string;
  browser_download_url: string;
}

interface GitHubRelease {
  assets?: GitHubAsset[];
}

export async function GET(request: NextRequest) {
  const variant =
    request.nextUrl.searchParams.get("type")?.toLowerCase() === "portable"
      ? "portable"
      : "setup";

  const fallbackUrl =
    variant === "portable" ? FALLBACK_PORTABLE_URL : FALLBACK_SETUP_URL;

  try {
    const res = await fetch(
      `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "Sublime-Web-App",
        },
        next: { revalidate: 300 },
      }
    );

    if (res.ok) {
      const release: GitHubRelease = await res.json();
      const assets = release.assets || [];

      const matched =
        variant === "portable"
          ? assets.find((a) => /portable.*\.exe$/i.test(a.name))
          : assets.find((a) => /setup.*\.exe$/i.test(a.name));

      const anyExe = matched || assets.find((a) => /\.exe$/i.test(a.name));
      if (anyExe?.browser_download_url) {
        return NextResponse.redirect(anyExe.browser_download_url, 302);
      }
    }
  } catch {
    // Fall back to direct GitHub release asset URL
  }

  return NextResponse.redirect(fallbackUrl, 302);
}
