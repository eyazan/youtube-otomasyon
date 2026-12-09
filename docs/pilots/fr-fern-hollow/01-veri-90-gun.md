# Failure Reconstructed — son 90 günün verisi (7 Eylül – 4/6 Aralık 2026)

Kaynak: repodaki `origin/main` dalı, 6 Aralık 2026 13:09 UTC kopyası.
- `analytics/warehouse/*` — Analytics API, günlük; son yüklenen gün 4 Aralık.
- `analytics/<videoId>/{1d,3d,7d,14d,30d}.json` — video başına ölçüm noktaları.
- `analytics/<videoId>/studio-manual.json` — 15 video için Studio'dan elle alınmış veri.
- `analytics/kanal/2026-12-06.json` — Data API kanal sayıları.

Bu dosya yalnızca okundu. Hiçbir ayar değiştirilmedi.

## 1. Üç ayrı "izlenme" sayısı — birbirine karıştırılmamalı

| Ölçü | Ne sayar | FR değeri | Kaynak |
|---|---|---:|---|
| **Ham Shorts oynatma** ("views") | Mart 2025'ten beri Shorts'ta her başlatma ve tekrar oynatma | 90 günde **26.267** (günlük toplam, 7 Eyl – 4 Ara). Kanalın tüm zamanlar toplamı 26.172 (Data API, 6 Ara) | warehouse `channel_daily`, `kanal/2026-12-06.json` |
| **Engaged views** | İlk saniyelerden sonra izlenmeye devam edilen oynatmalar | 49 videonun en son ölçüm noktalarının toplamı: **10.245**. Bu, 90 günlük ham toplamın (26.267) **≈ %39**'u. İki sayı farklı kaynaklardan ve farklı pencerelerden geliyor, bu yüzden bu oran yalnızca yaklaşık bir değer | video `*.json` → `engagedViews` |
| **YPP'ye sayılan Shorts izlenmesi** (son 90 gün, eşik 10 milyon) | YouTube, YPP uygunluğunda engaged views kullandığını duyurdu (Mart 2025) | **bilinmiyor**. Tahmini üst sınır ≈ 10.245. Kesin sayı yalnızca Studio > Kazanç > uygunluk ekranında görülür | — |
| **YPP'ye sayılan uzun video izlenme saati** (son 12 ay, eşik 4.000) | Yalnızca herkese açık uzun videolar; Shorts izlenme süresi sayılmaz | **0 saat**. Kanalda uzun video yok (`channel_type_daily`: yalnızca `shorts`). Bu ölçülmüş bir sıfır, eksik veri değil | warehouse `channel_type_daily` |

Uyarılar:
- **Oran tanımı — "engaged / ham oranı, aynı ölçüm noktası":** 10.245 engaged ÷ **25.319** = **%40,5**. Payda 25.319, aynı 49 videonun aynı ölçüm noktalarındaki (en geç 30. gün) ham oynatma (`views`) toplamı. Pay ve payda aynı pencereden geldiği için kıyaslarda bu oran kullanılır. Video başına oranların ortalaması %37,1, medyanı %39,1.
- **Engaged toplamı tam değil.** Her video için yayından sonraki en fazla 30 günü kapsıyor. Dağılım: 39 videoda 30 gün, 7'sinde 14 gün, 1'inde 7 gün, 2'sinde 3 gün. 30. günden sonraki engaged views dahil değil.
- **Warehouse'ta engaged views tutulmuyor.** Günlük tabloda yalnızca ham oynatma var.
- Abone: 40 kazanıldı, 7 kaybedildi, **net +33**. Toplam 33 abone (YPP eşiği 1.000).
- Paylaşım 9, beğeni 461, yorum 15.
- İzlenme süresi 4.059 dakika ≈ 67,7 saat. Tamamı Shorts, YPP saatine sayılmıyor.

## 2. Gidişat (ham oynatma, aylık)

