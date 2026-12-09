# Tempo incelemesi: iki kesit ve altyazı–ses karşılaştırması (6 Ara 2026)

**Ana video değişmedi:** `full/fern-hollow-draft.mp4` SHA-256 `01607f945e066cda…`, 16:30 sürümüyle aynı. Yayın yok.

## Dosyalar
| Dosya | İçerik |
|---|---|
| `fern-hollow-tempo-0000-0050.mp4` | 0:00–0:50, 960×540, altyazı videoya yakılı, **3,9 MB** |
| `fern-hollow-tempo-0117-0205.mp4` | 1:17–2:05, 960×540, altyazı videoya yakılı, **2,3 MB** |
| `fern-hollow-kare-ozeti-0000-0050.jpg`, `…-0117-0205.jpg` | 2,5 sn arayla 20 kare; sol üstte **ana videodaki** zaman damgası |
| `../full/fern-hollow-draft-duzeltilmis.srt` | Tam altyazı, düzeltilmiş hizalama (182 satır). Kesitlere bu yakıldı |
| `../full/fern-hollow-draft.srt` | 16:30'daki ilk altyazı, karşılaştırma için değiştirilmeden bırakıldı |

**Ses ve hız değişmedi.**
- Ses akışı yeniden kodlanmadan kopyalandı (AAC, 96 kHz).
- Paket karşılaştırması: kesit 1'de 4.689/4.689 ses paketi kaynakla aynı. Kesit 2'de 4.515/4.516 aynı; farklı olan tek paket, kesimin başındaki ilk paket.
- Süreler 50,0 ve 48,0 sn, 30 fps. Yalnızca görüntü küçültüldü.

## Karşılaştırma yöntemi ve sınırı
- **Konuşma tanıma (ASR) yapılamadı.** Whisper ve Vosk modellerinin indirildiği sunucular (huggingface.co, alphacephei.com, openaipublic.azureedge.net) bu ortamın ağ izninde yok. Altyazı metni, sesten bağımsız bir dökümle karşılaştırılamadı.
- Bunun yerine iki ölçü kullanıldı:
  1. **Ses motorunun bu ses dosyası için bildirdiği kelime sınırları** (Edge "WordBoundary"): hangi kelime, hangi anda okundu.
  2. **Ses dalgası** (ffmpeg `silencedetect`, −40 ve −55 dB): kelime başlangıçları gerçekten konuşmaya denk geliyor mu, altyazı açıldığında ses var mı.
- **Kelime sınırlarının ses dalgasıyla uyumu:**
  - Kesit 2'de 150/150 kelime başlangıcı konuşmaya denk geliyor.
  - Kesit 1'de 149/165. Kalan 16 kelimenin hepsi sessizlikten sonraki ilk kelime ("Rain", "But", "Water"…). Bu kelimelerde motorun bildirdiği başlangıç, sesin duyulduğu andan **0,06–0,13 sn önce**. Yani bu satırlarda altyazı sesten en fazla 0,13 sn erken açılıyor.

## Sonuç
| | İlk SRT (16:30) | Düzeltilmiş SRT |
|---|---|---|
| Kesit 1: metni o sırada söylenenle aynı satır | 25/27 | **27/27** |
| Kesit 1: altyazı açılışı − kelimenin başlangıcı | ort. −4 ms, en kötü −117 ms | ort. 0 ms, en kötü 0 ms |
| Kesit 2: metni o sırada söylenenle aynı satır | **15/26** | **25/26**\* |
| Kesit 2: altyazı açılışı − kelimenin başlangıcı | ort. −102 ms, **en kötü −1.038 ms** | ort. +2 ms, en kötü +47 ms |

\* Kalan tek fark ölçüm toleransından: "a" kelimesi doğru satırda gösteriliyor ama bir sonraki satırın açılışından 47 ms önce okunuyor, ölçüm ±60 ms tolerans kullanıyor.

**İlk SRT'deki hatanın sebebi:** Ses motoru bazı kelimeleri metinden farklı bölüyor ("K-frame" → "K", "frame") veya birleştiriyor ("January 28, 2022" tek kelime). Kelime sayısı tutmayınca altyazı orantılı zamanlamaya düşüyordu. Kesit 2'nin ilk yedi satırında 1 sn'ye kadar kayma vardı.

**Düzeltme:** `full/build-full.js` artık kelimeleri harf ve rakamlarına göre eşleştiriyor ve ses motorunun tek kelime saydığı bir ifadeyi iki satıra bölmüyor. `--srt-only` ile video yeniden üretilmeden yalnızca altyazı yazılabiliyor.

