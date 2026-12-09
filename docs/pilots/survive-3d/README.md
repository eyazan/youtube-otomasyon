# "Can you survive" ücretsiz 3D örnek (7 Ara 2026)

`kasirga-ornek-3d.mp4`: 10 sn, 1080×1920, sessiz stil örneği. Ücretsiz: three.js 0.170 (kodla 3D), Playwright/Chromium, ffmpeg. YZ görseli ve ücretli çağrı yok.
Rüzgâr aralıkları ve hasar cümleleri: NOAA NHC Saffir-Simpson ölçeği (www.nhc.noaa.gov/aboutsshws.php, 7 Ara 2026'da okundu).
Yeniden üretim: bu klasörde `npm i three@0.170.0`, `python3 -m http.server 8765`, sonra `node render.js kareler 0 10 0.0333333`.
Yayın yok; sahip stili onaylarsa 4 videonun tamamı (35–50 sn, Edge sesi) üretilecek.

## Video 1: `hurricane-v1.mp4` (7 Ara 2026)
"Can You Survive Every Hurricane Category?" 46,2 sn, 1080×1920, Edge sesi (en-US-AndrewNeural +6%), kelime senkron altyazı, ffmpeg ile üretilmiş rüzgâr sesi (kahverengi gürültü, kategoriyle yükselir), −15 LUFS. 0 TL.
- Kanca: ilk kare kategori 5 fırtına + "CATEGORY 5 · 252+ km/h" tam görünür, ses 0. saniyede başlar; kamera ilk 3,5 sn içeri iter.
- Sıra: 5 → (geri çekil) 1 → 2 → 3 → 4 → 5 → "WIND ONLY + storm surge + floods + tornadoes" → "Which category would you stay for? 👇".
- Olgular: NHC Saffir-Simpson sayfası (rüzgâr aralıkları, hasar cümleleri, "ölçek yalnızca rüzgârı ölçer; fırtına kabarması, sel, hortum dahil değil").
- Üretim: `npm i three@0.170.0` (bu klasöre), `python3 -m http.server 8765 --bind 127.0.0.1`, `node hurricane.js <çalışma-klasörü>`.
