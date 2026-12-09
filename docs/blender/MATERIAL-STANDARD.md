# Materyal standardı (MATERIAL-STANDARD)

Sahip kararı, 8 Ara 2026.

**Uygulama:** `~/yt3d-work/fr-fern-hollow-v2/fh_v2.py`, fonksiyonlar `pbr_layer`, `finish`, `mat_weathering_steel`, `mat_ground`, `mat_water`.

## Zorunlu katmanlar

Her yüzey materyalinde şunlar bulunur:
- **Base Color:** doku haritası. Düz RGB yalnızca tek renkli boya, lastik ve cam için.
- **Roughness:** harita. Sabit değer yalnızca cam ve su için.
- **Normal:** OpenGL normal haritası (`nor_gl`).
- **Bump:** displacement haritası, Bump düğümüyle normale eklenir. Mesafe 2 cm, güç 0,35 × materyal katsayısı.
- **Metallic:** yalnız çıplak metalde. Boyalı veya paslı çelikte 0,35 (boya ve oksit metal değildir).
- **Displacement (gerçek geometri):** yalnız kamerada büyük görünen arıza parçasında.
  - Örnek: tie plate, subdivision + Displace + Boolean ile gerçek delikler.
  - Geniş yüzeylerde kullanılmaz (RAM).

**Doku çözünürlüğü ve kaynak:**
- Varsayılan 2k. 4k yalnız makro çekimde ve ölçümle gerekçelendirilirse.
- Kaynak: Poly Haven CC0. Kaydı `assets/licenses.json`'da.
- Projeksiyon: BOX ve harmanlama 0,25 (UV açmadan dikişsiz kaplama).

## Materyal tarifleri

| Materyal | Katmanlar | Not |
|---|---|---|
| **Boyalı/paslı çelik** | `rusty_painted_metal` (boya) ↔ `rust_coarse_01` (pul pas) | Maske: gürültü + ayağa yakınlık gradyanı × `rust_amount`. Pas renk, pürüzlülük, normal ve yükseklik değiştirir. Hasarlı parça: kabarma + çukur (Displace) + delik (Boolean). |
| **Beton** | `chipped_concrete` | Poly Haven `concrete` kalıp izi tahta gibi okunduğu için reddedildi. |
| **Asfalt** | `asphalt_snow` | — |
| **Zemin** | `snow_02` ↔ `brown_mud_leaves_01` | Maske: yüzey eğimi + gürültü. Çamur katmanı doygunluğu %55, değeri %70'e düşürüldü (çimen gibi okunmasın). |
| **Galvaniz** | `metal_plate`, metallic 1, gri ton | — |
| **Döküm ızgara** | `metal_plate`, koyu ton, metallic 0,8 | — |
| **Su** | transmission 0,85, IOR 1,33, roughness 0,02 | 4D gürültüden zamanla değişen dalga bump'ı; kırılım yapar. |
| **Toz** | Principled Volume, küresel gradyan × gürültü | Yoğunluk zamanla düşer. |
| **Ağaç kabuğu** | `bark_brown_02` | — |

## Yasaklar (v1 hataları)

- Pası yalnız turuncu renk geçişiyle anlatmak.
- Suyu küçük, opak, beyaz kutularla göstermek.
- Dokusuz düz renkli "plastik" yüzey: yalnız C stilinde (kil dünyası) bilinçli olarak.
- Ölçek dışı doku: doku ölçeği nesne boyutuna göre ayarlanır.
