# M1 benchmark: Fern Hollow v2 (EEVEE, Metal)

Bütün sayılar sahibin MacBook Pro'sunda ölçüldü, bulut konteynerinde değil. Ölçemediğim değerler "bilinmiyor" olarak yazıldı.

## Donanım ve yazılım (doğrulandı)

| | |
|---|---|
| Makine | MacBook Pro, Apple M1, 8 çekirdek, 8 GB RAM |
| İşletim sistemi | macOS 27.0.1 |
| Blender | 5.3.0, `/Applications/Blender.app` |
| Render motoru | `BLENDER_EEVEE` |
| GPU backend (Blender'ın kendi raporu) | `METAL`, renderer "Metal API", vendor "Apple M1" |
| Yazılımsal GL'e düşüş | yok. Her log'da `gpu.platform` kaydı var. |

## Sahne

Sahne `fh_v2.py` ile her çalıştırmada sıfırdan kuruluyor:
- ~500 nesne, 150 ağaç örneği.
- glTF modeller: ladin fidanı, ölü gövde, dallar, kaya.
- Poly Haven 2k PBR dokular, 2k HDRI.

## Ölçümler

| Test | Çözünürlük | Örnek | Kare başına süre | Not |
|---|---|---|---|---|
| Düşük çözünürlük look-dev | 270x480 | 8 | 39–63 s | ilk karede shader derlemesi dahil; max RSS 1.27 GB |
| Stil A stills (ilk tur) | 1080x1920 | 64 | hook 62.2 · foot 54.0 · drain 42.5 · rust 41.0 · mech 38.0 | 5 kare toplam 237.9 s render, 346 s duvar saati (kurulum dahil) |
| Düşük çözünürlük test 2 | 360x640 | 16 | 32.5–40.6 s | çözünürlükten bağımsız sabit maliyet baskın |
| Animasyon, düzeltme öncesi (kare 1–3) | 1080x1920 | 64 | 123.4 · 121.0 · 121.6 s | ~92 s örnekleme öncesi hazırlık + ~27 s örnekleme |
| Animasyon, düzeltme sonrası (145 kare) | 1080x1920 | 64 | ortalama **6.23 s** | 145 kare 907 s duvar saati (dosya yükleme dahil) |

**Animasyon yavaşlığının nedeni (9 Ara, ölçüldü):**
- Paslı bağlantı plakasında (55.478 poligon) EXACT boolean vardı. Plaka hareket eden ayağa bağlı olduğu için her karede yeniden hesaplanıyordu.
- Profil (`frame_set` + depsgraph): boolean açıkken 10.1–10.6 s, kapalıyken 0.02 s.
- Düzeltme: bake sırasında plaka dinlenme pozunda (kare 120) sabit ağa çevriliyor. Delikler ayağa göre sabit olduğundan görüntü değişmiyor. Etkisiz 446 lattice değiştiricisi kaldırıldı (sarkma kapalı, `SAG_M=0`).
- Süreklilik kontrolü: eski 3. kare ile yeni 4. kare arası PSNR 24.9 dB. Komşu kare çiftleri 25.0 / 24.6 dB, yani dosya değişiminde sıçrama yok.
- Düzeltme artık kalıcı kodda: `core/blender/s3d/perf.py`. Bu modülü `core/blender/run.py` ve `core/blender/pilots/fr_fern_hollow_v2/fh_v2.py` kullanıyor. Doğrulama: `OPTIMIZATION-VERIFICATION.md`.
- Aynı 4 kare (32, 48, 100, 140) iki sahneden render edildi: optimizasyon öncesi 117,0–134,3 sn/kare (peak 7,45 GB), sonrası 6,1–8,3 sn/kare. SSIM 1,0; en büyük fark 1/255.
- Uçtan uca bake (sahne kurulumu + sabitleme): 369,6 sn, peak 3,44 GB.
- Not: durgun karelerin 40–60 s'lik süresinin bir kısmı da muhtemelen aynı boolean'dan geliyor. Ölçülmedi, bilinmiyor.

**Bellek (tam çözünürlük stills, `/usr/bin/time -l`):**
- Maximum resident set size: 2.02 GB.
- Peak memory footprint: 6.59 GB. Paylaşımlı GPU belleği dahil; 8 GB makinede sınıra yakın.

**Bellek (animasyon):**
- Bake: max RSS 2.44 GB, peak footprint 3.35 GB.
- 145 karelik render: max RSS 1.32 GB, peak footprint 4.84 GB.

**Sahne kurulumu:**
- Animasyon bake'i 251 s duvar saati sürdü.
- ≈110 s. glTF içe aktarımları her biri 12–37 s.
- Animasyon için kurulum bir kez yapılıp `.blend` olarak kaydediliyor (`--mode bake`). Kareler parça parça render ediliyor ve kaldığı yerden devam ediyor (`use_overwrite=False`, placeholder).

**Disk:**
- `~/yt3d-work`: 220 MB. Varlık önbelleği 195 MB.
- Bir 1080x1920 PNG kare ≈2.0–2.6 MB → 150 kare ≈ 350 MB.

## Kapasite tahmini

Bu tahmin yalnız bu sahneye ait ölçümden çıkarıldı. Başka sahneler daha ağır ya da daha hafif olabilir.

| | |
|---|---|
| 30 sn Short, 30 fps | 900 kare × ~6.3 s ≈ **95 dk** render + ~4 dk bake + <1 dk kompozisyon ≈ **1 sa 40 dk** |
| Etkin kanal (`config/channels.json`) | 2 (failure-reconstructed, impossible-brief) |
| Hedef | 2 kanal × 2 Short = 4 Short/gün ≈ **6.7 sa/gün** M1 render |
| Sonuç | Tek M1'de teknik olarak sığıyor, ama Mac'in her gün ~7 saat açık ve boşta olması gerekiyor. Look-dev, durgun kareler ve revizyonlar buna dahil değil. |

- Gerçek analitik başarısı ölçülmedi, bilinmiyor.
- Seri üretim, sahibin görsel onayından önce başlamaz.
