# Ofis Günlüğü — güncellemeler

Bu depo yalnızca **Ofis Günlüğü** programının güncelleme dosyalarını dağıtır (kaynak kod özel depodadır).
Program, Ayarlar ve üst çubuktaki **⬆ Güncelle** düğmesiyle buradan kendiliğinden güncellenir.

- **Sürümler (Releases):** `latest.json` (ortak-cekirdek SPEC), program paketi (`win-app`), Windows kurulum dosyası
  (`win-setup`, eski kurulumun üzerine kurulur), Android APK (`android`) ve son 5 sürümden **yalnızca değişen kısımlar** yamaları (FCD1).
- **`ham` dalı:** son sürümün aynı dosyaları (telefonlar buradan indirir). Her yayında yeniden yazılır.
- **`girdi` dalı:** yayın girdileri; her yayında tek commit olarak yeniden yazılır ve `Yayin` iş akışını başlatır.

Kayıtlar, yedekler ve eşitleme kodları bu depoya hiçbir zaman gelmez.
