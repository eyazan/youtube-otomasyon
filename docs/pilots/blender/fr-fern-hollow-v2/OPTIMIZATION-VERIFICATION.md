# Render optimizasyonu ve glow düzeltmesi: doğrulama

Bütün ölçümler sahibin M1 MacBook'unda yapıldı: Blender 5.3.0, EEVEE, Metal, 1080x1920, 64 örnek.

Ham veriler ZIP'teki `07-optimization/` klasöründe:
- `compare_geometry.json`
- `optim_frames.json`
- `glow_frames.json`
- `perf_generic.json`
- `cam_clearance.json`
- fark haritaları

## 1. Sorun

Paslı bağlantı plakası (`tie_plate`, 55.478 poligon) şu değiştirici yığınına sahipti: SUBSURF 5, ardından DISPLACE, ardından 12 kesicili EXACT BOOLEAN. Plaka, hareket eden ayağa bağlı (parent). Bu yüzden boolean her karede yeniden hesaplanıyordu.

| Ölçüm | Optimizasyon öncesi | Sonrası |
|---|---|---|
| `frame_set` + depsgraph süresi | 10,1–13,3 sn/kare | 0,002–0,003 sn/kare |
| EEVEE karesi, 150 karelik animasyon | 121,0–123,4 sn (kare 1–3) | ortalama 6,23 sn (145 kare) |
| Aynı 4 kare (32, 48, 100, 140) | 117,0–134,3 sn/kare; 4 kare 511 sn duvar saati | 6,1–8,3 sn/kare |
| Plaka makro yakın planı (kare 120) | 114,9 sn | 8,9 sn |
| Peak memory footprint | 7,45 GB (4 kare) | 4,84 GB (145 kare) |

## 2. Doğruluk kontrolleri

Yalnız PSNR kullanılmadı; aşağıdaki beş bağımsız kontrol yapıldı.

**a) Sahne durumu.** Orijinal ve optimize `.blend`, 13 karede karşılaştırıldı (1, 10, 20, 32, 40, 48, 60, 75, 90, 105, 120, 135, 150):
- 840 nesnenin dünya matrisi birebir aynı (en büyük sapma 0).
- Kamera lens değeri, DOF f-stop ve vurgu emisyonu her karede aynı.
- Gizlilik farkı yalnız `clog_glow` (bilinçli değişiklik).

**b) Geometri.**
- 164 deforme ağın dünya köşe konumları aynı.
- `tie_plate`: 56.068 köşe her iki tarafta aynı; en büyük sapma 0,103 mm (kare 10). Bu fark EXACT boolean'ın kayan nokta gürültüsünden geliyor.

**c) Gölgeleme verisi (kare 140, genel modül).** 659 nesnenin köşeleri, köşe normalleri, smooth bayrakları, malzeme indisleri ve malzeme bağları aynı.

**d) Render.**
- Orijinal ve optimize sahneden aynı kareler render edildi. Ölçülenler: SSIM (8x8 pencere, ortalama ve en kötü pencere), PSNR, en büyük piksel farkı, 12/255'ten fazla değişen piksel sayısı ve fark haritası.
- Referans: aynı sahne iki kez render edildiğinde en büyük fark 4/255 (EEVEE'nin kendi gürültüsü).

| Kare | SSIM ort. / en kötü pencere | En büyük fark | >12/255 piksel |
|---|---|---|---|
| 32 (çarpma) | 1,0 / 1,0 | 1 | 0 |
| 48 (toz) | 1,0 / 0,9998 | 1 | 0 |
| 100 (rögar) | 1,0 / 0,9999 | 1 | 0 |
| 140 (rögar yakın) | 1,0 / 1,0 | 1 | 0 |
| Plaka makro (pas yakın planı, kare 120) | 0,99991 / 0,9763 | 7 | 0 |

Bu tablo depodaki genel `s3d.perf` modülüyle yapılan son koşunun sonuçlarıdır.

**e) Kamera.**
- Kameradan en yakın yüzeye mesafe 150 karede en az 1,20 m (kare 150, asfalt).
- "Kapalı ağın içinde mi" testi (+Z yönünde ışın kesişme sayısı) her karede 0.
- Sonuç: kamera hiçbir nesnenin içine girmiyor.

## 3. Bulunan ve düzeltilen sınır

İlk genel sürüm, boolean içermeyen karışık bir yığını da sabitliyordu: `clog` (BEVEL + SUBSURF + DISPLACE + LATTICE).
- Geometri ve normaller aynı kalmasına rağmen 140. karede 33 pikselde, aynı bölgede tekrarlanabilir bir sapma ölçüldü (en fazla 29/255).
- Hareket bulanıklığı kapatıldığında da sapma sürdü; sebep o değil.
- Kök neden bulunamadı (bilinmiyor).

