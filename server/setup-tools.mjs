import dns from "node:dns";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { BIN_DIR, probeTools } from "./bin-resolver.js";

dns.setDefaultResultOrder("ipv4first");

const YTDLP_WIN_URL = "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe";
const YTDLP_LINUX_URL = "https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp";
const FFMPEG_WIN_URLS = [
  "https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip",
  "https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip",
];

async function downloadToFile(url, targetPath) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  try {
    const response = await fetch(url, { redirect: "follow" });
    if (!response.ok || !response.body) {
      throw new Error(`HTTP ${response.status}`);
    }
    const fileStream = fs.createWriteStream(targetPath);
    await pipeline(Readable.fromWeb(response.body), fileStream);
  } catch (fetchErr) {
    // Fallback to native curl (handles system TLS/proxy settings reliably on Windows/Linux).
    const curlBin = process.platform === "win32" ? "curl.exe" : "curl";
    try {
      execFileSync(curlBin, ["-fSL", "--retry", "2", "-o", targetPath, url], {
        stdio: "inherit",
        windowsHide: true,
      });
    } catch {
      const reason = fetchErr?.cause?.message || fetchErr.message;
      throw new Error(`İndirme başarısız (${reason}): ${url}`);
    }
  }
}

function verifyPeHeader(filePath) {
  const fd = fs.openSync(filePath, "r");
  try {
    const buf = Buffer.alloc(2);
    fs.readSync(fd, buf, 0, 2, 0);
    return buf[0] === 0x4d && buf[1] === 0x5a; // "MZ"
  } finally {
    fs.closeSync(fd);
  }
}

function findFileRecursive(rootDir, targetFileName) {
  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    const full = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      const nested = findFileRecursive(full, targetFileName);
      if (nested) return nested;
    } else if (entry.name.toLowerCase() === targetFileName.toLowerCase()) {
      return full;
    }
  }
  return null;
}

async function installYtDlpWindows() {
  const dest = path.join(BIN_DIR, "yt-dlp.exe");
  const temp = `${dest}.download`;
  console.log("[setup] yt-dlp.exe indiriliyor...");
  await downloadToFile(YTDLP_WIN_URL, temp);
  if (!verifyPeHeader(temp)) {
    fs.rmSync(temp, { force: true });
    throw new Error("İndirilen yt-dlp.exe geçerli bir Windows çalıştırılabilir dosyası değil.");
  }
  fs.renameSync(temp, dest);
  console.log(`[setup] yt-dlp.exe kuruldu -> ${dest}`);
}

async function installFfmpegWindows() {
  const extractDir = path.join(BIN_DIR, "_ffmpeg_extract");
  const zipPath = path.join(BIN_DIR, "_ffmpeg.zip");
  fs.rmSync(extractDir, { recursive: true, force: true });

  let downloaded = false;
  for (const url of FFMPEG_WIN_URLS) {
    try {
      console.log(`[setup] ffmpeg arşivi indiriliyor: ${url}`);
      await downloadToFile(url, zipPath);
      downloaded = true;
      break;
    } catch (err) {
      console.warn(`[setup] Alternatif kaynağa geçiliyor (${err.message})`);
    }
  }

  if (!downloaded) {
    throw new Error("ffmpeg Windows paketi indirilemedi.");
  }

  fs.mkdirSync(extractDir, { recursive: true });
  console.log("[setup] ffmpeg arşivi açılıyor...");
  execFileSync(
    "powershell.exe",
    [
      "-NoProfile",
      "-ExecutionPolicy",
      "Bypass",
      "-Command",
      `Expand-Archive -Path '${zipPath.replace(/'/g, "''")}' -DestinationPath '${extractDir.replace(/'/g, "''")}' -Force`,
    ],
    { stdio: "inherit", windowsHide: true }
  );

  const ffmpegSrc = findFileRecursive(extractDir, "ffmpeg.exe");
  const ffprobeSrc = findFileRecursive(extractDir, "ffprobe.exe");

  if (!ffmpegSrc) {
    throw new Error("Arşiv içinde ffmpeg.exe bulunamadı.");
  }

  fs.copyFileSync(ffmpegSrc, path.join(BIN_DIR, "ffmpeg.exe"));
  if (ffprobeSrc) {
    fs.copyFileSync(ffprobeSrc, path.join(BIN_DIR, "ffprobe.exe"));
  }

  fs.rmSync(zipPath, { force: true });
  fs.rmSync(extractDir, { recursive: true, force: true });
  console.log(`[setup] ffmpeg.exe kuruldu -> ${path.join(BIN_DIR, "ffmpeg.exe")}`);
}

async function main() {
  fs.mkdirSync(BIN_DIR, { recursive: true });
  const current = await probeTools();

  if (current.ytDlp && current.ffmpeg) {
    console.log(`[setup] Tüm araçlar zaten hazır! yt-dlp=${current.ytDlpVersion}`);
    return;
  }

  if (process.platform === "win32") {
    if (!current.ytDlp) {
      await installYtDlpWindows();
    }
    if (!current.ffmpeg) {
      await installFfmpegWindows();
    }
  } else {
    if (!current.ytDlp) {
      const dest = path.join(BIN_DIR, "yt-dlp");
      console.log("[setup] yt-dlp Linux ikilisi indiriliyor...");
      await downloadToFile(YTDLP_LINUX_URL, dest);
      fs.chmodSync(dest, 0o755);
    }
    if (!current.ffmpeg) {
      console.warn("[setup] Lütfen sistem paket yöneticinizle ffmpeg kurun (örn: apt install ffmpeg veya brew install ffmpeg).");
    }
  }

  const verified = await probeTools();
  console.log(`[setup] Doğrulama -> yt-dlp: ${verified.ytDlp ? verified.ytDlpVersion : "EKSIK"}, ffmpeg: ${verified.ffmpeg ? "OK" : "EKSIK"}`);
  if (!verified.ytDlp || !verified.ffmpeg) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(`[setup] Hata: ${err.message}`);
  process.exit(1);
});
