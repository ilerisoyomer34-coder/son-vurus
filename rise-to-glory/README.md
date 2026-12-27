# RISE TO GLORY

Parmakla pas ve şut çizilen, tarayıcıda çalışan 3B futbol kariyeri. Özgün karakterler, bölümler, arayüz ve hikâye. Reklam, enerji ve satın alma yok.

## Çalıştırma

Derleme adımı yok. Klasörde bir yerel sunucu aç:

```
python3 -m http.server 8000
```

Sonra `http://localhost:8000` adresine git. (Dosyayı çift tıklayarak açmak çalışmaz; tarayıcı modülleri yalnızca sunucudan yükler.) Fizik testleri: `npm test`.

## Kontroller

- **Çiz:** Ekranın herhangi bir yerinden kaydır, parmağını hedefte bırak. Toptan başlamak şart değil. Kıvrım falso, bittiği yer hedef, hız ve uzunluk güçtür. Kamera çizerken sabittir.
- **İptal:** Parmağı başladığın yere geri getir, ikinci parmağı dokundur ya da Esc'ye bas.
- **Vuruş türü:** Alttaki şerit. "Otomatik" pas, uzun pas, orta ve şutu kendi seçer.
- **Geri sar:** Ücretsiz ve sınırsız. **Kamera:** yayın, yakın, üst.

## Bu sürümde olanlar (Faz 1)

Ana menü, futbolcu yaratma, 5 bölümlük Sezon 1 başlangıcı, 3 yıldız, geri sarma, tekrar (1x, 0.5x, 0.25x, dört açı), yetenek geliştirme, istatistikler, üç sonsuz mod (serbest vuruş, penaltı, kaleciye karşı), Türkçe ve İngilizce, otomatik kayıt, kaydı indirme ve yükleme, çevrimdışı çalışma.

## Henüz olmayanlar

600 bölüm ve 20 sezon, transferler, kar ve sis, kayarak müdahale, vole ve röveşata, diğer oyun modları. Bunlar oyunda da varmış gibi gösterilmez.

## Yapı

`src/core` oyun döngüsü ve maç akışı, `src/physics` top, Magnus, file, çarpışma, `src/players` futbolcu ve kaleci animasyonu, `src/ai` yapay zekâ, `src/controls` çizim, `src/world` saha ve stadyum, `src/camera`, `src/levels`, `src/career`, `src/systems`, `src/ui`, `data` bölümler, takımlar, diller.

Yeni bölüm: `data/levels/season-01.json` içine bir kayıt ekle.

## Yapanlar

Futbolcular ve taraftarlar: Microsoft Rocketbox (MIT). Stadyum: "Amsterdam ArenA", Jungle Jim (CC BY 4.0), sadeleştirildi. Top: "football/soccer ball", MAD_DUDE (CC BY 4.0), yeniden renklendirildi. Şut hareketi: CMU Motion Capture. Spiker ve marşlar: ElevenLabs (ücretsiz plan, ticari kullanım dışı). Motor: three.js (MIT). Yazı tipi: Saira Condensed (SIL OFL).
