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
- [ ] Güvenlik başlıkları (`next.config.ts` headers): Content-Security-Policy (nonce'lu), Strict-Transport-Security, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors 'none'
- [ ] Upstash Ratelimit: giriş/kayıt (5/dk), şifre sıfırlama (3/saat), YZ uç noktaları (kota + 10/dk), check-in
- [ ] Tüm Server Action ve API rotalarını listele → her birinde `requireUser()`, Zod, sahiplik kontrolü olduğunu tablo hâlinde doğrula (`docs/GUVENLIK_DENETIMI.md`)
- [ ] `npm audit` ve Dependabot uyarılarını temizle
- [ ] Hata sayfalarında yığın izi (stack trace) gösterilmediğini doğrula; loglarda e-posta/token yok
- [ ] KVKK: aydınlatma metni, çerez bilgilendirmesi (yalnızca zorunlu çerez kullanılıyorsa bilgilendirme yeterli)

### Performans
- [ ] `@next/bundle-analyzer` ile paket analizi; 100 KB üzeri gereksiz istemci kodunu böl/kaldır
- [ ] Görseller `next/image`, servis logoları SVG/harf avatarı
- [ ] Veritabanı: yavaş sorguları bul (Prisma log), eksik index ekle
- [ ] Önbellek stratejisi: katalog ve kurlar önbellekli, kişisel veri önbelleksiz
- [ ] Hedefler: mobil Lighthouse Performance ≥ 90, LCP < 2,5 sn, CLS < 0,1, INP < 200 ms

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Bu fazın ana konusu; denetim tablosu `docs/GUVENLIK_DENETIMI.md` olarak repoya eklenir. | ☐ |
| **(ii) Performans ve Hız** | Bu fazın ana konusu; önce/sonra Lighthouse skorları `docs/PERFORMANS.md` dosyasına eklenir. | ☐ |
| **(iii) Kullanıcı Deneyimi (UX)** | Hız sınırına takılan kullanıcıya "Çok fazla deneme, 1 dakika sonra tekrar dene" mesajı. | ☐ |
| **(iv) Front-End Tasarım Kalitesi** | Optimizasyon sonrası görsel bozulma olmadığı 3 ekran genişliğinde kontrol edilir. | ☐ |

## 🧪 Kabul Kriterleri ve Testler
- [ ] securityheaders.com (canlı öncesi yerel tünel ile) veya tarayıcıda başlıklar doğrulandı
- [ ] Hız sınırı testi: 6. giriş denemesi 429 döner
- [ ] Denetim tablosunda tüm uç noktalar ✅
- [ ] Lighthouse mobil: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 90
- [ ] Uç durumlar: başka kullanıcının abonelik ID'si ile istek → 404; süresi dolmuş oturumla Server Action → giriş sayfasına yönlendirme; 10.000+ karakterlik girdi → 400 (sunucu çökmez); yanlış `CRON_SECRET` ile cron isteği → 401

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
- [ ] `npm run lint && npm run typecheck && npm run build` hatasız
- [ ] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [ ] Commit + push: `git commit -m "feat(faz-18): güvenlik ve performans sertleştirme"` → `dev` dalına Pull Request ile birleştir
- [ ] **Çıktı:** Güvenlik ve performans denetim raporları, sertleştirilmiş uygulama.
