# Blender 3D üretim motoru (`core/blender/`)

Sahip kararı (8 Ara 2026): yeni videoların ana görsel anlatımı Blender ile gerçek 3D animasyon. Ücretsiz araçlar. Eski motor (`video-yap.js`, `shorts-yap.js`, `core/rendering/*`, premium stüdyo) **silinmedi, değiştirilmedi**; geri dönüş için aynen duruyor.

## Çalışma modları
| Mod | Nerede | Ne için |
|---|---|---|
| **Etkileşimli** | Sahibin Mac'i: Claude Code + Blender MCP (`uvx mcp-for-blender`, port 9876) | Sahne tasarımı, model/materyal/kamera denemesi, hata ayıklama. Bulgu kalıcı olarak `core/blender/scenes/*.py` koduna geçer; MCP ile yapılan elle değişiklik üretime girmez. |
| **Otomatik (headless)** | Blender ikilisi veya `bpy` paketi, arayüz ve MCP gerekmez | `run.py` sahneyi kurar, kareleri tek tek render eder (kaldığı yerden devam), `compose.py` MP4'ü kurar, `qc.py` kontrol eder. Claude oturumu kapalıyken de çalışır. |

## Hat (bir Short)
```
scenes/<ad>.json (metin, kanal, kaynak) ──narrate.js (Edge, ücretsiz)──▶ work/narration.json + voice.mp3
work/narration.json ──run.py <ad> work [--profile preview|production] [--samples N]──▶ work/frames_<profil>/%05d.png
                     (kelime zamanları → sahne vuruşları; render.frames: var olan kare atlanır, progress.json)
work ──compose.py work out.mp4──▶ 1080x1920 H.264/AAC, ASS altyazı (kelime vurgulu), ffmpeg ile sentezlenmiş SFX, −14 LUFS
out.mp4 ──qc.py──▶ PASS/FAIL (çözünürlük, fps, süre, siyah/donuk kare, ses yüksekliği/tepe, çekim çeşitliliği)
```
Mac'te: `blender -b --python core/blender/run.py -- fr_fern_hollow_short <work> --profile production`.
Bulutta: `uv venv bpyenv && uv pip install bpy==5.3.1` + Mesa EGL (`apt-get install libegl1 libegl-mesa0 libgl1-mesa-dri`), sonra `bpyenv/bin/python core/blender/run.py ...`.

## Modüller (`core/blender/s3d/`)
`scene` (sıfırlama, dünya, render profilleri) · `mat` (prosedürel materyal kütüphanesi; **paslanma shader'ı** zamanla yayılır) · `geo` (kutu, silindir, torus, çelik eleman = gövde+flanşlar, arazi, ağaç) · `cam` (tek kamera + hedef, yumuşak geçiş/kesme, darbe sarsıntısı) · `light` (kanal kimliğine göre ışık) · `fx` (yol boyunca akan su damlaları) · `anim` (kare-saniye, yumuşatılmış anahtar kareler; Blender 5 katmanlı action uyumlu) · `render` (kare bazlı render, 3 deneme, devam).
Kanal kimlikleri: `config/blender-channels.json` (etkinlik kararı yine `config/channels.json`'da).

## Pilotlar
| Kanal | Sahne | Durum |
|---|---|---|
| Failure Reconstructed | `scenes/fr_fern_hollow_short` (NTSB HIR-24/02, iddialar C01–C24) | `docs/pilots/blender/fr-fern-hollow-short-preview.mp4` — QC 10/10 PASS; sahip onayı bekliyor |
| ImpossibleBrief | — | Sıradaki oturum |
| GoalLore Lab, ProfitDecoded, Hidden Logic | — | Kanal kapalı/gölge; sahip etkinleştirmeden pilot yok |
| CriticalThread | — | **Emekli** (27 Eki 2026 sahip kararı): içerik bir daha yüklenmez |

## Açık kaynak incelemesi (8 Ara 2026, sığ klon, kod çalıştırılmadı)
| Proje | Lisans | Son commit | Not |
|---|---|---|---|
| ahujasid/mcp-for-blender (eski blender-mcp) | GPL-3.0 (önceki sürümler MIT) | 2026-12-08 | Mac'te zaten kurulu MCP. Kodunu repoya almıyoruz (GPL); yalnız araç olarak kullanılıyor. |
| RishiGitH/3d-shorts-claude-skill | MIT | 2026-11-12 | En yakın örnek: tek nesne + cutaway/x-ray/exploded + akış çizgileri, EEVEE, 1080x1920. Fikirler (glow, contact shadow, flow lines) uyarlanabilir; README'deki izlenme rakamları doğrulanmadı. |
| ifBars/blender-agent-studio | MIT | 2026-11-17 | Bun gerektiriyor (yeni bağımlılık) → alınmadı. |
| HoldMyBeer-gg/blenderwright | MIT | 2026-11-23 | 279 araçlı MCP; imzalı soket, ham Python varsayılan kapalı. Etkileşimli mod için güvenli alternatif. |
| minihellboy/claude-blender | MIT | 2026-10-17 | MCP + headless script; çoklu açı kontrol sayfası fikri QC'ye uygun. |

## Geri dönüş
Blender hattı ayrı klasörde ve hiçbir eski giriş noktasını çağırmıyor/değiştirmiyor. Geri dönmek için `core/blender/` kullanılmaz; eski komutlar aynen çalışır. Otomatik yayın Blender hattına **bağlanmadı** (sahip pilot onayı şartı).
