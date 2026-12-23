# Oryantiring Tasarım Notu

`SOZLESME.md` içindeki tüm sabit `id`, `name`, `data-*` ve temel sınıflar birebir korunmuş, ayrıca `app.js` ve `ogretmen.js` ile tam uyumlu olacak biçimde ek sınıflar/öznitelikler stillendirilmiştir:

## Öğrenci (`web/oryantiring/stil.css`)
- **Ekran geçişi**: Yalnızca `hidden` özniteliği değiştirilir (`[hidden]{display:none!important}`).
- **`#baglanti`**: `data-durum="gonderildi" | "bekliyor" | "cevrimdisi" | "reddedildi"` için renk + simge ayrımı vardır. Metin boşsa veya `hidden` ise gizlenir.
- **`#bildirim`**: `data-tip="iyi" | "uyari" | "hata"` için renk + simge (onay / uyarı üçgeni / dur) ayrımı vardır. Akışı kaydırmadan yüzer; `hidden` veya boş metinle gizlenir.
- **`#ilerleme`**: `<li class="nokta bulundu|siradaki|bekliyor">no</li>`. `.bulundu` üzerinde onay simgesi otomatik görünür.
- **`#ara-liste`**: `<li><span class="no"></span><span class="ad"></span><span class="ara"></span></li>` (şüpheli aralar için isteğe bağlı `li.supheli`).
- **`#kamera-kutu` / `#kamera-ac` / `#kamera-hata`**: Kardeş öğelerdir; `#kamera-kutu` gizliyken `#kamera-ac` ve `#kamera-hata` ortalanır, kamera açıkken `#kamera-kutu` en geniş alanı kaplar ve `#kamera-ac` ("Kamerayı kapat") altında sığar (`375×667` kaydırmasız).

## Öğretmen (`web/oryantiring/ogretmen/ogretmen.css`)
- **Sekmeler (`button[data-sekme]`)**: Etkin sekme `aria-selected="true"` (ayrıca `aria-pressed="true"`, `.etkin`, `.aktif`) ile vurgulanır.
- **Sonuç tablosu (`table#sonuc-tablo` > `tbody`)**:
  - `tr[data-durum="kosuyor" | "bitti" | "birakti"]` içindeki `td.durum` hücresi renk + simgeli durum rozeti olarak biçimlenir (ayrıca bağımsız `.rozet`, `.rozet-kosuyor`, `.rozet-bitti`, `.rozet-birakti`, `.rozet-uyari` sınıfları da tanımlıdır).
  - `td.uyari.supheli` sarı uyarı vurgusu alır.
  - `button.tehlike` silme düğmesi stilini alır.
  - `<= 820px` ekranlarda tablo satırları yatay taşmadan kart düzenine döner.
- **Ayrıntı listesi (`#ayrinti-liste`)**: `li`, `li.supheli`, `.no`, `.ad`, `.ara`.
- **Parkur kartı (`#parkur-liste` > `li.parkur-kart`)**: `data-acik="true" | "false"`, `.ad`, `.kod`, `.durum`, `.dugmeler`, boş liste için `li.bos`.
- **Parkur formu (`#p-noktalar`, `#p-sira`)**: `.nokta-sec`, `.bos`, `#p-sira li .ad`.
- **Nokta listesi (`#nokta-liste`)**: `li[data-tur="basla" | "hedef" | "bitis"]`, `.no`, `.jeton`, boş liste için `li.bos`.
- **A4 Baskı (`#baski`)**: Ekranda gizli; `@media print` içinde yalnızca `#baski` görünür. `<article class="baski-sayfa">` içinde `.isaret` (CSS ile turuncu-beyaz köşegen bayrak, siyah-beyaz yazıcıya da uyumlu), `.baski-no`, `.baski-ad`, `.baski-qr` (`116mm × 116mm` SVG + her yönde `10mm` beyaz sessiz alan), `.baski-jeton`.
