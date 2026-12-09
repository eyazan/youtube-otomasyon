# Blender geçişi — ilerleme (kalıcı; her oturum sonunda güncellenir)

Son güncelleme: 9 Ara 2026 22:15 TR.

## Biten
- Aşama 2 (bulutta): Blender 5.3.1 (`bpy` paketi) + Mesa EGL ile headless EEVEE ve Cycles render çalışıyor.
- Aşama 3: repo incelendi. Etkin kanallar (`config/channels.json`, origin/main ile aynı): **failure-reconstructed, impossible-brief**. goal-lore-lab kayıtlı ama kapalı; profitdecoded gölge; behind-the-ordinary pasif; **critical-thread emekli** (içerik yüklenmez). `RCA-ARA-RAPOR.md`, `videos.csv`, `comp2.json` repoda ve GitHub varsayılan dalında **bulunamadı** (sahibin Mac'inde olabilir).
- Aşama 4 (ilk parça): `core/blender/` motoru (s3d modülleri, `run.py`, `narrate.js`, `compose.py`, `qc.py`), `config/blender-channels.json`.
- Aşama 5 (1/2): FR pilotu `scenes/fr_fern_hollow_short` → `docs/pilots/blender/fr-fern-hollow-short-preview.mp4` (31,4 sn, 1080x1920 ölçekli önizleme). `qc.py`: 10/10 PASS (−15,1 LUFS, TP −1,3, siyah/donma yok). Gözle inceleme 2 yönetim hatası buldu ve düzeltildi: çöküşte kamera köprüyle birlikte iniyordu (düşüş görünmüyordu) → kilitli kadraj; kesitte kamera çok tepeden bakıyordu + "1/8" etiketi zeminin altındaydı + yazı gölgesi ayna gibi görünüyordu → yandan açı, etiket önde, `visible_shadow=False`. Etkilenen 293 kare yeniden render edildi (eski kareler `frames_preview_v1_replaced/`'de).
- Aşama 7 (bulut ölçümü, M1 değil): 943 kare, 77 parça × 12 kare, hepsi ilk denemede exit 0. Ortalama **7,8 sn/kare** (süreç açılışı dahil; aralık 5,5–12,6), 31 sn'lik Short ≈ **2 sa 03 dk** (540x960, EEVEE 4 örnek, 4 çekirdek yazılım GL). Kare PNG'leri 327 MB/Short. Kompozisyon (altyazı+SFX+x264) 48 sn. Sahne kurulumu 0,7 sn. Süreç başına RAM tepe değeri **ölçülmedi** (makine 15 GB, kullanılan ~2 GB). Üretim profili (1080x1920, 64 örnek) **ölçülmedi**.
- Açık kaynak incelemesi: `docs/blender/README.md`.

## v2 kalite yükseltmesi (8–9 Ara, sahibin Mac'inde, M1 Metal)
- Mac bağlandı. Blender 5.3.0, `gpu.platform` = METAL / "Apple M1" (her render log'unda kayıtlı). Blender MCP (127.0.0.1:9876) yanıt veriyor (`get_scene_info`, `get_polyhaven_status`).
- Çalışma alanı yalnız `~/yt3d-work` (sahibin diğer projelerine dokunulmadı).
  - Varlık önbelleği 195 MB, 53/53 MD5 doğrulandı, lisanslar `assets/licenses.json`.
  - Sahne betiği `fr-fern-hollow-v2/fh_v2.py`; yedekleri `bak1–3`.
- Storyboard render'dan önce yazıldı, look-dev sonrası revize edildi: `docs/pilots/blender/fr-fern-hollow-v2/STORYBOARD-v2.md`.
- Look-dev turları (düşük çözünürlük, 360x640/16 örnek) ve bulunan hatalar:
  1. Pas yakın planı bulanıktı: plaka I-kesitin gövdesinin arkasındaydı. Gövde önüne taşındı, bacağa bağlandı (parent).
  2. Rögar: su diski ızgarayı örtüyordu, tıkanma tek bloktu. Asfalt üstünde düzensiz ince su filmi + 150 tek yaprak yapıldı.
  3. Pabuç dokusu ahşap gibi görünüyordu. `rusty_metal_02` kullanıldı; bacak pabuca oturtuldu.
  4. Bacaklar ters yöne devriliyordu (işaret hatası). Toz karın üstünde görünmüyordu. Toprak rengi toz yapıldı, enkaz büyütüldü.
  5. Hook: alçak kamerada tabliye "alçaltılmış köprü" gibi duruyordu. Yamaçtan yüksek açıya geçildi, tabliye dere tabanına (30,5 m) düşürüldü, eğim verildi.
     - V-sehim (lattice) denendi, kemer köprü gibi okunduğu için kapatıldı.
  6. Yuvarlak "delinmiş" delikler yerine düzensiz, alt kenarda yoğunlaşan kesit kaybı.
  7. Yatak üstüne çamur yığını + yaprak eklendi. Yamaçta yüzen çöp levhaları kaldırıldı, itme blokları gömüldü.
- Tam çözünürlük stil A (1080x1920, 64 örnek): 42–47 sn/kare, 4 kare 403,6 sn duvar saati (kurulum dahil), peak footprint 7,04 GB.
- **9 Ara 22:15 TR — 5 sn gerçek animasyon tamam (stil A):** Mac'te `~/yt3d-work/fr-fern-hollow-v2/fr-fern-hollow-v2-first5s.mp4`. Doğal 1080x1920, 30 fps, 5,000 sn, −14,7 LUFS, siyah ya da donuk kare yok, md5 `31caa26b…`. İçerik: düşüş (S1) → 100 ft çarpma ve toz → geri sarma → yapraklarla tıkanmış rögara yaklaşma (S3). Ses Edge (onaylı ses), SFX sentez, altyazı ASS.
  - Hız: ilk denemede 121 sn/kare. Neden: bağlantı plakasındaki EXACT boolean her karede yeniden hesaplanıyordu. Bake'te sabitlendi, **6,2 sn/kare** oldu. Ayrıntı `docs/pilots/blender/fr-fern-hollow-v2/M1-BENCHMARK.md`.
  - Kusur: A stilinde opak vurgu diski ızgarayı kapatıyordu. Gizlendi, 61–150. kareler yeniden render edildi.
- Bilinen eksik: gerçekçi otobüs. Ücretsiz/lisansı temiz model bulunamadı; prosedürel otobüs oyuncak gibi duruyor.

## Yarım
- v2 görsel paketi sahip onayında: 3 stil × 2 kare (`stills/A_*`, `B_*`, `C_*`), yakın planlar (rögar, pas, mekanizma, ayak) ve 5 sn MP4. Hepsi Mac'te `~/yt3d-work/fr-fern-hollow-v2/`. Onay kaydını sahip yazar.
- 9 Ara: glow düzeltildi; kareler 29–150 yeniden render edildi. Optimizasyon `core/blender/s3d/perf.py` ile kalıcı koda alındı ve doğrulandı.
  - Kaynak, belge ve pilot betikleri `claude/jolly-galileo-538eda` dalına push edildi. Render, varlık önbelleği ve .blend dosyaları repoya alınmadı.
  - İnceleme ZIP'i: `~/yt3d-work/fr-fern-hollow-v2-review-2026-12-09.zip`. Betik: `core/blender/pilots/fr_fern_hollow_v2/make_review_zip.sh`.

## Sıradaki
1. Sahip stil seçer (A/B/C) ve 5 sn'yi değerlendirir. Onaydan önce tam video ya da seri üretim yok.

## Bloklar
- Gerçekçi otobüs modeli: ücretsiz ve lisansı temiz model bulunamadı.
- Mac arka plan işleri 30 dk ile sınırlı. Uzun render'lar parça parça yapılır (`-s/-e -a`, kaldığı yerden devam eder).
