# Abonem

Abonem, farklı türlerdeki abonelikleri ve bu abonelikler için ayrılan bütçeyi tek bir yerden takip etmeyi amaçlayan bir dönem projesidir. Proje; harcamaları görünür kılmayı, yenilenme tarihlerini takip etmeyi ve benzer ya da daha uygun alternatifleri değerlendirmeyi hedefler.

## Proje bilgileri

- **Proje adı:** Abonem
- **Proje türü:** Abonelik ve bütçe takip uygulaması
- **Geliştiren:** Hazal Bozan
- **Ders:** Yapay Zekâ Uygulamaları (ders adı/kodu öğretim elemanının şablonuyla doğrulanacak)
- **Danışman öğretim elemanı:** Öğr. Gör. Celal Demir
- **Durum:** C aşaması tamamlandı, geliştirmeye (D) hazır

> Öğrenci numarası, kişisel bilgi olduğu için bu herkese açık dosyada yer almaz. Teslim belgesine eklenebilir.

## Projenin amacı

Kullanıcıların farklı türlerdeki aboneliklerini, ödeme tarihlerini ve toplam harcamalarını tek yerde görmesini sağlamak. Uygulama, abonelik bütçesini takip etmeye ve kullanıcıların gereksiz veya benzer abonelikleri fark ederek daha uygun alternatifleri incelemesine yardımcı olmayı hedefler.

## Hedef kullanıcılar

Düzenli ücretli abonelikleri bulunan kişiler. Örnekler: video ve müzik servisleri, oyunlar, bulut depolama hizmetleri, üyelikler ve benzeri düzenli ödemeler.

## Planlanan özellikler

- Abonelik ekleme, görüntüleme, düzenleme ve silme
- Ücret, para birimi, kategori, ödeme sıklığı ve yenilenme tarihi kaydı
- Aylık ve yıllık harcama toplamları
- Bütçe belirleme ve yaklaşan ödemeleri görme
- Benzer veya az kullanılan abonelikleri gözden geçirmeye yardımcı olma
- İhtiyaca ve bütçeye uygun alternatifleri inceleme

Özelliklerin kapsamı sonraki proje aşamalarında netleştirilecektir. Otomatik abonelik iptali veya servis hesaplarına bağlanma şu anda kesinleşmiş özellikler değildir.

## Ücretsiz ve Premium plan

Temel abonelik takibi ücretsiz; gelişmiş analiz, rapor, kişiselleştirme ve alternatif önerileri Premium kapsamında sunulabilir. Planların kesin içeriği geliştirme sırasında belirlenecektir.

## Teknolojiler ve geliştirme araçları

Teknolojiler C aşamasında belirlendi. Sürümler ve seçilme nedenleri: [`docs/TEKNOLOJILER.md`](docs/TEKNOLOJILER.md)

Node.js 24 LTS · Next.js 16 (React 19) · TypeScript 5.9 · Tailwind CSS 4 · shadcn/ui · PostgreSQL 17 (Neon) · Prisma ORM 7 · Better Auth 1 · AI SDK 7 (yapay zekâ önerileri) · Vitest / Playwright (test) · Vercel (yayın, SSL)

Geliştirme Cursor ile, her faz ayrı bir yapay zekâ sohbetinde yürütülür. Kurallar `.cursor/rules/` içindedir.

## Yol haritası (20 faz)

Genel bakış: [`roadmap/ROADMAP.md`](roadmap/ROADMAP.md) · Her faz ayrı dosyada: `roadmap/faz-01.md` … `roadmap/faz-20.md`

Her fazda 4 ilke önceliklidir: **(i) Güvenlik · (ii) Performans ve Hız · (iii) Kullanıcı Deneyimi (UX) · (iv) Front-End Tasarım Kalitesi.**

## Klasör yapısı

```text
ABONEM/
├── .cursor/rules/          # AI kural dosyaları (genel + 4 ilke)
├── .github/                # CI iş akışı ve Pull Request şablonu
├── docs/
│   ├── TEKNOLOJILER.md     # Teknolojiler ve sürümler
│   ├── C_ASAMASI_KONTROL.md # C aşaması kontrol listesi
│   └── IMZA_TAKIP.md       # Faz takip ve kanıt tablosu
├── roadmap/
│   ├── ROADMAP.md          # 20 fazın genel listesi
│   └── faz-01.md … faz-20.md
├── src/
│   ├── app/                # Sayfalar
│   ├── components/ui/      # Temel bileşenler
│   ├── components/features/# Özellik bileşenleri
│   ├── lib/                # Yardımcılar
│   ├── server/             # Sunucu tarafı servisler
│   └── types/              # Paylaşılan tipler
├── AGENTS.md               # Yapay zekâ asistanları için talimat
├── CHANGELOG.md            # Faz faz yapılan değişiklikler
├── .env.example            # Ortam değişkeni şablonu
├── .gitignore
└── README.md
```

## Kurulum ve çalıştırma

Gereksinim: Node.js 24 LTS ve npm 11.

```bash
cp .env.example .env
npm install
npm run dev
```

Uygulama http://localhost:3000 adresinde açılır. `.env` yoksa komut, yığın izi olmadan ortam dosyasını kopyalamanı söyleyen bir mesajla durur.

Diğer komutlar: `npm run lint`, `npm run typecheck`, `npm run build`, `npm run format`.

Veritabanı (Faz 03): `.env` içine Neon `DATABASE_URL` (pooled) ve `DIRECT_URL` yaz. Sonra `npm run db:migrate` ve `npm run db:seed`. Katalog: `npm run db:studio`.

## Bağlantılar

- **GitHub deposu:** https://github.com/Hazalb06/ABONEM
- **Canlı demo:** Henüz yayınlanmadı

## Ders aşamalarındaki durum

- [x] Proje fikri ve adı belirlendi
- [x] A: Proje dosyası, klasör yapısı, kapak, GitHub bağlantıları ve dokümantasyon
- [x] B: Proje makalesi
- [x] C: Fazlara ayrılmış yol haritası, teknolojiler ve kalite ilkeleri
- [ ] D: Fazları sırayla geliştirme ve test etme
- [ ] E: Üretim ortamına hazırlık
- [ ] F: Sunucuya yükleme ve erişilebilir hâle getirme