| Ay | Ham oynatma | Not |
|---|---:|---|
| Eylül 2026 (22–30) | 9.314 | ilk 9 gün |
| Ekim 2026 | 12.203 | |
| Kasım 2026 | 4.547 | Ekim'in %37'si |
| Aralık 1–4 | 203 | |

- Son 30 günün ham oynatması: 3.621 (`video_daily`, 5 Kasım sonrası).
- **Kanal büyümüyor, sönüyor.** Yeni Shorts'lar ilk haftadan sonra neredeyse hiç izlenmiyor.

## 3. Trafik kaynağı (90 gün, ham oynatma)

| Kaynak | Oynatma | Pay |
|---|---:|---:|
| Shorts akışı | 20.890 | %79,5 |
| YouTube arama | 4.897 | %18,6 |
| Diğer sayfalar | 258 | %1,0 |
| Kanal sayfası | 106 | %0,4 |
| Aboneler, bildirim, harici, ilgili video | 59 | %0,2 |

Aramadan gelen %18,6 dikkat çekici. Bazı videolarda arama Shorts akışını geçiyor:
- Deepwater Horizon: 540 aramadan, 91 Shorts'tan
- Daniel J. Morrell: 44 aramadan, 2 Shorts'tan
- United 232: 225 aramadan, 208 Shorts'tan

**Uzun video için en güçlü kanıt bu:** insanlar bu olayları **adıyla arıyor**. Uzun videolar aramada Shorts'tan daha uzun süre bulunabilir. Bu bir varsayım, test edilmedi.

## 4. Fern Hollow'un mevcut Short'u (aynı konu)

- **Video:** `FjZmNkYO3RU` "The Rusted Legs Under a Pittsburgh Bridge", 29 Kasım.
- **3. gün:** 952 ham oynatma, **77 engaged view (%8)**. Kanalın engaged / ham oranı (aynı ölçüm noktası, toplamlar üzerinden) %40,5; video medyanı %39,1. Ortalama izleme %34.
- **Anlamı:** konu tanınmadığı için akışta hızla kaydırılmış. Kaydırma oranı Studio'da var, burada **bilinmiyor**.
- **Konu talebi düşük.** "Fern Hollow Bridge" Wikipedia sayfası ayda ~1.385 kez okunuyor (`config/wiki-popularity.json`). Karşılaştırma:
  - Hyatt Regency 28.610
  - Tacoma Narrows 14.769
  - I-35W 8.662

  Pilot konusunun **arama talebi zayıf**. Bunu ölçüm planında bir risk olarak hesaba kattım (05 numaralı dosya).

## 5. Bilinmeyenler (sıfır sayılmadı)

| Veri | Durum | Nereden gelir |
|---|---|---|
| Gösterim (impressions) ve tıklama oranı | 15 Short için 7 Ekim tarihli elle alınmış Studio verisi var. **Diğer 34 video ve 7 Ekim sonrası bilinmiyor.** API vermiyor | Studio → Analytics → Advanced mode → dışa aktarım |
| Shorts "izlemeyi seçenler" / "kaydırıp geçenler" oranı | **bilinmiyor**. API vermiyor; engaged/ham oranı yalnızca yaklaşık bir gösterge | Studio → video → Analytics → Engagement |
| YPP'ye sayılan Shorts izlenmesi (90 gün) | **bilinmiyor** | Studio → Earn sekmesi |
| Video başına üretim saati | **bilinmiyor**, kayıt tutulmamış | 05 numaralı dosyadaki tablo bundan sonra kaydedecek |
| Video başına nakit gider | **bilinmiyor**, kayıt yok. FR'nin ücretli LLM bütçesi kapalı (`llm-budget.json`: `paidEnabled: false`). Bu LLM için ücretli çağrı yapılmadığını gösterir; diğer olası giderleri (görsel, ses, barındırma) göstermez. Bu yüzden 0 yazılmadı | 05 numaralı dosyadaki tablo |
| Gelir | 0 değil, **uygulanamaz**: kanal YPP'de değil | — |
