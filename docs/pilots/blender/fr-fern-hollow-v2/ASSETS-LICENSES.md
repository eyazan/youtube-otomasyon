# Fern Hollow v2: 3D varlıklar, malzemeler, lisanslar

Kaynak kayıt: Mac'te `~/yt3d-work/assets/licenses.json`. ZIP'te bu dosyanın aynısı `06-assets/licenses.json` olarak var.
- Önbellek: `~/yt3d-work/assets` (208 MB). Depoya girmez.
- Her varlık bir kez indirildi (9 Ara 2026). `fetch_assets.py` var olan dosyayı yeniden indirmez.
- Hiçbir varlık satın alınmadı. Ücretli API kullanılmadı.

## Sahnede kullanılanlar (`fh_v2.py` içinde adıyla geçenler)

| Tür | Varlık | Kaynak | Lisans | Yazar(lar) | Çözünürlük |
|---|---|---|---|---|---|
| HDRI | rural_winter_roadside | [Poly Haven](https://polyhaven.com/a/rural_winter_roadside) | CC0 1.0 | Sergej Majboroda | 2k |
| Doku | rusty_painted_metal | [Poly Haven](https://polyhaven.com/a/rusty_painted_metal) | CC0 1.0 | Amal Kumar | 2k |
| Doku | rusty_metal_02 | [Poly Haven](https://polyhaven.com/a/rusty_metal_02) | CC0 1.0 | Rob Tuytel | 2k |
| Doku | rust_coarse_01 | [Poly Haven](https://polyhaven.com/a/rust_coarse_01) | CC0 1.0 | Dimitrios Savva, Rico Cilliers | 2k |
| Doku | metal_plate | [Poly Haven](https://polyhaven.com/a/metal_plate) | CC0 1.0 | Rob Tuytel | 2k |
| Doku | concrete | [Poly Haven](https://polyhaven.com/a/concrete) | CC0 1.0 | Rob Tuytel | 2k |
| Doku | asphalt_snow | [Poly Haven](https://polyhaven.com/a/asphalt_snow) | CC0 1.0 | eye-candy.xyz | 2k |
| Doku | snow_02 | [Poly Haven](https://polyhaven.com/a/snow_02) | CC0 1.0 | Rob Tuytel | 2k |
| Doku | brown_mud_leaves_01 | [Poly Haven](https://polyhaven.com/a/brown_mud_leaves_01) | CC0 1.0 | Rob Tuytel | 2k |
| Doku | dry_decay_leaves | [Poly Haven](https://polyhaven.com/a/dry_decay_leaves) | CC0 1.0 | Amal Kumar | 2k |
| Doku | bark_brown_02 | [Poly Haven](https://polyhaven.com/a/bark_brown_02) | CC0 1.0 | Rob Tuytel | 2k |
| Doku | chipped_concrete | [Poly Haven](https://polyhaven.com/a/chipped_concrete) | CC0 1.0 | Amal Kumar | 2k |
| Model | dead_tree_trunk | [Poly Haven](https://polyhaven.com/a/dead_tree_trunk) | CC0 1.0 | Rob Tuytel | 1k glTF |
| Model | dry_branches_medium_01 | [Poly Haven](https://polyhaven.com/a/dry_branches_medium_01) | CC0 1.0 | Rico Cilliers | 1k glTF |
| Model | fir_sapling | [Poly Haven](https://polyhaven.com/a/fir_sapling) | CC0 1.0 | Rob Tuytel, Rico Cilliers | 1k glTF |
| Model | boulder_01 | [Poly Haven](https://polyhaven.com/a/boulder_01) | CC0 1.0 | Rico Cilliers | 1k glTF |

CC0 lisansında atıf zorunlu değildir; yazarlar yine de kayıtta tutuluyor.

## İndirilen ama sahnede kullanılmayanlar

| Varlık | Lisans | Not |
|---|---|---|
| snow_field (HDRI), passendorf_snow (HDRI) | CC0 1.0 | Look-dev alternatifi; sahnede yok. |
| dead_tree_trunk_02 (model) | CC0 1.0 | Sahnede yok. |
| montreal_bus (model, [Poly Pizza](https://poly.pizza/m/fFCCghvRImG)) | **CC-BY 3.0** | Yalnız değerlendirildi; düşük poligonlu olduğu için kullanılmadı. Kullanılırsa zorunlu atıf: *"Montreal Bus" by Nick Ladd via Poly Pizza (CC-BY 3.0)*. Bu videoda yok, bu yüzden atıf gerekmiyor. |

## Malzemeler (`fh_v2.py`)

| Malzeme | Yapım | Kullanılan doku(lar) |
|---|---|---|
| steel_paint / steel_fail | `mat_weathering_steel`: boya katmanı ile kalın pas arasında maske karışımı. Maske = gürültü × ayak tabanına yükseklik. Pas pürüzlülüğü, normali ve bump'ı değiştirir. | rusty_painted_metal + rust_coarse_01 |
| concrete | PBR | chipped_concrete |
| asphalt_snow | PBR | asphalt_snow |
| cast_iron (ızgara) | PBR, metal 0.8, renk tonu | metal_plate |
| shoe_rust (pabuç) | PBR, metal 0.4, renk tonu | rusty_metal_02 |
| leaf_litter / mud | PBR + bump; çamurda doygunluk 0.6 ve renk tonu | dry_decay_leaves / brown_mud_leaves_01 |
| ground | Eğime ve gürültüye göre kar/çamur karışımı | snow_02 + brown_mud_leaves_01 |
| bark | PBR | bark_brown_02 |
| water | Prosedürel: koyu taban, speküler, gürültü dalgacıkları | — |
| dust | Prosedürel hacim, gürültünün küpü | — |
| galvanised, bus_paint, bus_blue, glass, tyre, rim, drain_pit, wet_streak, accent_glow | Düz prosedürel (Principled) | — |

## Prosedürel geometri (lisans gerekmez, kodla üretildi)

- Köprü:
  - Tabliye, I-kesitli kirişler, çapraz kirişler, eğik ayaklar.
  - Pabuçlar, itme blokları, korkuluk.
  - Bağlantı plakası (12 düzensiz delik) ve cıvatalar.
- Rögar çevresi: ızgara, çamur tıkacı, 220 yaprak, su birikintisi.
- Ayak dibindeki çamur yığını.
- Arazi.
- Otobüs:
  - Kutu temelli prosedürel model.
  - **Bilinen eksik:** oyuncak gibi görünüyor.
  - Kalite standardı, lisansı kayıtlı hazır model varsa kutu geometri kullanılmamasını istiyor. Ücretsiz ve lisansı temiz gerçekçi bir model bulunamadı (bilinmiyor/aranıyor).
