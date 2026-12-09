# Ölçüm planı — 7. ve 28. gün

**Genel kural:** Bir sayı Studio'da görülemiyorsa veya henüz girilmediyse hücreye **"bilinmiyor"** yazılır, 0 yazılmaz.

**Sayıların kaynağı**
- API'den gelenler: izlenme, izlenme süresi, abone, kitlenin videoda kalma eğrisi. Bunlar repodaki analytics akışıyla otomatik toplanabilir.
- **Yalnızca Studio'da görülenler:** gösterim, tıklama oranı (CTR), Shorts'ta "izlemeyi seçenler / kaydırıp geçenler" oranı, Short'tan uzun videoya giden trafik. Bunları sahip elle girer.

**Karşılaştırma tabanı yok.**
- Kanalda uzun video olmadığı için kanal içi bir taban da yok. Aşağıdaki eşikler bizim önceden koyduğumuz karar kurallarıdır, sektör ortalaması değildir.
- İlk 3 uzun videodan sonra eşikler kanalın kendi medyanına göre yeniden ayarlanır.

## 1. Uzun video

| Ölçü | Nerede | 7. gün | 28. gün |
|---|---|---|---|
| Gösterim | Studio → Reach | bilinmiyor | bilinmiyor |
| Gösterim tıklama oranı (CTR) | Studio → Reach | bilinmiyor | bilinmiyor |
| 30. saniyede hâlâ izleyenlerin oranı | Studio → Engagement → Key moments / kitlenin videoda kalma eğrisi. API'de de var (`audienceWatchRatio`, 30 sn noktası) | bilinmiyor | bilinmiyor |
| Ortalama izleme süresi / yüzdesi | Studio veya API | bilinmiyor | bilinmiyor |
| İzlenme saati | Studio veya API (`estimatedMinutesWatched` / 60) | bilinmiyor | bilinmiyor |
| Kazanılan / kaybedilen abone | Studio veya API | bilinmiyor | bilinmiyor |
| Trafik kaynakları (arama / önerilen / Shorts / dış) | Studio veya API | bilinmiyor | bilinmiyor |
| Kalma eğrisinde en büyük düşüşün olduğu dakika | Studio | bilinmiyor | bilinmiyor |

## 2. Bağlı Shorts (her biri ayrı satır)

| Ölçü | Nerede | Short 1, 7. gün | Short 1, 28. gün | Short 2, 7. gün | Short 2, 28. gün |
|---|---|---|---|---|---|
| Ham oynatma | API (`views`) | bilinmiyor | bilinmiyor | bilinmiyor | bilinmiyor |
| Engaged views | API (`engagedViews`) | bilinmiyor | bilinmiyor | bilinmiyor | bilinmiyor |
| İzlemeyi seçenler (%) | **yalnız Studio** → Engagement → "Viewed vs swiped away" | bilinmiyor | bilinmiyor | bilinmiyor | bilinmiyor |
| Uzun videoya giden trafik | **yalnız Studio** → uzun video → Traffic source → bu Short'tan gelen izlenmeler | bilinmiyor | bilinmiyor | bilinmiyor | bilinmiyor |
| Abone | API | bilinmiyor | bilinmiyor | bilinmiyor | bilinmiyor |

Karşılaştırma tabanı: FR Shorts'larının **engaged / ham oranı, aynı ölçüm noktası** = 10.245 ÷ 25.319 = **%40,5** (49 video, en geç 30. gün; 01). Video medyanı %39,1. 90 günlük ham toplama (26.267) bölünürse ≈ %39 çıkar; pencereler farklı olduğu için kıyasta o kullanılmaz. Not: bu oran Studio'daki "izlemeyi seçenler" yüzdesiyle aynı şey değildir.

## 3. Video başına harcanan zaman ve para

