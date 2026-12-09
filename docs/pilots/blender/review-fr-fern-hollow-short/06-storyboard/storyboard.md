# Storyboard: FR pilot "How a Clogged Drain Dropped a Bridge 100 Feet"

**Not:** Render'dan önce ayrı bir storyboard belgesi yazılmadı. Sahne doğrudan koddan üretildi: `core/blender/scenes/fr_fern_hollow_short.py`, kamera listesi `keys`, ritimler `word_time`.

Bu belge render sonrasında o koddan çıkarıldı. Yani planı değil, videoda gerçekte olanı gösterir. Görsel özet: `storyboard_sheet.jpg`. Her çekimden bir kare: `shotN_*.jpg`.

Zamanlar saniye cinsinden, Edge kelime zamanlarından gelir (`05-narration-subtitles/narration.json`). D = tabliye yüksekliği (35,5 m). Kamera konumları metre cinsindendir.

| Çekim | Zaman | Seslendirme | Kamera | Animasyon / olay | Ses efekti |
|---|---|---|---|---|---|
| 1 Hook | 0,00–3,78 | "This bridge fell 100 feet. It started with a clogged drain." | Parktan alçak açı (14,−34,2,5) → (12,−28,3), 20 mm, köprünün altından yukarı | 0,59'da ("fell") tabliye 3,1 sn içinde 4,5 m aşağı esner ve 2,5° yatar. 0,59'da kamera sarsıntısı (0,35). | 0,59: alçak "thud" ve gıcırtı. Rüzgâr fonu bütün videoda. |
| 2 Drenler | 3,78–6,50 | "Rainwater was supposed to leave through these drains." | Kesme. Tabliye üstü, rögar (scupper) (−36,−26,D+4,5) → (−31,−16,D+2,8), 32 → 40 mm | Köprü sağlam haline geri döner (zaman geri sarılır). 4,38–7,50 arası tıkanma halkası yanıp söner. | — |
| 3 Su bacak boyunca | 6,50–10,40 | "But they clogged, and for years the water ran down the steel legs instead." | Kesme. GB bacak tepesi (−22,−30,D−1) → ayağa doğru iner, 30 mm | 6,2–13,9 arası 42 su damlası rögardan bacak boyunca ayağa akar. | — |
| 4 Ayak | 10,40–15,02 | "At the bottom, wet leaves and dirt kept the steel from drying out." + "So it rusted…" başı | Kesme. Ayak yakın (−40,−19,…) → (−42,−15,…), 38 → 50 mm | 90 yaprak/toprak parçası büyür, su birikintisi yayılır. Pas maskesi 0 → 0,85 (bacak) ve 0 → 1 (plaka). | — |
| 5 Kesit | 15,02–19,23 | "…Across much of one critical plate, only about an eighth of the steel was left." | Kesme. Stüdyo seti (x=400), yana yakın açı, 45 mm | Plaka 15,22–17,75 arası kalınlığın 1/8'ine incelir. 17,60–17,90 arası "LEFT: ABOUT 1/8" yazısı belirir. "AS BUILT 0.75 in" yazısı ve hayalet tel kafes sürekli görünür. | — |
| 6 Yedek yok | 19,23–20,85 | "And that plate had no backup." | Kesme. Ayaktaki bağlantı plakası, 45 → 38 mm | Plakanın çevresindeki halka parlayarak büyür, sonra söner. | — |
| 7 Çöküş | 20,85–26,37 | "On January 28, 2022, it gave way, and the bridge dropped into the park below." | Kesme. Geniş ve **kilitli** kadraj (16,−52,3), 18 mm | 23,63: GB bacak dışa kayar. Tabliye yerçekimi eğrisiyle (u²) 2,3 sn'de 27 m düşer. 25,93'te çarpar, toz küreleri çıkar, kamera sarsılır (0,8). | 23,63: çatırtı. 25,93: gümbürtü. |
| 8 Sonrası | 26,37–31,41 | "Inspectors had flagged the clogged drains in almost every report. Would you have closed it?" | Kesme. Yüksek açı (20,−70,40) → (10,−48,52), 28 mm | Köprü vadide yatar, araçlar üstünde. | Rüzgâr |

## Kendi bulduğum sorunlar (bağımsız değerlendirmeyi yönlendirmek için değil, şeffaflık için)

- **Hook (0–3 sn) neredeyse durağan.** Ölçtüm: kesmeden önce kare farkı ortalaması 0,03–0,20. 3,5 sn'deki kesmeden sonra 2–5. Ayrıntı: `../04-first-3s-0.25s/analysis.md`. 4,5 m'lik esneme bu açıdan algılanmıyor.
- Hook'ta söylenen "fell 100 feet" görüntüde gösterilmiyor. Düşüş ancak 23,6. sn'de geliyor.
- Kesit setinde "AS BUILT 0.75 in" yazısının sol ucu kadrajdan taşıyor.
- Su damlaları ve toz bulutu dikey önizlemede çok küçük kalıyor.
- Görünüm düz renkli, düşük poligonlu (low-poly). Render önizleme kalitesinde: 540x960, EEVEE 4 örnek, 1080x1920'ye büyütüldü.