Kural bu yüzden daraltıldı:
- Sabitlenenler: BOOLEAN içeren yığınlar ve yalnız LATTICE/BEVEL içeren yığınlar.
- Karışık ve boolean'sız yığınlar canlı kalıyor; rapora gerekçesiyle yazılıyor.

Düzeltmeden sonraki sonuç yukarıdaki tablodadır: 4 karenin dördünde de en büyük fark 1/255.

## 4. Kalıcı kod

- **`core/blender/s3d/perf.py`.** `freeze_invariant_stacks()` bir yığını yalnız şu durumda sabitler:
  - Yığının nesne uzayındaki sonucu 5 örnek karede 0,1 mm içinde aynı.
  - Topoloji değişmiyor.
  - Yığın türü yukarıdaki kapsamda.

  `depsgraph_cost()` kare başına hesaplama süresini ölçer.
- **`core/blender/run.py`.** Render'dan önce sabitleme yapar; `--no-freeze` ile kapatılabilir. Rapor `scene_info.json` dosyasındaki `freeze`, `depsgraph_s_before` ve `depsgraph_s_after` alanlarına yazılır.
- **`core/blender/pilots/fr_fern_hollow_v2/fh_v2.py`.** Bake ve animasyon modu aynı modülü kullanır.
- **Testler: `tests/blender/test_perf.py`** (bpy ile 8/8). Kapsanan durumlar:
  - rijit boolean sabitlenir ve dünya geometrisi değişmez;
  - hareketli kesici korunur;
  - etkin lattice korunur, etkisiz lattice sabitlenir;
  - boolean'sız karışık yığın korunur;
  - topolojisi değişen yığın korunur;
  - dry-run hiçbir şeyi değiştirmez.
- **v1 sahnesi `fr_fern_hollow_short`** üzerinde duman testi: boolean olmadığı için hiçbir şey sabitlenmedi, kare render edildi, davranış değişmedi.

## 5. Glow diski (A stili) — etkilenen karelerin tespiti

Opak `clog_glow` diski, A stilinin animasyonunda rögar ızgarasını kapatıyordu. Durgun karelerde gizliydi.

1. **Geometrik tarama, 150 kare.** Disk her karede ekran içinde. Kameradan engelsiz ışın alan kareler: 23–33 ve 56–150. 1–22 ve 34–55 "engelli" görünüyordu.
2. **Piksel doğrulaması.** Yeni render ile eski kare karşılaştırıldı:
   - **1–22:** değişiklik yok (kontrol karesi 20: en büyük fark 2/255).
   - **23–28:** en büyük fark 1–12/255, 12'den büyük değişen piksel 0. Görünmez; değiştirilmedi.
   - **29–33:** 7–40 piksel etkilenmiş.
   - **34–55:** 1–66 piksel. Geometrik test bu kareleri "engelli" saymıştı, çünkü yarı saydam toz hacmini tam engel olarak görüyordu. Piksel ölçümü olmadan bu kareler kaçırılacaktı.
   - **56–60:** 76–170 piksel.
   - **61–150:** 208–127.706 piksel; 90 karenin hepsi etkilenmiş.
3. **Yeniden render edilen ve değiştirilen kareler:** 29–150 (122 kare). 1–28 eski haliyle kaldı.
   - Gereksiz render: 20 ve 23–28 (7 kare). Bunlar etkilenip etkilenmediklerini ölçmek için render edildi.
   - Eski kareler Mac'te `anim_A/frames_glow/` içinde saklanıyor.

Nihai MP4: `fr-fern-hollow-v2-first5s.mp4` (md5 `709a9c69edf189b8f03142f13b1abd78`).

## 6. Uçtan uca yeniden üretim (depodaki kodla)

`fh_v2.py --mode bake` sıfırdan çalıştırıldı:
- Genel `s3d.perf` modülü 446 yığını sabitledi; `clog` gerekçesiyle canlı kaldı.
- Bake toplam 369,6 sn sürdü (sahne kurulumu + yaklaşık 105 sn sabitleme). Peak memory footprint 3,44 GB.

Bu dosyadan render edilen 1, 32, 58, 100 ve 140. kareler teslim edilen final karelerle karşılaştırıldı:
- SSIM ≥ 0,99997.
- En büyük fark 1–8/255. 12'den fazla değişen piksel yok.
- Kare süresi 8,0–9,9 sn. Bu karelerde zaman tek kare çağrısının açılış maliyetini de içeriyor.

Sonuç: kalıcı kod, final videoyu yeniden üretiyor.
