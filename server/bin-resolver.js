import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const BIN_DIR = path.join(__dirname, "bin");

const isWin = process.platform === "win32";

function execProbe(cmd, args, timeoutMs = 20000) {
  return new Promise((resolve) => {
    execFile(cmd, args, { timeout: timeoutMs, windowsHide: true }, (err, stdout, stderr) => {
      if (err) {
        resolve({ ok: false, output: "" });
        return;
      }
      resolve({ ok: true, output: String(stdout || stderr || "").trim() });
    });
  });
}

let cachedReadyTools = null;

function findInSystemPath(binaryName) {
  const candidates = [];
  const pathEntries = (process.env.PATH || "").split(path.delimiter).filter(Boolean);
  const exts = isWin ? [".exe", ".cmd", ".bat", ""] : [""];

  for (const dir of pathEntries) {
    for (const ext of exts) {
      const candidate = path.join(dir, `${binaryName}${ext}`);
      if (fs.existsSync(candidate)) {
        candidates.push(candidate);
      }
    }
  }
  return candidates[0] || null;
}

/**
 * Resolves the path to a required external binary (`yt-dlp` or `ffmpeg`).
 * Checks explicit env override, local `server/bin/`, and system PATH.
 */
export function resolveBinary(name) {
  const envMap = {
    "yt-dlp": process.env.YTDLP_PATH,
    ffmpeg: process.env.FFMPEG_PATH,
    ffprobe: process.env.FFPROBE_PATH,
  };

  const explicit = envMap[name];
  if (explicit && fs.existsSync(explicit)) {
    return explicit;
  }

  const localExe = path.join(BIN_DIR, isWin ? `${name}.exe` : name);
  if (fs.existsSync(localExe)) {
    return localExe;
  }

  return findInSystemPath(name);
}

/**
 * Resolves `yt-dlp` and `ffmpeg` paths and reads their version strings.
 */
export async function probeTools({ bypassCache = false } = {}) {
  if (
    !bypassCache &&
    cachedReadyTools &&
    fs.existsSync(cachedReadyTools.ytDlpPath) &&
    fs.existsSync(cachedReadyTools.ffmpegPath)
  ) {
    return cachedReadyTools;
  }

  const ytDlpPath = resolveBinary("yt-dlp");
  const ffmpegPath = resolveBinary("ffmpeg");

  const [ytRes, ffRes] = await Promise.all([
    ytDlpPath ? execProbe(ytDlpPath, ["--version"]) : Promise.resolve({ ok: false }),
    ffmpegPath ? execProbe(ffmpegPath, ["-version"]) : Promise.resolve({ ok: false }),
  ]);

  const ytDlpVersion = ytRes.ok ? ytRes.output.split(/\r?\n/)[0].trim() : null;
  const ffmpegFirstLine = ffRes.ok ? ffRes.output.split(/\r?\n/)[0].trim() : null;

  const result = {
    ytDlp: Boolean(ytDlpPath && ytRes.ok),
    ytDlpPath: ytDlpPath || null,
    ytDlpVersion,
    ffmpeg: Boolean(ffmpegPath && ffRes.ok),
    ffmpegPath: ffmpegPath || null,
    ffmpegDir: ffmpegPath ? path.dirname(ffmpegPath) : null,
    ffmpegVersion: ffmpegFirstLine,
  };

  if (result.ytDlp && result.ffmpeg) {
    cachedReadyTools = result;
  }

  return result;
}
