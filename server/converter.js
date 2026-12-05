import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFile, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { probeTools } from "./bin-resolver.js";
import {
  buildYtDlpArgs,
  formatBytes,
  friendlyConversionError,
  normalizeYouTubeUrl,
  parseYtDlpProgressLine,
  sanitizeFilename,
} from "./yt-utils.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const TMP_DIR = path.join(__dirname, "tmp");

const JOB_TTL_MS = Number(process.env.JOB_TTL_MS || 15 * 60 * 1000);
const MAX_CONCURRENT_JOBS = Number(process.env.MAX_CONCURRENT_JOBS || 3);

function resolveCookiesFile() {
  const configured = process.env.YTDLP_COOKIES_FILE;
  if (configured && fs.existsSync(configured)) {
    return configured;
  }
  const localCookies = path.join(__dirname, "cookies.txt");
  return fs.existsSync(localCookies) ? localCookies : null;
}

/**
 * Fetches metadata for a single YouTube video using `yt-dlp --dump-single-json`.
 */
export async function getVideoInfo(rawUrl) {
  const url = normalizeYouTubeUrl(rawUrl);
  if (!url) {
    throw new Error("Geçersiz YouTube video bağlantısı.");
  }

  const tools = await probeTools();
  if (!tools.ytDlp || !tools.ytDlpPath) {
    throw new Error("yt-dlp bulunamadı. Önce setup-tools çalıştırın.");
  }

  const args = ["--dump-single-json", "--no-playlist", "--no-warnings", "--skip-download"];
  const cookiesFile = resolveCookiesFile();
  if (cookiesFile) {
    args.push("--cookies", cookiesFile);
  }
  args.push("--", url);

  return new Promise((resolve, reject) => {
    execFile(
      tools.ytDlpPath,
      args,
      { timeout: 30000, maxBuffer: 8 * 1024 * 1024, windowsHide: true },
      (err, stdout, stderr) => {
        if (err) {
          reject(new Error(friendlyConversionError(stderr || err.message)));
          return;
        }
        try {
          const info = JSON.parse(stdout);
          resolve({
            id: info.id,
            url,
            title: info.title || "YouTube Video",
            uploader: info.uploader || info.channel || "",
            duration: Number(info.duration) || 0,
            thumbnail: info.thumbnail || `https://i.ytimg.com/vi/${info.id}/hqdefault.jpg`,
          });
        } catch {
          reject(new Error("Video metadata bilgisi ayrıştırılamadı."));
        }
      }
    );
  });
}

/**
 * Coordinates queued/active conversion jobs and temporary artifact cleanup.
 */
export class JobManager {
  constructor() {
    this.jobs = new Map();
    fs.mkdirSync(TMP_DIR, { recursive: true });
    this.cleanupTimer = setInterval(() => this.pruneExpiredJobs(), 60 * 1000);
    this.cleanupTimer.unref();
  }

  activeCount() {
    let count = 0;
    for (const job of this.jobs.values()) {
      if (job.status === "queued" || job.status === "running") {
        count += 1;
      }
    }
    return count;
  }

  async enqueue({ url, format, quality }) {
    if (this.activeCount() >= MAX_CONCURRENT_JOBS) {
      throw new Error(`Aynı anda en fazla ${MAX_CONCURRENT_JOBS} dönüştürme çalıştırılabilir. Lütfen bekleyin.`);
    }

    const tools = await probeTools();
    if (!tools.ytDlp || !tools.ffmpeg) {
      const missing = [];
      if (!tools.ytDlp) missing.push("yt-dlp");
      if (!tools.ffmpeg) missing.push("ffmpeg");
      throw new Error(`Eksik araçlar: ${missing.join(", ")}. Kurulum için 'npm run setup-tools' çalıştırın.`);
    }

    const jobId = crypto.randomBytes(10).toString("hex");
    const jobDir = path.join(TMP_DIR, jobId);
    fs.mkdirSync(jobDir, { recursive: true });

    const job = {
      id: jobId,
      url,
      format,
      quality,
      status: "queued",
      stage: "queued",
      progress: 0,
      speed: null,
      eta: null,
      title: null,
      filePath: null,
      fileName: null,
      fileSize: 0,
      fileSizeFormatted: "",
      error: null,
      jobDir,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    this.jobs.set(jobId, job);
    this.#runJob(job, tools).catch((err) => {
      this.#markError(job, err.message);
    });

