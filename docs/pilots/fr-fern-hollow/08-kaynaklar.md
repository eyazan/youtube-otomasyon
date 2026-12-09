# Kaynak listesi — tam taslak (6 Ara 2026)

## Olgusal kaynak (tek)
- **NTSB, Highway Investigation Report NTSB/HIR-24/02**, *Collapse of the Fern Hollow Bridge, Pittsburgh, Pennsylvania, January 28, 2022* (21 Şubat 2024).
  `https://www.ntsb.gov/investigations/AccidentReports/Reports/HIR2402.pdf`, 6 Ara 2026'da indirildi.
  - Videodaki her iddia `02-anlatim-metni.md` tablosunda bir sayfaya bağlı (C01–C36). Rozetlerdeki sayfa numaraları bu tablodan otomatik alınıyor (`full/build-full.js`, `claimPages`).
  - Sondaki öneri kartı: **H-24-7**, PennDOT'a, s. 105 / PDF 125 (C36), rapordaki metin aynen alıntılandı.
  - Alıntı kartları: probable cause (s. xviii), Finding 1 (s. 101), drenaj temizliği (s. 78), "fall off of any type of report" (s. 78), PennDOT gözetimi (s. 103).

## Görüntü
| Öğe | Kaynak | Lisans / not |
|---|---|---|
| Çökmüş köprü fotoğrafı (0:47–1:17 ve kapağın sol yarısı) | NTSB raporu, Şekil 1, PDF s. 21 (`pdfimages` ile çıkarıldı) | ABD federal kurumu eseri, kamu malı. Ekranda "Photo: NTSB, figure 1" |
| Tüm şemalar, kartlar, zaman çizgisi, ölçek çubukları, damla animasyonu, kapağın sağ yarısı | Bu oturumda HTML/SVG ile çizildi (Playwright 1.63 + Chromium) | Özgün. Ekranda `ILLUSTRATION` etiketi; ölçülü olanlarda "dimensions/proportions from NTSB" |
| "WEIGHT LIMIT 26 TONS" levhası | Özgün çizim | "ILLUSTRATION · generic sign"; gerçek levhanın fotoğrafı değil |
| Yazı tipi | Inter (sistemde kurulu) | SIL Open Font License |

Yapay zekâ ile üretilmiş görüntü **yok**. Gerçek görüntü gibi görünen sahne veya çöküş canlandırması **yok**.

## Ses
- Anlatım: Microsoft Edge okuma sesi `en-US-AndrewNeural` (+6%), repodaki `lib/edge-narration.js` ile, ücretsiz. Bu bir **sentetik ses**. Yayında YouTube'un "değiştirilmiş veya sentetik içerik" beyanı gerekip gerekmediği **sahibin kararı**, bu taslakta karar verilmedi.
- Müzik: **yok**.

## Araçlar
ffmpeg 6.1.1, Playwright 1.63 / Chromium, poppler `pdfimages`, Node.js. Hepsi konteynerde hazırdı; yeni altyapı kurulmadı.
