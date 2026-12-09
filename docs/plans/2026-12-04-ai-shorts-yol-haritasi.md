# Yapay zeka "What if" Shorts kanalları: analiz ve yol haritası

Tarih: 2026-12-04 · Durum: sahip onayı bekliyor

## Kaynak
- 13 küçük kanal (vidIQ outlier aramasından, 30 Kasım), son 50'şer video, YouTube Data API (yalnız okuma), run 47402528001, dal `claude/ai-shorts-study`.
- Uyarı: GitHub iş günlüğü bazı "1" rakamlarını gizledi. Abone, açılış tarihi, video sayısı, başlık ve süre okunabilir; video başına izlenme sayıları güvenilir değil, bu belgede kullanılmadı.

## Kanallar
| Kanal | Açılış | Abone | Toplam video | Not |
|---|---|---:|---:|---|
| Molli Kroni | Eki 2026 | 46.700 | 75 | ~2 ayda; "What If You..." kişisel, absürt |
| redmark. | Eki 2026 | 40.300 | 74 | "Can You Survive...", "7 Levels Of..." |
| Lunarzone Animates | Eki 2026 | 33.000 | 84 | kademeli: "weakest to strongest", başlıkta sonuç ipucu |
| space 385 | Nis 2025 | 63.400 | ~198 | gizem + ☠️ |
| Behind Scenes | Tem 2026 | ~27.100 | 20 | karışık |
| Space Journey | 2020 (yeniden kullanılmış) | 11.200 | 72 | her başlık "What If ...? 💀" |
| Ouranos | Eyl 2025 | 9.340 | 78 | merak sorusu |
| What If Calculated | Eki 2026 | 9.220 | ~153 | günde ~3 video |
| Atomic What If | Eyl 2026 | 8.350 | 36 | "for 5 seconds" |
| Almost Made It | Eyl 2026 | 6.250 | ~102 | simülasyon + dev rakam |
| Stellar Collision | May 2024 | 5.840 | ~148 | Universe Sandbox |
| Yodhar | May 2026 | 3.860 | 35 | Telugu, karışık |
| FACTODS | Tem 2026 | 2.630 | 42 | karışık |

## Bulgular
1. **Yeni ve tek formata adanmış kanallar.** En hızlı büyüyen dördü (Molli Kroni, redmark., Lunarzone, What If Calculated) Eylül–Ekim 2026'da açılmış; 2–3 ayda 9–47 bin abone.
2. **Yüksek sıklık.** Günde 1–3 video (75–153 video / 2–2,5 ay).
3. **Süre bizden uzun.** Medyan 48 sn (çeyrekler 29–60 sn). Bizim Ay videosu 21 sn idi. "15–20 sn" varsayımım yanlıştı.
4. **Başlık kalıbı.** %51 "What if", %61 soru işareti, %35 emoji, %21 "you/your". Medyan 46 karakter.
5. **Konu kalıbı.**
   - Kişisel: "What if YOU...", "your city", "every human".
   - Kademe/sıralama: "every disaster, weakest to strongest", "7 Levels Of".
   - Süre kancası: "for 5 seconds".
   - Hayatta kalma: "Can you survive...".
6. **Görsel.** Çoğu animasyon ya da 3D simülasyon (başlıklarda "universesandbox" 44, "animation" 36 kez).
7. **Merak ve soru (sahibin önerisi).** Lunarzone sonucu başlıkta ipucu olarak veriyor ("Nights 1,100x brighter..."). "Can you survive" kalıbı izleyiciyi sonuna kadar tutup yorum yaptırıyor.

## Bilinmeyenler
- Video başına izlenme dağılımı (günlük maskesi). 19 Aralık'ta vidIQ kredisiyle ya da snapshot dala kaydedilince okunur. Kayıt, ana dalda bozuk bir test yüzünden engelli: `tests/js/ib-premium.test.js` IB-OTH-020 artık yayınlandı.
- Seslendirme kullanıp kullanmadıkları (altyazı dökümü okunmadı).

## Yol haritası (öneri)
**Adım 0 (sahip, bedava):** Yeni, yalnızca bu formata adanmış bir kanal açılır; IB değil. YouTube OAuth bağlanır.

**Adım 1 (1–2 oturum):** Format otomasyonu.
- 35–50 sn.
- İlk kare en dramatik an.
- 6–10 kademeli sahne, ekranda dev rakamlar.
- Sonda soru: "Hangi seviyede hayatta kalırdın? 👇".
- Başlık "What If You/Every...?" + emoji.
- Yapay zeka görselleri hafif hareketli, müzik.
- Rakamlar gerçek fizikten.

**Adım 2 (30 gün):** Günde 1–2 video, tamamı otomatik.
- Maliyet: görseller video başına ~0,3–1,5 $ (tahmin, fiyat doğrulanmadı), ayda ~10–90 $.

**Karar (30. gün):** 1.000+ abone ve en az 3 video 100 bin+ → devam. Altı → dur.
