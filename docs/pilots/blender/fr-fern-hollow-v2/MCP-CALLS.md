# Blender MCP çağrı kayıtları (gerçek)

Kaynak dosya Mac'te `~/yt3d-work/mcp_calls.json`. ZIP'te değiştirilmeden `08-mcp/mcp_calls.json` olarak yer alıyor.

| Zaman (Mac yerel) | Çağrı | Sonuç | Süre |
|---|---|---|---|
| 2026-12-08 23:15:50 | `get_scene_info` | success. Varsayılan sahne: Cube, Light, Camera; 2 malzeme. | 103 ms |
| 2026-12-08 23:15:50 | `get_polyhaven_status` | success. "PolyHaven integration is enabled and ready to use." | 22 ms |

**Kayıtlı Blender MCP çağrısı bu iki tanedir; başka çağrı yoktur.**
- Bu iki çağrı, Mac'teki Blender MCP eklentisinin (`BlenderMCP addon registered` logu) çalıştığını doğrulamak için yapıldı.
- Fern Hollow v2'nin sahne kurulumu, bake ve render adımlarının hiçbiri MCP ile yapılmadı. Hepsi başsız Blender CLI ile çalıştı (`Blender -b ... -P fh_v2.py`); kayıtları aşağıda.
- `docs/blender/README.md` de MCP'yi yalnız etkileşimli mod için öngörüyor. Üretim başsız çalışır.
- Bu nedenle ZIP'e MCP çağrısı gibi gösterilen başka bir kayıt eklenmedi.

Gerçek Blender CLI kayıtları (ZIP'te `08-mcp/cli-logs/` klasöründe):

| Dosya | İçerik |
|---|---|
| `stills_A4.log` | A ayak karesinin yeniden render'ı |
| `bake_A.log` | Animasyon sahnesinin kurulumu ve `/usr/bin/time -l` çıktısı |
| `anim_chunk1.log` | Optimizasyon öncesi kareler 1–3 (yaklaşık 121 sn/kare) |
| `anim_full.log` | Optimizasyon sonrası 145 kare |
| `anim_rerender.log`, `anim_fix.log`, `anim_fix2.log` | Glow düzeltmesi render'ları |
| `verify_orig_render.log`, `verify_perf_render.log` | Optimizasyon öncesi/sonrası karşılaştırma render'ları |
| `bake_A_v3.log` | Depodaki genel modülle uçtan uca bake |

GPU kanıtı:
- `fh_v2.py` log'ları (`stills_A4.log` ve `stills/log_*.json`) `gpu.platform` bilgisini yazar: `METAL`, "Metal API", "Apple M1".
- `Blender -b x.blend -a/-f` ile yapılan CLI render log'ları GPU satırı içermez. Bu yüzden ayrı bir test yapıldı (`gpu_probe.log`): aynı CLI yoluyla render edilen 100. karenin `render_post` anında arka uç `BLENDER_EEVEE METAL Metal API Apple M1` olarak okundu.
- Yazılımsal GL'e geçiş gözlenmedi.
