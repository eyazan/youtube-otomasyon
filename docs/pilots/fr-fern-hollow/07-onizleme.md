# Önizleme v2 (6 Ara, sahibin revizyon talimatıyla)

**Dosya:** `preview/fern-hollow-preview-v2.mp4` (1920×1080, 30 fps, **41,8 sn**, 4,4 MB, −14,8 LUFS).
**Üretim:** `node docs/pilots/fr-fern-hollow/preview/build-preview-v2.js <çalışma klasörü>`. Araçlar: NTSB PDF'i (kamu malı) + `pdfimages`, repodaki ücretsiz Edge sesi (`en-US-AndrewNeural` +6%), Playwright, ffmpeg. Nakit: 0 TL. `lib/` değişmedi.
**Başlık:** A — "How Clogged Drains Helped Bring Down a Bridge" (sahibin 6 Ara talimatı; onay kaydı değildir).
v1 (42 sn, fotoğrafla açılan) `fr-fern-hollow-v1.zip` içinde ve `preview/build-preview.js` ile yeniden üretilebilir.

## Akış (ölçülen ses zamanlarıyla)

| Zaman | Anlatım | Görüntü | Kaynak rozeti |
|---|---|---|---|
| **0:00–0:02,7** | "How does a clogged drain help bring down a bridge?" | **Soru + özgün yan kesit şeması birlikte:** tıkalı drenaj (✕), deck üstünde biriken su, bacak boyunca akış, dipte su ve yaprak | `ILLUSTRATION · not to scale` |
| 0:02,7–0:06,4 | Suyun tasarlanan yolu: drenaj ve boru, çelikten uzağa [C09] | Aynı şema, yeşil kesikli "designed path" | p. xi |
| 0:06,4–0:12,1 | Drenajlar tıkandı; su deck'ten sızdı, bacaktan aktı, dipte birikti [C10, C12] | ①–④ adımları sırayla eklenir | p. 79, p. 75 |
| 0:12,1–0:17,0 | **Neden önemli:** bu çelik kurudukça koruyucu pas tabakası yapar [C15] | İki panel: "Wet → dry → wet" (koruyucu tabaka) | p. 59 |
| 0:17,0–0:20,6 | Hep ıslak çelik bu tabakayı yapamaz, metal kaybeder [C16, C17] | "Always wet: leaves, dirt, road salt" paneli, ince çelik | p. 59 · 79 |
| 0:20,6–0:25,3 | Çöküşten sonra bir bacağın tie plate'inin büyük kısmında kalınlığın ~1/8'i kalmıştı [C22, doğrulandı] | Ölçekli çubuklar (%100 → %12,5) + bacak dibi yakın görünüş | p. 74 |
| 0:25,3–0:33,0 | **Drenaj tek neden değil:** NTSB'nin probable cause'u, şehrin tekrarlanan bakım/onarım önerilerine uymaması [C32] | Zincir: drains ("where it starts") → water → corrosion → tie plate; probable cause alıntısı; katkıda bulunan 4 etken | p. xviii, p. 103 |
| 0:33,0–0:37,3 | Fern Hollow Bridge, Pittsburgh, Ocak 2022 | NTSB Şekil 1, yavaş yakınlaşma; işaret yok | `Photo: NTSB, figure 1` |
| 0:37,3–0:41,8 | Tam zincir, sayfa numaralarıyla | 4 adımlı yol haritası | `ILLUSTRATION` |

**Talimat kontrolü**
- İlk 5 saniyede soru ve suyun yanlış yere aktığını gösteren özgün şema birlikte: **evet** (0. kareden itibaren).
- İlk 25 saniyede suyun çeliğe nasıl ulaştığı ve neden önemli olduğu görsel olarak anlatıldı: **evet** (12,1 sn'de ulaşma yolu, 20,6 sn'de "neden önemli" bitiyor).
- Yaralı kartı çıkarıldı; açılış mekanizmayla başlıyor: **evet**.
- Drenaj tek neden gibi sunulmuyor: 25,3 sn'de "only the start" + probable cause alıntısı + katkıda bulunan 4 etken.

## Doğrulamalar
- **C22: eski hâli doğrulanmadı, çıkarıldı.** "Yarım inçlik çelik sekizde bir inçe düştü" ifadesi, s. 52'deki renk haritasının *lejant açıklamasıydı* (sarının ne anlama geldiğini anlatıyor), bir bulgu değildi. Yerine doğrudan bulgu kondu: s. 74 / PDF 94, "much of the southwest leg (B1R) transverse tie plate was corroded such that only about 12.5% of its thickness remained". Tasarım kalınlığı 0,75 in.: şekil 35 başlığı, s. 58 / PDF 78. Anlatım metni (02) de buna göre düzeltildi.
- **Beşinci araç işareti: doğrulanmadı, çıkarıldı.** Rapor aracın "drove off the east bridge abutment … came to rest on its roof" olduğunu yazıyor (s. 2 / PDF 22), ama Şekil 1'in başlığı ("West-looking view of collapsed Fern Hollow Bridge") fotoğraftaki araçları tanımlamıyor. Fotoğraftaki ters araç o olabilir ama raporla eşleştirilemiyor. Otobüs işareti de kaldırıldı; fotoğrafta hiçbir işaret yok.

## Bilinen eksikler
- Süre 41,8 sn (45 değil). Doldurmak için cümle eklenmedi.
- Müzik yok (kaynak seçilmedi).
- Şemalar durağan katmanlar; su akışı animasyonu yok, adım adım ekleniyor. Tam videoda akış animasyonu yapılabilir.
- "② water seeps through the deck" damlaları bacağın arkasında kalıyor; tam videoda deck'teki sızma noktası belirginleştirilmeli.
- Ana anlatım metninin (02) açılışı hâlâ v1 sırasında (tarih → soru → sabah). Önizleme sırası onaylanırsa 02'nin 0. bölümü buna göre yeniden yazılır.
