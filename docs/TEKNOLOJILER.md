# Abonem: Teknolojiler ve Sürümler

> Aşama C-b: Projede kullanılacak teknolojiler ve sürümleri.
> Kural: **Major sürüm bu tabloda sabittir.** Tam sürüm (ör. 16.3.4) Faz 01'de `package.json` dosyasına yazılır ve `package-lock.json` ile kilitlenir. Major sürüm yükseltmesi ancak danışman onayıyla ve ayrı bir commit ile yapılır.
> Son kontrol tarihi: 08.12.2026

## Çalışma ortamı

| Teknoloji | Sürüm | Nerede kullanılır | Neden seçildi |
|---|---|---|---|
| Node.js | **24.x LTS** | Çalışma ortamı | Uzun süreli destek (Nisan 2028'e kadar); Prisma 7, Next.js 16 ve AI SDK 7 ile test edilmiş. Node 26 da LTS oldu, ancak tüm araçlarla en olgun uyum 24'te |
| npm | **11.x** | Paket yöneticisi | Node.js 24 ile birlikte gelir, ek kurulum gerekmez |
| Git + GitHub | güncel | Sürüm kontrolü | Aşama C-e: geliştirme GitHub üzerinden yürütülür |
| VS Code / Cursor | güncel | Editör + AI asistan | `.cursor/rules` kurallarını otomatik okur |

## Uygulama

| Teknoloji | Sürüm | Nerede kullanılır | Neden seçildi |
|---|---|---|---|
| Next.js (App Router) | **16.x** (Aralık 2026: 16.5) | Ön yüz + sunucu (tek proje) | Aktif LTS sürümü; sunucu bileşenleri, Server Actions, Vercel'e kolay yayın. Güvenlik yamaları düzenli takip edilir |
| React | **19.x** | Arayüz | Next.js 16 ile birlikte gelir |
| TypeScript | **5.9.x** (`strict`) | Tüm kod | Tip güvenliği, AI asistanın daha az hata yapması |
| Tailwind CSS | **4.x** | Stil | Tasarım token'ları CSS içinde (`@theme`), hızlı derleme |
| shadcn/ui | CLI (güncel) | UI bileşenleri | Bileşenler projeye kopyalanır, tamamen özelleştirilebilir, erişilebilir |
| lucide-react | güncel | İkonlar | Hafif, tutarlı ikon seti |
| Recharts | **3.x** | Grafikler | React ile uyumlu, kolay pasta/çubuk/çizgi grafik |
| Zod | **4.x** | Girdi doğrulama | Sunucu ve istemcide aynı şema |
| React Hook Form | **7.x** | Formlar | Performanslı form yönetimi, Zod ile entegre |
| date-fns | **4.x** | Tarih hesapları | Yenileme tarihi hesapları, Türkçe yerelleştirme |

## Veri ve kimlik doğrulama

| Teknoloji | Sürüm | Nerede kullanılır | Neden seçildi |
|---|---|---|---|
| PostgreSQL | **17** | Veritabanı | İlişkisel veri (kullanıcı → abonelik → kullanım) için ideal |
| Neon | Ücretsiz plan | Bulut PostgreSQL | Ücretsiz, Vercel ile entegre, yerelde Docker gerekmez |
| Prisma ORM | **7.x** (`prisma@7` olarak kurulur) | Veritabanı erişimi + migration | Kararlı sürüm; tip güvenli sorgular, `prisma migrate` ile şema geçmişi. Sürümsüz `npm install prisma` artık Prisma 8 RC kurduğu için sürüm her zaman yazılır |
| Better Auth | **1.x** | Kayıt / giriş / oturum | Auth.js ekibinin yeni projeler için önerdiği kütüphane; e-posta + Google girişi |

## Yapay zekâ (Premium)

| Teknoloji | Sürüm | Nerede kullanılır | Neden seçildi |
|---|---|---|---|
| AI SDK (Vercel, `ai` paketi) | **7.x** | LLM çağrıları | Sağlayıcıdan bağımsız; yapılandırılmış (Zod şemalı) çıktı |
| `@ai-sdk/google` | **4.x** | Doğrudan Gemini erişimi | AI SDK 7 ile uyumlu; `GOOGLE_GENERATIVE_AI_API_KEY` varsa Gateway yerine kullanılır |
| Google Gemini | Ücretsiz katman | Model erişimi | Kart istemeden Gemini API anahtarı alınabilir |
| Vercel AI Gateway | Ücretsiz aylık kredi | Yedek model erişimi | Google anahtarı yoksa tek anahtarla model çağrısı |
| Model | `.env` → `GEMINI_MODEL` (öntanım: `gemini-3.5-flash-lite`); Gateway için `AI_MODEL` | Öneri ve analiz | Hızlı ve düşük maliyetli; model kod değişmeden değiştirilebilir |

## Servisler

| Teknoloji | Sürüm / Plan | Nerede kullanılır | Neden seçildi |
|---|---|---|---|
| TCMB `today.xml` | Resmî, ücretsiz | USD/EUR → TL kur | Resmî kaynak, API anahtarı gerekmez |
| Resend | Ücretsiz plan | E-posta bildirimleri | Basit API, ücretsiz kota yeterli |
| Upstash Redis + `@upstash/ratelimit` | Ücretsiz plan | Hız sınırlama (rate limit) | Serverless uyumlu, giriş ve AI uç noktalarını korur |
| iyzico | **Sandbox (test modu)** | Premium ödeme demosu | Türkiye'de çalışan ödeme altyapısı; gerçek para çekilmez |
| Vercel | Hobby (ücretsiz) | Yayın + Cron + otomatik SSL | GitHub'a push → otomatik yayın |
| web-push | **4.x** | Tarayıcı push bildirimi (Faz 17) | VAPID ve bildirim şifrelemesi; kullanıcı onayıyla eklendi |

## Test ve kalite

| Teknoloji | Sürüm | Nerede kullanılır |
|---|---|---|
| Vitest | **4.x** | Birim testleri (hesaplama motoru, yardımcılar) |
| Playwright | **1.x** | Uçtan uca (E2E) testler |
| ESLint | **9.x** (flat config) | Kod kalitesi |
| Prettier | **3.x** | Kod biçimlendirme |
| Lighthouse | Chrome DevTools | Performans / erişilebilirlik ölçümü |
| GitHub Actions | — | Her push'ta lint + tip kontrolü + test + build |

## Bilinçli olarak kullanılmayanlar

| Seçenek | Neden kullanılmadı |
|---|---|
| Auth.js (NextAuth) v5 | Uzun süredir beta; bakımı Better Auth ekibine geçti ve yeni projelerde Better Auth öneriliyor |
| Prisma 8 | Henüz sürüm adayı (RC); final projede kararlı sürüm tercih edildi |
| React Native / Flutter | Canlı URL + SSL şartı (Aşama F) web ile daha kolay; PWA ile telefona yüklenebilir |
| Stripe | Türkiye'den üye işyeri hesabı açılamıyor; iyzico tercih edildi |
