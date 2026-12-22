# Değişiklik Günlüğü

Her faz bitince buraya bir kayıt eklenir. En yeni kayıt en üstte.

## [Faz 04] Kimlik doğrulama ve hesap (22.12.2026)

- Better Auth 1 ile e-posta/şifre girişi; Google sağlayıcısı anahtar varsa açılır
- `/giris`, `/kayit`, `/sifremi-unuttum`, `/sifre-sifirla`; şifre kuralı ve canlı güç göstergesi
- Kayıttan sonra `/karsilama`: varsayılan para birimi ve isteğe bağlı aylık bütçe `UserSettings`'e yazılır
- `src/proxy.ts` korumalı rotaları `/giris?next=...` adresine yönlendirir; sayfalar ve action'lar `requireUser()` çağırır
- `/profil`: ad, para birimi, bildirim tercihleri, tema; hesap silme onay + yazılı e-posta ile cascade
- `/kvkk` ve `/gizlilik`; kayıtta onay kutusu
- E-posta normalize edilir; aynı e-posta ikinci kez kaydolamaz; 6. hatalı giriş geçici olarak engellenir

## [Faz 03] Veritabanı şeması (22.12.2026)

- Neon PostgreSQL + Prisma ORM 7: `prisma.config.ts`, pooled `DATABASE_URL`, migration için `DIRECT_URL`
- Katalog, abonelik, kullanım, kur, paylaşım ve iskelet tablolar; para alanları kuruş (`Int`)
- `priceMinor` için Zod şeması ve veritabanı CHECK kısıtı (negatif tutar reddedilir)
- 9 kategori, 29 servis ve planları; seed `upsert` ile tekrar çalışınca kopya oluşmaz
- `src/server/db.ts` tekil PrismaClient + `adapter-pg`, `import 'server-only'`

## [Faz 02] Tasarım sistemi ve ana yerleşim (22.12.2026)

- Marka renkleri, tipografi, köşe yarıçapı ve gölge token'ları; açık/koyu tema
- shadcn/ui temel bileşenleri ve Abonem bileşenleri (`MoneyText`, `EmptyState`, `ErrorState`, `PageHeader`, `ServiceAvatar`)
- Mobil alt gezinme, masaüstü daraltılabilir kenar menü, tanıtım sayfası ve geliştirme ortamına özel `/tasarim`
- `formatMoney` / `formatDate` / `formatRelative` ve birim testleri
- Palet bordo-kahve ve pastel maviye alındı. Profilde "Renk körü dostu renkler" anahtarı; kâr, zarar ve uyarı ikon ve metinle ayrılır

## [Faz 01] Proje kurulumu ve geliştirme ortamı (21.12.2026)

- Next.js 16.5.3, React 19.3.1 ve TypeScript 5.9.3 ile proje iskeleti kuruldu
- ESLint 9, Prettier 3, `typecheck` ve GitHub Actions adımları (`lint`, `typecheck`, `build`) bağlandı
- Ana sayfa sade bir "Abonem — yakında" ekranı; `poweredByHeader` kapalı, `.env` yoksa anlaşılır durma mesajı

## [Aşama C] Yol haritası, teknolojiler ve AI kuralları (08.12.2026)

- 20 fazlık yol haritası: `roadmap/ROADMAP.md` + `roadmap/faz-01.md` … `faz-20.md` (TODO, 4 ilke kontrolü, kabul kriterleri, sohbet promptu)
- Teknolojiler ve sürümler: `docs/TEKNOLOJILER.md`
- AI kural dosyaları: `.cursor/rules/00-genel.mdc`, `01-guvenlik.mdc`, `02-performans.mdc`, `03-ux.mdc`, `04-frontend-tasarim.mdc`
- `AGENTS.md`, `.env.example`, `.gitignore`
- GitHub: CI iş akışı (`.github/workflows/ci.yml`) ve Pull Request şablonu
- C aşaması kontrol listesi: `docs/C_ASAMASI_KONTROL.md`
- Faz takip ve kanıt tablosu: `docs/IMZA_TAKIP.md`
