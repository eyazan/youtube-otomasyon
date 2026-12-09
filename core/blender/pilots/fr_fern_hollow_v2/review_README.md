# FR Fern Hollow v2 — bağımsız kalite inceleme paketi (9 Ara 2026)

Bu paket inceleme içindir; yayın onayı değildir. Görsel onay yalnız sahipten gelir. Tam video render'ı ve seri üretim yapılmadı.

| Klasör | İçerik |
|---|---|
| 01-styles | `styles_ABC.jpg` (3 stil × hook/foot) + 6 tam çözünürlük PNG (1080x1920) |
| 02-closeups | Düzeltilmiş `A_foot_v4.jpg` + A stili yakın planlar (drain, rust, mech) |
| 03-animation | Nihai 5 sn MP4 (150 kare, 30 fps, glow düzeltilmiş) + 0,25 sn aralıklı contact sheet |
| 04-storyboard | `STORYBOARD-v2.md` |
| 05-benchmark | `M1-BENCHMARK.md` + still render logları |
| 06-assets | Varlık, materyal ve lisans kaydı (`ASSETS-LICENSES.md`, `licenses.json`) |
| 07-optimization | Optimizasyon öncesi/sonrası doğrulaması: JSON ölçümler, ısı haritaları, karşılaştırma görselleri |
| 08-mcp | Gerçek Blender MCP çağrıları (`mcp_calls.json`), CLI logları, Metal GPU kanıtı |
| 09-quality-gate | Quality Gate V2 sonuçları + teknik QC JSON |
| src | `perf.py` (kalıcı optimizasyon), testleri, pilot sahne kodu ve doğrulama araçları |

## Özet
- **Glow düzeltmesi:**
  - Turuncu-beyaz parıltı diski kare 29–150 arasında konuyu kapatıyordu. 1–28 arası etkilenmemişti; ölçülen fark 12/255'in altında.
  - Yalnız etkilenen kareler yeniden render edildi.
- **Performans:**
  - Kare başına süre 117–134 sn'den yaklaşık 6–8 sn'ye indi.
  - Peak bellek 7,45 GB'tan 4,84 GB'a düştü.
- **Doğruluğun kontrolü (yalnız PSNR'a dayanmadı):**
  - dünya matrisleri, köşe konumları, normaller ve materyaller;
  - SSIM, en büyük piksel farkı ve değişen piksel sayısı;
  - ısı haritaları, determinizm tabanı, kamera açıklığı ve plaka makro çekimi.
- **Bilinen zayıflıklar** (Quality Gate V2, Katman 1: FAIL, süre ve çekim çeşitliliği):
  - otobüs kutu geometri;
  - ilk kare zayıf;
  - S3'te nesne hareketi yok;
  - su akışı yok;
  - kare 83–89'da kamera savrulması;
  - kesme yok.
