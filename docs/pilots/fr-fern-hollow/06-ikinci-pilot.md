# İkinci pilot: farklı mekanizma, resmi raporlu üç vaka

**Seçim ölçütleri**
1. Resmi bir soruşturma raporu var ve bu oturumda erişilebiliyor.
2. Mekanizma Fern Hollow'dan farklı. Fern Hollow'un mekanizması: bakım yapılmaması → korozyon.
3. 6–8 dakikalık anlatıma yetecek derinlik var, ama şişirmeye gerek yok. FR'nin daha önceki uzun video denemeleri "INSUFFICIENT_DEPTH" yüzünden bloklanmıştı (`state/longform/lane.json`).
4. Sade şemalarla anlatılabiliyor.
5. Arama talebi var: Wikipedia aylık okunma, `config/wiki-popularity.json`.

| Vaka | Resmi rapor | Mekanizma | Wikipedia / ay | FR'deki Short | Rapor bu oturumda doğrulandı mı |
|---|---|---|---:|---|---|
| **I-35W Mississippi River Bridge (2007)** | NTSB **HAR-08/03** (178 sayfa) | **Tasarım hatası:** düğüm plakaları (gusset) gereken kalınlığın yarısı. Bu hatanın üstüne yıllar içinde eklenen ağırlık ve kaza günündeki inşaat yükü bindi | 8.662 | `8eb8nuVkMrE` "The Undersized Steel Plate That Dropped a Freeway", 331 ham oynatma, %39 engaged | **Evet.** PDF indirildi; probable cause s. 152 / PDF 168 |
| **Hyatt Regency yürüme yolları (1981)** | NBS (bugünkü NIST) soruşturma raporu, *Building Science Series 143* (1982) | **Bağlantı detayının değiştirilmesi:** tek uzun askı çubuğu iki kısa çubuğa bölündü, somun–kiriş bağlantısındaki yük iki katına çıktı | 28.610 | `gC62R2vVYcs` "Hyatt Regency: What Failed First", 14 ham oynatma | **Hayır.** nist.gov bu oturumun ağ izninde yok; sayfa eşleştirmesi yapılamadı |
| **Silver Bridge (1967)** | NTSB **HAR-71/01** (202 sayfa, taranmış) | **Tek bir göz çubuğunda (eyebar) çatlak:** gerilmeli korozyon ve korozyon yorulması; yedeksiz zincir sistemi | 10.894 | yok | **Kısmen.** PDF indirildi ama taranmış görüntü, metin çıkmadı (OCR gerekir). Probable cause, NTSB'nin I-35W raporunda özetleniyor (s. 161 / PDF 177) |

## Öneri: I-35W

1. **Kaynak doğrulandı.** Raporun tam metni elimizde, sayfa eşleştirmesi Fern Hollow'daki gibi hemen yapılabilir. Probable cause (s. 152 / PDF 168):
   > "inadequate load capacity, due to a design error … of the gusset plates at the U10 nodes, which failed under a combination of (1) substantial increases in the weight of the bridge … and (2) the traffic and concentrated construction loads…"

   Plakaların "approximately 1 inch thick—twice their specified 0.5 inch thickness" olması gerektiği s. 128 / PDF 144'te.
2. **Mekanizma gerçekten farklı.** Fern Hollow'da sorun bakım ve korozyondu. I-35W'de hata **ilk günden çizimdeydi**. Rapor korozyonu ayrı başlıkta inceliyor (s. 145 içindekiler). Seri iki farklı sınıfı anlatmış olur: *kötü bakım* ve *kötü hesap*.
3. **İki video birbirine bağlanır, aynı şeyi tekrar etmez.** Fern Hollow'daki asfalt ağırlığı hesap hatası (C30) ile I-35W'deki "yıllar içinde artan ağırlık" aynı soruya çıkıyor: köprü ne kadar yük taşıdığını biliyor muydu? Uç ekran ve "Related video" ile izleyici bir videodan diğerine yönlendirilebilir.
4. **Derinlik yeterli.** 178 sayfa; tasarım, inceleme, yük hesabı ve kaza günü ayrı bölümlerde. "INSUFFICIENT_DEPTH" riski düşük.
5. **Talep orta düzeyde ama var.** Wikipedia okunması Fern Hollow'un ~6 katı. Kanalda bu konunun Short'u var; onu "Related video" ile uzun videoya bağlarız.

**Neden Hyatt değil:**
- Talep en yüksek olan o.
- Ama raporu bu oturumda açamadım; sayfa eşleştirmesi olmadan önerirsem aynı titizliği gösteremem.
- Ayrıca 114 kişinin öldüğü bir olay (genel bilgi, rapordan doğrulanmadı). Anlatım tonu daha dikkatli kurulmalı.

Fern Hollow ölçümünde başlık/kapak sorunu çıkarsa (gösterim yeterli ama CTR düşük), Hyatt'ın yüksek talebi onu öne çıkarabilir. Bunun için nist.gov'un ağ iznine eklenmesi gerekir.

**Neden Silver Bridge değil:** Mekanizmada yine korozyon var (gerilmeli korozyon). Fern Hollow'a fazla yakın. Ayrıca raporun taranmış olması sayfa eşleştirmesini yavaşlatır.

**Not:** İkinci pilota ancak Fern Hollow'un 28. gün ölçümü yeni üretime ara verilmesini gerektirmiyorsa başlanır (05, karar kuralları).
