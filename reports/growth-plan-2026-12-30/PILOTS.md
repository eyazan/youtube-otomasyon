# Pilotlar: ilk 10 saniye

Tam render, yayın ve ücretli çağrı yok. Önizlemeler yerelde üretilir; her karede PREVIEW yazar. Ses macOS `say`
ile yapılmış geçici sestir, yayında kullanılmaz.

    npm ci && npx playwright-core install chromium
    node scripts/pilots/render-preview.js jump-off --out /tmp/pilots
    node scripts/pilots/render-preview.js crack-strip --out /tmp/pilots

Görseller koddan çizilir (three.js 0.188.0, MIT). Başka kanaldan görüntü, metin veya şablon alınmadı.

## IB: "Which Worlds Could You Jump Off?"

Aynı kalkış hızı (3 m/s, **bizim varsayımımız**; Dünya'da 46 cm), hava, dönme ve gelgit yok. Hesap: `scripts/pilots/physics.js`,
testi: `tests/js/pilot-physics.test.js`.

| Cisim | GM (km³/s²) | Yarıçap | Kaçış hızı | Yükseklik | Havada kalma | Kaynak |
|---|---|---|---|---|---|---|
| Dünya | 398600 | 6371 km | 11,2 km/s | 0,46 m | 0,61 s | NASA NSSDCA |
| Ay | 4902,800 | 1737,4 km | 2,38 km/s | 2,8 m | 3,7 s | JPL SSD |
| Ceres | 62,6284 | 469,7 km | 516 m/s | 15,9 m | 21 s | JPL SBDB |
| Deimos | 0,0000962 (±0,0000028) | 6,2 km (±0,24) | 5,6 m/s | yaklaşık 2,5 km (belirsizlikle 2,2–2,9) | yaklaşık 63 dk | JPL SSD |
| Bennu | 4,8904e-9 | 242 m | 0,20 m/s | geri dönmez | – | JPL SBDB |

- https://ssd.jpl.nasa.gov/sats/phys_par/sep.html
- https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=1&phys-par=1 ve `sstr=101955`
- https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html

Açık nokta: Deimos'ta 2,5 km yükseklikte Mars'ın gelgiti artık ihmal edilebilir değil; sonuç idealleştirilmiş tek cisim
hesabıdır ve ekranda "No air, spin or tides" yazar. Phobos'ta bu etki daha büyük olduğu için kullanılmadı.
10. saniyeden sonra: Bennu'nun geri vermediği cisim olduğu açıklanır.

## FR: "The Strip That Stops an Aircraft Skin Crack"

Çatlak şeride gelir, şerit boyunca döner, kaplama kapak gibi açılır ve basınç kontrollü boşalır; ardından aynı çatlak şeritsiz
gösterilir. Kaynak: FAA Lessons Learned, Aloha 243 (N73711): yırtılma şeritlerinin işlevi çatlağın ilerlemesini durdurmak ve
kaplamanın kapak gibi açılmasıyla güvenli basınç kaybı sağlamaktır.

- https://www.faa.gov/lessons_learned/transport_airplane/accidents/N73711
- https://www.ntsb.gov/investigations/pages/dca88ma054.aspx

Sahne tasarım ilkesinin sadeleştirilmiş çizimidir; gerilme analizi değildir ve ekranda böyle yazar. Tam videoda sınır
mutlaka anlatılmalı: Aloha 243'te birçok küçük çatlak birleştiği için bu varsayım tutmadı.

## Eski yayınları durdurma (KAPALI)

`config/experiment-hold.json` içinde `enabled` **false**. Açmak için `enabled: true`, `startsAt`, `endsAt` ve deney
videolarının `allowSlugs` listesi yazılıp main'e alınır. Açıkken FR ve IB'de eski konu üretilmez ve yüklenmez; diğer kanallar
etkilenmez; süre dolunca kendiliğinden biter. Dosya bozuksa hiçbir kanalda yayın yapılmaz.
