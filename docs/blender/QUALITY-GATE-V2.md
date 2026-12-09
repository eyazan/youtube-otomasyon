# Kalite kapısı v2 (QUALITY-GATE-V2)

Sahip kararı, 8 Ara 2026.

**Ders:** v1, teknik QC'den 10/10 geçti ama bağımsız değerlendirmede 40/100 aldı. Teknik PASS hiçbir zaman yayın onayı değildir.

## Katman 1: Teknik (otomatik, mevcut `core/blender/qc.py` korunur)

Kontroller:
- Çözünürlük **doğal** 1080x1920 (büyütme yok; yeni kontrol: render çözünürlüğü = çıktı çözünürlüğü)
- 30 fps, H.264/AAC
- Süre
- A/V uyumu
- Siyah veya donmuş kare
- −14 LUFS ±2, true peak ≤ −0,5
- Sahne kesmesi

Herhangi bir FAIL olursa durulur.

## Katman 2: Görsel (insan; her madde 0–4 puan + kanıt karesi zorunlu)

| # | Kontrol | Kanıt | Geçme koşulu |
|---|---|---|---|
| 1 | Profesyonel gerçekçilik ya da bilinçli stilizasyon | 3 kare | ≥3 |
| 2 | Model kalitesi: kutu araç yok, ölçek doğru | yakın plan | ≥3 |
| 3 | Materyal kalitesi: PBR katmanları var, pas yapısal | makro kare | ≥3 |
| 4 | Işık: HDRI veya bilinçli stüdyo ışığı, gölge yönü tutarlı | 2 kare | ≥3 |
| 5 | İlk kare kompozisyonu: ne olduğu 1 saniyede anlaşılıyor mu? | kare 1 | ≥3 |
| 6 | İlk 3 sn'de **anlamlı** hareket | 0,25 sn sheet | ≥3 |
| 7 | Anlatım ↔ görüntü uyumu: her anahtar kelimede karşılık var mı? | kelime/kare tablosu | ≥3 |
| 8 | Görsel odak: her çekimde tek bir dikkat noktası | sheet | ≥3 |
| 9 | Kadraj hatası: nesne içinde kamera, kesilmiş özne | tüm sheet'ler | 0 hata |
| 10 | Yazı taşması: güvenli alan dışında metin | tüm sheet'ler | 0 hata |
| 11 | Sahne içi hareket: kamera dışında hareket eden nesne var mı? | çekim listesi | her çekimde ≥1 |
| 12 | Hikâye devamlılığı: zaman/mekân sıçramaları anlaşılır mı? | storyboard | ≥3 |
| 13 | Final kalitesi: rakip kanallarla yan yana konduğunda | 3 kare yan yana | ≥3 |

**Kural:** Toplam en az 40/52 olmalı ve 9 ile 10 numaralı maddelerde sıfır hata olmalı. Aksi halde yayın kuyruğuna girmez.

## Hareketi ayrı ölç

Piksel farkı tek başına kanıt değildir. Kare farkı ölçümü kamera sarsıntısıyla yükselebilir. Her çekim için üç ayrı satır yazılır:
- **Kamera hareketi:** var/yok, tür (push, crane, pan).
- **Nesne hareketi:** hangi nesne, ne yaptı.
- **Yeni bilgi:** izleyici bu çekimde ne öğrendi.

## Onay zinciri

1. Teknik PASS + görsel ≥40/52.
2. Sahibin manuel izlemesi.
3. Yayın onayı (yalnız sahip yazar).
4. Kod veya Claude onay kaydı yazmaz.

**LLM puanı** hiçbir aşamada geçme ölçütü değildir. Yalnız inceleme notu olarak kullanılabilir.
