(() => {
  "use strict";

  const STORAGE_KEYS = {
    apiBase: "ytstudio_api_base",
    apiKey: "ytstudio_api_key",
    lang: "ytstudio_lang",
    history: "ytstudio_history",
  };

  const I18N = {
    tr: {
      brandSub: "MP4 & MP3 Dönüştürücü",
      statusChecking: "Sunucu kontrol ediliyor...",
      statusOnline: "Sunucu Bağlı",
      statusOffline: "Sunucu Bağlı Değil",
      heroChip: "YouTube → MP4 & MP3",
      heroTitle: "YouTube Linkini Yapıştır, Hızla Dönüştür ve İndir",
      heroDesc: "Video bağlantısını ekle, MP4 video kalitesi veya MP3 ses bit hızını seç ve tek tıkla cihazına kaydet.",
      urlPlaceholder: "https://www.youtube.com/watch?v=... veya youtu.be/...",
      pasteBtn: "Yapıştır",
      analyzeBtn: "Video Getir",
      offlineBannerTitle: "Dönüştürme sunucusu bağlı değil",
      offlineBannerBody: "GitHub Pages yalnızca statik arayüz barındırır. MP4/MP3 dönüştürme için repodaki yerel sunucuyu (start-backend.bat) başlatabilir veya kendi Render/Railway backend URL'ni girebilirsin.",
      setupBtn: "Sunucu Bağla",
      loadingMeta: "Video bilgisi alınıyor...",
      fallbackTitle: "YouTube Videosu (Detaylar sunucu bağlanınca yüklenir)",
      watchOnYt: "YouTube'da Aç ↗",
      formatLabel: "Format Seçimi",
      videoAudio: "Video + Ses",
      audioOnly: "Yalnızca Ses",
      qualityLabel: "Kalite",
      bestQuality: "En İyi",
      convertMp4: "MP4'e Dönüştür ve İndir",
      convertMp3: "MP3'e Dönüştür ve İndir",
      converting: "Dönüştürülüyor...",
      downloadAgain: "Dosyayı İndir",
      hintMp4: "1080p, 720p, 480p veya 360p çözünürlüklerde uyumlu MP4.",
      hintMp3: "320 / 192 / 128 kbps ses kalitesi ve otomatik etiketler.",
      hintBackend: "Yerel bilgisayarın (localhost) veya kendi sunucunla çalışır.",
      historyTitle: "Son Dönüştürmeler",
      clearHistory: "Temizle",
      footerNote: "Yalnızca kişisel arşivleme ve telif hakkı izni olan içerikler için kullanın.",
      modalTitle: "Backend Sunucu Ayarları",
      modalLead: "GitHub Pages yalnızca ön yüzü barındırır. Video dönüştürme (yt-dlp + ffmpeg) için çalışan bir backend URL'si seçin:",
      apiUrlLabel: "Backend API Adresi",
      apiKeyLabel: "API Anahtarı (İsteğe Bağlı)",
      apiKeyPlaceholder: "Sunucuda API_KEY tanımlıysa girin",
      testAndSave: "Test Et ve Kaydet",
      howToRunTitle: "Backend Nasıl Başlatılır?",
      step1Prefix: "Repoyu indir:",
      step2Prefix: "Windows'ta",
      step2Mid: "dosyasına çift tıkla (veya terminalde",
      step2Suffix: "çalıştır). İlk çalıştırmada yt-dlp ve ffmpeg otomatik indirilir.",
      step3Prefix: "Bulutta yayınlamak için",
      step3Suffix: "ile Render veya Railway'e deploy edip URL'yi yukarıya yapıştır.",
      invalidUrl: "Geçerli bir YouTube video linki girin (ör. youtube.com/watch?v=... veya youtu.be/...).",
      backendRequired: "Dönüştürme başlatılamadı: Önce çalışan bir dönüştürme sunucusu (localhost veya bulut URL) bağlayın.",
      testOk: "Bağlantı başarılı! Sunucu ve araçlar hazır.",
      testMissingTools: "Sunucu yanıt verdi ancak yt-dlp veya ffmpeg eksik:",
      testFailed: "Sunucuya ulaşılamadı. Adresin doğru olduğundan ve sunucunun çalıştığından emin olun.",
      clipboardDenied: "Pano izni verilemedi; linki Ctrl+V ile yapıştırabilirsiniz.",
      reuseBtn: "Seç",
      stageQueued: "Sıraya alındı...",
      stageFetching: "Video akışları inceleniyor...",
      stageDownloading: "İndiriliyor...",
      stageProcessing: "FFmpeg ile dönüştürülüyor...",
      stageReady: "Hazır! İndirme başlatıldı.",
      stageError: "Dönüştürme başarısız oldu.",
    },
    en: {
      brandSub: "MP4 & MP3 Converter",
      statusChecking: "Checking server...",
      statusOnline: "Server Connected",
      statusOffline: "Server Offline",
      heroChip: "YouTube → MP4 & MP3",
      heroTitle: "Paste a YouTube Link, Convert & Download Fast",
      heroDesc: "Add a video link, pick MP4 resolution or MP3 bitrate, and save it straight to your device.",
      urlPlaceholder: "https://www.youtube.com/watch?v=... or youtu.be/...",
      pasteBtn: "Paste",
      analyzeBtn: "Load Video",
      offlineBannerTitle: "Conversion server is not connected",
      offlineBannerBody: "GitHub Pages only serves static files. Run the local backend from the repo (start-backend.bat) or connect your own Render/Railway backend URL.",
      setupBtn: "Connect Server",
      loadingMeta: "Loading video details...",
      fallbackTitle: "YouTube Video (Connect server for full details)",
      watchOnYt: "Open on YouTube ↗",
      formatLabel: "Format",
      videoAudio: "Video + Audio",
      audioOnly: "Audio Only",
      qualityLabel: "Quality",
      bestQuality: "Best",
      convertMp4: "Convert & Download MP4",
      convertMp3: "Convert & Download MP3",
      converting: "Converting...",
      downloadAgain: "Download File",
      hintMp4: "Compatible MP4 in 1080p, 720p, 480p, or 360p.",
      hintMp3: "320 / 192 / 128 kbps audio with metadata tags.",
      hintBackend: "Works with your local PC (localhost) or self-hosted server.",
      historyTitle: "Recent Conversions",
      clearHistory: "Clear",
      footerNote: "Use only for personal backups and content you have permission to download.",
      modalTitle: "Backend Server Settings",
      modalLead: "GitHub Pages serves only the frontend. Configure a running backend (yt-dlp + ffmpeg) URL:",
      apiUrlLabel: "Backend API URL",
      apiKeyLabel: "API Key (Optional)",
      apiKeyPlaceholder: "Enter if API_KEY is set on your server",
      testAndSave: "Test & Save",
      howToRunTitle: "How to Start the Backend?",
      step1Prefix: "Clone the repo:",
      step2Prefix: "On Windows, double-click",
      step2Mid: "(or run",
      step2Suffix: "in your terminal). yt-dlp and ffmpeg are downloaded automatically on first run.",
      step3Prefix: "For cloud hosting, deploy using",
      step3Suffix: "on Render/Railway and paste the URL above.",
      invalidUrl: "Please enter a valid YouTube video URL (e.g. youtube.com/watch?v=... or youtu.be/...).",
      backendRequired: "Cannot convert: Please connect a running conversion backend (localhost or cloud URL) first.",
      testOk: "Connected! Server and tools are ready.",
      testMissingTools: "Server responded, but yt-dlp or ffmpeg is missing:",
      testFailed: "Could not reach the server. Verify the URL and make sure the backend is running.",
      clipboardDenied: "Clipboard access denied; press Ctrl+V to paste manually.",
      reuseBtn: "Load",
      stageQueued: "Queued...",
      stageFetching: "Inspecting video streams...",
      stageDownloading: "Downloading...",
      stageProcessing: "Converting with FFmpeg...",
      stageReady: "Ready! Download started.",
      stageError: "Conversion failed.",
    },
  };

  const state = {
    lang: localStorage.getItem(STORAGE_KEYS.lang) || "tr",
    apiBase: resolveInitialApiBase(),
    apiKey: localStorage.getItem(STORAGE_KEYS.apiKey) || "",
    backendOnline: false,
    backendHealth: null,
    currentVideo: null,
    format: "mp4",
    mp4Quality: "best",
    mp3Quality: "320",
    activePollTimer: null,
    isConverting: false,
  };

  const els = {
    statusBtn: document.getElementById("statusBtn"),
    statusText: document.getElementById("statusText"),
    langBtn: document.getElementById("langBtn"),
    settingsBtn: document.getElementById("settingsBtn"),
    urlForm: document.getElementById("urlForm"),
    urlInput: document.getElementById("urlInput"),
    clearBtn: document.getElementById("clearBtn"),
    pasteBtn: document.getElementById("pasteBtn"),
    analyzeBtn: document.getElementById("analyzeBtn"),
    urlError: document.getElementById("urlError"),
    backendOfflineBanner: document.getElementById("backendOfflineBanner"),
    openSetupFromBannerBtn: document.getElementById("openSetupFromBannerBtn"),
    videoWorkspace: document.getElementById("videoWorkspace"),
    emptyHint: document.getElementById("emptyHint"),
    videoThumb: document.getElementById("videoThumb"),
    durationBadge: document.getElementById("durationBadge"),
    videoIdTag: document.getElementById("videoIdTag"),
    videoTitle: document.getElementById("videoTitle"),
    videoAuthor: document.getElementById("videoAuthor"),
    openYoutubeLink: document.getElementById("openYoutubeLink"),
    mp4QualityGroup: document.getElementById("mp4QualityGroup"),
    mp3QualityGroup: document.getElementById("mp3QualityGroup"),
    convertBtn: document.getElementById("convertBtn"),
    convertBtnLabel: document.getElementById("convertBtnLabel"),
    progressBox: document.getElementById("progressBox"),
    progressStage: document.getElementById("progressStage"),
    progressPercent: document.getElementById("progressPercent"),
    progressBar: document.getElementById("progressBar"),
    progressDetails: document.getElementById("progressDetails"),
    downloadReadyBtn: document.getElementById("downloadReadyBtn"),
    historySection: document.getElementById("historySection"),
    historyList: document.getElementById("historyList"),
    clearHistoryBtn: document.getElementById("clearHistoryBtn"),
    settingsModal: document.getElementById("settingsModal"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    apiUrlInput: document.getElementById("apiUrlInput"),
    apiKeyInput: document.getElementById("apiKeyInput"),
    useLocalhostBtn: document.getElementById("useLocalhostBtn"),
    modalTestResult: document.getElementById("modalTestResult"),
    testSaveApiBtn: document.getElementById("testSaveApiBtn"),
  };

  function resolveInitialApiBase() {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("api");
    if (fromQuery) {
      const cleaned = normalizeBaseUrl(fromQuery);
      localStorage.setItem(STORAGE_KEYS.apiBase, cleaned);
      return cleaned;
    }

    const stored = localStorage.getItem(STORAGE_KEYS.apiBase);
    if (stored) {
      return normalizeBaseUrl(stored);
    }

    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return window.location.origin;
    }

    return "http://localhost:8787";
  }

  function normalizeBaseUrl(url) {
    return String(url || "").trim().replace(/\/+$/, "");
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.tr[key] || key;
  }

  function applyTranslations() {
    document.documentElement.lang = state.lang;
    els.langBtn.textContent = state.lang.toUpperCase();

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      node.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      const key = node.getAttribute("data-i18n-placeholder");
      node.placeholder = t(key);
    });

    updateConvertButtonText();
    updateStatusBadge();
    renderHistory();
  }

  function extractYouTubeId(input) {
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

    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    const allowedHosts = new Set([
      "youtube.com",
      "m.youtube.com",
      "music.youtube.com",
      "youtube-nocookie.com",
      "youtu.be",
    ]);

    if (!allowedHosts.has(host)) return null;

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

  function canonicalYoutubeUrl(videoId) {
    return `https://www.youtube.com/watch?v=${videoId}`;
  }

  function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return "";
    const total = Math.floor(seconds);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }

  function buildHeaders(extra = {}) {
    const headers = { ...extra };
    if (state.apiKey) {
      headers["X-API-Key"] = state.apiKey;
    }
    return headers;
  }

  function buildDownloadUrl(path) {
    const base = normalizeBaseUrl(state.apiBase);
    const url = new URL(`${base}${path}`);
    if (state.apiKey) {
      url.searchParams.set("apiKey", state.apiKey);
    }
    return url.toString();
  }

  async function apiFetch(path, options = {}) {
    const base = normalizeBaseUrl(state.apiBase);
    const controller = new AbortController();
    const timeoutMs = options.timeoutMs || 15000;
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(`${base}${path}`, {
        method: options.method || "GET",
        headers: buildHeaders(options.headers || {}),
        body: options.body,
        signal: controller.signal,
      });
      return response;
    } finally {
      clearTimeout(timer);
    }
  }

  async function checkBackendHealth(customBase) {
    const base = normalizeBaseUrl(customBase || state.apiBase);
    if (!base) return { ok: false };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);

    try {
      const res = await fetch(`${base}/api/health`, {
        headers: buildHeaders(),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) return { ok: false, status: res.status };
      const data = await res.json();
      return { ok: true, data };
    } catch {
      clearTimeout(timer);
      return { ok: false };
    }
  }

  function updateStatusBadge() {
    els.statusBtn.classList.remove("status-online", "status-offline", "status-checking");
    if (state.backendOnline) {
      els.statusBtn.classList.add("status-online");
      const toolsReady = state.backendHealth?.tools?.ytDlp && state.backendHealth?.tools?.ffmpeg;
      const hostLabel = safeHostname(state.apiBase);
      els.statusText.textContent = toolsReady
        ? `${t("statusOnline")} (${hostLabel})`
        : `${t("statusOnline")} • !tools`;
      els.backendOfflineBanner.classList.add("hidden");
    } else {
      els.statusBtn.classList.add("status-offline");
      els.statusText.textContent = t("statusOffline");
      els.backendOfflineBanner.classList.remove("hidden");
    }
  }

  function safeHostname(url) {
    try {
      return new URL(url).host;
    } catch {
      return url;
    }
  }

  async function refreshHealth() {
    els.statusBtn.classList.remove("status-online", "status-offline");
    els.statusBtn.classList.add("status-checking");
    els.statusText.textContent = t("statusChecking");

    const result = await checkBackendHealth();
    state.backendOnline = Boolean(result.ok);
    state.backendHealth = result.ok ? result.data : null;
    updateStatusBadge();
  }

  function showUrlError(msg) {
    if (!msg) {
      els.urlError.classList.add("hidden");
      els.urlError.textContent = "";
      return;
    }
    els.urlError.textContent = msg;
    els.urlError.classList.remove("hidden");
  }

  function resetProgress() {
    if (state.activePollTimer) {
      clearInterval(state.activePollTimer);
      state.activePollTimer = null;
    }
    state.isConverting = false;
    els.convertBtn.disabled = false;
    els.progressBox.classList.add("hidden");
    els.progressBar.style.width = "0%";
    els.progressBar.classList.remove("done");
    els.downloadReadyBtn.classList.add("hidden");
    els.progressDetails.textContent = "";
  }

  function setThumbnail(videoId) {
    const maxRes = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
    const hqRes = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    els.videoThumb.onerror = () => {
      if (els.videoThumb.src !== hqRes) {
        els.videoThumb.src = hqRes;
      }
    };
    els.videoThumb.src = maxRes;
  }

  async function loadVideoFromInput(rawInput) {
    showUrlError("");
    const videoId = extractYouTubeId(rawInput);
    if (!videoId) {
      showUrlError(t("invalidUrl"));
      return;
    }

    resetProgress();
    const cleanUrl = canonicalYoutubeUrl(videoId);
    els.urlInput.value = cleanUrl;
    els.clearBtn.classList.remove("hidden");

    state.currentVideo = {
      id: videoId,
      url: cleanUrl,
      title: t("loadingMeta"),
      uploader: "",
      duration: 0,
      thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    };

    els.emptyHint.classList.add("hidden");
    els.videoWorkspace.classList.remove("hidden");
    els.videoIdTag.textContent = videoId;
    els.videoTitle.textContent = t("loadingMeta");
    els.videoAuthor.textContent = "";
    els.durationBadge.classList.add("hidden");
    els.openYoutubeLink.href = cleanUrl;
    setThumbnail(videoId);

    if (!state.backendOnline) {
      await refreshHealth();
    }

    if (!state.backendOnline) {
      els.videoTitle.textContent = t("fallbackTitle");
      return;
    }

    els.analyzeBtn.disabled = true;
    try {
      const res = await apiFetch(`/api/info?url=${encodeURIComponent(cleanUrl)}`, { timeoutMs: 25000 });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Info error");
      }

      if (!state.currentVideo || state.currentVideo.id !== videoId) return;

      state.currentVideo = {
        ...state.currentVideo,
        title: data.title || t("fallbackTitle"),
        uploader: data.uploader || data.channel || "",
        duration: data.duration || 0,
        thumbnail: data.thumbnail || state.currentVideo.thumbnail,
      };

      els.videoTitle.textContent = state.currentVideo.title;
      els.videoAuthor.textContent = state.currentVideo.uploader;
      if (state.currentVideo.duration > 0) {
        els.durationBadge.textContent = formatDuration(state.currentVideo.duration);
        els.durationBadge.classList.remove("hidden");
      }
      if (data.thumbnail) {
        els.videoThumb.src = data.thumbnail;
      }
    } catch (err) {
      els.videoTitle.textContent = t("fallbackTitle");
      showUrlError(err.message);
    } finally {
      els.analyzeBtn.disabled = false;
    }
  }

  function updateConvertButtonText() {
    els.convertBtnLabel.textContent = state.format === "mp4" ? t("convertMp4") : t("convertMp3");
  }

  function setFormat(format) {
    state.format = format;
    document.querySelectorAll(".seg-btn").forEach((btn) => {
      const isActive = btn.dataset.format === format;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    els.mp4QualityGroup.classList.toggle("hidden", format !== "mp4");
    els.mp3QualityGroup.classList.toggle("hidden", format !== "mp3");
    updateConvertButtonText();
  }

  async function startConversion() {
    if (!state.currentVideo || state.isConverting) return;
    showUrlError("");

    if (!state.backendOnline) {
      await refreshHealth();
    }

    if (!state.backendOnline) {
      showUrlError(t("backendRequired"));
      openSettingsModal();
      return;
    }

    state.isConverting = true;
    els.convertBtn.disabled = true;
    els.progressBox.classList.remove("hidden");
    els.progressBar.classList.remove("done");
    els.progressBar.style.width = "5%";
    els.progressPercent.textContent = "5%";
    els.progressStage.textContent = t("stageQueued");
    els.progressDetails.textContent = "";
    els.downloadReadyBtn.classList.add("hidden");

    const quality = state.format === "mp4" ? state.mp4Quality : state.mp3Quality;

    try {
      const res = await apiFetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: state.currentVideo.url,
          format: state.format,
          quality,
        }),
        timeoutMs: 20000,
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || t("stageError"));
      }

      pollJob(payload.jobId);
    } catch (err) {
      state.isConverting = false;
      els.convertBtn.disabled = false;
      els.progressStage.textContent = t("stageError");
      showUrlError(err.message);
    }
  }

  function translateStage(stage) {
    const map = {
      queued: t("stageQueued"),
      fetching: t("stageFetching"),
      downloading: t("stageDownloading"),
      processing: t("stageProcessing"),
      ready: t("stageReady"),
      error: t("stageError"),
    };
    return map[stage] || t("converting");
  }

  function pollJob(jobId) {
    if (state.activePollTimer) clearInterval(state.activePollTimer);

    const tick = async () => {
      try {
        const res = await apiFetch(`/api/jobs/${encodeURIComponent(jobId)}`, { timeoutMs: 10000 });
        const job = await res.json();
        if (!res.ok) {
          throw new Error(job.error || t("stageError"));
        }

        const pct = Math.max(0, Math.min(100, Math.round(job.progress || 0)));
        els.progressBar.style.width = `${pct}%`;
        els.progressPercent.textContent = `${pct}%`;
        els.progressStage.textContent = translateStage(job.stage || job.status);

        const detailParts = [];
        if (job.speed) detailParts.push(job.speed);
        if (job.eta) detailParts.push(`ETA ${job.eta}`);
        if (job.fileSizeFormatted) detailParts.push(job.fileSizeFormatted);
        els.progressDetails.textContent = detailParts.join(" • ");

        if (job.title && state.currentVideo) {
          state.currentVideo.title = job.title;
          els.videoTitle.textContent = job.title;
        }

        if (job.status === "ready") {
          clearInterval(state.activePollTimer);
          state.activePollTimer = null;
          state.isConverting = false;
          els.convertBtn.disabled = false;
          els.progressBar.style.width = "100%";
          els.progressBar.classList.add("done");
          els.progressPercent.textContent = "100%";
          els.progressStage.textContent = t("stageReady");

          const downloadHref = buildDownloadUrl(`/api/jobs/${encodeURIComponent(jobId)}/file`);
          els.downloadReadyBtn.href = downloadHref;
          els.downloadReadyBtn.classList.remove("hidden");

          triggerDownload(downloadHref, job.fileName);
          saveHistory({
            id: state.currentVideo.id,
            url: state.currentVideo.url,
            title: job.title || state.currentVideo.title,
            thumbnail: state.currentVideo.thumbnail,
            format: state.format.toUpperCase(),
            quality: state.format === "mp4" ? (state.mp4Quality === "best" ? "Best" : `${state.mp4Quality}p`) : `${state.mp3Quality} kbps`,
            timestamp: Date.now(),
          });
        } else if (job.status === "error") {
          clearInterval(state.activePollTimer);
          state.activePollTimer = null;
          state.isConverting = false;
          els.convertBtn.disabled = false;
          els.progressStage.textContent = t("stageError");
          showUrlError(job.error || t("stageError"));
        }
      } catch (err) {
        clearInterval(state.activePollTimer);
        state.activePollTimer = null;
        state.isConverting = false;
        els.convertBtn.disabled = false;
        showUrlError(err.message);
      }
    };

    tick();
    state.activePollTimer = setInterval(tick, 600);
  }

  function triggerDownload(href, fileName) {
    const a = document.createElement("a");
    a.href = href;
    if (fileName) a.download = fileName;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function loadHistory() {
    try {
      const items = JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || "[]");
      return Array.isArray(items) ? items : [];
    } catch {
      return [];
    }
  }

  function saveHistory(entry) {
    const current = loadHistory().filter((item) => !(item.id === entry.id && item.format === entry.format && item.quality === entry.quality));
    const updated = [entry, ...current].slice(0, 8);
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(updated));
    renderHistory();
  }

  function renderHistory() {
    const items = loadHistory();
    if (items.length === 0) {
      els.historySection.classList.add("hidden");
      return;
    }

    els.historySection.classList.remove("hidden");
    els.historyList.innerHTML = "";

    items.forEach((item) => {
      const row = document.createElement("div");
      row.className = "history-item";

      const img = document.createElement("img");
      img.src = item.thumbnail;
      img.alt = "";

      const info = document.createElement("div");
      info.className = "history-info";

      const title = document.createElement("strong");
      title.textContent = item.title || item.url;

      const sub = document.createElement("span");
      sub.textContent = `${item.format} • ${item.quality}`;

      info.append(title, sub);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-outline btn-sm";
      btn.textContent = t("reuseBtn");
      btn.addEventListener("click", () => {
        els.urlInput.value = item.url;
        loadVideoFromInput(item.url);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });

      row.append(img, info, btn);
      els.historyList.appendChild(row);
    });
  }

  function openSettingsModal() {
    els.apiUrlInput.value = state.apiBase;
    els.apiKeyInput.value = state.apiKey;
    els.modalTestResult.classList.add("hidden");
    els.settingsModal.classList.remove("hidden");
  }

  function closeSettingsModal() {
    els.settingsModal.classList.add("hidden");
  }

  async function testAndSaveSettings() {
    const nextBase = normalizeBaseUrl(els.apiUrlInput.value || "http://localhost:8787");
    const nextKey = els.apiKeyInput.value.trim();

    state.apiBase = nextBase;
    state.apiKey = nextKey;
    localStorage.setItem(STORAGE_KEYS.apiBase, nextBase);
    if (nextKey) {
      localStorage.setItem(STORAGE_KEYS.apiKey, nextKey);
    } else {
      localStorage.removeItem(STORAGE_KEYS.apiKey);
    }

    els.testSaveApiBtn.disabled = true;
    const result = await checkBackendHealth(nextBase);
    els.testSaveApiBtn.disabled = false;

    els.modalTestResult.classList.remove("hidden", "alert-success", "alert-warn", "alert-error");

    if (result.ok) {
      state.backendOnline = true;
      state.backendHealth = result.data;
      updateStatusBadge();

      const missing = [];
      if (!result.data?.tools?.ytDlp) missing.push("yt-dlp");
      if (!result.data?.tools?.ffmpeg) missing.push("ffmpeg");

      if (missing.length === 0) {
        els.modalTestResult.classList.add("alert-success");
        els.modalTestResult.textContent = `${t("testOk")} (yt-dlp ${result.data.tools.ytDlpVersion || "ok"})`;
      } else {
        els.modalTestResult.classList.add("alert-warn");
        els.modalTestResult.textContent = `${t("testMissingTools")} ${missing.join(", ")}`;
      }
    } else {
      state.backendOnline = false;
      state.backendHealth = null;
      updateStatusBadge();
      els.modalTestResult.classList.add("alert-error");
      els.modalTestResult.textContent = t("testFailed");
    }
  }

  function bindEvents() {
    els.langBtn.addEventListener("click", () => {
      state.lang = state.lang === "tr" ? "en" : "tr";
      localStorage.setItem(STORAGE_KEYS.lang, state.lang);
      applyTranslations();
    });

    els.urlForm.addEventListener("submit", (e) => {
      e.preventDefault();
      loadVideoFromInput(els.urlInput.value);
    });

    els.urlInput.addEventListener("input", () => {
      const val = els.urlInput.value.trim();
      els.clearBtn.classList.toggle("hidden", !val);
      const id = extractYouTubeId(val);
      if (id && (!state.currentVideo || state.currentVideo.id !== id)) {
        loadVideoFromInput(val);
      }
    });

    els.clearBtn.addEventListener("click", () => {
      els.urlInput.value = "";
      els.clearBtn.classList.add("hidden");
      showUrlError("");
      resetProgress();
      state.currentVideo = null;
      els.videoWorkspace.classList.add("hidden");
      els.emptyHint.classList.remove("hidden");
    });

    els.pasteBtn.addEventListener("click", async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          els.urlInput.value = text.trim();
          loadVideoFromInput(text.trim());
        }
      } catch {
        showUrlError(t("clipboardDenied"));
      }
    });

    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => setFormat(btn.dataset.format));
    });

    els.mp4QualityGroup.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.mp4Quality = chip.dataset.quality;
        els.mp4QualityGroup.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === chip));
      });
    });

    els.mp3QualityGroup.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.mp3Quality = chip.dataset.quality;
        els.mp3QualityGroup.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === chip));
      });
    });

    els.convertBtn.addEventListener("click", startConversion);

    els.clearHistoryBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.history);
      renderHistory();
    });

    els.statusBtn.addEventListener("click", openSettingsModal);
    els.settingsBtn.addEventListener("click", openSettingsModal);
    els.openSetupFromBannerBtn.addEventListener("click", openSettingsModal);
    els.closeModalBtn.addEventListener("click", closeSettingsModal);
    els.settingsModal.addEventListener("click", (e) => {
      if (e.target === els.settingsModal) closeSettingsModal();
    });

    els.useLocalhostBtn.addEventListener("click", () => {
      els.apiUrlInput.value = "http://localhost:8787";
    });

    els.testSaveApiBtn.addEventListener("click", testAndSaveSettings);
  }

  function init() {
    applyTranslations();
    bindEvents();
    refreshHealth();

    const params = new URLSearchParams(window.location.search);
    const initialUrl = params.get("url");
    if (initialUrl) {
      els.urlInput.value = initialUrl;
      loadVideoFromInput(initialUrl);
    }
  }

  init();
})();
