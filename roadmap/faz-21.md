# Faz 21: Her Düzenli Ödeme

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 20](faz-20.md) tamamlanmış ve commit'lenmiş olmalı | 2 gün | `faz-21-her-duzenli-odeme` | [Faz 22](faz-22.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Uygulama aboneliklerinin yanında kira, fatura, taksit gibi her düzenli ödemeyi kaydetmek; her ay değişen tutarı ve taksit sayısını takip etmek.

## 🚫 Kapsam dışı
Ana ekran widget'ı, telefon uygulaması, ülkeye göre fiyatlar. Kart takibi (Faz 22), bekçi kedi / rozet / davet (Faz 23), canlı yayın (Faz 24). Uydurma fiyat yazılmaz.

## 📌 Yeni faz kuralları
- Önce mevcut koda bak; var olanı baştan yazma, genişlet.
- Yalnızca ekleme yapan migration kullan. `migrate reset` ve `db push` yasak.
- Kullanıcı yalnızca kendi verisine erişsin. Para kuruş cinsinden tamsayı.
- Yeni metinler 9 çeviri dosyasına da eklensin. 360 px mobil, gündüz ve gece teması kontrol edilsin.
- Yeni hesaplara test yazılsın; lint, typecheck, test ve build geçsin.

## ✅ Yapılacaklar (TODO)

- [x] `docs/YAPILACAKLAR.md` içindeki "Faz 21" maddelerini de yap ve orada işaretle

### Katalog ve kayıt
- [x] `docs/YAPILACAKLAR.md` içindeki kategoriler ve hazır seçenekler eklensin
- [x] Listede yoksa kendi adıyla eklenebilsin
- [x] Uydurma fiyat yazılmasın; doğrulanamayan tutar boş kalsın

### Değişen tutar ve taksit
- [x] Her ay değişen tutar girilebilsin
- [x] Taksit sayısı girilebilsin; son taksitten sonra ödeme beklenmesin
- [x] Toplam, takvim, bütçe ve hatırlatmalar değişen tutara ve taksite uysun

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Yeni kayıtlar `requireUser()` ve `userId` ile korunur; tutar ve taksit Zod ile sınırlanır; ham SQL yok. | ☑ |
| **(ii) Performans ve Hız** | Katalog önbelleği korunur; taksit ve değişken tutar sorguları N+1 üretmez. | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Ekleme en fazla 3 adım kalır; listede yoksa kendi adıyla ekleme görünür; son taksitten sonra hatırlatma gelmez. | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | Yeni kategoriler mevcut kategori renk haritasını kullanır; 360 px, açık ve koyu tema kontrol edilir. | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [x] Kira, fatura ve listedeki diğer hazır seçenekler eklenebilir
- [x] Listede olmayan ödeme kendi adıyla kaydedilir
- [x] Fiyatı bilinmeyen hazır seçenekte uydurma tutar görünmez
- [x] Değişen tutar kaydedilince aylık toplam güncellenir
- [x] Son taksitten sonra takvim ve hatırlatmada ödeme beklenmez
- [x] Uç durumlar: taksit sayısı 0 veya negatif reddedilir; başka kullanıcının ödemesi 404; 0 ₺ kayıt bozulmaz; 360 px'te form taşmaz

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 21'ini yapıyoruz. Ekteki roadmap/faz-21.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [x] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm test && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [x] Commit + push: `git commit -m "feat(faz-21): her düzenli ödeme"` → `dev` dalına Pull Request ile birleştir
- [x] **Çıktı:** Aboneliklerin yanında her düzenli ödeme, değişen tutar ve taksit takibi.
