# Faz 20: Ücretsiz Sürümü Genişletme

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 19](faz-19.md) tamamlanmış ve commit'lenmiş olmalı | 1–2 gün | `faz-20-ucretsiz-genisletme` | [Faz 21](faz-21.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Ücretsiz plandaki 5 abonelik sınırını kaldırmak; bütçe uyarısı, dışa aktarma ve ortak aboneliği herkese açmak; aylık sade raporu ve ayda bir yapay zekâ rapor yorumunu ücretsiz yapmak. Yapay zekâ önerileri, asistan ve senaryo Premium kalır.

## 🚫 Kapsam dışı
Ana ekran widget'ı, telefon uygulaması, ülkeye göre fiyatlar. Her düzenli ödeme (Faz 21), kart takibi (Faz 22), bekçi kedi / rozet / davet (Faz 23), canlı yayın (Faz 24).

## 📌 Yeni faz kuralları
- Önce mevcut koda bak; var olanı baştan yazma, genişlet.
- Yalnızca ekleme yapan migration kullan. `migrate reset` ve `db push` yasak.
- Kullanıcı yalnızca kendi verisine erişsin. Para kuruş cinsinden tamsayı.
- Yeni metinler 9 çeviri dosyasına da eklensin. 360 px mobil, gündüz ve gece teması kontrol edilsin.
- Yeni hesaplara test yazılsın; lint, typecheck, test ve build geçsin.

## ✅ Yapılacaklar (TODO)

- [x] `docs/YAPILACAKLAR.md` içindeki "Faz 20" maddelerini de yap ve orada işaretle

### Sınır ve özellik izni
- [x] 5 abonelik sınırı tamamen kalksın (ekleme, yeniden açma, arayüz kilidi)
- [x] Özellik izni özelliğe göre verilsin: `budget_alerts`, `export` ve `shared` herkese açık; `ai_suggestions` Premium
- [x] Aylık sade rapor (yalnızca rakamlar) ücretsiz olsun
- [x] Ayda bir yapay zekâ rapor yorumu ücretsiz; fazlası Premium
- [x] Ücretsiz yorum hakkı sunucuda sayılsın, eşzamanlı isteklerle aşılamasın, hata olursa yanmasın
- [x] Asistan ve senaryo Premium kalsın
- [x] Premium sayfası ve karşılaştırma tablosu yeni duruma göre düzelsin

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Özellik izni sunucuda `hasFeature()` ile kontrol edilir; ücretsiz yorum hakkı istemciden değil veritabanından sayılır; başka kullanıcının hakkı tüketilemez. | ☑ |
| **(ii) Performans ve Hız** | Yetki kontrolü mevcut plan sorgusunu kullanır; rapor rakamları her açılışta hesaplanır, yapay zekâ yorumu ayda bir üretilir. | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Kilitli özellik gizlenmez; ücretsiz kullanıcı sade raporu ve kalan yorum hakkını görür; asistan/senaryo için "Premium ile aç" durur. | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | Premium karşılaştırma tablosu ve rapor ekranı 360 / 768 / 1280 px ile açık ve koyu temada kontrol edilir. | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [x] Ücretsiz hesap 5'ten fazla abonelik ekleyebilir
- [x] Ücretsiz hesap bütçe uyarısı, CSV dışa aktarma ve ortak aboneliği kullanabilir
- [x] Ücretsiz hesap aylık raporda rakamları görür; asistan ve senaryo kilitli kalır
- [x] Ücretsiz hesap ayda bir yapay zekâ rapor yorumu alır; ikinci istek Premium ister
- [x] Yapay zekâ hata verirse ücretsiz hak yanmaz; iki eşzamanlı istek hakkı iki kez kullanamaz
- [x] Premium sayfasındaki tablo yeni ücretsiz/Premium ayrımını gösterir
- [x] Uç durumlar: oturumsuz CSV isteği 401; başka kullanıcının raporu görünmez; ay değişince yeni ücretsiz hak açılır; 360 px'te tablo yatay taşmaz

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 20'sini yapıyoruz. Ekteki roadmap/faz-20.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [x] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm test && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [x] Commit + push: `git commit -m "feat(faz-20): ücretsiz sürümü genişletme"` → `dev` dalına Pull Request (birleştirilmez)
- [x] **Çıktı:** Sınırsız ücretsiz abonelik, açık bütçe/dışa aktarma/ortak kullanım, aylık sade rapor ve ayda bir ücretsiz YZ yorumu.
