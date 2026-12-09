# STATUS — 2026-12-09 (Blender v2: örnek kareler + 5 sn animasyon + M1 benchmark tamam)

Kaynaklar: `origin/main` durum dosyaları (`channels/*/state/ops/production-stages.json`, `premium/approvals/`), üretim çalışması günlükleri (14–15 Kasım), herkese açık izlenmeler (vidIQ, 15 Kasım).

## Biten
- **9 Ara — Blender v2 kalite paketi tamam, sahip onayı bekliyor (M1 Metal, doğal 1080x1920, 0 TL):**
  - Storyboard: `docs/pilots/blender/fr-fern-hollow-v2/STORYBOARD-v2.md`.
  - 3 stil × 2 kare ile rögar, pas, mekanizma ve ayak yakın planları.
  - 5 sn gerçek animasyon: Mac'te `~/yt3d-work/fr-fern-hollow-v2/fr-fern-hollow-v2-first5s.mp4`.
  - M1 benchmark: 6,2 sn/kare (boolean düzeltmesinden önce 121 sn). Ayrıntı: `docs/pilots/blender/fr-fern-hollow-v2/M1-BENCHMARK.md`, `docs/blender/PROGRESS.md`.
  - Glow düzeltmesi: turuncu-beyaz disk kare 29–150'de konuyu kapatıyordu. Kareler 1–28 etkilenmemişti (fark 12/255'in altında). Yalnız etkilenen kareler yeniden render edildi.
  - Optimizasyon kalıcı kodda: `core/blender/s3d/perf.py`.
    - Kullanan: `run.py` (`--no-freeze` ile kapatılır) ve `core/blender/pilots/fr_fern_hollow_v2/fh_v2.py`. 8 birim testi var.
    - Doğrulama: geometri, matris, normal ve materyal aynı. SSIM, en büyük fark, ısı haritası ve determinizm kontrol edildi. Uçtan uca yeniden üretim teslim edilen karelerle eşleşti (en büyük fark 8/255).
    - Ayrıntı: `OPTIMIZATION-VERIFICATION.md`.
  - İnceleme ZIP'i: Mac'te `~/yt3d-work/fr-fern-hollow-v2-review-2026-12-09.zip` (26,7 MB).
