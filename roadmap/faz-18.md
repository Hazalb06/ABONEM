# Faz 18: Güvenlik ve Performans Sertleştirme

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| E | [Faz 17](faz-17.md) tamamlanmış ve commit'lenmiş olmalı | 2 gün | `faz-18-guvenlik-performans` | [Faz 19](faz-19.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Canlıya çıkmadan önce tüm uygulamayı güvenlik (OWASP Top 10) ve performans açısından denetleyip sertleştirmek.

## 🚫 Kapsam dışı
Yeni özellik eklemek.

## ✅ Yapılacaklar (TODO)

### Güvenlik
- [x] Güvenlik başlıkları (`next.config.ts` headers): Content-Security-Policy (nonce'lu), Strict-Transport-Security, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors 'none'
- [x] Upstash Ratelimit: giriş/kayıt (5/dk), şifre sıfırlama (3/saat), YZ uç noktaları (kota + 10/dk), check-in
- [x] Tüm Server Action ve API rotalarını listele → her birinde `requireUser()`, Zod, sahiplik kontrolü olduğunu tablo hâlinde doğrula (`docs/GUVENLIK_DENETIMI.md`)
- [x] `npm audit` ve Dependabot uyarılarını temizle
- [x] Hata sayfalarında yığın izi (stack trace) gösterilmediğini doğrula; loglarda e-posta/token yok
- [x] KVKK: aydınlatma metni, çerez bilgilendirmesi (yalnızca zorunlu çerez kullanılıyorsa bilgilendirme yeterli)

### Performans
- [x] `@next/bundle-analyzer` ile paket analizi; 100 KB üzeri gereksiz istemci kodunu böl/kaldır
- [x] Görseller `next/image`, servis logoları SVG/harf avatarı
- [x] Veritabanı: yavaş sorguları bul (Prisma log), eksik index ekle
- [x] Önbellek stratejisi: katalog ve kurlar önbellekli, kişisel veri önbelleksiz
- [ ] Hedefler: mobil Lighthouse Performance ≥ 90, LCP < 2,5 sn, CLS < 0,1, INP < 200 ms
  - 27.12.2026 ölçümü: Performance ve LCP tuttu (`/` 96 / 0,9 sn, `/giris` 100 / 0,8 sn). `/` CLS 0,126 kaldı (yükleme kartı). INP ölçülemedi. Bu yüzden madde açık bırakıldı.

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Bu fazın ana konusu; denetim tablosu `docs/GUVENLIK_DENETIMI.md` olarak repoya eklenir. | ☑ |
| **(ii) Performans ve Hız** | Bu fazın ana konusu; önce/sonra Lighthouse skorları `docs/PERFORMANS.md` dosyasına eklenir. | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Hız sınırına takılan kullanıcıya "Çok fazla deneme, 1 dakika sonra tekrar dene" mesajı. | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | Optimizasyon sonrası görsel bozulma olmadığı 3 ekran genişliğinde kontrol edilir. | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [x] securityheaders.com (canlı öncesi yerel tünel ile) veya tarayıcıda başlıklar doğrulandı
- [x] Hız sınırı testi: 6. giriş denemesi 429 döner
- [x] Denetim tablosunda tüm uç noktalar ✅
- [x] Lighthouse mobil: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 90
- [x] Uç durumlar: başka kullanıcının abonelik ID'si ile istek → 404; süresi dolmuş oturumla Server Action → giriş sayfasına yönlendirme; 10.000+ karakterlik girdi → 400 (sunucu çökmez); yanlış `CRON_SECRET` ile cron isteği → 401

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 18'ini yapıyoruz. Ekteki roadmap/faz-18.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [ ] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [x] Commit + push: `git commit -m "feat(faz-18): güvenlik ve performans sertleştirme"` → `dev` dalına Pull Request ile birleştir
- [x] **Çıktı:** Güvenlik ve performans denetim raporları, sertleştirilmiş uygulama.