| Kalem | Kim | Saat | Nakit (TL) | Not |
|---|---|---|---|---|
| NTSB raporunu okuma, iddia–sayfa eşleştirme | Claude (bu oturum) | bilinmiyor (insan saati değil) | 0 (ücretli çağrı yok) | Claude aboneliğinin videoya düşen payı **bilinmiyor** |
| Anlatım metni, sahne planı, başlık, Short metinleri | Claude | bilinmiyor | 0 | |
| Önizleme v1 (42 sn) ve v2 (41,8 sn): şema katmanları, ücretsiz Edge ses, ffmpeg | Claude | bilinmiyor | 0 | 6 Ara üretildi |
| Sahibin inceleme ve onay süresi | Sahip | **sahip girecek** | — | |
| **Tam taslak** (anlatım, 47 kare şema/kart, damla animasyonu, altyazı, A kapağı, kaynak listesi) | Claude | **≈ 0,4 saat** duvar saati (6 Ara 16:08:35Z → 16:32Z; insan saati değil). Bunun ≈ 15 dakikası 3 render koşusu (6,6 + 4,2 + 4,2 dk) | **0** (ücretli çağrı yok; Edge sesi ücretsiz) | Claude aboneliğinin videoya düşen payı ve önceki oturumların süresi **bilinmiyor** |
| **Revizyon r2** (3 sahne düzeltmesi, altyazı yeniden zamanlama, 1× kontrol) | Claude | **≈ 0,5 saat** duvar saati (6 Ara 17:27Z → ~17:55Z; insan saati değil) | **0** | Ses yeniden üretilmedi, önbellekteki Edge kaydı kullanıldı |
| Müzik | — | — | 0 (kullanılmadı) | Taslakta müzik yok; yayın için kaynak seçilmedi |
| Yükleme, açıklama, kapak, Short bağlantıları | Sahip | **sahip girecek** | 0 | |
| **Toplam** | | **bilinmiyor** | **0 TL ödendi (6 Ara itibarıyla)**, sonrası bilinmiyor | |

Yeni bir harcama olursa bu tabloya tarih ve fatura satırıyla eklenir. Fatura yoksa "tahmin" diye işaretlenir.

## 4. Karar kuralları (önceden konuldu, sonuçtan sonra değiştirilmez)

**Ön şart:** Uzun video için gösterim sayısı en az **1.000** olmadan hiçbir başlık/kapak kararı verilmez. CTR küçük örneklemde gürültülüdür.

| Durum (7. veya 28. gün) | Teşhis | Ne değişir |
|---|---|---|
| CTR < %2,5 **ve** 30. saniyede kalanlar ≥ %60 | Tıklayan izliyor; insanlar tıklamıyor | **Başlık/kapak değişir.** Taslak 2'ye geçilir (04). Anlatım dokunulmaz |
| CTR ≥ %2,5 **ve** 30. saniyede kalanlar < %50 | Tıklıyorlar ama giriş vaadi karşılamıyor | **Anlatımın girişi değişir:** ilk 30 saniye, soru kartı, ilk şema. Başlık dokunulmaz |
| İlk 30 sn iyi (≥ %60) ama eğride tek bir yerde ≥ 15 puanlık düşüş var | O bölüm sıkıyor veya kafa karıştırıyor | **O bölümün anlatımı** bir sonraki videoda kısaltılır veya değiştirilir. Bu videoda düzenleme yapılmaz |
| CTR < %2,5 **ve** 30. saniyede kalanlar < %50 | Hem paket hem içerik zayıf | Önce başlık/kapak değişir, 28. günde tekrar bakılır |
| **28. gün:** gösterim < 1.000 | **Karar için dağıtım verisi yetersiz.** Bu, formatın başarısız olduğu anlamına gelmez; CTR ve kalma oranı bu örneklemde güvenilir değil. Olası sebep: konu talebi düşük (Fern Hollow Wikipedia ~1.385/ay) | Format hakkında karar verilmez. **Yeni üretime ara**; ikinci pilotun konusu daha yüksek talep verisiyle seçilir, format yeniden test edilir |
| **28. gün:** başlık/kapak değişikliğinden sonra da CTR < %2,5 **ve** 30. saniyede kalanlar < %50 | Format bu kanalda tutmuyor | **Yeni üretime ara.** Sahiple formatı yeniden konuşuruz |
| Bağlı Shorts: izlemeyi seçenler < %50 **ve** uzun videoya trafik ≈ 0 | Shorts köprü işi görmüyor | Bir sonraki pilotta Short yapılmaz veya girişi değiştirilir |
| Video başına sahip zamanı > 3 saat | Sürdürülebilir değil | Üretim adımları sadeleşmeden ikinci pilota geçilmez |

**Ölçekleme kuralı:**
- Tek bir videonun iyi sonucuna bakarak ölçekleme önerilmez.
- Ölçeklemeyi konuşmak için şart: **en az 3 uzun video** 28 günlük ölçümü tamamlamış olacak, en az **2'si** hem CTR ≥ %2,5 hem 30. saniyede kalanlar ≥ %60 şartını sağlayacak.
- Bu şart sağlanmadan ölçekleme gündeme gelmez.

## 5. Takvim (yayın tarihi = G)

- **G+7:** API sayıları otomatik toplanır. Sahip Studio'dan şunları girer: gösterim, CTR, Shorts'ta izlemeyi seçenler, Short'tan uzun videoya trafik.
- **G+28:** Aynı ölçümler tekrarlanır ve karar tablosuna bakılır.
- Elle girilen değerlerin yeri: `analytics/<videoId>/studio-manual.json`. Bu dosya FR'de zaten kullanılıyor (01).
