# İlk 3 saniye: 0,25 sn aralıklı kare analizi

Bu klasörde:
- 13 tek kare, 1080x1920: `t0.00s.jpg` … `t3.00s.jpg`
- Zaman damgalı iki contact sheet: `sheet_0.00-2.75s.jpg` (12 kare) ve `sheet_3.00s.jpg`

Kareler nihai MP4'ten alındı. Kare indeksi = round(t × 30).

## Hareket ölçümü (nesnel)

Yöntem: ffmpeg `tblend=difference` + `signalstats` YAVG, yani ardışık iki kare arasındaki ortalama parlaklık farkı (0–255). Altyazılar sonucu etkilemesin diye yalnız üst yarı (1080x540) ölçüldü.

| Aralık (sn) | Ortalama fark | En yüksek |
|---|---|---|
| 0.00–0.25 | 0.02 | 0.03 |
| 0.25–0.50 | 0.04 | 0.05 |
| 0.50–0.75 | 0.09 | 0.19 |
| 0.75–1.00 | 0.10 | 0.14 |
| 1.00–1.25 | 0.07 | 0.15 |
| 1.25–1.50 | 0.06 | 0.10 |
| 1.50–1.75 | 0.07 | 0.08 |
| 1.75–2.00 | 0.08 | 0.09 |
| 2.00–2.25 | 0.10 | 0.11 |
| 2.25–2.50 | 0.13 | 0.15 |
| 2.50–2.75 | 0.17 | 0.19 |
| 2.75–3.00 | 0.23 | 0.26 |

Karşılaştırma için, aynı ölçüm 3,5 sn'deki kesmeden sonra:
- 3,50–4,00: 5,05
- 4,0–6,0: 2,1–3,4

## Kare kare gözlem

Karşılaştırma ölçütü: aynı çekimdeki en hareketsiz kare.

| t (sn) | Görüntü | Altyazı | Ses |
|---|---|---|---|
| 0.00 | Köprü altından alçak açı. Tabliye sağ üstten sola çapraz uzanıyor. Önde çam ve çıplak ağaç, karlı yamaç. | yok (ilk kart 0,25'te geliyor) | rüzgâr fonu |
| 0.25 | 0.00 ile neredeyse aynı | "This bridge fell 100" | seslendirme başladı |
| 0.50 | aynı | aynı; "fell" 0,59'da vurgulanıyor | — |
| 0.75 | aynı. Hafif sarsıntı var, gözle zor seçiliyor. | "fell" sarı | 0,59: thud + gıcırtı |
| 1.00–2.00 | Tabliye çok yavaş iniyor (2,0'da −1,9 m). Bu açıda fark edilmiyor. | 1,0–2,0 arası tek kelime: "feet." | — |
| 2.25–2.50 | aynı | "It started with a" | — |
| 2.75–3.00 | Tabliye biraz daha aşağıda (−3 m civarı); hâlâ durağan bir görünüm | "clogged drain." | — |

## Bulgular

1. **İlk 3 saniyede kayda değer hareket yok.** Ortalama fark 0,02–0,23; kesmeden sonraki çekimlerde 2–5, yani 10–200 kat daha fazla. Kaydırma kararı genelde ilk 1–2 saniyede verildiği için bu en kritik zayıflık.
2. **Söylenen ile gösterilen örtüşmüyor.** Ses "This bridge fell 100 feet" diyor ama görüntüde düşüş yok; düşüş 23,6. sn'de. Tabliyedeki 4,5 m'lik esneme bu geniş ve alçak açıdan algılanmıyor.
3. **Açılış karesinde odak noktası yok.** İzleyiciye neye bakacağını söyleyen bir kırmızı/turuncu vurgu, yakın plan ya da ölçek nesnesi (insan, araç) yok. Araçlar tabliyenin üstünde ve bu açıdan görünmüyor.
4. **1,0–2,0 sn arasında ekranda tek kelime var ("feet.").** Altyazı ritmi doğru ama görüntü bu boşluğu doldurmuyor.
5. **Teknik olarak sorun yok.** Siyah kare, donma ya da kırpık altyazı yok; altyazı güvenli alanda (alttan %30).
