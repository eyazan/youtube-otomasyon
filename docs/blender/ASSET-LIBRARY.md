# Varlık kütüphanesi (ASSET-LIBRARY)

Sahip kararı, 8 Ara 2026: Prosedürel modelleme tek başına varsayılan yöntem değildir. Lisansı uygun, kaliteli hazır varlık varsa kutu geometriyle model yapılmaz. Hiçbir varlık satın alınmaz.

## Önbellek

- **Konum:** `~/yt3d-work/assets` (sahibin Mac'i). Render orada yapıldığı için önbellek orada durur.
- **İndirme:** `~/yt3d-work/fetch_assets.py`.
  - Var olan dosyayı tekrar indirmez.
  - Dosyayı önce `.part` olarak yazar, tamamlanınca yerine taşır (kesilen indirme bozuk dosya bırakamaz).
- **Doğrulama:** `~/yt3d-work/verify_assets.py`, her dosyayı Poly Haven API'deki MD5 ile karşılaştırır. Son çalıştırma 8 Ara: 53/53 OK.
- **Lisans kaydı:** `~/yt3d-work/assets/licenses.json`. Her varlık için kimlik, sayfa, lisans, yazar(lar), çözünürlük, dosyalar ve indirme zamanı tutulur.
- **Kurallar:**
  - Lisans kaydı olmayan dosya sahneye giremez.
  - CC-BY varlık videoda kullanılırsa atıf metni video açıklamasına girer.
- **Bulut konteyneri:** Poly Haven'a erişemiyor (ağ engeli; ölçüldü: HTTP 000). Varlıklı render yalnız Mac'te yapılır.

## Kaynak değerlendirmesi (8 Ara, Mac'ten erişim test edildi)

| Kaynak | Erişim | Lisans | Ne var | Ne yok |
|---|---|---|---|---|
| Poly Haven (api.polyhaven.com) | 200 | CC0 | 1001 HDRI, 875 doku, 522 model | araç, insan, köprü, uçak, futbol |
| Poly Pizza | 200 | çoğu CC-BY 3.0, bir kısmı CC0 | low-poly araç, otobüs, insan | gerçekçi modeller |
| ambientCG | 200 | CC0 | PBR doku | model |
| Quaternius | 200 | CC0 | stilize karakter ve araç paketleri | gerçekçi modeller |
| Kenney | 403 (otomatik erişim reddedildi) | CC0 | — | — |

**Ağır model sorunu:** Poly Haven'ın tam boy ağaç modelleri çok büyük, 8 GB RAM'li M1 için reddedildi.
- `fir_tree_01`: 478 MB geometri.
- `pine_tree_01`: benzer boyutta.
- İndirme de iki kez kesildi; MD5 kontrolü yakaladı.
- Yerine 24 MB'lık `fir_sapling` ve prosedürel çıplak ağaç (Poly Haven bark PBR dokusuyla) kullanıldı.

## İndirilen varlıklar (hepsi Poly Haven, CC0 1.0)

| Tür | Kimlik | Yazar | Kullanım |
|---|---|---|---|
| HDRI | rural_winter_roadside (2k) | Sergej Majboroda | FR kış ışığı (stil A/B) |
| HDRI | snow_field (2k) | Sergej Majboroda | yedek |
| HDRI | passendorf_snow (2k) | Grzegorz Wronkowski | yedek |
| Doku | rusty_painted_metal | Amal Kumar | çelik boya katmanı |
| Doku | rust_coarse_01 | Dimitrios Savva, Rico Cilliers | ağır pas pulu |
| Doku | rusty_metal_02 | Rob Tuytel | yedek pas |
| Doku | metal_plate | Rob Tuytel | galvaniz korkuluk, döküm ızgara |
| Doku | chipped_concrete | Amal Kumar | tabliye, itme blokları |
| Doku | concrete | Rob Tuytel | kalıp izli; tahta gibi okunduğu için reddedildi |
| Doku | asphalt_snow | eye-candy.xyz | karlı yol |
| Doku | snow_02 | Rob Tuytel | zemin karı |
| Doku | brown_mud_leaves_01 | Rob Tuytel | çamur ve yaprak |
| Doku | dry_decay_leaves | Amal Kumar | tıkanma ve yaprak döküntüsü |
| Doku | bark_brown_02 | Rob Tuytel | ağaç kabuğu |
| Model | fir_sapling (1k) | Rob Tuytel, Rico Cilliers | genç ladin |
| Model | dead_tree_trunk, dead_tree_trunk_02 | Rob Tuytel; J. van Heerden, R. Cilliers | devrik gövde |
| Model | dry_branches_medium_01 | Rico Cilliers | dere tabanı dalları |
| Model | boulder_01 | Rico Cilliers | dere taşları |

## CC-BY (yalnız değerlendirme için indirildi, sahnede yok)

- **Varlık:** "Montreal Bus", Nick Ladd, Poly Pizza (https://poly.pizza/m/fFCCghvRImG), CC-BY 3.0.
- **Gerekli atıf:** `"Montreal Bus" by Nick Ladd, CC-BY 3.0, via Poly Pizza`
- **Durum:** Low-poly olduğu için stil A/B'ye uymuyor. Sahnede şu an prosedürel körüklü otobüs var.
- **Açık iş:** Ücretsiz, ticari kullanıma uygun gerçekçi bir otobüs modeli bulunamadı.

## Kategori durumu (sahibin istediği kütüphane)

| Kategori | Durum | Kaynak adayı |
|---|---|---|
| Doğal ortam (HDRI, kar, toprak, kaya, dal) | **Hazır** | Poly Haven |
| Ağaçlar | **Kısmen.** Genç ladin + prosedürel çıplak ağaç. Tam boy model RAM sınırı yüzünden yok. | Poly Haven (hafif olanlar), ileride LOD'lu kendi modelimiz |
| Köprü (yapısal çelik, beton, korkuluk) | **Prosedürel**, PBR dokulu. Ölçüler NTSB'ye göre parametrik. | kendi kodumuz (`fh_v2.py`); hazır model gerçek köprüyle eşleşmez |
| Otomobil, otobüs | **Eksik.** Ücretsiz gerçekçi model bulunamadı; low-poly CC-BY var. | Poly Pizza (stilize stil için), Quaternius |
| İnsan | **Eksik** | Quaternius (CC0, stilize), MakeHuman (CC0 çıktı); denenmedi |
| Binalar | Eksik | Poly Haven doku + kendi kütle modelimiz |
| Endüstriyel makine, mekanik parça | Kısmen (Poly Haven el aletleri, varil, mengene) | Poly Haven |
| Uçak | Eksik | Poly Pizza (CC-BY, stilize) |
| Gezegen | Doku gerekiyor | NASA kamu malı görüntüler (lisans ayrıca kaydedilecek) |
| Futbol sahası ve oyuncu | Eksik | Prosedürel saha + stilize oyuncu (kulüp arması ve gerçek kişi benzerliği yok) |

**Not:** Eksik kategoriler bu turda doldurulmadı. Sıra, sahibin stil seçiminden sonra kanala göre belirlenecek.
