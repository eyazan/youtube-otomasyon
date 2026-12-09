# Kalite kapısı v2 sonuçları: Fern Hollow v2, ilk 5 sn (stil A)

Değerlendirilen dosya: `fr-fern-hollow-v2-first5s.mp4` (md5 `709a9c69edf189b8f03142f13b1abd78`), 9 Ara 2026.

Kural (`docs/blender/QUALITY-GATE-V2.md`): teknik PASS yayın onayı değildir. LLM puanı geçme ölçütü değildir. Bu yüzden aşağıda Katman 2 için **puan verilmedi**; yalnız kanıt dosyası ve Claude'un gözlemi yazıldı. Puanı ve onayı sahip ya da bağımsız inceleyici yazar.

## Katman 1: Teknik (`core/blender/qc.py`, çıktı `09-quality-gate/qc_technical.json`)

| Kontrol | Sonuç | Değer |
|---|---|---|
| Çözünürlük | PASS | 1080x1920. Kareler doğrudan 1080x1920 render edildi, ölçekleme yok. |
| fps | PASS | 30 |
| Codec | PASS | h264/aac |
| Süre | **FAIL** | 5,0 sn. Short penceresi 15–60 sn; bu bir 5 sn önizleme, tam video değil. |
| A/V uzunluğu | PASS | a=5,00 v=5,00 |
| Siyah kare | PASS | yok |
| Donuk >2,5 sn | PASS | yok |
| Ses yüksekliği | PASS | −14,7 LUFS |
| True peak | PASS | −1,5 dBFS |
| Çekim çeşitliliği | **FAIL** | 5 sn'de 0 kesme. Geçişler kesintisiz kamera hareketiyle yapılıyor; ölçüt ≥1 kesme / 10 sn. |

Katman 1 sonucu: **FAIL (2 madde)**. Kapı kuralına göre durulur. Önizleme zaten yayın adayı değil.

## Katman 2: Görsel (insan puanlar, 0–4)

Kanıt dosyaları ZIP'te:
- `01-styles/`: stil kareleri ve `styles_ABC.jpg`.
- `02-closeups/`: yakın planlar.
- `03-animation/`: final MP4 ve `contact_sheet_0.25s.jpg`.
- `07-optimization/`: kamera mesafe ölçümleri.

| # | Kontrol | Kanıt | Claude gözlemi (puan değil) | Puan |
|---|---|---|---|---|
| 1 | Gerçekçilik ya da bilinçli stilizasyon | `styles_ABC.jpg`, `A_hook.png`, `A_drain.png` | HDRI ışığı ve PBR dokular var. Genel görünüm hâlâ "temiz CG": kar düzgün, otobüs oyuncak gibi. | |
| 2 | Model kalitesi (kutu araç yok, ölçek doğru) | `A_hook.png`, kare 46–53 | **Otobüs kutu temelli prosedürel bir model; standardın "kutu araç yok" koşuluna aykırı.** Köprü ölçeği NTSB'ye göre kuruldu (≈30,5 m düşüş). | |
| 3 | Malzeme (PBR katmanları, yapısal pas) | `A_rust.png`, `07-optimization/plate_compare.jpg` | Pas, boya katmanıyla kalın pas arasında maskeyle karışıyor. Plakada düzensiz kesit kaybı ve cıvatalar var. | |
| 4 | Işık (HDRI, tutarlı gölge yönü) | `A_hook.png`, `A_drain.png` | `rural_winter_roadside` HDRI + güneş; tek gölge yönü. | |
| 5 | İlk kare: ne olduğu 1 sn'de anlaşılıyor mu | sheet t=0,00 | Tabliye karenin üstünde küçük kalıyor, alt %60'ı boş kar. Altyazı "This bridge fell" yardımcı oluyor. **Zayıf.** | |
| 6 | İlk 3 sn'de anlamlı hareket | sheet t=0–3 | Düşüş, çarpma (kare 32), toz, geri sarma, rögara iniş. | |
| 7 | Anlatım ↔ görüntü | aşağıdaki tablo | 5 ifadeden 4'ü karşılanıyor. "Rainwater was supposed to leave…" sırasında görüntüde akan su ya da yağmur yok. | |
| 8 | Tek dikkat noktası | sheet | S1 ve S3 net. t≈2,75 sn'de (kare 83–89) hızlı dönen kamera, bulanıklık ve kadrajı dolduran korkuluk var; odak kısa süre kayboluyor. | |
| 9 | Kadraj hatası (kamera nesne içinde, kesik özne) | `cam_clearance.json`, sheet | Kamera ile en yakın yüzey arası en az 1,20 m; içeride kalma testi 150 karede 0. Kare 83–89'da korkuluk kadrajı dolduruyor ama içinden geçmiyor. Claude bulgusu: **0 hata**. İnsan teyidi gerekli. | |
| 10 | Yazı taşması | sheet | Altyazı ortalı, MarginV 560 (y≈1360), yan boşluk 120 px. Taşma görülmedi: **0 hata**. | |
| 11 | Sahnede kamera dışı hareket | aşağıdaki tablo | S1 ve S2'de güçlü. S3'te (rögar) yalnız su yüzeyindeki dalgacık shader'ı oynuyor; yapraklar ve su akışı durağan. **Zayıf.** | |
| 12 | Hikâye devamlılığı | `STORYBOARD-v2.md` | Önce düşüş (flash-forward), sonra geri sarma, sonra neden (rögar). Geri sarma görsel olarak okunuyor. | |
| 13 | Rakiplerle yan yana | — | Pakette rakip karesi yok: **bilinmiyor**. İnceleyici yapar. | |

