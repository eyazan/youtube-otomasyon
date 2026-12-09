# FR Fern Hollow v2 — pilot sahnesi

Sahibin görsel onayına kadar yalnız pilot. Tam video ve seri üretim yok.

## Dosyalar
- `fh_v2.py`: Blender sahne kurulumu, stil kareleri (A/B/C), bake ve animasyon.
  - Bake sonunda `core/blender/s3d/perf.py` içindeki `freeze_invariant_stacks` çağrılıyor. Modül bulunamazsa `~/yt3d-work/tools/s3d_perf.py` kullanılıyor.
- `compose5.sh`: 150 kareyi ses ve altyazıyla 5 sn MP4'e birleştiriyor (ffmpeg).
- `captions5.ass`: ilk 5 sn altyazısı.
- `verify/`: optimizasyon ve glow düzeltmesinin doğrulama araçları:
  - durum dökümü ve karşılaştırma: `dump_state`, `compare_state`, `dump_shading`, `compare_shading`;
  - kare karşılaştırması: `compare_frames` (SSIM, PSNR, en büyük fark, değişen piksel, ısı haritası);
  - `cam_clearance`, `gpu_probe` ve diğerleri.
- `../../tools/`: `fetch_assets.py` (Poly Haven, önbellekli), `verify_assets.py`, `qc.py` (teknik QC).

## Çalıştırma (Mac, M1, Metal)
İş dizini `~/yt3d-work/fr-fern-hollow-v2`. Varlık önbelleği `~/yt3d-work/assets`; repoya girmez.
Ayrıntılar ve ölçümler: `docs/pilots/blender/fr-fern-hollow-v2/`.
