# ABONEM

Abonelikleri ve harcamaları tek yerden takip eden, daha uygun alternatifler öneren bir web uygulaması.

**Canlı site:** https://abonem-hazal.vercel.app

## Proje künyesi

Bu tablo kapak sayfasıyla uyumludur.

| Alan | Bilgi |
|---|---|
| Projenin Adı | ABONEM |
| Projenin Konusu ve Amacı | Abonelikleri ve harcamaları tek yerden takip eden, daha uygun alternatifler öneren bir web uygulaması geliştirmek. |
| Kullanılan Temel Teknolojiler | Next.js 16, React 19, TypeScript 5.9, Tailwind CSS 4, PostgreSQL 17 + Prisma 7, Better Auth, AI SDK 7, Vercel, GitHub, Cursor |
| Canlı Sunucu (Demo) URL | https://abonem-hazal.vercel.app |
| GitHub Kaynak Kod Linki | https://github.com/Hazalb06/ABONEM.git |
| Öğrencinin Adı Soyadı | Hazal Bozan |
| Program | Yapay Zekâ Operatörlüğü |
| Dersin Adı | Güncel Yapay Zekâ Uygulamaları |
| Danışman Öğretim Elemanı | Öğr. Gör. Celal DEMİR |

> Öğrenci numarası kişisel bilgi olduğu için bu herkese açık dosyada yer almaz, kapak sayfasında yazar.

## Hedef kullanıcılar

Düzenli ödemesi olan herkes: video ve müzik servisleri, oyunlar, bulut depolama, spor salonu, internet ve telefon faturaları, kira, taksit ve benzerleri.

## Özellikler

- Abonelik ve her türlü düzenli ödemeyi ekleme, düzenleme, dondurma ve silme
- 247 hazır servis, 18 para birimi, 10 dil
- Aylık toplam, yıllık tutar, grafikler ve ödeme takvimi
- Kullanım takibi, kâr/zarar şeması ve karar desteği
- Bütçe uyarıları, ödeme hatırlatmaları ve kart takibi
- Ortak abonelikte kişi başı tutar
- Bekçi kedi soruları, rozetler ve yıl sonu özeti
- Yapay zekâ ile alternatif önerisi, tasarruf raporu ve asistan
- Yönetici tarafı: katalog fiyatlarını güncelleme, Premium verme ve geri alma
- Gündüz ve gece teması, renk körü ayarı, telefona yüklenebilir web uygulaması

## Ücretsiz ve Premium plan

Takip, bütçe uyarıları, ortak abonelik, dışa aktarma ve ayda bir yapay zekâ rapor yorumu ücretsizdir. Alternatif önerileri, sınırsız rapor yorumu, asistan ve senaryo Premium'dadır. Ödeme altyapısı iyzico test ortamı (sandbox) için hazırlanmıştır, gerçek ödeme alınmaz.

## Teknolojiler ve geliştirme araçları

Sürümler ve seçilme nedenleri: [`docs/TEKNOLOJILER.md`](docs/TEKNOLOJILER.md)

Node.js 24 LTS · Next.js 16 (React 19) · TypeScript 5.9 · Tailwind CSS 4 · shadcn/ui · PostgreSQL 17 (Neon) · Prisma ORM 7 · Better Auth 1 · AI SDK 7 · Vitest / Playwright (test) · Vercel (yayın, SSL)

Geliştirme Cursor ile, her faz ayrı bir yapay zekâ sohbetinde yürütüldü. Kurallar `.cursor/rules/` içindedir.

## Yol haritası (24 faz)

Genel bakış: [`roadmap/ROADMAP.md`](roadmap/ROADMAP.md) · Her faz ayrı dosyada: `roadmap/faz-01.md` … `roadmap/faz-24.md` · Kanıt tablosu: [`docs/IMZA_TAKIP.md`](docs/IMZA_TAKIP.md)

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
│   ├── ROADMAP.md          # 24 fazın genel listesi
│   └── faz-01.md … faz-24.md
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

- **Canlı site:** https://abonem-hazal.vercel.app
- **GitHub deposu:** https://github.com/Hazalb06/ABONEM.git

## Ders aşamalarındaki durum

- [x] A: Proje dosyası, klasör yapısı, kapak, GitHub bağlantıları ve dokümantasyon
- [x] B: Proje makalesi
- [x] C: Fazlara ayrılmış yol haritası, teknolojiler ve kalite ilkeleri
- [x] D: Fazları sırayla geliştirme ve test etme
- [x] E: Üretim ortamına hazırlık
- [x] F: Sunucuya yükleme ve erişilebilir hâle getirme