## Tempo gözlemleri (kare özetlerinden; karar sizin)
- **0:25–0:37:** Tie plate kartı yaklaşık 12 sn değişmeden duruyor.
- **0:37–0:47:** "Why was it never fixed?" kartı yaklaşık 10 sn duruyor; bitişinde 1,6 sn sessizlik var (bölüm arası).
- **1:17–1:31:** K-frame şeması yaklaşık 14 sn tek kare.
- **1:37–1:46:** "Fracture-critical member" kartı yaklaşık 9 sn duruyor.
- **1:51–1:53:** 1,6 sn sessizlik (bölüm arası).
- İki kesitte de en hareketli kısım 0:00–0:22 (adım adım şema ve damla animasyonu). Sonrasında her satıra tek bir sabit kart düşüyor.

## Satır satır tablolar

### Düzeltilmiş SRT
#### Kesit 1 (0:00.00–0:50.00)

- Ses motorunun bildirdiği kelime başlangıçlarının ses dalgasında konuşmaya denk gelenler: **149/165**.
- Altyazı satırı: 27. Ekrandayken söylenen kelimelerle metni **birebir aynı**: **27/27**.
- Altyazının açılışı − ilk kelimenin sesteki başlangıcı: ortalama +0 ms, en büyük sapma -0 ms.
- Açıldıktan sonraki 80 ms içinde ses dalgasında konuşma olan satır: 18/27.
- 0,6 sn'den uzun sessizlikler: 0:36.43–0:37.06 (0.6 sn), 0:45.83–0:47.45 (1.6 sn)

| # | Ekranda | Altyazı metni | O sırada söylenen kelimeler | Aynı mı | Açılış farkı (ms) |
|---|---|---|---|---|---:|
| 1 | 0:00.04–0:02.38 | How does a clogged drain help bring down a bridge? | How does a clogged drain help bring down a bridge | ✓ | +0 |
| 2 | 0:02.69–0:04.41 | Rain on this bridge was supposed to leave | Rain on this bridge was supposed to leave | ✓ | -0 |
| 3 | 0:04.43–0:05.75 | through drains and pipes, | through drains and pipes | ✓ | +0 |
| 4 | 0:05.77–0:06.77 | away from the steel. | away from the steel | ✓ | -0 |
| 5 | 0:06.96–0:08.18 | But the drains clogged. | But the drains clogged | ✓ | -0 |
| 6 | 0:08.38–0:09.73 | Water seeped through the deck, | Water seeped through the deck | ✓ | +0 |
| 7 | 0:09.91–0:11.34 | ran down the steel legs, | ran down the steel legs | ✓ | +0 |
| 8 | 0:11.37–0:13.41 | and pooled at their feet with leaves and dirt. | and pooled at their feet with leaves and dirt | ✓ | +0 |
| 9 | 0:13.60–0:15.61 | That matters, because this steel protects | That matters because this steel protects | ✓ | +0 |
| 10 | 0:15.63–0:17.16 | itself with a layer of rust, | itself with a layer of rust | ✓ | +0 |
| 11 | 0:17.27–0:19.54 | but only if it dries out between soakings. | but only if it dries out between soakings | ✓ | -0 |
| 12 | 0:19.73–0:21.54 | Steel that stays wet never forms that | Steel that stays wet never forms that | ✓ | +0 |
| 13 | 0:21.56–0:23.68 | layer. It just keeps losing metal. | layer It just keeps losing metal | ✓ | -0 |
| 14 | 0:23.87–0:26.20 | After the collapse, investigators examined | After the collapse investigators examined | ✓ | +0 |
| 15 | 0:26.22–0:28.30 | one critical piece: the tie plate at the | one critical piece the tie plate at the | ✓ | +0 |
| 16 | 0:28.32–0:29.68 | foot of the southwest leg. | foot of the southwest leg | ✓ | +0 |
| 17 | 0:29.87–0:31.41 | Across much of that one plate, | Across much of that one plate | ✓ | -0 |
| 18 | 0:31.64–0:33.06 | only about an eighth of its original | only about an eighth of its original | ✓ | -0 |
| 19 | 0:33.08–0:35.26 | thickness was left. That is one plate, | thickness was left That is one plate | ✓ | +0 |
| 20 | 0:35.45–0:36.52 | not the whole bridge. | not the whole bridge | ✓ | -0 |
| 21 | 0:36.93–0:38.51 | And here is what makes this story worth | And here is what makes this story worth | ✓ | +0 |
| 22 | 0:38.53–0:40.72 | telling. Inspection reports had flagged | telling Inspection reports had flagged | ✓ | +0 |
| 23 | 0:40.74–0:42.23 | these drains, and this rust, | these drains and this rust | ✓ | +0 |
| 24 | 0:42.24–0:44.60 | for years. So if the inspections saw it, | for years So if the inspections saw it | ✓ | -0 |
| 25 | 0:44.80–0:45.96 | why was it never fixed? | why was it never fixed | ✓ | -0 |
| 26 | 0:47.38–0:48.92 | This is the Fern Hollow Bridge in | This is the Fern Hollow Bridge in | ✓ | +0 |
| 27 | 0:48.94–0:52.32 | Pittsburgh. On January 28, 2022, | Pittsburgh On January 28, 2022 | ✓ | +0 |

