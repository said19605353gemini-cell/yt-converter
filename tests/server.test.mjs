import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createAppServer } from "../server/index.js";
import {
  buildContentDisposition,
  buildYtDlpArgs,
  extractYouTubeId,
  normalizeYouTubeUrl,
  parseYtDlpProgressLine,
  resolveInside,
  sanitizeFilename,
  validateConvertRequest,
} from "../server/yt-utils.js";

test("extractYouTubeId accepts valid YouTube formats and rejects non-YouTube URLs", () => {
  assert.equal(extractYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(extractYouTubeId("https://youtu.be/jNQXAC9IVRw?si=abc"), "jNQXAC9IVRw");
  assert.equal(extractYouTubeId("https://www.youtube.com/shorts/abcdefghijk"), "abcdefghijk");
  assert.equal(extractYouTubeId("https://music.youtube.com/watch?v=jNQXAC9IVRw"), "jNQXAC9IVRw");
  assert.equal(extractYouTubeId("jNQXAC9IVRw"), "jNQXAC9IVRw");

  assert.equal(extractYouTubeId("https://evil.com/watch?v=dQw4w9WgXcQ"), null);
  assert.equal(extractYouTubeId("http://127.0.0.1:8787/api/health"), null);
  assert.equal(extractYouTubeId("file:///C:/Windows/System32"), null);
  assert.equal(normalizeYouTubeUrl("https://youtu.be/jNQXAC9IVRw"), "https://www.youtube.com/watch?v=jNQXAC9IVRw");
});

test("validateConvertRequest normalizes format and quality", () => {
  const mp4 = validateConvertRequest({ url: "https://youtu.be/jNQXAC9IVRw", format: "mp4", quality: "720" });
  assert.equal(mp4.ok, true);
  assert.equal(mp4.format, "mp4");
  assert.equal(mp4.quality, "720");

  const mp3 = validateConvertRequest({ url: "jNQXAC9IVRw", format: "MP3", quality: "192" });
  assert.equal(mp3.ok, true);
  assert.equal(mp3.format, "mp3");
  assert.equal(mp3.quality, "192");

  const badFormat = validateConvertRequest({ url: "jNQXAC9IVRw", format: "avi" });
  assert.equal(badFormat.ok, false);

  const badUrl = validateConvertRequest({ url: "https://example.org/video.mp4", format: "mp4" });
  assert.equal(badUrl.ok, false);
});

test("buildYtDlpArgs constructs safe MP4 and MP3 commands", () => {
  const mp4Args = buildYtDlpArgs({
    url: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
    format: "mp4",
    quality: "1080",
    outputTemplate: "/tmp/out.%(ext)s",
    ffmpegDir: "/usr/bin",
  });
  assert.ok(mp4Args.includes("--merge-output-format"));
  assert.ok(mp4Args.includes("mp4"));
  assert.ok(mp4Args.includes("--ffmpeg-location"));
  assert.equal(mp4Args.at(-2), "--");

  const mp3Args = buildYtDlpArgs({
    url: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
    format: "mp3",
    quality: "320",
    outputTemplate: "/tmp/out.%(ext)s",
  });
  assert.ok(mp3Args.includes("--audio-format"));
  assert.ok(mp3Args.includes("mp3"));
  assert.ok(mp3Args.includes("320K"));
});

test("parseYtDlpProgressLine extracts percentage, speed, ETA, and processing stages", () => {
  const dl = parseYtDlpProgressLine("[download]  50.0% of   10.00MiB at    2.50MiB/s ETA 00:02");
  assert.equal(dl.stage, "downloading");
  assert.equal(dl.progress, 43);
  assert.equal(dl.speed, "2.50MiB/s");
  assert.equal(dl.eta, "00:02");

  const merge = parseYtDlpProgressLine("[Merger] Merging formats into \"media.mp4\"");
  assert.equal(merge.stage, "processing");
  assert.equal(merge.progress, 92);
});

test("sanitizeFilename, buildContentDisposition, and resolveInside protect headers and paths", () => {
  assert.equal(sanitizeFilename("Şarkı / Deneme: Test?"), "Şarkı Deneme Test");
  const cd = buildContentDisposition("Örnek Şarkı.mp3");
  assert.match(cd, /^attachment; filename="/);
  assert.match(cd, /filename\*=UTF-8''/);

  const base = path.resolve(os.tmpdir(), "yt-test-root");
  assert.equal(resolveInside(base, "../../Windows/win.ini"), null);
  assert.equal(resolveInside(base, "index.html"), path.join(base, "index.html"));
});

test("HTTP server serves frontend, CORS/PNA headers, info, jobs, and protected API_KEY", async () => {
  const tmpFile = path.join(os.tmpdir(), `yt-converter-test-${Date.now()}.mp3`);
  fs.writeFileSync(tmpFile, Buffer.from("ID3-MOCK-MP3"));

  const fakeManager = {
    async enqueue({ url, format, quality }) {
      assert.equal(url, "https://www.youtube.com/watch?v=jNQXAC9IVRw");
      assert.equal(format, "mp3");
      assert.equal(quality, "320");
      return { id: "abc123def456" };
    },
    getPublicJob(id) {
      if (id !== "abc123def456") return null;
      return {
        id,
        status: "ready",
        stage: "ready",
        progress: 100,
        title: "Me at the zoo",
        format: "mp3",
        quality: "320",
        fileName: "Me at the zoo.mp3",
        fileSize: 12,
        fileSizeFormatted: "12 B",
      };
    },
    getDownloadableFile(id) {
      if (id !== "abc123def456") return null;
      return {
        filePath: tmpFile,
        fileName: "Me at the zoo.mp3",
        fileSize: 12,
        mimeType: "audio/mpeg",
      };
    },
    dispose() {},
  };

  const server = createAppServer({
    jobManager: fakeManager,
    infoFetcher: async () => ({
      id: "jNQXAC9IVRw",
      url: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
      title: "Me at the zoo",
      uploader: "jawed",
      duration: 19,
      thumbnail: "https://i.ytimg.com/vi/jNQXAC9IVRw/hqdefault.jpg",
    }),
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    const preflight = await fetch(`${baseUrl}/api/health`, { method: "OPTIONS" });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get("access-control-allow-private-network"), "true");
    assert.equal(preflight.headers.get("access-control-allow-origin"), "*");

    const pageRes = await fetch(`${baseUrl}/`);
    assert.equal(pageRes.status, 200);
    const html = await pageRes.text();
    assert.match(html, /YT Studio/);

    const infoRes = await fetch(`${baseUrl}/api/info?url=https://youtu.be/jNQXAC9IVRw`);
    assert.equal(infoRes.status, 200);
    const info = await infoRes.json();
    assert.equal(info.title, "Me at the zoo");

    const convertRes = await fetch(`${baseUrl}/api/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "https://youtu.be/jNQXAC9IVRw", format: "mp3", quality: "320" }),
    });
    assert.equal(convertRes.status, 202);
    const { jobId } = await convertRes.json();
    assert.equal(jobId, "abc123def456");

    const jobRes = await fetch(`${baseUrl}/api/jobs/${jobId}`);
    assert.equal(jobRes.status, 200);
    const job = await jobRes.json();
    assert.equal(job.status, "ready");

    const fileRes = await fetch(`${baseUrl}/api/jobs/${jobId}/file`);
    assert.equal(fileRes.status, 200);
    assert.equal(fileRes.headers.get("content-type"), "audio/mpeg");
    assert.equal(await fileRes.text(), "ID3-MOCK-MP3");

    process.env.API_KEY = "secret-key";
    const unauth = await fetch(`${baseUrl}/api/health`);
    assert.equal(unauth.status, 401);
    const auth = await fetch(`${baseUrl}/api/health`, { headers: { "X-API-Key": "secret-key" } });
    assert.equal(auth.status, 200);
  } finally {
    delete process.env.API_KEY;
    server.close();
    fs.rmSync(tmpFile, { force: true });
  }
});
