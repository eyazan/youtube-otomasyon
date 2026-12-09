# Render süresi ve üretim maliyeti

## Ortam

- **Makine:** Claude Code bulut konteyneri, Linux, 4 vCPU, 15 GB RAM. GPU yok; EEVEE, Mesa yazılım OpenGL ile çalıştı.
- **Blender:** 5.3.1 (`bpy` Python paketi, Python 3.13). Headless çalıştı, arayüz yok.
- **Render profili:** 540x960, EEVEE, 4 TAA örneği, 30 fps, 943 kare.
- **Çıktı:** Kareler kompozisyonda lanczos ile 1080x1920'ye büyütüldü.
- **Kapsam dışı:** Sahibin M1 Mac'i bu oturuma bağlı olmadığı için orada ölçüm yapılmadı.

## Ölçülen süreler

Kaynaklar:
- PNG dosya zamanları
- `../07-render-logs/queue.log`
- `../07-render-logs/render.log`

| Adım | Başlangıç → bitiş (8 Ara, konteyner saati) | Süre | Not |
|---|---|---|---|
| Seslendirme (Edge TTS) | önceden | birkaç saniye; kesin süre kaydedilmedi | `narrate.js` önbelleğe alır |
| Sahne kurulumu (Python → bpy) | her süreçte | 0,6–0,7 sn | `scene_info.json` `build_seconds` |
| Render geçiş 1 (943 kare) | 15:15 → 17:17:43 | **≈ 2 sa 02 dk** | Ortalama 7,8 sn/kare (süreç açılışı dahil). 12 karelik parça başına 5,5–12,6 sn/kare. 77 parçanın hepsi ilk denemede exit 0 verdi. Kare 1–24 bir önceki süreçte üretildi; o süreç ~17 karede çöktü (segfault 139) ve kaldığı yerden devam etti. |
| Gözle inceleme + 2 düzeltme + 8 kontrol karesi | 17:18 → 17:21 | ≈ 3 dk | kontrol karesi başına 5,9–11,7 sn |
| Render geçiş 2 (293 kare yeniden) | 17:22 → 17:53:47 | **≈ 32 dk** | Kesit (kare 452–578) ve çöküş (627–792); ≈ 6,5 sn/kare |
| Kompozisyon (altyazı + SFX + x264 + loudnorm) | — | 48 sn (her çalıştırma) | iki kez çalıştı |
| Teknik QC (`qc.py`) | — | birkaç saniye | 10/10 PASS |

**Bu videonun toplam render süresi:** yaklaşık **2 sa 37 dk** konteyner süresi.
- Bunun yaklaşık 38 dakikası, geçiş 1'de üretilip sonra atılan 293 karedir. Eski kareler silinmedi, kenara alındı.
- Düzeltme gerekmeseydi süre yaklaşık 2 sa 03 dk olurdu.

**Günlük kapasite (yalnız bu konteyner, bu profil):**
- 24 saat ÷ ~2 sa 03 dk ≈ **11 adet 31 sn'lik Short/gün** (teorik; 1 paralel render, kuyruk boşluğu ve hata hesaba katılmadı).
- Üretim profili (1080x1920, 64 örnek) **ölçülmedi**, süresi **bilinmiyor**.
- M1 Mac süresi **bilinmiyor**.

## Kaynak kullanımı

| Ölçü | Değer |
|---|---|
| Süreç başına RAM tepe değeri | **ölçülmedi** (makinede toplam kullanılan ~2 GB görüldü; süreç bazlı değil) |
| PNG kareler (943 × 540x960) | 462 MB |
| Atılan geçiş-1 kareleri | 140 MB (`frames_preview_v1_replaced/`) |
| Nihai MP4 | 15,5 MB |
| .blend | 1,1 MB |
| Sahne | 1 353 nesne, 36 249 köşe, 25 materyal |

## Maliyet

| Kalem | Tutar |
|---|---|
| Ücretli görsel / video / model API'si | **0 $** (hiç çağrılmadı) |
| Seslendirme | **0 $** (Edge TTS, ücretsiz) |
| Ses efektleri / müzik | **0 $** (ffmpeg sentezi; müzik yok) |
| 3D varlık / doku / HDRI | **0 $** (hepsi prosedürel; indirilmiş varlık yok) |
| Yazılım | **0 $** (Blender GPL, ffmpeg, Inter OFL) |
| vidIQ kredisi | **0** (bu videoda kullanılmadı) |
| Bulut konteyner hesaplama ücreti | **bilinmiyor**. Claude aboneliği içinde; oturum başına ücret bu ortamdan okunamıyor. |
| Claude kullanımı (token) | **bilinmiyor**. Bu ortamdan okunamıyor. |
| Elektrik (yerel Mac) | uygulanamaz (Mac kullanılmadı) |

**Doğrudan ödenen dış maliyet:** 0 $. Abonelik içindeki hesaplama ve model kullanımının payı bilinmiyor.
