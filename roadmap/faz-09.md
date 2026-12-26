# Faz 09: Yenileme Takvimi ve Hatırlatmalar

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 08](faz-08.md) tamamlanmış ve commit'lenmiş olmalı | 2 gün | `faz-09-takvim-hatirlatma` | [Faz 10](faz-10.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Ödeme takvimi görünümü ve yenileme/deneme bitişi hatırlatmalarını (uygulama içi + e-posta) kurmak.

## 🚫 Kapsam dışı
Web push bildirimleri (Faz 17).

## ✅ Yapılacaklar (TODO)

### Takvim
- [x] `/takvim`: aylık takvim ızgarası; ödeme olan günlerde servis avatarları ve gün toplamı; güne dokununca ayrıntı
- [x] Liste görünümü (mobilde varsayılan)
- [x] `.ics` dışa aktarma: tüm yenilemeleri Google/Apple Takvim'e ekle

### Hatırlatmalar
- [x] Kurallar: yenilemeden X gün önce (kullanıcı seçer: 1/3/7), deneme bitişinden 3 gün ve 1 gün önce
- [ ] Günlük cron `/api/cron/reminders`: bildirilecekleri bul → `Notification` kaydı oluştur → e-posta tercihi açıksa Resend ile gönder — RESEND_API_KEY eklendi, bildirim kaydı doğrulandı; hatırlatma e-postası denenecek
- [x] Aynı bildirim iki kez gönderilmez (benzersiz anahtar: subscriptionId + tür + tarih)
- [x] Yenileme tarihi geçen otomatik yenilemeli aboneliklerin `nextRenewalDate` değeri ileri alınır
- [x] Uygulama içi bildirim merkezi (zil ikonu + okunmamış sayısı)

### E-posta
- [x] Basit, mobil uyumlu Türkçe e-posta şablonu; her e-postada "bildirimleri kapat" bağlantısı

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Cron uç noktaları CRON_SECRET ile korunur; e-posta içinde hassas veri yok; abonelikten çıkma bağlantısı imzalı (token). | ☑ |
| **(ii) Performans ve Hız** | Cron tek sorguda tüm uygun abonelikleri çeker, toplu işler; e-postalar sıraya alınır. | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Bildirim tercihleri profilde tek ekranda; bildirim metinleri net: "Netflix 229,99 ₺ yarın yenilenecek". | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | Takvimde bugün vurgulu; yoğun günler daha koyu (tutar ısı haritası). | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [ ] Yarın yenilenecek abonelik için bildirim oluşuyor ve e-posta gidiyor (Resend test modu) — bildirim oluştu; RESEND_API_KEY eklendi, hatırlatma e-postası denenecek
- [x] Cron iki kez çalıştırılınca kopya bildirim yok
- [x] `.ics` dosyası Google Takvim'e sorunsuz içe aktarılıyor
- [x] Uç durumlar: 29 Şubat yıllık abonelik → 28 Şubat'ta hatırlatma; saat dilimi Europe/Istanbul; bildirimleri kapatan kullanıcıya e-posta gitmiyor

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 09'ini yapıyoruz. Ekteki roadmap/faz-09.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [ ] Tüm TODO ve kabul kriterleri işaretlendi — hatırlatma e-postası denemesi kaldı
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [x] Commit + push: `git commit -m "feat(faz-09): yenileme takvimi ve hatırlatmalar"` → `dev` dalına birleştirildi
- [x] **Çıktı:** Ödeme takvimi + hatırlatma sistemi.
