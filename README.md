# Son Vuruş
Tarayıcıda çalışan 3B futbol oyunu: penaltılar ve çizerek oynanan kariyer modu Zirve Yolu. Kurulum gerekmez: bu klasörü GitHub Pages'e olduğu gibi yükle.

- `takimlar.json`: takımlar, oyuncular ve özellikler
- `js/oyun.js`: oyun akışı, top fiziği, kontroller, menüler
- `js/sahne.js`: stadyum, taraftar, hava, file
- `js/oyuncu.js`: futbolcu, forma, kaleci hareketleri
- `js/kariyer.js`: Zirve Yolu (çizerek pas, çalım, şut; rakip savunma, geri sarma, tekrar, kariyer ekranları)
- `js/bolumler.js`: 50 bölümün pozisyonları, görevleri ve hikâyesi
- `js/beden.js`: beden fiziği (eller ve kollar gövdeden, yerden, direkten, başka oyuncudan geçmez)
- `js/ses.js`: tribün, marş ve spiker
- Spiker: goller `ses/spiker-gol.mp3` (Mustafa), anlatım `ses/spiker-yedek.mp3` (Orhan). Maç anlatımı dosyası eklenip adı `js/ses.js` içindeki `HAZIR` listesine yazılınca her şeyi Mustafa okur

Bilgisayarda denemek için: `python3 -m http.server`

## Kaynaklar (oyundaki "Yapanlar" ekranında da yazar, kaldırma)
- Stadyum: Amsterdam ArenA, Jungle Jim, Sketchfab, CC BY 4.0
- Top: football/soccer ball, MAD_DUDE, Sketchfab, CC BY 4.0
- Futbolcular ve taraftarlar: Microsoft Rocketbox, MIT
- Şut hareketleri: CMU Graphics Lab Motion Capture Database
- Spiker, marşlar ve tribün sesleri: ElevenLabs. Ücretsiz planda üretildi: ticari kullanım için ücretli plan gerekir.
- three.js, MIT
