import path from "node:path";

const ALLOWED_YT_HOSTS = new Set([
  "youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "youtu.be",
]);

const VALID_MP4_QUALITIES = new Set(["best", "1080", "720", "480", "360"]);
const VALID_MP3_QUALITIES = new Set(["320", "192", "128"]);

/**
 * Extracts a validated 11-character YouTube video ID from a URL or bare ID.
 */
export function extractYouTubeId(input) {
  const raw = String(input || "").trim();
  if (!raw) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) {
    return raw;
  }

  let parsed;
  try {
    parsed = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
  } catch {
    return null;
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
  if (!ALLOWED_YT_HOSTS.has(host)) {
    return null;
  }

  if (host === "youtu.be") {
    const seg = parsed.pathname.split("/").filter(Boolean)[0];
    return seg && /^[a-zA-Z0-9_-]{11}$/.test(seg) ? seg : null;
  }

  const vParam = parsed.searchParams.get("v");
  if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
    return vParam;
  }

  const parts = parsed.pathname.split("/").filter(Boolean);
  if (parts.length >= 2 && ["shorts", "embed", "live", "v"].includes(parts[0])) {
    return /^[a-zA-Z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
  }

  return null;
}

/**
 * Normalizes any supported YouTube input into a canonical watch URL.
 */
export function normalizeYouTubeUrl(input) {
  const id = extractYouTubeId(input);
  return id ? `https://www.youtube.com/watch?v=${id}` : null;
}

/**
 * Produces a filesystem-safe download filename while preserving Unicode characters.
 */
export function sanitizeFilename(name, fallback = "video") {
  const cleaned = String(name || "")
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120)
    .replace(/[. ]+$/, "");

  return cleaned || fallback;
}

/**
 * Formats byte count into a human-readable size string.
 */
export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let idx = 0;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  return `${value.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

/**
 * Validates requested conversion format and quality options.
 */
export function validateConvertRequest(body) {
  const canonicalUrl = normalizeYouTubeUrl(body?.url);
  if (!canonicalUrl) {
    return { ok: false, error: "Geçersiz YouTube video bağlantısı." };
  }

  const format = String(body?.format || "mp4").toLowerCase();
  if (format !== "mp4" && format !== "mp3") {
    return { ok: false, error: "Desteklenmeyen format. Yalnızca mp4 veya mp3 seçilebilir." };
  }

  const rawQuality = String(body?.quality || (format === "mp4" ? "best" : "320")).toLowerCase();
  const quality = format === "mp4"
    ? (VALID_MP4_QUALITIES.has(rawQuality) ? rawQuality : "best")
    : (VALID_MP3_QUALITIES.has(rawQuality) ? rawQuality : "320");

  return { ok: true, url: canonicalUrl, format, quality };
}

/**
 * Builds deterministic, shell-safe arguments for `yt-dlp`.
 */
export function buildYtDlpArgs({ url, format, quality, outputTemplate, ffmpegDir, cookiesFile }) {
  const args = [
    "--no-playlist",
    "--no-warnings",
    "--newline",
    "--progress",
    "--restrict-filenames",
  ];

  if (ffmpegDir) {
    args.push("--ffmpeg-location", ffmpegDir);
  }

  if (cookiesFile) {
    args.push("--cookies", cookiesFile);
  }

  if (format === "mp3") {
    args.push(
      "-f", "ba/b",
      "-x",
      "--audio-format", "mp3",
      "--audio-quality", `${quality}K`,
      "--add-metadata"
    );
  } else {
    if (quality === "best") {
      args.push(
        "-f", "bv*+ba/b",
        "-S", "vcodec:h264,ext:mp4:m4a",
        "--merge-output-format", "mp4"
      );
    } else {
      args.push(
        "-f", `bv*[height<=${quality}]+ba/b[height<=${quality}]/bv*+ba/b`,
        "-S", `res:${quality},vcodec:h264,ext:mp4:m4a`,
        "--merge-output-format", "mp4"
      );
    }
  }

  args.push("-o", outputTemplate, "--", url);
  return args;
}

/**
 * Parses a stdout line from `yt-dlp` into structured progress metadata.
 */
export function parseYtDlpProgressLine(line) {
  const text = String(line || "").trim();
  if (!text) return null;

  const dlMatch = text.match(/^\[download\]\s+(\d+(?:\.\d+)?)%(?:\s+of\s+~?\S+)?(?:\s+at\s+(\S+))?(?:\s+ETA\s+(\S+))?/i);
  if (dlMatch) {
    return {
      stage: "downloading",
      progress: Math.min(88, Math.round(Number(dlMatch[1]) * 0.85)),
      speed: dlMatch[2] && dlMatch[2] !== "Unknown" ? dlMatch[2] : undefined,
      eta: dlMatch[3] && dlMatch[3] !== "Unknown" ? dlMatch[3] : undefined,
    };
  }

  if (/^\[(Merger|ExtractAudio|Metadata|ffmpeg|VideoRemuxer)\]/i.test(text)) {
    return {
      stage: "processing",
      progress: 92,
    };
  }

  return null;
}

/**
 * Maps raw `yt-dlp` stderr errors to concise, actionable messages.
 */
export function friendlyConversionError(rawStderr) {
  const msg = String(rawStderr || "");
  if (/Sign in to confirm you.?re not a bot/i.test(msg)) {
    return "YouTube bot doğrulaması istedi. Sunucuda YTDLP_COOKIES_FILE ayarlayın veya yerel bilgisayarınızdan çalıştırın.";
  }
  if (/Private video|This video is private/i.test(msg)) {
    return "Bu video gizli olduğu için indirilemiyor.";
  }
  if (/Video unavailable|This video is unavailable/i.test(msg)) {
    return "Video kullanılamıyor veya kaldırılmış.";
  }
  if (/age.?restricted|confirm your age/i.test(msg)) {
    return "Yaş kısıtlamalı videolar için sunucuya YouTube çerez dosyası (cookies.txt) eklenmelidir.";
  }
  if (/ffmpeg/i.test(msg) && /not found|not installed/i.test(msg)) {
    return "FFmpeg bulunamadı. setup-tools çalıştırarak araçları kurun.";
  }

  const lines = msg
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^ERROR:/i.test(l));

  if (lines.length > 0) {
    return lines[lines.length - 1].replace(/^ERROR:\s*/i, "");
  }

  return "Video indirilirken veya dönüştürülürken beklenmeyen bir hata oluştu.";
}

/**
 * Builds an RFC 5987 Content-Disposition header value safe for UTF-8 filenames.
 */
export function buildContentDisposition(fileName) {
  const asciiFallback = fileName.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_") || "download";
  const encoded = encodeURIComponent(fileName).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encoded}`;
}

/**
 * Resolves safe file paths inside a base directory to prevent traversal.
 */
export function resolveInside(baseDir, requestedPath) {
  const root = path.resolve(baseDir);
  const target = path.resolve(root, requestedPath);
  if (target !== root && !target.startsWith(`${root}${path.sep}`)) {
    return null;
  }
  return target;
}
