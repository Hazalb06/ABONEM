# Faz 03: Veritabanı Şeması

| Aşama | Ön koşul | Tahmini süre | Git dalı | Sonraki |
|---|---|---|---|---|
| D | [Faz 02](faz-02.md) tamamlanmış ve commit'lenmiş olmalı | 1–2 gün | `faz-03-veritabani` | [Faz 04](faz-04.md) |

> ⚠️ Bu faz yapay zekâ asistanında **yeni ve ayrı bir sohbette** çalıştırılır. Sohbete yalnızca bu dosya, `.cursor/rules/` ve gerekirse `docs/TEKNOLOJILER.md` verilir. Önceki fazların sohbetleri taşınmaz (token dostu).

## 🎯 Amaç
Neon PostgreSQL ve Prisma ORM 7 ile Abonem'in veri modelini kurmak, ilk migration'ı oluşturmak ve popüler servis kataloğunu örnek veriyle (seed) doldurmak.

## 🚫 Kapsam dışı
Kullanıcı arayüzü; giriş sistemine ait tablolar (Faz 04'te Better Auth üretecek).

## ✅ Yapılacaklar (TODO)

### Kurulum
- [x] Neon'da ücretsiz proje aç; `DATABASE_URL` (pooled) ve `DIRECT_URL` değerlerini `.env` dosyasına yaz (asla commit etme)
- [x] `npm i -E prisma@7 @prisma/client@7 @prisma/adapter-pg pg` + `npm i -D -E tsx`
  > ⚠️ Sürümü **mutlaka `@7` yazarak** kur. Aralık 2026 itibarıyla `npm install prisma` (sürümsüz) Prisma 8'in sürüm adayını (RC) kuruyor; Prisma 8'in sorgu yazımı farklıdır ve bu yol haritasıyla uyumsuzdur.
- [x] `prisma.config.ts` oluştur (şema yolu, seed komutu); `src/server/db.ts` içinde tekil (singleton) PrismaClient + `adapter-pg`

### Modeller (`prisma/schema.prisma`)
- [x] `Category`: id, slug, name (Video, Müzik, Yapay Zekâ, Bulut, Oyun, Yazılım, Eğitim, Haber, Diğer), icon
- [x] `Service` (katalog): id, slug, name, categoryId, website, cancelUrl, cancelSteps (metin), brandColor
- [x] `ServicePlan`: id, serviceId, name (Bireysel/Aile/Öğrenci/Yıllık…), priceMinor (kuruş, Int), currency (TRY/USD/EUR), billingCycle, maxMembers, isStudent, priceUpdatedAt
- [x] `Subscription`: id, userId, serviceId?, customName?, planName, priceMinor, currency, billingCycle (WEEKLY/MONTHLY/QUARTERLY/YEARLY), startDate, nextRenewalDate, status (ACTIVE/TRIAL/PAUSED/CANCELLED), trialEndsAt?, autoRenew, paymentLabel? (ör. "Kredi kartı"), notes?, createdAt, updatedAt
- [x] `UsageLog`: id, subscriptionId, usedAt, (subscriptionId, usedAt) index
- [x] `UsageEstimate`: subscriptionId (unique), frequency (DAILY/WEEKLY_FEW/MONTHLY_FEW/RARELY/NEVER), importance (1–5)
- [x] `PriceHistory`: id, subscriptionId, oldPriceMinor, newPriceMinor, changedAt
- [x] `ExchangeRate`: currency, rate (Decimal), date (unique: currency+date)
- [x] `SharedMember`: id, subscriptionId, name, shareMinor, isPaid (Faz 13)
- [x] `Notification`, `UserSettings` (aylık bütçe, varsayılan para birimi, bildirim tercihleri), `AiInsight` (Faz 15) iskeletleri
- [x] Para alanları **Int (kuruş)**; float kullanılmaz. Sık sorgulananlara index: `Subscription(userId, status)`, `Subscription(nextRenewalDate)`

### Migration ve seed
- [x] `npx prisma migrate dev --name init`
- [x] `prisma/seed.ts`: 9 kategori + en az 25 servis ve planları (Netflix, Spotify, YouTube Premium, Disney+, Amazon Prime, Apple Music, iCloud+, Google One, ChatGPT Plus, Claude Pro, Gemini, Xbox Game Pass, PlayStation Plus, Exxen, BluTV/HBO Max, TOD, Duolingo, Canva, Microsoft 365, Adobe, Tabii, Gain, Storytel, Udemy/Coursera, Notion…)
- [x] Fiyatlar örnektir; her plana `priceUpdatedAt` yazıldı. Arayüz notu (`CATALOG_PRICE_NOTE`) hazır; katalog ekranı sonraki fazda
- [x] `npm run db:seed`, `db:studio`, `db:migrate` script'lerini ekle

## 🔐 4 İlke Kontrolü
| İlke | Bu fazdaki zorunluluk | ✓ |
|---|---|---|
| **(i) Güvenlik** | Veritabanı adresi yalnızca sunucu tarafında; `src/server/db.ts` dosyası `import 'server-only'` ile korunur. | ☑ |
| **(ii) Performans ve Hız** | Index'ler tanımlı; Neon pooled bağlantı kullanılır; PrismaClient tek örnek. | ☑ |
| **(iii) Kullanıcı Deneyimi (UX)** | Katalog Türkiye'de yaygın servisleri içerir (kullanıcı aradığını bulur). | ☑ |
| **(iv) Front-End Tasarım Kalitesi** | Her servise `brandColor` alanı (harf avatarının arka planı için). | ☑ |

## 🧪 Kabul Kriterleri ve Testler
- [x] `npx prisma migrate dev` hatasız; Neon panelinde tablolar görünüyor
- [x] `npm run db:seed` iki kez çalıştırılınca kopya kayıt oluşmuyor (`upsert` kullanıldı)
- [x] Prisma Studio'da en az 25 servis ve planları görünüyor
- [x] Uç durum: `priceMinor` negatif olamaz (Zod şeması + veritabanı kontrolü)

## 🤖 Sohbet Başlangıç Promptu
```
Abonem projesinin Faz 03'ini yapıyoruz. Ekteki roadmap/faz-03.md dosyası bu fazın tek kaynağıdır.
.cursor/rules/ altındaki kurallara (özellikle 4 ilke: güvenlik, performans, UX, tasarım) uy.
Yalnızca bu fazın TODO maddelerini sırayla uygula; kapsam dışına çıkma.
Her bölümden sonra çalıştırılacak komutları ve kontrol adımlarını yaz.
Sonunda kabul kriterlerini tek tek doğrula ve bir commit mesajı öner.
```

## 🏁 Faz Sonu
- [x] Tüm TODO ve kabul kriterleri işaretlendi
- [x] `npm run lint && npm run typecheck && npm run build` hatasız
- [x] `CHANGELOG.md` güncellendi ve `docs/IMZA_TAKIP.md` faz kaydı dolduruldu
- [ ] Commit + push: `git commit -m "feat(faz-03): veritabanı şeması"` → `dev` dalına Pull Request ile birleştir
- [x] **Çıktı:** Veritabanı şeması, ilk migration, servis kataloğu.
