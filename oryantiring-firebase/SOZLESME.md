# Çember Oryantiring — teknik sözleşme

Tarayıcıda çalışan QR oryantiring. Öğrenci: `/oryantiring/`. Öğretmen: `/oryantiring/ogretmen/`.
Sade ES modülleri; derleme adımı YOK, CDN YOK (öğretmen sayfasındaki Firebase SDK hariç: www.gstatic.com).
Satır içi `<script>` ve `onclick=` YASAK (CSP). Bütün yollar mutlak: `/oryantiring/...`.
Kullanıcıdan gelen metin yalnız `textContent` ile basılır, `innerHTML` yok. Arayüz dili Türkçe.
`alert/confirm/prompt` yok; `<dialog>` kullan. Hedef: iOS Safari 15+, Android Chrome, eski tabletler.

## Kavramlar
- **Nokta**: okulda duran, bir kez basılıp kaplanan QR. `tur`: `basla` | `hedef` | `bitis`. Her parkurda yeniden kullanılır.
- **Jeton**: noktanın gizli kodu, 8 karakter, alfabe `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (I,O,0,1 yok).
- **QR içeriği**: `https://cember.org/oryantiring/#q=JETON`. Jeton QR'ın altında elle yazmak için de basılır.
- **Parkur**: başlangıç + seçilen hedefler + bitiş. 5 karakterlik `kod` (aynı alfabe). Katılma adresi `https://cember.org/oryantiring/#p=KOD`.
- Parkur belgesi jetonu DEĞİL özetini taşır: `ozet(kod, jeton)` = SHA-256(`KOD:JETON`) onaltılık, ilk 24 karakter.

## Firestore
`noktalar/{id}` (yalnız öğretmen): `{no:int, ad:string, tur, jeton, olustu:timestamp}`
`parkurlar/{KOD}` (kodu bilen `get`; `list` yalnız öğretmen):
`{ad, mod:'sirali'|'serbest', basla:<ozet>, bitis:<ozet>, hedefler:[{no:int, ad:string, o:<ozet>}], minAra:int(sn, varsayılan 5), acik:bool, kapandi:timestamp|null, olustu:timestamp}`
`sirali` modda dizinin sırası ziyaret sırasıdır. En çok 40 hedef.
`sonuclar/{id}` (id: istemcide rastgele 20 onaltılık; tahmin edilemez, koşunun anahtarıdır):
`{p:KOD, ad:string 1-24, tur:'birey'|'takim', sinif:string 0-12, basla:int(ms epoch), okutma:[{i:int hedef dizini, t:int başlangıçtan ms}], yanlis:int, bitis:int|null (başlangıçtan ms), durum:'kosuyor'|'bitti'|'birakti', z:sunucu zamanı}`
Kurallar: herkes `create` (alanlar tam doğrulanır, parkur var ve açık YA DA kapanışından 2 gün geçmemiş), `get`; `list/delete` yalnız öğretmen.
`update`: p, ad, tur, sinif, basla değişmez; okutma kısalmaz, yanlis azalmaz; durum `kosuyor` değilse yalnız `z` değişebilir (yeniden gönderim güvenli).
Öğretmen: tek uid (`OGRETMEN_UID`), sign_in_provider `password`.

## Modüller (web/oryantiring/)
`ayar.js`: `export const FIREBASE={apiKey,authDomain,projectId}; export const FIRESTORE_KOK` (REST documents kökü). `location.hostname` localhost/127.0.0.1 ise emülatör (127.0.0.1:8080, auth 127.0.0.1:9099, proje demo-oryantiring).
`cekirdek.js` — SAF mantık, DOM/ağ yok, Node'da test edilir:
- `ALFABE, jetonUret(n), ozet(kod,jeton):Promise<string>, qrOku(metin):{tur:'nokta',jeton}|{tur:'parkur',kod}|null` (tam URL, `#q=..`, yalın jeton kabul; başka alan adını reddet; küçük harf düzelt)
- `yeniKosu({kod,ad,tur,sinif}) -> kosu` ; `kosu`: sonuç alanları + `id, kod, gonderildi:bool, surum:int`
- `okut(parkur, kosu, ozetDegeri, simdiMs) -> {kosu, olay, hedef?, beklenen?, eksik?}`; olay: `basladi | dogru | tekrar | sira-yanlis | yabanci | once-basla | zaten-basladi | bitti | bitis-eksik | kosu-kapali`.
  Girdi değiştirilmez. `sira-yanlis` yanlis'i 1 artırır, `yabanci` artırmaz. Eksikle bitiş önce `bitis-eksik` döner; `okut(...,{eksikleBitir:true})` bitirir. Aynı hedef art arda `tekrar`.
