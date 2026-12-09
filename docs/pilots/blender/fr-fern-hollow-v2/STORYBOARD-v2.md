# Fern Hollow v2: storyboard (render öncesi, 8 Ara 2026)

Kaynak: Mac'te `~/yt3d-work/fr-fern-hollow-v2/STORYBOARD-v2.md`. Look-dev revizyonları işlendi.

**Durum:** taslak, sahip onayı bekliyor. Onay gelmeden tam video render'ı yapılmaz. Şu an yalnızca ilk 5 saniye (S1–S3) önizleme olarak render edilir.

**Teknik hedef**
- Dikey 1080x1920, **doğal çözünürlükte** render (büyütme yok), 30 fps.
- EEVEE, M1 Metal GPU.
- Işık: Poly Haven HDRI. Materyaller: PBR (CC0).

**Seslendirme:** v1 metni korunur (NTSB HIR-24/02 iddiaları değişmedi). Zamanlar Edge kelime sınırlarından gelir. Aşağıdaki saniyeler v1 ölçümüdür; ses yeniden üretilirse buna göre kayar.

## Görsel ilke

v1'in temel hatası: hook bir çöküş vaat ediyordu, görüntü ise 23,6. saniyeye kadar durağandı. v2 **flash-forward** ile açılır:
- İlk karede köprü zaten düşüyor.
- "fell" kelimesinde yere çarpıyor.
- Sonra zaman geri sarılıyor.
- "clogged drain" dendiğinde izleyici tıkalı rögarın üstünde.

Her çekim yeni bir bilgi taşır: sonuç → başlangıç noktası → yol → mekanizma → kanıt → tekrar sonuç.

## Çekim listesi

### S1. Flash-forward çöküş (0,00–1,60)

- **Cümle:** "This bridge fell 100 feet."
- **Olay:**
  - Üst yapı (tabliye, kirişler, üstündeki körüklü otobüs) ilk karede zaten aşağıda ve düşüyor.
  - Düşüş yerçekimi eğrisini (u²) izler; yaklaşık 1,05 sn'de, "100 feet" söylenirken yere çarpar.
  - Bacaklar vadiye doğru katlanır.
  - Çarpışma anında toz ve enkaz patlar.
- **Kamera (revize, look-dev sonrası):**
  - Park tarafındaki yamaçta ~20 m yükseklikten, 22 mm, aşağı bakar. Tabliye vadi tabanına iner; boş kalan kenar ayağı (abutment) üstte görünür.
  - Çarpışmaya kadar yavaş push-in; çarpışmada 0,4 sn sarsıntı.
  - Vadi tabanından alçak açı denendi ve reddedildi: düşmüş tabliye "alçaltılmış sağlam köprü" gibi okunuyordu, kadrajın yarısı boş gökyüzüydü.
- **Revizyon notu:**
  - Tabliye 30,5 m düşer, kirişler dere tabanına oturur. Eğim −5° boyuna, −4° enine.
  - Bacaklar ilk denemede bir işaret hatası yüzünden dışa devriliyordu; düzeltildi.
  - Ortası çöken V-sehim (lattice) denendi ve kapatıldı: uçlar ayaklara doğru yükselince sağlam bir kemer köprü gibi okunuyordu.
- **Nesneler:**
  - K-çerçeveli çelik köprü: 2 ana I-kiriş, 4 eğik bacak, çapraz bağlantılar, berkitmeler.
  - Beton tabliye, karlı asfalt, galvaniz korkuluk, beton itme blokları.
  - Poly Haven ladin ve ölü ağaç modelleri, otobüs.
- **Işık:** Kış sabahı. HDRI `rural_winter_roadside`, düşük güneş.
- **Materyaller:**
  - Hava koşullarına dayanıklı (patinalı) çelik: `rusty_painted_metal` + `rust_coarse_01`.
  - Beton: `chipped_concrete`. Kar: `snow_02`. Asfalt: `asphalt_snow`.
- **Ses efekti:**
  - 0,15'ten itibaren metal inleme.
  - Çarpışmada (≈1,05) derin gümbürtü ve kahverengi gürültü patlaması.

### S2. Geri sarma (1,60–2,30)

- **Cümle:** "It started with…" başlangıcı.
- **Olay:** Zaman hızla geri sarılır. Tabliye yerine çıkar, toz geri emilir, bacaklar yerine döner.
  - Yalnızca hareket bulanıklığı (motion blur) kullanılır; ekranda "geri sarma" yazısı yok.