- **8 Ara — Blender geçişi başladı (sahip talimatı):** `core/blender/` headless 3D motoru (Blender 5.3.1, EEVEE, kare bazlı devam eden render, Edge sesi, ASS altyazı, sentez SFX, teknik QC), `config/blender-channels.json`, CLAUDE.md kararları, `docs/blender/` (README, PROGRESS). FR pilotu "How a Clogged Drain Dropped a Bridge 100 Feet" (30,9 sn, NTSB iddiaları) tamamlandı: `docs/pilots/blender/fr-fern-hollow-short-preview.mp4`, QC 10/10 PASS, bulutta 7,8 sn/kare (~2 sa/Short önizleme). Sahip incelemesi bekliyor. Ayrıntı ve sıradaki adımlar: `docs/blender/PROGRESS.md`.
- **8 Ara POV kontrolü (kanal API'si, 15:00Z):** Tornado 528 izlenme / 6 beğeni (~45 saat); Gezegen 29 izlenme, kalan %46,2; Ay 211 izlenme, kalan %44,9. Tornado'nun Analytics verisi henüz yok (bilinmiyor). Zamanlanmış 7/8 Ara kontrolleri sahip izniyle silindi (Mac bağlantısı için).
- **6 Ara — FR uzun video pilotu 1 (Fern Hollow) dosyaları hazır, commit edilmedi:** `docs/pilots/fr-fern-hollow/` (README 00). 90 günlük veri (ham 26.267 / engaged 10.245 / YPP bilinmiyor / abone +33), İngilizce anlatım ve iddia→NTSB sayfa tablosu, sahne planı, 2 başlık/kapak, 2 bağlı Short, 7/28 gün ölçüm ve karar kuralları, ikinci pilot önerisi (I-35W). Sahip başlık A'yı seçti; tam videoya onay yok. Önizleme v2 (41,8 sn, soru + şema ile açılır, yaralı kartı yok) üretildi; C22 rapora göre düzeltildi (s. 74), beşinci araç işareti doğrulanamadığı için çıkarıldı; engaged oranının paydası düzeltildi (10.245 / 25.319 = %40,5; 90 günlük ham toplama göre ≈ %39). 0 TL. ZIP: v1 ve v2 sahibe gönderildi. **Sonra:** sahip v2 açılışını ve A başlığını onayladı; tam taslak üretildi: 6:06 MP4, SRT, A kapağı, kaynak listesi (08), zaman/gider 05'te (≈0,4 saat Claude duvar saati, 0 TL). **Tempo incelemesi:** iki altyazılı kesit (3,9 ve 2,3 MB, ses paketleri kaynakla aynı), kare özetleri; ilk SRT'de 1 sn'ye kadar kayma bulundu ve düzeltildi (`full/fern-hollow-draft-duzeltilmis.srt`). ASR yapılamadı (model sunucuları ağ izninde yok); karşılaştırma ses motorunun kelime sınırları ve ses dalgasıyla yapıldı. **Revizyon r2 (17:27–17:55Z, 0 TL):** sahibin 3 düzeltmesi yapıldı (plaka sahnesi adım adım + "≈1/8 left" anlatımla açılıyor; soru kartı ~10 → ~2,8 sn, fotoğraf soru bitince; K-frame'de tabliye/ayak/plaka sesle sırayla, "No backup if this plate fails" aynı şemada). `full/fern-hollow-draft-r2.mp4` (6:05,5) + `-r2.srt`; ilk 23,85 sn kare ve ses aynı, ses hızı aynı; altyazı 180/182 birebir, en büyük kayma 47 ms (`inceleme/revizyon-r2-1x-kontrol.md`). Orijinal taslak değişmedi.
- **5 Ara — Rakip görsel incelemesi (13 kanal, 26 en çok izlenen Short, ücretsiz):** Video indirme YouTube bot kontrolüne takıldı; yalnızca otomatik 3 kare + kapak alındı (`claude/pov-planets` `media-gen/competitors/`, `top.json` kanal medyanları).
  - Medyan izlenme: redmark 234k, Lunarzone 124k, Ouranos 71k, space 385 71k, Molli Kroni 63k, Space Journey 53k. Bizde ~600.
  - Çoğu 3D animasyon, sürekli bir hikâye ve tekrar eden bir "sen" karakteri kullanıyor; yazılar küçük ve seslendirme altyazısına benziyor. Ses dinlenemedi, bilinmiyor.
  - Durağan görsel kullanan ama çalışan örnek: Space Journey ("Pov:" beyaz kutu, 26 sn).
- **Tornado Short planlandı:** `SrWw_ASehLI`, 6 Ara 21:00 TR (18:00Z), özel → planlı. 44 sn, v3, açıklama doğru, çocuklara özel değil. API'den doğrulandı; yapay içerik beyanı API'de okunamıyor. 24 saat kontrolü 7 Ara 21:30 TR'de planlı.
- **Tornado v3 (önerilen):** Edge seslendirme (ücretsiz, IB'nin onaylı sesi), küçük ve senkron altyazı, üstte küçük soru, kompakt EF rozeti ve ilerleme noktaları; 43 sn. Dosya: `media-gen/final/tornado-v3.mp4`, script: `pov-tornado-v3.js`.
- **Tornado v2:** titreme kaldırıldı (`media-gen/final/tornado-v2.mp4`).
- **5 Ara — Hareketli girişli Short hazır (yüklenmedi):** "Can You Survive Every Tornado?" (33 sn, EF0–EF5). Veriler NOAA/NWS EF ölçeğinden. Video `claude/pov-planets` dalında: `media-gen/final/tornado-v1.mp4`, script `scripts/prototypes/pov-tornado.sh`.
  - Giriş: 8 sn'lik Gemini Omni 1.2 Flash klibi (Interactions API, 1080p, 69.504 video tokeni, tahmini ~0,83 $). Video modellerinin yerini Omni almış; anahtar Veo'ya erişemiyor.
  - Ara görseller: gemini-3.1-flash-image ile 6 görsel; fiyatı bilinmiyor.
  - Harcama sınırı 130 TL. Script'te en fazla 2 ücretli klip kuralı var (`media-gen/video/ledger.json`); 1'i kullanıldı.
- **5 Ara — IB izlenme/kaydırma ölçüldü (Analytics API, salt-okunur, `claude/pov-planets` ib-own-stats):** 26 videoda izleyenlerin ortalama **%40,9'u kaldı, ~%59'u ilk saniyelerde kaydırdı** (aralık %27–49). Bu oran engagedViews/views ile ölçüldü; Studio'daki 'İzlendi'ye yakın bir ölçü. Ay POV videosunda bu oran %44,9 ve ortalama izleme %75, yani stok videolardan farkı yok. Toplamda 18.032 izlenme, 3 paylaşım, 15 abone. Planets videosunun verisi henüz yok (Analytics 1 gün gecikmeli).
- **82 Short yüklendi** (FR 45, IB 24, BTO 5, CT→GLL 8). Son yükleme: FR 10 Kasım, IB 13 Kasım.
- **Faz 0 Task 1:** Elle başlatmada `topic` girişi (`08c93851`). Yalnızca `channel=impossible-brief` ve `engine=legacy` ile çalışır. Bilinmeyen konu açık hata verir. Lisanslı görseli 4'ten az olan konu nedeniyle reddedilir, yerine başka konu seçilmez. Testler 1064/1064, actionlint temiz.
- **Faz 0 Task 2:** Yüklemelerin neden durduğu bulundu (aşağıda). Hiçbir ayar değişmedi.

## Yükleme durma nedeni (salt-okunur bulgu)
- **IB:** 14 Kasım'dan beri her zamanlanmış çalışma aynı konuyu, `IB-FUT-042`'yi, premium yayın yolunda yeniden render ediyor. Render sert QA'dan geçemiyor (`package verdict BLOCKED`), video yüklenmiyor. Günde yaklaşık 10 deneme oluyor.
  - Kod "konu reddedildi, bir daha seçilmez" diyor, ama IB'nin `premium/` klasörü git'e girmiyor (`channels/impossible-brief/premium/.gitignore` `/*/`). Ret kaydı çalışmayla birlikte kayboluyor ve konu sonsuza kadar tekrar seçiliyor.
  - Bu, IB'de premium yayın yolunun **açık** olduğunu gösteriyor (`IB_PREMIUM_PUBLISH` etkin). Tasarım `IB_PREMIUM_PUBLISH=0` varsayıyor.
- **FR:** Her çalışma "publication policy signed, but no qualified topic" diyor. Premium hat için uygun konu kalmamış. Son otomatik rezervasyon 10 Kasım (`FR-amtrak-188-2015`). Hangi filtrenin konuları elediği **bilinmiyor**.
- **Önerilen düzeltme (sahibin kararı, uygulanmadı):** `IB_PREMIUM_PUBLISH=0` yapılırsa döngü durur ve tasarımla uyumlu olur. FR için Faz 1 sonucu beklenir.

## Faz 0 deneme render'ları (dry_run, yükleme yok)
- `IB-EAR-006` Yellowstone (run 43747336956): görsel ön kontrolünü geçti, render alındı, ama kalite doğrulamasında **reddedildi**: `timing` (açılış cümleleri süre sınırını aşıyor) ve `growthReadiness` (hazırlık BLOCK: viral puanı 71 < 75). Yayınlanabilir değil; yerine aynı türden konu gerekir. Video `portfolio-preview` artifact'inde (7 gün).
- `IB-EAR-071` Atlantik akıntısı (run 43747776340): **tüm doğrulamalardan geçti**, render alındı, yükleme yapılmadı. Video `portfolio-preview` artifact'inde (7 gün). Sahip izleyebilir.
- `IB-SPA-006` 1859 güneş fırtınası (run 43748129393): **tüm doğrulamalardan geçti**, render alındı, yükleme yapılmadı. Video `portfolio-preview` artifact'inde (7 gün).
- Faz 1 için 3. konu gerekiyor (IB-EAR-006 yerine, aynı türden). Seçim sahibin.

## Yarım
- **IB kontrol (6 Ara 18:34Z, ib-own-stats run 47686089100, `media-gen/stats/ib-20261206T1834Z.json`):** Tornado `SrWw_ASehLI` planlandığı gibi 18:00:34Z'de herkese açık oldu, 34 dk'da 0 izlenme, çocuklara özel değil. Gezegen `ScTTgDcJoII` 24,5 saatte 26 izlenme, 2 beğeni, 1 yorum (Ay POV ilk gün 23; stoklar 369/722/1.136; hedef 50 bin+). İzlendi/Kaydırıldı ve ortalama izleme % Analytics gecikmesi yüzünden henüz yok (bilinmiyor). Sahip kararı: üç POV videosu birlikte 8 Ara (Salı) 21:30 TR'de kontrol edilecek (zamanlanmış görev güncellendi; 7 Ara tornado kontrolü kapatıldı).
- FR pilotu: tam inceleme taslağı var (müziksiz). Yayın paketi (açıklama metni, bağlı 2 Short'un videosu, sentetik ses beyanı kararı) yapılmadı. Dosyalar commit edilmedi (sahip istemedi).
- **Oturum 0b (Task 3–4) yapılmadı.** Engel: IB'de `premiumOnlyUploads: true` (`channels/impossible-brief/config.json`, 28 Ekim). Stok hat `PUBLISH=1` ile çalışmıyor, yükleyici de premium hattın hazırlamadığı her MP4'ü reddediyor (`LEGACY_UPLOAD_REFUSED`). Faz 1'in yükleme adımı bu ayar değişmeden imkânsız. Bu bir yayın güvenlik ayarı, karar sahibin.
- PR #411 ve #416 açık. Dört videonun sahip onayı bekliyor (`docs/review/final-2026-11-04/`). Studio düzeltmeleri yapılmadı.

## Sıradaki TEK adım
**Blender v2 (9 Ara):** Sahip (veya bağımsız inceleyici) ZIP'i inceler, stili (A/B/C) seçer ve 5 sn önizlemeyi değerlendirir. Onaydan önce tam video ve seri üretim yok. Aşağıdakiler önceki oturumlardan.
**Survive serisi video 1 hazır (7 Ara):** `docs/pilots/survive-3d/hurricane-v1.mp4` (46 sn, 3D + Edge sesi + altyazı, 0 TL, yüklenmedi). Sıradaki: video 2–4 (ısı, deprem, dalış) — her biri ayrı oturum. Yükleme için sahip yeni kanalı açıp OAuth bağlar.
**Ücretsiz 3D örnek (7 Ara):** `docs/pilots/survive-3d/kasirga-ornek-3d.mp4` (10 sn, three.js, 0 TL); sahip stili onaylarsa 4 video (kasırga, ısı, deprem, dalış) yeni kanala, 2 gün × 2. Sahip yeni kanalı seçti; açılış + OAuth sahipte. Ağ: NASA/NOAA görsel sunucuları ortam iznine eklendi.
**Niş kararı (7 Ara):** önerilen yeni adanmış kanal "Can you survive / Levels of" (afet, uzay, aşırı ortam; kademeli, gerçek rakamlar, 35–50 sn, günde 1–2 video, 30 gün). Sahip: kanal açılışı + OAuth + aylık harcama sınırı. Dayanak: `docs/plans/2026-12-04-ai-shorts-yol-haritasi.md` ve kendi kanal verisi.

**FR (6 Ara):** sahip r2'yi (`docs/pilots/fr-fern-hollow/full/fern-hollow-draft-r2.mp4`, 6:05) izler; kalan düzeltmeleri yazar ya da taslağı kabul eder. Yayın onayı ayrı ve yalnızca sahibin kaydıyla. Aşağıdaki IB maddeleri önceki oturumlardan.

**Son şans testi: OLUMLU (30 Kasım, vidIQ, herkese açık sayılar).** Karar kuralı (en az 2 video 400+) 7. günden önce karşılandı; izlenme geri düşmediği için sonuç değişmez.

| Video | Yayın | Gün | İzlenme | Beğeni |
|---|---|---|---|---|
| Atlantik akıntısı (h3v8MvQS-ZU) | 23 Kas | 7 | 433 | 2 |
| Antarktika buzu (in0IM-aEs3A) | 24 Kas | 6 | 895 | 9 |
| Hiç yağmur yağmasa (UQmcPc4keRo) | 25 Kas | 5 | 1.255 | 7 |

Kıyas: animasyonlu dönemin son IB videoları 6, 14, 81, 137, 284 izlenme. Örneklem küçük (3 video), yön gösterir.
**Sahip hedefi (30 Kasım):** video başına ~100 bin izlenme. vidIQ ile 100 bin+ alan küçük kanal "what if" Shorts'ları incelendi (20 örnek, 2,6–46 bin abone, 130 bin–3,7 M izlenme). Ortak noktalar: 3D uzay simülasyonu/CG görüntü, gündelik ve görsel felaket konusu (Ay yaklaşırsa, cebinde kara delik 5 saniye), 20–26 sn, emoji'li kısa başlık. Bizimkiler: bilimsel grafik ve fotoğraf, akademik konu.
**Gelir tahmini (vidIQ, 30 Kasım, ABD/eğitim, kanal gelir ortaklığındaysa):** 100 bin izlenmelik Short 7–19 $; 100 bin izlenmelik uzun video 205–547 $; Space Journey'nin 2,4 M'lik Short'u 113–301 $. Gelir ortaklığı şartı: 1.000 abone + 90 günde 10 M Shorts izlenmesi (günde ~110 bin). Şu an gelir 0.
**Bulgu (30 Kasım):** NASA video kütüphanesi zaten hatta bağlı; fark görüntüde değil formatta. Rakip kapaklar: tek dramatik YZ görseli, üstte beyaz "POV:" kutusu, her sahnede dev rakam, müzik, seslendirme yok.
**Prototip:** "POV: The Moon keeps getting closer..." 20,5 sn, 4 YZ görseli (gpt_image_2_6, vidIQ) + YZ müzik, ffmpeg ile birleştirildi. Rakamlar: gelgit kuvveti 1/d³ (192.000 km → 8×, 50.000 km → ~454×), Roche sınırı ~18.000 km (akışkan yaklaşımı). vidIQ kredisi: 73 harcandı, 42 kaldı (19 Aralık'ta yenilenir).
**Prototip v2 (30 Kasım):** açılışta parçalanan Ay (1,3 sn), sonra 384.400 → 18.000 km geri sayımı, 7 sahne ~3 sn, sert kesmeler, beyaz kutu kaldırıldı (başlık yalnızca açılış ve kapanışta), sonda "Earth gets a ring" (döngü açılışa bağlanır). 6 görsel. Kurgu betiği: `scripts/prototypes/pov-moon-v2.sh`. vidIQ kredisi: 18 kaldı.
**Karar (30 Kasım):** sahip v2'yi onayladı, otomatik yayın istedi; 3 videoluk POV testi (ölçüt: biri 7 günde 50 bin+; erken net sonuçta erken değerlendirme).
- **Karar (1 Aralık):** test tek videoyla. 4 Aralık erken kontrol, 8 Aralık 7. gün kararı (hatırlatmalar kurulu). 50 bin+ → otomasyon; daha azı → 19 Aralık'ta vidIQ kredisi yenilenince 2 video daha (bedava).
- **5 Aralık 22:54 TR kontrolü (kendi kanal API'si, `scripts/prototypes/ib-own-stats.js`, dal `claude/pov-planets`):** Gezegen videosu `ScTTgDcJoII` 1. saatte 6 izlenme. **Ay POV videosu büyümeye devam ediyor: 85 (3 Ara) → 207 (5 Ara);** stok videolar 3. günden sonra durmuştu. Abone 16. Kontrol istendiğinde ücretsiz tekrarlanabilir (`media-gen/stats-request.txt`'e dokunup push, ya da workflow_dispatch).
- **5 Aralık, yayında:** sahip v2'yi YouTube uygulamasından elle yükledi (müziksiz sürüm + YouTube YZ müziği), 5 Aralık 21:00 TR'ye planladı, sabit yorum ekledi. Kitle: çocuklara özel değil. Link henüz yok. 6 Aralık 21:30 TR 24 saat kontrolü kurulu (Studio sayıları istenecek). Harcama: ~115 TL (16 Gemini Pro görseli); sonuç görülmeden yeni harcama yok.
- **5 Aralık, v2 hazır (onay bekliyor):** öz değerlendirme sonrası seviye sayacı (LEVEL 1/8…8/8, "level 8 is the worst"), rakam altında sonuç cümlesi, büyüyerek giren yazılar, açık soru "Where would you last longest?", 4 görsel yeniden üretildi (Uranüs buz, Neptün rüzgâr, Jüpiter gömülme, Venüs çöküş; toplam 16 ücretli görsel). 36,8 sn. Kurgu `scripts/prototypes/pov-planets-v2.sh`.
- **4 Aralık, video hazır (onay bekliyor):** "What Kills You First on Every Planet? 💀", 38,6 sn, 11 sahne. Görseller `gemini-3-pro-image` 2K (yeni faturalı Gemini anahtarı, toplam 12 ücretli görsel), rakamlar NASA verisi, sonda yorum sorusu. Kurgu `scripts/prototypes/pov-planets.sh`, görseller `media-gen/out/` (dal `claude/pov-planets`). Konu "kaç saniye yaşarsın"dan "ilk ne öldürür"e çevrildi: hayatta kalma süreleri çoğu gezegende aynı (~1–2 dk) ve kaynaksızdı.
- **4 Aralık, tek video hedefi:** Kanal IB, konu "How Long Would YOU Survive on Every Planet?". Görseller için repodaki `GEMINI_API_KEY` denendi (dal `claude/pov-planets`, run 47421430752): anahtar geçerli, görsel modelleri listeleniyor (gemini-3.1-flash-image vb.), ama proje ücretsiz katmanda, görsel kotası 0 (HTTP 429). **Blok: sahip faturalandırmayı açtı, ama 2. deneme (run 47422517191, gemini-3-pro-image) yine Free Tier limit 0 → anahtarın projesi faturalı değil. Sahip faturalı projede yeni anahtar oluşturup GitHub secret `GEMINI_API_KEY`'i güncelleyecek.** Kodda tek çalıştırmada en fazla 12 görsel sınırı var. Anthropic kredisi (3,88 $) yalnız metin; görsel için kullanılamaz.
- **4 Aralık analiz:** 13 küçük YZ "What if" kanalı incelendi → `docs/plans/2026-12-04-ai-shorts-yol-haritasi.md`. Hızlı büyüyenler 2–3 ay önce açılmış, tek formata adanmış, günde 1–3 video, medyan 48 sn. Öneri: yeni adanmış kanal + 30 günlük yüksek sıklık testi. Sahip onayı bekliyor.
- **4 Aralık erken kontrol (YouTube Analytics, repo `channels/impossible-brief/analytics/`):** Ay videosu 3 Aralık'ta 85 izlenme, 4 beğeni. İlk gün 23 izlenme, ortalama %64,5 izlendi. Stok videolar ilk gün 369 / 722 / 1.136 izlenme aldı, 3. günden sonra sıfıra indi. Yani YouTube yeni formatı ilk gün çok daha az kişiye gösterdi. Bu tek videoda POV formatı stoktan kötü. 4 Aralık hatırlatması silindi; 8 Aralık hatırlatması duruyor. vidIQ kredisi 3 (19 Aralık'ta yenilenir).
- **2 Aralık ölçümü (vidIQ):** stok testi kesinleşti (Atlantik 433, Antarktika 896, Yağmur 1.255; üçü de 400+, 1 Aralık'tan beri artış yok). Ay videosu 24 saatte 46 izlenme, 3 beğeni, 1 yorum (beğeni oranı %6,5; stoklar %0,6–1).
- **Video 1 yüklendi:** https://youtu.be/f5Izmudy48c "What If the Moon Kept Getting Closer? 🌕💀", yayın 1 Aralık 21:00 TR (#524 birleşti, run 46577862106).
- 1 Aralık: #523 birleşti. Deneme çalıştırması temizdi (1 Aralık 21:00 slotu), gerçek çalıştırma hiçbir şey yüklemeden durdu (sonraki kalite kontrolü). Düzeltme PR #524; sahip birleştirince Ay videosu yüklenir.
- PR #523: elle başlatılan `upload-prepared-short.yml`; `media/prepared-shorts` dalındaki hazır MP4'ü 21:00 slotuna yükler. Sahip birleştirince önce dry run, sonra yükleme.
- Video 2–3 (Dünya hızlanırsa, Güneş yok olursa): 8 Aralık sonucuna göre, en erken 19 Aralık (vidIQ kredisi).
Eski not: sahip v2'yi izler. Beğenirse: üretim için görsel API anahtarı (video başına ~0,2–1 $ tahmini) ve 3 videoluk test (ölçüt: biri 7 günde 50 bin+).
Eski soru: stok format IB'nin günlük varsayılanı olsun mu? Sahip kararı. 25 Kasım'dan beri IB'ye yeni video çıkmadı; şu an günlük yayın yalnızca elle başlatmayla oluyor.

## Bloklar
- FR: Hyatt Regency raporu (nist.gov) ağ izninde yok. Müzik kaynağı yok. Studio-only sayılar (gösterim, CTR, kaydırma, Short→uzun trafik) elle girilmeli.
- `tests/js/ib-premium.test.js` "IB readiness" testi ana dalda da başarısız (IB-OTH-020 artık hazır değil; durum verisi kayması). Bu değişiklikle ilgisi yok.
- BTO OAuth `INVALID_CLIENT`.
- İzlenim ve CTR verisi yok; sahip Studio'dan girmeli.
- Her onay ve birleştirme sahipte. Kod onay kaydı yazmaz.

## Sayılar (herkese açık, 15 Kasım)
| Kanal / dönem | Video | Medyan izlenme |
|---|---|---|
| FR stok (22 Eyl–23 Eki) | 30 | 465 |
| FR animasyon (28 Eki–10 Kas) | 13 | 66 |
| IB stok (2–19 Eki) | 17 | 922 |
| IB animasyon (29 Eki–13 Kas) | 5 | 82 |

Abone: FR 31, IB 13. İzlenim ve CTR **bilinmiyor**.
