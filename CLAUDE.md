# Çalışma kuralları

- Her oturumun sonunda kök dizindeki `STATUS.md`'yi güncelle. Dört bölüm: Biten / Yarım / Sıradaki TEK adım / Bloklar. En fazla 1 sayfa.
- Her görevi tek oturumda bitecek kadar küçük böl. Bitmeyecekse önce böl, sonra yalnızca ilk parçayı yap.
- Erişilemeyen sayıları uydurma, "bilinmiyor" yaz.
- Onay kayıtları (yaratıcı, olgusal, yayın, ses, araştırma) yalnızca sahip tarafından yazılır; kod asla yazmaz.

# Görsel üretim kararları (sahip, 8 Ara 2026)

- **Blender varsayılan görsel motordur** (`core/blender/`, belge `docs/blender/README.md`). Yeni Shorts ve uzun videoların ana anlatımı gerçek 3D animasyon; doğrulanmış fotoğraf/belge yalnız destek.
- Statik YZ görseli, slayt gösterisi, Ken Burns, uzun metin kartı **varsayılan yöntem değildir**. Eski motor geri dönüş için korunur; silme/yeniden yazma yok.
- **Ücretli görsel/video/model API'leri varsayılan olarak yasak.** Ses: ücretsiz Edge (`core/blender/narrate.js`). Varlık: prosedürel veya lisansı kayıtlı ücretsiz (Poly Haven CC0); her varlığın kaynağı/lisansı kaydedilir.
- Hedef: etkin kanal başına günde 2 Short, yayın 21:00 ve 01:00 Europe/Istanbul (01:00 bir sonraki takvim günüdür; publishAt UTC'ye çevrilir). Etkin kanal listesi yalnız `config/channels.json` `enabled`; kod veya Claude kanal açmaz/kapatmaz.
- Başarı ölçütü gerçek analitik (izlendi/kaydırıldı, ortalama % izleme, paylaşım, abone); "Blender kullanıldı" tek başına başarı değildir. Erişilemeyen metrik "bilinmiyor".
- Pilot onayı olmadan Blender hattı otomatik yayına bağlanmaz. Commit/push sahip onayıyla.
- Uzun işler kare bazlı ve devam edebilir olmalı; ilerleme `docs/blender/PROGRESS.md`'de tutulur, sonraki oturum oradan devam eder.

# Profesyonel kalite kuralları (sahip, 8 Ara 2026; v1 FR pilotu 40/100 aldı)

- Tüm etkin kanallar için geçerlidir: `docs/blender/PROFESSIONAL-QUALITY-STANDARD.md`, `MATERIAL-STANDARD.md`, `QUALITY-GATE-V2.md`, `ASSET-LIBRARY.md`.
- Önce storyboard; sonra 3 stil × 2 örnek kare + yakın planlar + ilk 5 sn animasyon; **sahibin görsel onayından önce tam video render'ı ve seri üretim yok.**
- Render sahibin M1 Mac'inde, Blender Metal GPU ile ve doğal 1080x1920 çözünürlükte. Upscale yok; yazılımsal GL'e sessizce geçilmez. Bulut konteyneri yalnız kod/kontrol/kompozisyon.
- Varlıklar: lisansı kayıtlı ücretsiz (Poly Haven CC0 öncelikli; CC-BY ise atıf kaydı). Önbellek `~/yt3d-work/assets`, tekrar indirme yok, satın alma yok. Lisansı kayıtlı hazır model varsa kutu geometriyle araç/insan yapılmaz.
- Teknik QC PASS yayın onayı değildir; görsel kapı (v2) ve sahip onayı gerekir. Stock video'ya geri dönüş yok.
- Hedef değişmedi: etkin kanal başına günde 2 Short, 21:00 ve 01:00 Europe/Istanbul; M1 kapasitesi ölçülmeden seri üretim yok.