- **Kamera:** Aynı anda vinç gibi yükselir (crane up), tabliyenin GB köşesine doğru.
- **Ses efekti:** Ters "whoosh".

### S3. Tıkalı rögar (2,30–5,00)

- **Cümle:** "…a clogged drain." (≈2,7–3,4) + "Rainwater was supposed to leave…" başlangıcı (3,82+)
- **Olay:**
  - Izgaranın yarısı yaprak ve ıslak çamurla tıkalı. Ayrıca 150 tek yaprak var.
  - Asfaltta düzensiz bir su göleti oluşmuş; ızgara çubukları suyun üstünde görünüyor.
  - Turuncu kenar vurgusu 3,0–4,3 sn arasında görünür, yazı kullanılmaz.
- **Kamera (revize):**
  - 28 mm, tabliyenin içinden bordüre ve vadiye doğru bakar (su kenara gidiyor hissi).
  - Vinçten 2,3–3,1 sn arasında hızlı geçişle rögara varır, 3,1–5,0 sn yavaş push-in.
  - DOF f/4, odak ızgarada.
- **Revizyon notu:**
  - İlk look-dev'de su diski ızgarayı örtüyordu, tıkanma da tek parça bloktu.
  - Su artık asfalt üstünde ince, parlak, düzensiz bir film (yan duvarı yok).
  - Korkuluğun tread-plate dokusu düz galvanizle değiştirildi.
- **Ses efekti:** Damla sesleri.

### S4. Su bacak boyunca (6,50–10,40)

- **Cümle:** "But they clogged, and for years the water ran down the steel legs instead."
- **Olay:**
  - Gölet taşar ve bordürden bacağın gövdesine su akar. Islak iz (`wet_streak` nesnesi) hazır, ama S1–S3'te gizli.
  - Islanan bölge koyulaşıp ayağa doğru ilerler.
  - "for years": arka planda hızlandırılmış mevsim döngüsü.
- **Kamera:** Bacak boyunca aşağı takip.

### S5. Ayak: ıslak kalan çelik (10,40–13,89)

- **Cümle:** "At the bottom, wet leaves and dirt kept the steel from drying out."
- **Olay:** GB yatağının üstünde çamur yığını ve 140 yaprak var (look-dev'de modellendi). Çeliğin alt kısmı sürekli ıslak.
- **Kamera:** Alçak makro, 26–35 mm.

### S6. Paslanma ve kesit kaybı (13,89–19,23)

- **Cümle:** "So it rusted. Across much of one critical plate, only about an eighth of the steel was left."
- **Olay:**
  - Pas yalnızca renk değişimi değil:
    - pürüzlülük ve normal değişimi, kabarma (bump),
    - noktasal çukurlar (displacement),
    - alt kenarda yoğunlaşan düzensiz delikler (gerçek geometri, boolean).
  - "eighth" kelimesinde kesit görünümüne geçilir: yapılmış haliyle kalınlık (0,75 in, hayalet çerçeve) ile kalan 1/8 yan yana görünür. Ölçü yazısı 2D katman olarak, güvenli alan içinde.
- **Kamera:** Plaka yüzeyine yakın makro, sonra yana dönerek kesite geçiş.

### S7. Yedek yok (19,23–20,85)

- **Cümle:** "And that plate had no backup."
- **Olay:** Yük yolu ışık akışı olarak gösterilir: tabliye → bacak → plaka. Plaka kopunca akışın gidecek yeri kalmaz.

### S8. Çöküş, tam (20,85–26,37)

- **Cümle:** "On January 28, 2022, it gave way, and the bridge dropped into the park below."
- **Olay:** Plaka "gave" kelimesinde kopar. Çöküş bu kez başka açıdan ve tam olarak görünür.
- **Kamera:** Kilitli geniş kadraj, çarpışmada kesme.

### S9. Sonrası ve soru (26,37–31,41)

- **Cümle:** "Inspectors had flagged the clogged drains in almost every report. Would you have closed it?"
- **Olay:** Yüksekten vinç açısıyla bakılır. Rapor sayfaları (sade 2D kartlar) rögarın konumuna iğnelenir.

## Bu turda render edilenler

1. Üç stil × 2 kare (S1 çarpışma anı, ayak):
   - **A Forensic photoreal**
   - **B Cinematic**
   - **C Engineering cutaway**
2. Yakın planlar: rögar (S3), pas ve kesit kaybı (S6), mekanizma (bacak–plaka–yatak).
3. İlk 5 saniye (S1–S3), gerçek animasyon, ses ve altyazıyla.
4. M1 benchmark.