#### Kesit 2 (1:17.00–2:05.00)

- Ses motorunun bildirdiği kelime başlangıçlarının ses dalgasında konuşmaya denk gelenler: **148/150**.
- Altyazı satırı: 26. Ekrandayken söylenen kelimelerle metni **birebir aynı**: **25/26**.
- Altyazının açılışı − ilk kelimenin sesteki başlangıcı: ortalama +2 ms, en büyük sapma +47 ms.
- Açıldıktan sonraki 80 ms içinde ses dalgasında konuşma olan satır: 25/26.
- 0,6 sn'den uzun sessizlikler: 1:46.42–1:47.08 (0.7 sn), 1:51.37–1:52.94 (1.6 sn)

| # | Ekranda | Altyazı metni | O sırada söylenen kelimeler | Aynı mı | Açılış farkı (ms) |
|---|---|---|---|---|---:|
| 1 | 1:17.52–1:19.67 | First, why could one small plate matter so | First why could one small plate matter so | ✓ | -0 |
| 2 | 1:19.69–1:22.76 | much? Fern Hollow opened in 1973. | much Fern Hollow opened in 1973 | ✓ | +0 |
| 3 | 1:22.95–1:24.71 | It was a three-span steel bridge with a | It was a three-span steel bridge with a | ✓ | +0 |
| 4 | 1:24.73–1:27.21 | rigid K-frame: long girders held up in the | a rigid K-frame long girders held up in the | ✗ | +47 |
| 5 | 1:27.23–1:29.05 | middle by slanted steel legs, | middle by slanted steel legs | ✓ | -0 |
| 6 | 1:29.11–1:30.93 | which pushed down into concrete blocks in | which pushed down into concrete blocks in | ✓ | -0 |
| 7 | 1:30.95–1:31.85 | the hillside. | the hillside | ✓ | +0 |
| 8 | 1:32.02–1:33.32 | Near the foot of each leg sat the | Near the foot of each leg sat the | ✓ | +0 |
| 9 | 1:33.34–1:34.68 | transverse tie plate. | transverse tie plate | ✓ | +0 |
| 10 | 1:34.87–1:36.46 | It held the leg's parts together, | It held the leg's parts together | ✓ | +0 |
| 11 | 1:36.56–1:37.75 | and it was pulled in tension. | and it was pulled in tension | ✓ | -0 |
| 12 | 1:37.94–1:40.14 | A steel part in tension with no backup, | A steel part in tension with no backup | ✓ | -0 |
| 13 | 1:40.26–1:41.68 | where one failure can bring the bridge | where one failure can bring the bridge | ✓ | -0 |
| 14 | 1:41.70–1:43.50 | down, is called a fracture-critical | down is called a fracture-critical | ✓ | +0 |
| 15 | 1:43.52–1:45.27 | member. Remember that term. | member Remember that term | ✓ | +0 |
| 16 | 1:45.46–1:46.60 | It comes back later. | It comes back later | ✓ | +0 |
| 17 | 1:47.01–1:48.82 | And the whole frame was made of uncoated | And the whole frame was made of uncoated | ✓ | -0 |
| 18 | 1:48.84–1:50.90 | weathering steel, the kind of steel we met | weathering steel the kind of steel we met | ✓ | +0 |
| 19 | 1:50.92–1:51.82 | at the start. | at the start | ✓ | -0 |
| 20 | 1:52.92–1:54.49 | So what did the inspections see? | So what did the inspections see | ✓ | +0 |
| 21 | 1:54.68–1:57.09 | The paper trail starts in 2005, | The paper trail starts in 2005 | ✓ | -0 |
| 22 | 1:57.25–1:58.89 | when a report noted water from the deck | when a report noted water from the deck | ✓ | +0 |
| 23 | 1:58.91–2:00.48 | drainage leaking directly onto the | drainage leaking directly onto the | ✓ | +0 |
| 24 | 2:00.50–2:01.47 | southwest leg. | southwest leg | ✓ | +0 |
| 25 | 2:01.78–2:03.99 | That same year, inspectors found holes up | That same year inspectors found holes up | ✓ | -0 |
| 26 | 2:04.01–2:05.89 | to 2 by 4 inches in that leg, | to 2 by 4 inches in that leg | ✓ | -0 |

