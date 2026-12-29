# Faz 24: Canlı Yayın (Sunucu, Alan Adı, SSL)

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| F | [Faz 23](faz-23.md) tamamlanmış ve commit'lenmiş olmalı | 1 gün | `faz-24-canli-yayin` | Teslim 🎉 |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

> Eski `faz-20-canli-yayin` dalındaki commit bu faza alınacak. O dal silinmez ve bu genişletme sırasında birleştirilmez.

## 🎯 Amaç
Abonem'i Vercel'e yükleyip alan adına bağlamak, SSL'in aktif olduğunu ve tüm fonksiyonların canlıda çalıştığını doğrulamak; teslim dosyalarını tamamlamak.

## 🚫 Kapsam dışı
—

## ✅ Yapılacaklar (TODO)

- [x] `docs/YAPILACAKLAR.md` içindeki "Faz 24" maddelerini de yap ve orada işaretle
- [x] Eski `faz-20-canli-yayin` dalındaki yayın commit'ini bu faza al

### Yayın
- [x] Vercel'de GitHub reposunu içe aktar; production dalı `main`
- [ ] Production ortam değişkenlerini Vercel paneline gir (DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL, Google, Resend, Upstash, iyzico sandbox, AI Gateway, CRON_SECRET, VAPID) — site, veritabanı ve yapay zekâ canlıda çalışıyor; iyzico kapalı
- [x] Build komutu: `prisma generate && prisma migrate deploy && next build`
- [x] `vercel.json` cron'ları (kur, hatırlatma) aktif
- [x] `dev` → `main` birleştirme (Pull Request ile) → otomatik yayın

### Alan adı ve SSL
- [x] Alan adı bağla (ör. `abonem.com.tr` / `abonem.app` ya da ücretsiz `abonem.vercel.app`); DNS kayıtlarını yap — ücretsiz `abonem-hazal.vercel.app` kullanıldı
- [x] HTTPS zorunlu, SSL sertifikası aktif (Vercel otomatik), `www` → kök yönlendirmesi (vercel.app adresinde gerekmez)
- [ ] Google OAuth yönlendirme adresine canlı alan adını ekle; `BETTER_AUTH_URL` canlı adres
- [ ] Resend'de alan adı doğrulaması (SPF/DKIM) veya test göndericisi

### Canlı doğrulama
- [ ] Canlıda tam tur: kayıt, giriş, abonelik ekle, takvim, check-in, kâr/zarar, Premium (sandbox/demo), YZ önerisi, PWA yükleme, hesap silme — ana akış canlıda çalışıyor; Google ile giriş, e-posta, bildirim ve telefona yükleme denenecek
- [ ] Lighthouse (canlı URL) ve securityheaders.com sonuçlarını `docs/` klasörüne ekle
- [x] README künyesine **Canlı Sunucu (Demo) URL** yaz; kapak sayfasıyla birebir eşitle
- [ ] `CHANGELOG.md` → v1.0.0; GitHub'da `v1.0.0` sürüm etiketi (release)
- [x] `docs/IMZA_TAKIP.md` ve teslim belgelerini tamamla

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | SSL aktif, HSTS başlığı canlıda görünüyor; production anahtarları repoda yok (son kontrol: `git log -p | grep -i secret`). | ☑ |
| **(ii) Performans ve Hız** | Canlı URL'de mobil Lighthouse ≥ 90; Vercel bölgesi Avrupa (fra1) seçildi. | ☐ |
| **(iii) Kullanıcı Deneyimi (UX)** | Canlıda Türkçe karakterler, saat dilimi (Europe/Istanbul) ve e-postalar doğru. | ☐ |
| **(iv) Front-End Tasarım Kalitesi** | Canlıda favicon, PWA ikonu, paylaşım önizlemesi (Open Graph görseli) görünüyor. | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [x] Canlı URL HTTPS ile açılıyor, tarayıcıda kilit simgesi var
- [ ] Tüm fonksiyonlar canlıda çalışıyor (yukarıdaki tam tur listesi ✅)
- [ ] Cron işleri Vercel panelinde başarılı çalışmış görünüyor
- [x] README'deki demo URL ve GitHub linki kapak sayfasıyla aynı
- [ ] Uç durumlar: `http://` adresi otomatik `https://` adresine yönleniyor; olmayan bir sayfa özel 404 sayfasını gösteriyor; veritabanı geçici olarak erişilemezse kullanıcı dostu hata sayfası çıkıyor; mobil (360 px) cihazda tüm akış çalışıyor — https yönlendirmesi ve 404 sayfası canlıda doğrulandı; veritabanı kesintisi denenmedi

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 24'ünü yapıyoruz. Ekteki roadmap/faz-24.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [ ] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [x] Commit + push: `git commit -m "feat(faz-24): canlı yayın (sunucu, alan adı, ssl)"` → `dev` dalına Pull Request ile birleştir
- [x] **Çıktı:** Canlıda çalışan Abonem (`v1.0.0` etiketi henüz atılmadı).