    return job;
  }

  getPublicJob(jobId) {
    const job = this.jobs.get(jobId);
    if (!job) return null;
    return {
      id: job.id,
      status: job.status,
      stage: job.stage,
      progress: job.progress,
      speed: job.speed,
      eta: job.eta,
      title: job.title,
      format: job.format,
      quality: job.quality,
      fileName: job.fileName,
      fileSize: job.fileSize,
      fileSizeFormatted: job.fileSizeFormatted,
      error: job.error,
    };
  }

  getDownloadableFile(jobId) {
    const job = this.jobs.get(jobId);
    if (!job || job.status !== "ready" || !job.filePath || !fs.existsSync(job.filePath)) {
      return null;
    }
    return {
      filePath: job.filePath,
      fileName: job.fileName,
      fileSize: job.fileSize,
      mimeType: job.format === "mp3" ? "audio/mpeg" : "video/mp4",
    };
  }

  async #runJob(job, tools) {
    job.status = "running";
    job.stage = "fetching";
    job.progress = 3;
    job.updatedAt = Date.now();

    try {
      const info = await getVideoInfo(job.url);
      job.title = info.title;
      job.progress = 8;
      job.updatedAt = Date.now();
    } catch {
      // Proceed even if pre-fetch fails so yt-dlp's own error is surfaced accurately.
    }

    const outputTemplate = path.join(job.jobDir, "media.%(ext)s");
    const args = buildYtDlpArgs({
      url: job.url,
      format: job.format,
      quality: job.quality,
      outputTemplate,
      ffmpegDir: tools.ffmpegDir,
      cookiesFile: resolveCookiesFile(),
    });

    await new Promise((resolve, reject) => {
      const child = spawn(tools.ytDlpPath, args, {
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
      });

      let stderrBuffer = "";
      let stdoutLineBuffer = "";

      child.stdout.on("data", (chunk) => {
        stdoutLineBuffer += chunk.toString("utf8");
        const lines = stdoutLineBuffer.split(/\r?\n/);
        stdoutLineBuffer = lines.pop() || "";

        for (const line of lines) {
          const update = parseYtDlpProgressLine(line);
          if (update) {
            job.stage = update.stage;
            job.progress = Math.max(job.progress, update.progress);
            if (update.speed !== undefined) job.speed = update.speed;
            if (update.eta !== undefined) job.eta = update.eta;
            job.updatedAt = Date.now();
          }
        }
      });

      child.stderr.on("data", (chunk) => {
        stderrBuffer += chunk.toString("utf8");
      });

      child.on("error", (err) => {
        reject(new Error(`yt-dlp başlatılamadı: ${err.message}`));
      });

      child.on("close", (code) => {
        if (code !== 0) {
          reject(new Error(friendlyConversionError(stderrBuffer)));
          return;
        }
        resolve();
      });
    });

    const files = fs.readdirSync(job.jobDir).filter((name) => !name.endsWith(".part"));
    const preferredExt = `.${job.format}`;
    const matchedFile =
      files.find((name) => name.toLowerCase().endsWith(preferredExt)) || files[0];

    if (!matchedFile) {
      throw new Error("Dönüştürme tamamlandı ancak çıktı dosyası bulunamadı.");
    }

    const fullPath = path.join(job.jobDir, matchedFile);
    const stat = fs.statSync(fullPath);
    const actualExt = path.extname(matchedFile).slice(1).toLowerCase() || job.format;
    const baseName = sanitizeFilename(job.title || "youtube-media", "youtube-media");

    job.filePath = fullPath;
    job.fileName = `${baseName}.${actualExt}`;
    job.fileSize = stat.size;
    job.fileSizeFormatted = formatBytes(stat.size);
    job.status = "ready";
    job.stage = "ready";
    job.progress = 100;
    job.speed = null;
    job.eta = null;
    job.updatedAt = Date.now();
  }

  #markError(job, message) {
    job.status = "error";
    job.stage = "error";
    job.error = message || "Bilinmeyen hata.";
    job.updatedAt = Date.now();
    this.#safeRemoveDir(job.jobDir);
  }

  pruneExpiredJobs() {
    const now = Date.now();
    for (const [id, job] of this.jobs.entries()) {
      const isFinished = job.status === "ready" || job.status === "error";
      if (isFinished && now - job.updatedAt > JOB_TTL_MS) {
        this.#safeRemoveDir(job.jobDir);
        this.jobs.delete(id);
      }
    }
  }

  dispose() {
    clearInterval(this.cleanupTimer);
    for (const job of this.jobs.values()) {
      this.#safeRemoveDir(job.jobDir);
    }
    this.jobs.clear();
  }

  #safeRemoveDir(dirPath) {
    if (!dirPath) return;
    try {
      fs.rmSync(dirPath, { recursive: true, force: true });
    } catch {
      // Ignore transient file locks during cleanup.
    }
  }
}
