# Bağımsız inceleme paketi: FR Blender pilotu

**"How a Clogged Drain Dropped a Bridge 100 Feet"** (kanal: Failure Reconstructed, 31,43 sn, 1080x1920, 30 fps)

- Paket 8 Ara 2026'da hazırlandı.
- Video değiştirilmedi. `01-video/` içindeki dosya, `docs/pilots/blender/fr-fern-hollow-short-preview.mp4` ile bayt bayt aynı (SHA-256 eşleşti).
- Yayınlanmadı. Commit ve push yapılmadı.

| Klasör | İçerik |
|---|---|
| `01-video/` | Nihai MP4 |
| `02-frames-0.5s/` | 0,5 sn aralıklı 63 kare, 1080x1920 JPG; dosya adı zaman damgasıdır (`t12.50s.jpg`) |
| `03-contact-sheets/` | Zaman damgalı 6 contact sheet (her biri en çok 12 kare, 4×3) |
| `04-first-3s-0.25s/` | İlk 3 sn: 0,25 sn aralıklı 13 kare, 2 sheet, `analysis.md` (ölçülmüş hareket verisi + kare kare gözlem) |
| `05-narration-subtitles/` | `narration_script.md` (zamanlı metin), `script.json`, `narration.json` (kelime zamanları), `voice.mp3`, `captions.ass` (videoya gömülen), `captions_burned_cards.srt`, `captions_by_sentence.srt`, `02-anlatim-metni.md` (NTSB iddia listesi) |
| `06-storyboard/` | `storyboard.md` (render sonrası koddan çıkarıldı; bkz. not), `storyboard_sheet.jpg`, çekim başına bir kare |
| `07-render-logs/` | `queue.log` (103 parça kaydı, iki geçiş), `render.log` (ilk süreç), `scene_info.json` (ritim zamanları), `progress_last_chunk.json`, `qc.json` |
| `08-blender-scene/` | `fr_fern_hollow_short.blend` (tüm animasyonlar dahil) + 8 sahne görüntüsü (bkz. not) |
| `09-models-materials/` | `models_materials.md` (özet), `inventory.json` (1 353 nesne, 25 materyalin tam dökümü) |
| `10-time-cost/` | `render_time_and_cost.md` |

## Okurken bilinmesi gerekenler

- **Sahne görüntüleri Blender arayüzünün ekran görüntüsü değil.**
  - Render headless yapıldı; arayüz yok.
  - `08-blender-scene/` içindekiler, kaydedilen sahneden ayrı bir inceleme kamerasıyla alınmış render'lar: 6 EEVEE, 2 Workbench (plan görünümü ve X-ray).
  - Videonun kamerasına dokunulmadı.
  - Arayüz görüntüsü için `.blend` dosyası Blender 5.3+ ile açılabilir.
- **Storyboard, render'dan önce ayrı bir belge olarak yazılmadı.** Sahne doğrudan koddan üretildi; `storyboard.md` o koddan geriye doğru çıkarıldı.
- **Kalite önizleme düzeyinde:** 540x960, EEVEE 4 örnek, 1080x1920'ye büyütüldü. Üretim profili (1080x1920, 64 örnek) bu video için kullanılmadı.
- **Videoda bilinen iki düzeltme var.**
  - Çöküş çekiminde kamera kilitlendi.
  - Kesit çekiminin açısı ve etiketi düzeltildi.
  - Sadece etkilenen 293 kare yeniden render edildi. Ayrıntı: `10-time-cost/`, `docs/blender/PROGRESS.md`.
- **Otomatik teknik QC** (`qc.py`): 10/10 PASS. İçerik ve izlenme kalitesini ölçmez; bağımsız değerlendirme bunun içindir.
