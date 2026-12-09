# 3D modeller ve materyaller

**Hepsi prosedürel; Python koduyla `bpy` içinde üretildi.** Hazır model, doku görseli (texture), HDRI ya da indirilmiş varlık kullanılmadı.

- `bpy.data.images`: boş (görsel dosyası yok)
- Poly Haven veya başka bir varlık kütüphanesi: **kullanılmadı**

Kodun yerleri:
- Geometri: `core/blender/s3d/geo.py` (box, cyl, member = I-profil, terrain, tree, torus)
- Materyaller: `core/blender/s3d/mat.py`
- Sahne: `core/blender/scenes/fr_fern_hollow_short.py`

Tam döküm `inventory.json`'da: nesne başına tip, ebeveyn, konum, köşe/yüz sayısı, modifier'lar, materyaller; materyal başına düğümler ve Principled değerleri.

`../08-blender-scene/fr_fern_hollow_short.blend` dosyası kare 1 durumunda kaydedildi; tüm animasyonlar içinde. Sahne `scene.camera` olarak videonun kamerasını kullanır.

## Özet: 1353 nesne, 36,249 köşe, 33,352 yüz, 25 materyal

| Grup | Adet | Köşe | Yüz |
|---|---|---|---|
| ağaçlar (gövde, dal, iğne yaprak katmanı) | 958 | 4,524 | 3,454 |
| korkuluk dikmeleri | 140 | 1,120 | 840 |
| ayak dibindeki yaprak/toprak döküntüsü | 90 | 1,080 | 720 |
| su damlaları | 42 | 840 | 504 |
| tekil yapı/sahne nesneleri | 30 | 1,552 | 1,458 |
| çapraz bağlantılar (cross frame) | 23 | 184 | 138 |
| toz bulutları | 16 | 512 | 288 |
| eğik bacaklar (I-profil gövde + başlıklar) | 16 | 96 | 72 |
| rögardaki yapraklar | 14 | 196 | 126 |
| araçlar (2 körüklü otobüs parçası + 4 otomobil, camlar dahil) | 12 | 96 | 72 |
| cıvatalar | 8 | 128 | 80 |
| kamera düzeneği | 3 | 0 | 0 |
| arazi (vadi) | 1 | 25,921 | 25,600 |

Tekil nesneler: asphalt, bridge, clog_ring, curb-1, curb1, deck, downspout, ghost_plate, girder-1, girder1, key, lbl_built, lbl_left, left_plate, macro_floor, plate_ring, puddle, railtop-1, railtop1, rim, scupper, strut-1, strut-1_b, strut1, strut1_b, thrust-1-1, thrust-11, thrust1-1, thrust11, tie_plate.

## Materyaller

| Ad | Kullanan | Düğüm sayısı | Animasyonlu girdi | Temel renk / pürüzlülük / metal |
|---|---|---|---|---|
| asphalt | 1 | 6 | hayır | #E6E6E6 / 0.9 / 0.0 |
| bark | 440 | 2 | hayır | #594C41 / 0.9 / 0.0 |
| bus | 0 | 2 | hayır | #F5F3EC / 0.35 / 0.0 |
| bus_a_m | 1 | 2 | hayır | #F5F3EC / 0.35 / 0.0 |
| bus_b_m | 1 | 2 | hayır | #F5F3EC / 0.35 / 0.0 |
| callout | 3 | 2 | hayır | #FFB150 / 0.4 / 0.0 |
| car0_m | 1 | 2 | hayır | #CA4141 / 0.35 / 0.0 |
| car1_m | 1 | 2 | hayır | #505987 / 0.35 / 0.0 |
| car2_m | 1 | 2 | hayır | #D8D8DB / 0.35 / 0.0 |
| car3_m | 1 | 2 | hayır | #595959 / 0.35 / 0.0 |
| concrete | 7 | 6 | hayır | #E6E6E6 / 0.85 / 0.0 |
| dust | 16 | 2 | evet | #DFDBD5 / 1.0 / 0.0 |
| ghost | 1 | 2 | hayır | #C2DFFF / 0.4 / 0.0 |
| glass | 6 | 2 | hayır | #F9ECC2 / 0.2 / 0.0 |
| grate | 1 | 2 | hayır | #414141 / 0.5 / 0.6 |
| label_white | 1 | 2 | hayır | #FFFFFF / 0.4 / 0.0 |
| leaves | 104 | 6 | hayır | #E6E6E6 / 0.95 / 0.0 |
| leg_foot_steel | 3 | 13 | evet | #E6E6E6 / 0.5 / 0.0 |
| pine | 78 | 2 | hayır | #416150 / 0.85 / 0.0 |
| rail | 151 | 2 | hayır | #C2C3C7 / 0.4 / 0.7 |
| snow | 1 | 6 | hayır | #E6E6E6 / 0.9 / 0.0 |
| steel | 36 | 6 | hayır | #E6E6E6 / 0.6 / 0.3 |
| studio | 1 | 2 | hayır | #33373E / 1.0 / 0.0 |
| tie_plate | 2 | 13 | evet | #E6E6E6 / 0.5 / 0.0 |
| water | 43 | 2 | hayır | #9ED1FF / 0.05 / 0.0 |

Renkler doğrusal değerden yaklaşık sRGB'ye çevrildi (gamma 2.2); çevrim yalnız okuma kolaylığı için.

## Fontlar ve ses

- **3D yazılar** (AS BUILT / LEFT): Blender'ın gömülü varsayılan fontu "Bfont". Ayrı bir font dosyası yüklenmedi; lisans kaydı bu oturumda ayrıca doğrulanmadı.
- **Altyazı fontu:** Inter. Sistem paketinden geliyor (`/usr/share/fonts/opentype/inter`); SIL Open Font License 1.1.
- **Ses:** Microsoft Edge TTS ile üretildi (ücretsiz servis).
- **Ses efektleri:** Tamamen ffmpeg ile sentezlendi (gürültü ve sinüs üreteçleri). Dış ses dosyası yok.