Toplam /52: **puanlanmadı** (insan). Geçme koşulu ≥40/52 ve 9–10. maddelerde 0 hata.

### Madde 7: kelime ↔ kare tablosu (altyazı zamanları `captions5.ass`)

| İfade | Zaman | Kareler | Görüntüde karşılığı |
|---|---|---|---|
| "This bridge fell" | 0,04–0,84 | 2–26 | Kirişler ve tabliye düşüyor. ✓ |
| "100 feet." | 0,84–1,85 | 26–56 | Kare 32'de dere tabanına çarpma, toz bulutu. ✓ Yükseklik ölçeği gösterilmiyor (cetvel veya karşılaştırma yok). |
| "It started with" | 2,01–2,68 | 61–81 | Geri sarma, köprü yerine dönüyor. ✓ |
| "a clogged drain." | 2,68–3,60 | 81–109 | Kamera rögara iniyor; kare 91'den itibaren yapraklarla tıkalı ızgara net. ✓ |
| "Rainwater was supposed to leave…" | 3,82–5,00 | 116–150 | Durağan su birikintisi. Akış ya da yağmur yok. ✗ |

### Çekim bazında hareket (kapı kuralı: piksel farkı tek başına kanıt değil)

| Çekim | Kamera hareketi | Nesne hareketi | Yeni bilgi |
|---|---|---|---|
| S1 (0–1,6 sn, kare 1–49) | Yavaş push-in, yüksek açı | Tabliye, kirişler ve otobüs 30,5 m düşüyor; ayaklar devriliyor; toz ve enkaz | Köprü çöktü, yükseklik büyük. |
| S2 (1,6–2,3 sn, kare 49–70) | Push-in sürüyor | Geri sarma: tabliye kalkıyor, toz geri çekiliyor | Bu bir geri dönüş; neden aranıyor. |
| S3 (2,3–5,0 sn, kare 70–150) | Crane (2,3–3,1 sn) + yakına itme (3,1–5,0 sn); DOF f/8 → f/4 | Yalnız su yüzeyi dalgacığı | Neden: yapraklarla tıkalı rögar, su göllenmiş. |

## Sonuç

- Katman 1: **FAIL** (5 sn önizleme olduğu için süre; kesme yok).
- Katman 2: puanlanmadı. Claude'un açıkça zayıf gördüğü maddeler:
  - 2: kutu otobüs.
  - 5: ilk kare kompozisyonu.
  - 7: son ifadede akış yok.
  - 11: S3'te hareket yok.
- **Yayın adayı değildir.** Sahip onayı yok. Onay kaydını yalnız sahip yazar.
