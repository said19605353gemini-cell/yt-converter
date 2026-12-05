import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { probeTools } from "./bin-resolver.js";
import { getVideoInfo, JobManager } from "./converter.js";
import {
  buildContentDisposition,
  resolveInside,
  validateConvertRequest,
} from "./yt-utils.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = path.resolve(__dirname, "..", "docs");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function setCorsHeaders(req, res) {
  const allowedOrigin = process.env.CORS_ORIGIN || "*";
  res.setHeader("Access-Control-Allow-Origin", allowedOrigin === "*" ? "*" : (req.headers.origin || allowedOrigin));
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-API-Key");
  res.setHeader("Access-Control-Allow-Private-Network", "true");
  res.setHeader("Access-Control-Expose-Headers", "Content-Disposition, Content-Length");
}

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let raw = "";
    let size = 0;

    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("İstek boyutu sınırı aşıldı."));
        req.destroy();
        return;
      }
      raw += chunk.toString("utf8");
    });

    req.on("end", () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Geçersiz JSON gövdesi."));
      }
    });

    req.on("error", (err) => reject(err));
  });
}

function isAuthorized(req, urlObj, allowQueryKey = false) {
  const configuredKey = process.env.API_KEY;
  if (!configuredKey) return true;

  const headerKey = req.headers["x-api-key"];
  if (headerKey === configuredKey) return true;

  const authHeader = req.headers.authorization || "";
  if (authHeader === `Bearer ${configuredKey}`) return true;

  if (allowQueryKey && urlObj.searchParams.get("apiKey") === configuredKey) {
    return true;
  }

  return false;
}

function serveStaticFile(reqPath, res) {
  const cleanRel = reqPath === "/" ? "index.html" : reqPath.replace(/^\/+/, "");
  const resolved = resolveInside(DOCS_DIR, cleanRel);

  if (!resolved || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    sendJson(res, 404, { error: "Bulunamadı." });
    return;
  }

  const ext = path.extname(resolved).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";
  const stat = fs.statSync(resolved);

  res.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": stat.size,
  });
  fs.createReadStream(resolved).pipe(res);
}

/**
 * Creates the HTTP server instance (useful for both standalone start and tests).
 */
export function createAppServer({ jobManager = new JobManager(), infoFetcher = getVideoInfo } = {}) {
  const server = http.createServer(async (req, res) => {
    setCorsHeaders(req, res);

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    const urlObj = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = urlObj.pathname;

    if (pathname === "/api/health" && req.method === "GET") {
      if (!isAuthorized(req, urlObj)) {
        sendJson(res, 401, { error: "Yetkisiz erişim (geçersiz API anahtarı)." });
        return;
      }
      const tools = await probeTools();
      sendJson(res, 200, {
        ok: true,
        service: "yt-converter",
        tools: {
          ytDlp: tools.ytDlp,
          ytDlpVersion: tools.ytDlpVersion,
          ffmpeg: tools.ffmpeg,
        },
      });
      return;
    }

    if (pathname === "/api/info" && req.method === "GET") {
      if (!isAuthorized(req, urlObj)) {
        sendJson(res, 401, { error: "Yetkisiz erişim (geçersiz API anahtarı)." });
        return;
      }
      try {
        const videoUrl = urlObj.searchParams.get("url");
        const info = await infoFetcher(videoUrl);
        sendJson(res, 200, info);
      } catch (err) {
        sendJson(res, 400, { error: err.message });
      }
      return;
    }

    if (pathname === "/api/convert" && req.method === "POST") {
      if (!isAuthorized(req, urlObj)) {
        sendJson(res, 401, { error: "Yetkisiz erişim (geçersiz API anahtarı)." });
        return;
      }
      try {
        const body = await readJsonBody(req);
        const validation = validateConvertRequest(body);
        if (!validation.ok) {
          sendJson(res, 400, { error: validation.error });
          return;
        }
        const job = await jobManager.enqueue(validation);
        sendJson(res, 202, { jobId: job.id });
      } catch (err) {
        sendJson(res, 400, { error: err.message });
      }
      return;
    }

    const jobMatch = pathname.match(/^\/api\/jobs\/([a-f0-9]+)(\/file)?$/i);
    if (jobMatch && req.method === "GET") {
      const jobId = jobMatch[1];
      const isFileDownload = Boolean(jobMatch[2]);

      if (!isAuthorized(req, urlObj, isFileDownload)) {
        sendJson(res, 401, { error: "Yetkisiz erişim (geçersiz API anahtarı)." });
        return;
      }

      if (!isFileDownload) {
        const job = jobManager.getPublicJob(jobId);
        if (!job) {
          sendJson(res, 404, { error: "Dönüştürme işi bulunamadı veya süresi doldu." });
          return;
        }
        sendJson(res, 200, job);
        return;
      }

      const fileInfo = jobManager.getDownloadableFile(jobId);
      if (!fileInfo) {
        sendJson(res, 404, { error: "Dosya henüz hazır değil veya süresi doldu." });
        return;
      }

      res.writeHead(200, {
        "Content-Type": fileInfo.mimeType,
        "Content-Length": fileInfo.fileSize,
        "Content-Disposition": buildContentDisposition(fileInfo.fileName),
        "Cache-Control": "no-store",
      });
      const readStream = fs.createReadStream(fileInfo.filePath);
      res.on("close", () => readStream.destroy());
      readStream.on("error", () => {
        if (!res.headersSent) {
          sendJson(res, 500, { error: "Dosya okunurken hata oluştu." });
        } else {
          res.destroy();
        }
      });
      readStream.pipe(res);
      return;
    }

    if (req.method === "GET" && !pathname.startsWith("/api/")) {
      serveStaticFile(pathname, res);
      return;
    }

    sendJson(res, 404, { error: "Uç nokta bulunamadı." });
  });

  server.on("close", () => {
    jobManager.dispose();
  });

  return server;
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  const port = Number(process.env.PORT || 8787);
  const host = process.env.HOST || "0.0.0.0";
  const server = createAppServer();

  server.listen(port, host, async () => {
    const tools = await probeTools();
    console.log(`[yt-converter] Sunucu çalışıyor: http://localhost:${port}`);
    console.log(`[yt-converter] yt-dlp: ${tools.ytDlp ? `OK (${tools.ytDlpVersion})` : "EKSIK"}`);
    console.log(`[yt-converter] ffmpeg: ${tools.ffmpeg ? "OK" : "EKSIK"}`);
    if (!tools.ytDlp || !tools.ffmpeg) {
      console.log("[yt-converter] Araçları otomatik kurmak için: npm run setup-tools");
    }
  });
}