- `siradaki(parkur,kosu)`, `araSureler(parkur,kosu)`, `supheli(parkur,sonuc):int[]` (minAra'dan kısa araların dizinleri),
- `sirala(parkur,sonuclar)`: bitirenler: bulunan çok→az, sonra süre kısa→uzun; sonra koşanlar (bulunan çok), sonra bırakanlar; eşitlere aynı sıra (`sira`, yalnız bitirenlerde).
- `sureYaz(ms)` → `4:07` ya da `1:02:09`; `csv(parkur,sonuclar)` → BOM + `;` ayraçlı, `= + - @` ile başlayan hücre başına `'`.
`kamera.js`: `kameraAc(video, geriCagri):Promise<{kapat()}>`; arka kamera; BarcodeDetector varsa o, yoksa jsQR (`kutuphane/jsQR.js`, klasik betik, `window.jsQR`); ~8 kare/sn; aynı kod ancak 2,5 sn kadrajdan çıktıktan sonra yeniden bildirilir; hata kodları `izin-yok|kamera-yok|mesgul|desteklenmiyor`. Sayfa gizlenince kapat, geri gelince aç.
`esitle.js`: localStorage kuyruğu; REST `documents:commit` + `setToServerValue: REQUEST_TIME` (PATCH sunucu zamanı yazamaz); çevrimdışı, `online`, görünür olma ve 15 sn'de bir dener; üstel bekleme; 403/400'de `get` ile var mı bakar, yoksa `reddedildi` işaretler ama yerelden silmez. Bir sayfada birden çok koşu bekleyebilir (ortak tablet).
`app.js`: öğrenci ekranı. `sw.js`: kapsam `/oryantiring/`, kabuğu önbelleğe alır, önce ağ (3 sn) sonra önbellek; `/oryantiring/ogretmen/` ve googleapis isteklerine dokunmaz.
`ogretmen/ogretmen.js`: öğretmen paneli.

localStorage: `ory.kosu` (etkin), `ory.kuyruk`, `ory.parkur.KOD`, `ory.kimlik` (son ad/tür/sınıf). Yazma hatası yakalanır ve kullanıcıya söylenir. Sayfa yenilenince koşu aynen sürer.

## Öğrenci sayfası — DOM (id'ler sabit). Bölümler `<section class="ekran" hidden>`; app.js yalnız `hidden` değiştirir.
- `ekran-katil`: `form#katil-form` → `#kod` , `input[name=tur]` radyo birey/takim, `#ad` (maxlength 24), `#ad-etiket`, `#sinif` (isteğe bağlı), `#katil-dugme`, `#katil-hata`. Not: "Gerçek ad-soyad yerine takma ad yaz."
- `ekran-kosu`: `#parkur-ad`, `#kosu-ad`, `#sure`, `#sayac` ("3/8"), `#ilerleme` (çocukları app.js üretir: `<li class="nokta bulundu|siradaki|bekliyor">no</li>`), `#yonerge`, `#kamera-kutu` > `video#video` + `.nisan`, `#kamera-ac`, `#kamera-hata`, `#elle-form` > `#elle-kod`, `#birak`, `#bildirim` (role=status; `data-tip=iyi|uyari|hata`)
- `ekran-sonuc`: `#sonuc-baslik`, `#sonuc-sure`, `#sonuc-ozet`, `#ara-liste` (`<li><span class=no><span class=ad><span class=ara>`), `#yeni-kosu`
- Her ekranda: `#baglanti` (`data-durum=gonderildi|bekliyor|cevrimdisi|reddedildi`)
- `dialog#onay`: `#onay-baslik`, `#onay-metin`, `#onay-evet`, `#onay-hayir`

## Öğretmen sayfası — DOM
- `ekran-giris`: `form#giris-form` `#eposta` `#sifre` `#giris-hata`
- `ekran-panel`: sekmeler `button[data-sekme=sonuclar|parkurlar|noktalar]`, `#cikis`, `#panel-hata`
- `sekme-sonuclar`: `#sonuc-parkur` select, `#sinif-suz` select, `#ozet-kosan` `#ozet-biten` `#ozet-birakan`, `#sonuc-tablo` tbody (sütunlar: sıra, ad, sınıf, durum, bulunan, süre, yanlış, uyarı, işlem), `#sonuc-bos`, `#csv-indir`, `#sonuclari-sil`; satıra dokununca `dialog#ayrinti` (`#ayrinti-baslik`, `#ayrinti-liste`, `#ayrinti-sil`)
- `sekme-parkurlar`: `#parkur-yeni`, `#parkur-liste` (kart `<li class="parkur-kart">`: ad, kod, açık/kapalı, Katılma QR'ı, Düzenle, Aç/Kapat, Sil); `dialog#parkur-dialog` > `form#parkur-form`: `#p-ad`, `input[name=mod]`, `#p-minara`, `#p-noktalar` (eklenebilir hedefler), `#p-sira` (seçilenler, yukarı/aşağı düğmeli), `#p-hata`, `#p-kaydet`, `#p-vazgec`; `dialog#katilma` (`#katilma-qr`, `#katilma-kod`, `#katilma-kapat`) — projeksiyonda okunacak kadar büyük
- `sekme-noktalar`: `#nokta-toplu` form (`#n-adet`: hedef sayısı; ilk seferde başlangıç+bitiş de üretir), `#nokta-liste` (ad düzenlenir, sil), `#yazdir`; `#baski` (yalnız `@media print`): `#baski-duzen` 4/8/1: `.baski-yaprak` içinde `.baski-kart` ya da 1'de tam sayfa `<article class="baski-sayfa">` > `.isaret`, `.baski-no`, `.baski-ad`, `.baski-qr` (svg), `.baski-jeton`
- `dialog#onay` öğrencidekiyle aynı.
Koşusu olan parkurun hedefleri düzenlenemez (yalnız ad/minAra/açık); "Kopyala" ile yeni parkur açılır.
