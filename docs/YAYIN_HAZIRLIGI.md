# Yayın hazırlığı

Bu yazı, Abonem’i canlıya almadan önce senin yapman gereken işleri anlatır. Production veritabanını ben açmadım. Vercel’e henüz yükleme yok; o iş Faz 24.

Şifre, anahtar veya bağlantı adresi buraya yazılmaz.

## 1. Production için ayrı Neon veritabanı

Geliştirmede kullandığın veritabanını canlıya bağlama. Ayrı bir tane aç.

1. [https://console.neon.tech](https://console.neon.tech) adresine gir.
2. Yeni proje veya mevcut projede **yeni bir veritabanı** oluştur. Adı örneğin `abonem_prod` olsun.
3. Bu veritabanının bağlantı adreslerini kopyala:
   - biri havuzlu (`DATABASE_URL`)
   - biri doğrudan (`DIRECT_URL`)
4. Bu adresleri yalnızca Vercel paneline yapıştır. Git’e, sohbete veya ekran görüntüsüne koyma.

İstersen Neon’da ayrı bir **branch** de açabilirsin. Önemli olan: canlı veri, deneme verisinden ayrı dursun.

## 2. Vercel’e girilecek ortam değişkenleri

Vercel → proje → Settings → Environment Variables. Yalnızca **adları** yazıyorum. Değerleri sen doldurursun.

Zorunlu:

- `NEXT_PUBLIC_APP_URL`
- `DEMO_MODE`
- `DATABASE_URL`
- `DIRECT_URL`
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`
- `CRON_SECRET`

İhtiyaca göre:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `RESEND_API_KEY`
- `EMAIL_FROM`
- `IYZICO_API_KEY`
- `IYZICO_SECRET_KEY`
- `IYZICO_BASE_URL`
- `GOOGLE_GENERATIVE_AI_API_KEY`
- `GEMINI_MODEL`
- `AI_GATEWAY_API_KEY`
- `AI_MODEL`
- `AI_DAILY_QUOTA`
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `PRICE_CATALOG_URL`

Canlıda:

- `DEMO_MODE` değeri `false` olsun.
- `NEXT_PUBLIC_APP_URL` ve `BETTER_AUTH_URL` `https://` ile başlasın.
- `PRISMA_LOG_QUERIES` ekleme. Sorgu günlüğü kapalı kalsın.
- Test kullanıcısı oluşturma. Seed yalnızca katalog yükler.

## 3. Tabloları ve kataloğu yükle

Kendi bilgisayarında, production bağlantısı yalnızca o anki komutta olsun. `.env` dosyasındaki geliştirme adresini canlıya çevirme.

1. Production `DIRECT_URL` ile: `npx prisma migrate deploy`
2. Aynı bağlantıyla: `npx prisma db seed`
3. Kullanıcı sayısının 0 olduğunu kontrol et.

`prisma migrate reset` ve `prisma db push` kullanma. Bunlar veriyi siler veya şemayı kontrolsüz değiştirir.

## 4. Yayından önce kısa kontrol

- Giriş sayfası açılıyor mu?
- Yeni hesap kayıt olabiliyor mu?
- Premium sayfasında demo düğmesi yok mu?
- Çıkış yapınca ana sayfa giriş istiyor mu?

Canlıya alma adımları Faz 24’tedir.
