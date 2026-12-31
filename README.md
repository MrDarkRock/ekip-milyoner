# Ekip Milyoner

Aile ve arkadaşlarla bilgi yarışması gecesi: 15 soru, 4 joker. Biri sunar, biri yarışır, herkes telefonundan oy verir.
Kurulum, sunucu ve hesap gerekmez.

## Nasıl oynanır

1. Sunan kişi Pages linkini bilgisayarda açar, "Yarışmayı sun" der ve "Online oda aç" düğmesine basar.
2. Linki ya da QR kodu gönderir. Aynı odadaki ya da uzaktaki herkes katılabilir (en fazla 30 kişi).
3. Yarışmacıyı odadan seçer. Yarışmacı cevabını kendi ekranından seçer, sunucu kilitler.
4. Seyirci jokerinde herkes telefonundan oy verir. Telefon jokerinde yarışmacı odadan birini ya da yanındakini seçer.

Televizyon: HDMI ile "TV ekranını aç", internete bağlı televizyonda linkin sonuna `&tv=1`.
Uzaktan oynarken ayrıca sesli görüşme açın, oyun ses taşımaz.

Oyun, sunan kişinin tarayıcısında çalışır. O sekme kapanırsa oda durur, yeniden açılınca kaldığı yerden sürer.
Oyuncular birbirine doğrudan bağlanır (WebRTC). Yalnızca ilk buluşma ücretsiz PeerJS sunucusundan geçer.
Bazı okul, iş ve mobil ağlarda bu bağlantı engellenebilir.

## Sorular

`js/sorular.js` içinde 15 zorluk basamağında 3.400'den fazla soru var. Bir kısmı [Kafa Kafaya](https://github.com/MrDarkRock/kafa-kafaya) oyunundan geliyor.
Panelin altındaki "Soru arşivi yükle" ile kendi soru dosyanı ekleyebilirsin. Dosya yalnızca senin tarayıcında saklanır.
Biçim: 15 listelik bir JSON, her soru `[soru, A, B, C, D, doğru şıkkın sırası (0-3)]`.

## Dosyalar

- `js/sunucu.js`: oyun kuralları ve sunucu paneli. `js/misafir.js`: katılanların ekranı. `js/net.js`: bağlantı.
- `js/ortak.js`: televizyon sahnesi ve sesler. `js/ekran.js`: HDMI ile bağlı televizyon penceresi. `js/ana.js`: giriş ve arşiv.

## Haklar

Bağımsız bir hayran işi. Herhangi bir televizyon programıyla bağlantısı yoktur, logo, müzik ve görüntü kullanılmaz.
PeerJS ve qrcode-generator MIT (`vendor/`), Barlow yazı tipi SIL OFL 1.1 (`lisans/`).
