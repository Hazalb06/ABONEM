# Faz 23: Bekçi Kedi, Rozetler ve Davet

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 22](faz-22.md) tamamlanmış ve commit'lenmiş olmalı | 2 gün | `faz-23-bekci-kedi-davet` | [Faz 24](faz-24.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Bekçi kedi uyarıları, rozetler, yıl sonu özeti, arkadaş davetiyle bir ay Premium ve isteğe bağlı maaşla "kaç saatlik emek" hesabını eklemek.

## 🚫 Kapsam dışı
Ana ekran widget'ı, telefon uygulaması, ülkeye göre fiyatlar. Canlı yayın (Faz 24). Uydurma kesin fiyatla karşılaştırma yapılmaz.

## 📌 Yeni faz kuralları
- Önce mevcut koda bak; var olanı baştan yazma, genişlet.
- Yalnızca ekleme yapan migration kullan. `migrate reset` ve `db push` yasak.
- Kullanıcı yalnızca kendi verisine erişsin. Para kuruş cinsinden tamsayı.
- Yeni metinler 9 çeviri dosyasına da eklensin. 360 px mobil, gündüz ve gece teması kontrol edilsin.
- Yeni hesaplara test yazılsın; lint, typecheck, test ve build geçsin.

## ✅ Yapılacaklar (TODO)

- [ ] `docs/YAPILACAKLAR.md` içindeki "Faz 23" maddelerini de yap ve orada işaretle

### Bekçi kedi ve özet
- [ ] Deneme bitmeden bir gün önce uyarı
- [ ] Ayda bir "Bu ay hiç açtın mı?" sorusu ve boşa giden para
- [ ] "Bu yıl ne kadar verdin" kartı
- [ ] Rozetler
- [ ] Renkli yıl sonu özeti
- [ ] Uydurma kesin fiyatla karşılaştırma yapılmasın

### Davet
- [ ] Arkadaş daveti: davet edilen e-postasını doğrulayınca davet edene bir ay Premium
- [ ] Aynı kişi bir kez sayılsın, kendini davet edemesin
- [ ] Ödemeli Premium'da süre uzasın; `provider` ve ödeme bilgileri ezilmesin

### Maaş
- [ ] Maaşa göre "kaç saatlik emek" hesabı
- [ ] Maaş isteğe bağlı ve silinebilir
- [ ] Abonelik eklenince kısa bir para sesi çalsın; ayarlarda sesi kapatma düğmesi olsun.

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Davet kendi kendini ve aynı kişiyi ikinci kez saymaz; Premium uzatılırken ödeme `provider` bilgisi korunur; maaş yalnızca sahibine görünür. | ☐ |
| **(ii) Performans ve Hız** | Aylık soru ve rozetler mevcut kullanım kayıtlarından hesaplanır; yıl özeti gereksiz YZ çağrısı yapmaz. | ☐ |
| **(iii) Kullanıcı Deneyimi (UX)** | Bekçi kedi yargılamadan sorar; davet ödülü e-posta doğrulanınca gelir; maaş boş bırakılabilir ve silinebilir. | ☐ |
| **(iv) Front-End Tasarım Kalitesi** | Rozetler ve yıl sonu kartları token renkleriyle; 360 px, açık ve koyu tema kontrol edilir. | ☐ |

## 🧪 Kabul Kriterleri ve Testler
- [ ] Deneme bitmeden bir gün önce uyarı çıkar
- [ ] Ayda bir kullanım sorusu sorulur; hayır cevabında boşa giden para görünür
- [ ] "Bu yıl ne kadar verdin" kartı ve renkli yıl sonu özeti açılır
- [ ] Rozetler gerçek eyleme göre verilir
- [ ] Davet edilen e-postasını doğrulayınca davet eden bir ay Premium alır
- [ ] Aynı kişi ikinci kez sayılmaz; kullanıcı kendini davet edemez
- [ ] Ödemeli Premium'da süre uzar; `provider` ve ödeme bilgileri durur
- [ ] Maaş girilince saatlik emek görünür; maaş silinebilir
- [ ] Uç durumlar: doğrulanmamış davet ödül vermez; başka kullanıcının daveti kullanılamaz; maaş 0 iken hesap yapılmaz; 360 px'te yıl sonu kartları taşmaz

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 23'ünü yapıyoruz. Ekteki roadmap/faz-23.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [ ] Tüm TODO ve kabul kriterleri işaretlendi
- [ ] `npm run lint && npm run typecheck && npm test && npm run build` hatasız
- [ ] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [ ] Commit + push: `git commit -m "feat(faz-23): bekçi kedi, rozetler ve davet"` → `dev` dalına Pull Request ile birleştir
- [ ] **Çıktı:** Bekçi kedi uyarıları, rozetler, yıl sonu özeti, davetle Premium ve isteğe bağlı emek hesabı.