### İlk SRT (16:30)
#### Kesit 1 (0:00.00–0:50.00)

- Ses motorunun bildirdiği kelime başlangıçlarının ses dalgasında konuşmaya denk gelenler: **149/165**.
- Altyazı satırı: 27. Ekrandayken söylenen kelimelerle metni **birebir aynı**: **25/27**.
- Altyazının açılışı − ilk kelimenin sesteki başlangıcı: ortalama -4 ms, en büyük sapma -117 ms.
- Açıldıktan sonraki 80 ms içinde ses dalgasında konuşma olan satır: 17/27.
- 0,6 sn'den uzun sessizlikler: 0:36.43–0:37.06 (0.6 sn), 0:45.83–0:47.45 (1.6 sn)

| # | Ekranda | Altyazı metni | O sırada söylenen kelimeler | Aynı mı | Açılış farkı (ms) |
|---|---|---|---|---|---:|
| 1 | 0:00.04–0:02.38 | How does a clogged drain help bring down a bridge? | How does a clogged drain help bring down a bridge | ✓ | +0 |
| 2 | 0:02.69–0:04.41 | Rain on this bridge was supposed to leave | Rain on this bridge was supposed to leave | ✓ | -0 |
| 3 | 0:04.43–0:05.75 | through drains and pipes, | through drains and pipes | ✓ | +0 |
| 4 | 0:05.77–0:06.77 | away from the steel. | away from the steel | ✓ | -0 |
| 5 | 0:06.96–0:08.18 | But the drains clogged. | But the drains clogged | ✓ | -0 |
| 6 | 0:08.38–0:09.73 | Water seeped through the deck, | Water seeped through the deck | ✓ | +0 |
| 7 | 0:09.91–0:11.34 | ran down the steel legs, | ran down the steel legs | ✓ | +0 |
| 8 | 0:11.37–0:13.41 | and pooled at their feet with leaves and dirt. | and pooled at their feet with leaves and dirt | ✓ | +0 |
| 9 | 0:13.60–0:15.61 | That matters, because this steel protects | That matters because this steel protects | ✓ | +0 |
| 10 | 0:15.63–0:17.16 | itself with a layer of rust, | itself with a layer of rust | ✓ | +0 |
| 11 | 0:17.27–0:19.54 | but only if it dries out between soakings. | but only if it dries out between soakings | ✓ | -0 |
| 12 | 0:19.73–0:21.54 | Steel that stays wet never forms that | Steel that stays wet never forms that | ✓ | +0 |
| 13 | 0:21.56–0:23.68 | layer. It just keeps losing metal. | layer It just keeps losing metal | ✓ | -0 |
| 14 | 0:23.87–0:26.20 | After the collapse, investigators examined | After the collapse investigators examined | ✓ | +0 |
| 15 | 0:26.22–0:28.30 | one critical piece: the tie plate at the | one critical piece the tie plate at the | ✓ | +0 |
| 16 | 0:28.32–0:29.68 | foot of the southwest leg. | foot of the southwest leg | ✓ | +0 |
| 17 | 0:29.87–0:31.41 | Across much of that one plate, | Across much of that one plate | ✓ | -0 |
| 18 | 0:31.64–0:33.06 | only about an eighth of its original | only about an eighth of its original | ✓ | -0 |
| 19 | 0:33.08–0:35.26 | thickness was left. That is one plate, | thickness was left That is one plate | ✓ | +0 |
| 20 | 0:35.45–0:36.52 | not the whole bridge. | not the whole bridge | ✓ | -0 |
| 21 | 0:36.93–0:38.51 | And here is what makes this story worth | And here is what makes this story worth | ✓ | +0 |
| 22 | 0:38.53–0:40.72 | telling. Inspection reports had flagged | telling Inspection reports had flagged | ✓ | +0 |
| 23 | 0:40.74–0:42.23 | these drains, and this rust, | these drains and this rust | ✓ | +0 |
| 24 | 0:42.24–0:44.60 | for years. So if the inspections saw it, | for years So if the inspections saw it | ✓ | -0 |
| 25 | 0:44.80–0:45.96 | why was it never fixed? | why was it never fixed | ✓ | -0 |
| 26 | 0:47.38–0:49.66 | This is the Fern Hollow Bridge in | This is the Fern Hollow Bridge in Pittsburgh | ✗ | +0 |
| 27 | 0:49.68–0:51.49 | Pittsburgh. On January 28, | On January 28, 2022 | ✗ | -117 |

