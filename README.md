# YT Studio Converter (YouTube → MP4 & MP3)

YouTube video bağlantılarını **MP4** (1080p/720p/480p/360p) veya **MP3** (320/192/128 kbps) formatına dönüştürüp indiren web uygulaması.

- **Canlı Arayüz (GitHub Pages):** `https://said19605353gemini-cell.github.io/yt-converter/`
- **Backend API:** Node.js + `yt-dlp` + `ffmpeg` (sıfır harici npm bağımlılığı)

---

## Neden Backend Gerekiyor?

GitHub Pages yalnızca statik dosyalar (HTML, CSS, JS) barındırır; tarayıcı tarafındaki JavaScript ise YouTube CORS kısıtlamaları ve imza/akış birleştirme (`ffmpeg`) gereksinimleri nedeniyle doğrudan MP4/MP3 dönüştürmesi yapamaz.

Bu yüzden:
1. **`docs/`** klasörü GitHub Pages üzerinde şık arayüzü sunar.
2. **`server/`** klasörü gerçek dönüştürme işlemini (`yt-dlp` + `ffmpeg`) yürütür. İster **kendi bilgisayarında** (`localhost:8787`) tek tıkla çalıştırabilir, ister **Render / Railway / Docker** üzerine deploy edip URL'yi sitedeki ayarlardan bağlayabilirsin.

---

## Hızlı Başlangıç (Windows / Yerel)

1. Repoyu indir:
   ```bash
   git clone https://github.com/said19605353gemini-cell/yt-converter.git
   cd yt-converter
   ```
2. **`start-backend.bat`** dosyasına çift tıkla (veya terminalde çalıştır):
   ```bash
   npm run setup-tools
   npm start
   ```
   - İlk çalıştırmada `yt-dlp.exe` ve `ffmpeg.exe` otomatik olarak `server/bin/` klasörüne indirilir.
   - Sunucu `http://localhost:8787` adresinde açılır.
3. GitHub Pages sitesini (`https://said19605353gemini-cell.github.io/yt-converter/`) veya doğrudan `http://localhost:8787` adresini açıp YouTube linkini yapıştır!

---

## Bulut Dağıtımı (Render / Railway / Docker)

Repo kökünde hazır **`Dockerfile`** ve **`render.yaml`** yer alır:

```bash
docker build -t yt-converter .
docker run -p 8787:8787 yt-converter
```

### İsteğe Bağlı Ortam Değişkenleri

| Değişken | Varsayılan | Açıklama |
|---|---|---|
| `PORT` | `8787` | HTTP dinleme portu |
| `API_KEY` | *(boş)* | Tanımlanırsa isteklerde `X-API-Key` gerekir |
| `CORS_ORIGIN` | `*` | İzin verilen frontend adresi |
| `MAX_CONCURRENT_JOBS` | `3` | Eşzamanlı maksimum dönüştürme sayısı |
| `JOB_TTL_MS` | `900000` | Geçici dosyaların tutulma süresi (15 dk) |
| `YTDLP_COOKIES_FILE` | *(boş)* | YouTube bot/yaş doğrulaması için `cookies.txt` yolu |

---

## Testleri Çalıştırma

```bash
npm test
```

> **Not:** Yalnızca kişisel yedekleme ve telif hakkı izni olan içerikler için kullanın.
