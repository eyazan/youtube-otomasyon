# Revizyon r2 — 1× kontrol (6 Ara 2026)

Dosyalar: `full/fern-hollow-draft-r2.mp4` (6:05,5; 365,53 sn; 1920×1080, 30 fps), `full/fern-hollow-draft-r2.srt` (182 satır), `full/timeline-r2.json`.
Orijinal `full/fern-hollow-draft.mp4` değişmedi (sha256 `01607f945e066cda…`).
Yeni efekt, müzik veya ücretli çağrı yok. Ses aynı Edge kaydından (bölüm MP3'leri baytı baytına aynı), hız değişmedi.

## Üç düzeltme (sahne değişim anları, ffmpeg scene skoru)
| Yer | Önce | Şimdi |
|---|---|---|
| 0:25–0:37 | Aynı plaka kartı ~12 sn sabit | 23,90 sn köprü ayağında turuncu plaka daire içinde → 29,87 sn ("Across") yakın plan + "ONE PLATE · NOT THE WHOLE BRIDGE" → 31,63 sn ("only") "≈ 1/8 left" çubukları |
| 0:37–0:47 | Soru kartı ~10 sn | 36,90 sn şemada "clogged drains / rust and holes in the legs" → 43,17 sn ("So") soru kartı → 46,00 sn fotoğraf. Soru 45,81 sn'de biter; fotoğraf 0,19 sn sonra. Soru ile sonraki cümle arası 1,6 → 0,58 sn. Kart ~2,8 sn |
| 1:17–1:46 | Üç kutulu tanım kartı | Aynı K-frame şemasında: 85,27 "girders" tabliye → 86,67 "slanted" eğik ayak → 92,97 "tie" plaka → 96,20 "tension" çekme okları → 98,50 "backup" "No backup if this plate fails" → 101,70 "fracture" "= a fracture-critical member" |

Kare özeti: `fern-hollow-r2-duzeltmeler-kare-ozeti.jpg` (13 kare, zaman damgalı).

## Korunan açılış
0–23,85 sn: 716/716 video karesi ve ses PCM'i orijinalle aynı (framemd5). Not: plaka bölümü 23,87 sn'de başlıyor, yani 25 sn sınırının 1,1 sn içi değişti; bu sahnenin istenen düzeltmesi.
Toplam süre 1,0 sn kısaldı (yalnızca soru sonrası boşluk 1,3 → 0,3 sn).

## Altyazı – ses (tüm video, 1×)
Yöntem: ses motorunun kelime zamanları (yeni kesmelere göre mutlak) + son MP4'ün ses dalgası (silencedetect −40 dB). ASR yok (model sunucuları ağ izninde değil).
- Ekrandayken söylenen kelimelerle metni aynı: **180/182**. Kalan 2 ölçüm toleransı: tek "a" kelimesi satır sınırına 47 ms içinde düşüyor (1:23,7 ve 3:52,8); okunuşta fark yok.
- Satır açılışı − ilk kelime: ortalama +0,5 ms, en büyük 47 ms.
- Üst üste binen satır 0, videodan taşan satır 0. Son satır 361,51 sn'de biter.
- Sesten önce açılan 28 satır; 27'si ≤150 ms (yumuşak ünsüz başlangıcı). Tek büyük olan 4:44,81 "was, in the NTSB's word," (231 ms): "was" kelimesi ses motoruna göre tam açılışta başlıyor, ölçüm virgül duraklamasına takılıyor; elle düzeltme gerekmedi.