#### Kesit 2 (1:17.00–2:05.00)

- Ses motorunun bildirdiği kelime başlangıçlarının ses dalgasında konuşmaya denk gelenler: **148/150**.
- Altyazı satırı: 26. Ekrandayken söylenen kelimelerle metni **birebir aynı**: **15/26**.
- Altyazının açılışı − ilk kelimenin sesteki başlangıcı: ortalama -102 ms, en büyük sapma -1038 ms.
- Açıldıktan sonraki 80 ms içinde ses dalgasında konuşma olan satır: 24/26.
- 0,6 sn'den uzun sessizlikler: 1:46.42–1:47.08 (0.7 sn), 1:51.37–1:52.94 (1.6 sn)

| # | Ekranda | Altyazı metni | O sırada söylenen kelimeler | Aynı mı | Açılış farkı (ms) |
|---|---|---|---|---|---:|
| 1 | 1:17.52–1:19.95 | First, why could one small plate matter so | First why could one small plate matter so much | ✗ | -0 |
| 2 | 1:19.97–1:21.89 | much? Fern Hollow opened in 1973. | Fern Hollow opened in 1973 | ✗ | -421 |
| 3 | 1:21.92–1:24.18 | It was a three-span steel bridge with a | It was a three-span steel | ✗ | -1038 |
| 4 | 1:24.20–1:26.63 | rigid K-frame: long girders held up in the | bridge with a rigid K-frame long girders | ✗ | -99 |
| 5 | 1:26.65–1:28.34 | middle by slanted steel legs, | held up in the middle by slanted steel | ✗ | -50 |
| 6 | 1:28.36–1:30.74 | which pushed down into concrete blocks in | legs which pushed down into concrete blocks | ✗ | -131 |
| 7 | 1:30.76–1:31.71 | the hillside. | in the hillside | ✗ | -115 |
| 8 | 1:32.02–1:33.32 | Near the foot of each leg sat the | Near the foot of each leg sat the | ✓ | +0 |
| 9 | 1:33.34–1:34.68 | transverse tie plate. | transverse tie plate | ✓ | +0 |
| 10 | 1:34.87–1:36.46 | It held the leg's parts together, | It held the leg's parts together | ✓ | +0 |
| 11 | 1:36.56–1:37.75 | and it was pulled in tension. | and it was pulled in tension | ✓ | -0 |
| 12 | 1:37.94–1:40.14 | A steel part in tension with no backup, | A steel part in tension with no backup | ✓ | -0 |
| 13 | 1:40.26–1:41.68 | where one failure can bring the bridge | where one failure can bring the bridge | ✓ | -0 |
| 14 | 1:41.70–1:43.50 | down, is called a fracture-critical | down is called a fracture-critical | ✓ | +0 |
| 15 | 1:43.52–1:45.27 | member. Remember that term. | member Remember that term | ✓ | +0 |
| 16 | 1:45.46–1:46.60 | It comes back later. | It comes back later | ✓ | +0 |
| 17 | 1:47.01–1:48.82 | And the whole frame was made of uncoated | And the whole frame was made of uncoated | ✓ | -0 |
| 18 | 1:48.84–1:50.90 | weathering steel, the kind of steel we met | weathering steel the kind of steel we met | ✓ | +0 |
| 19 | 1:50.92–1:51.82 | at the start. | at the start | ✓ | -0 |
| 20 | 1:52.92–1:54.69 | So what did the inspections see? | So what did the inspections see | ✓ | +0 |
| 21 | 1:54.71–1:56.42 | The paper trail starts in 2005, | The paper trail starts in 2005 | ✓ | +33 |
| 22 | 1:56.44–1:58.59 | when a report noted water from the deck | when a report noted water from the | ✗ | -805 |
| 23 | 1:58.61–2:00.48 | drainage leaking directly onto the | deck drainage leaking directly onto the | ✗ | -66 |
| 24 | 2:00.50–2:01.47 | southwest leg. | southwest leg | ✓ | +1 |
| 25 | 2:01.78–2:03.92 | That same year, inspectors found holes up | That same year inspectors found holes | ✗ | -0 |
| 26 | 2:03.94–2:05.46 | to 2 by 4 inches in that leg, | up to 2 by 4 inches in that leg | ✗ | +36 |
