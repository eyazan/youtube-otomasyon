# Profesyonel kalite standardı (PROFESSIONAL-QUALITY-STANDARD)

Sahip kararı, 8 Ara 2026, v1 FR pilotu 40/100 aldıktan sonra. **Tüm etkin kanallar için geçerli**; etkin kanal listesi `config/channels.json` `enabled`.

## Hedef

Basit geometrik nesnelerle yapılmış animasyon değil; profesyonel 3D açıklayıcı kanallarla yan yana konduğunda geri kalmayan görsel anlatım.

**Ölçüt:** nesne, poligon veya çözünürlük sayısı değil. Ölçüt, izleyicinin ilk saniyede anlaması ve her çekimde yeni bir şey öğrenmesi.

## Profesyonel 3D açıklayıcı videolarda görülen ortak özellikler

Bu liste belirli bir kanalı kopyalamak için değil, iş özelliklerini çıkarmak için.

| Özellik | Gözlenen uygulama | Bizim kuralımız |
|---|---|---|
| Model seviyesi | Ölçeği doğru, kenarları pahlı, gerçek profiller (I-kiriş, cıvata) | Kutu araç yok. Yapısal parça gerçek kesitle modellenir. |
| Stil | Ya fotogerçekçi ya tutarlı stilize; ikisi karışmaz | Kanal başına tek stil (`config/blender-channels.json`). |
| Materyal | PBR, aşınma, kir, kenar aşınması | `MATERIAL-STANDARD.md` |
| Işık | HDRI + anahtar ışık; arıza noktasında kontrast | HDRI varsayılan; stüdyo sahnesinde 3 nokta ışık. |
| Kamera | Motive edilmiş hareket: neden-sonuç yolunu izler; rastgele yörünge yok | Her kamera hareketinin storyboard'da gerekçesi var. |
| Tempo | Hook'ta sonucu göster, sonra geri sar; 1,5–3 sn'lik çekimler | Söz verilen olay ilk 1,5 sn içinde **görüntüde** olur. |
| Nesne hareketi | Kamera durunca sahne hareket eder (su, toz, kırılma) | Her çekimde kameradan bağımsız en az bir nesne hareketi. |
| Kesit | Kesitte "yapıldığı hali" ile "şimdiki hali" yan yana | Hayalet tel kafes + gerçek geometri; yazı 2D katmanda ve güvenli alanda. |
| Bilgi aktarımı | Az yazı, büyük rakam, ok yerine ışık akışı | Ekranda 2 saniyeden uzun kalan metin kartı yok. |
| Ses | Her görsel olayın sesi var; müzik konuşmayı ezmez | Kare-hassas ses efekti, −14 LUFS. |

## Üretim kuralları

1. **Önce storyboard:** onaylı storyboard olmadan uzun render başlamaz. Şablon: `fr-fern-hollow-v2/STORYBOARD-v2.md`.
2. **Onaydan önce tam render yok:** önce 3 stil × 2 örnek kare, yakın planlar, ilk 5 sn animasyon. Sahip onayından sonra tam video.
3. **Doğal çözünürlük:** Shorts 1080x1920 doğrudan render edilir; büyütme yasak.
4. **Render yeri ve donanım:**
   - Render sahibin M1 Mac'inde, Blender'ın Metal GPU arka ucuyla yapılır.
   - Log'a `gpu.platform.backend_type_get()` yazılır; değer METAL değilse iş durur.
   - Yazılımsal OpenGL'e sessizce geçilmez.
   - Bulut konteyneri yalnız kod, kontrol ve kompozisyon için.
5. **Varlıklar:** `ASSET-LIBRARY.md`. Lisanssız varlık yok, satın alma yok.
6. **Kaynak sınırı:** 8 GB RAM. Ağır varlık (>100 MB geometri) kullanılmaz; ağaç gibi tekrarlanan nesneler instance olur.
7. **Kalite kapısı:** `QUALITY-GATE-V2.md`. Teknik PASS yayın onayı değildir.
8. **Başarısızlıkta stock video'ya dönülmez.** Blender başarısız olursa iş durur ve rapor edilir.
9. **Yayın:** etkin kanal başına günde 2 Short, 21:00 ve 01:00 Europe/Istanbul. Seri üretim, M1 kapasitesi ölçülüp sahip onaylayana kadar başlamaz.
