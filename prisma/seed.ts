import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";
import type { BillingCycle, Currency } from "../src/generated/prisma/enums";
import { priceMinorSchema } from "../src/lib/money";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL tanımlı değil.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const PRICE_UPDATED_AT = new Date("2026-12-01T00:00:00.000Z");

type PlanSeed = {
  name: string;
  priceMinor: number;
  currency: Currency;
  billingCycle: BillingCycle;
  maxMembers?: number;
  isStudent?: boolean;
};

type ServiceSeed = {
  slug: string;
  name: string;
  categorySlug: string;
  website: string;
  cancelUrl: string;
  cancelSteps: string;
  brandColor: string;
  plans: PlanSeed[];
};

const categories = [
  { slug: "video", name: "Video", icon: "clapperboard" },
  { slug: "muzik", name: "Müzik", icon: "music" },
  { slug: "yapay-zeka", name: "Yapay Zekâ", icon: "sparkles" },
  { slug: "bulut", name: "Bulut", icon: "cloud" },
  { slug: "oyun", name: "Oyun", icon: "gamepad-2" },
  { slug: "yazilim", name: "Yazılım", icon: "app-window" },
  { slug: "egitim", name: "Eğitim", icon: "graduation-cap" },
  { slug: "haber", name: "Haber", icon: "newspaper" },
  { slug: "diger", name: "Diğer", icon: "shapes" },
] as const;

const services: ServiceSeed[] = [
  {
    slug: "netflix",
    name: "Netflix",
    categorySlug: "video",
    website: "https://www.netflix.com/tr",
    cancelUrl: "https://www.netflix.com/cancelplan",
    cancelSteps:
      "Netflix hesabına gir, Profil > Hesap > Üyeliği iptal et adımlarını izle.",
    brandColor: "#E50914",
    plans: [
      {
        name: "Temel",
        priceMinor: 14999,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Standart",
        priceMinor: 22999,
        currency: "TRY",
        billingCycle: "MONTHLY",
        maxMembers: 2,
      },
      {
        name: "Özel",
        priceMinor: 29999,
        currency: "TRY",
        billingCycle: "MONTHLY",
        maxMembers: 4,
      },
    ],
  },
  {
    slug: "spotify",
    name: "Spotify",
    categorySlug: "muzik",
    website: "https://www.spotify.com/tr",
    cancelUrl: "https://www.spotify.com/tr/account/subscription/",
    cancelSteps:
      "Spotify hesabına gir, Planını yönet > Premium'u iptal et adımlarını izle.",
    brandColor: "#1DB954",
    plans: [
      {
        name: "Bireysel",
        priceMinor: 5999,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Öğrenci",
        priceMinor: 3299,
        currency: "TRY",
        billingCycle: "MONTHLY",
        isStudent: true,
      },
      {
        name: "Duo",
        priceMinor: 7999,
        currency: "TRY",
        billingCycle: "MONTHLY",
        maxMembers: 2,
      },
      {
        name: "Aile",
        priceMinor: 9999,
        currency: "TRY",
        billingCycle: "MONTHLY",
        maxMembers: 6,
      },
    ],
  },
  {
    slug: "youtube-premium",
    name: "YouTube Premium",
    categorySlug: "video",
    website: "https://www.youtube.com/premium",
    cancelUrl: "https://www.youtube.com/paid_memberships",
    cancelSteps:
      "YouTube'da profil fotoğrafına dokun, Satın alınanlar ve üyelikler > YouTube Premium > İptal et.",
    brandColor: "#FF0000",
    plans: [
      {
        name: "Bireysel",
        priceMinor: 5799,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Öğrenci",
        priceMinor: 3799,
        currency: "TRY",
        billingCycle: "MONTHLY",
        isStudent: true,
      },
      {
        name: "Aile",
        priceMinor: 11599,
        currency: "TRY",
        billingCycle: "MONTHLY",
        maxMembers: 5,
      },
    ],
  },
  {
    slug: "disney-plus",
    name: "Disney+",
    categorySlug: "video",
    website: "https://www.disneyplus.com/tr-tr",
    cancelUrl: "https://www.disneyplus.com/account",
    cancelSteps: "Disney+ hesabına gir, Hesap > Abonelik > İptal et.",
    brandColor: "#113CCF",
    plans: [
      {
        name: "Standart",
        priceMinor: 13499,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Yıllık",
        priceMinor: 134999,
        currency: "TRY",
        billingCycle: "YEARLY",
      },
    ],
  },
  {
    slug: "amazon-prime",
    name: "Amazon Prime",
    categorySlug: "video",
    website: "https://www.amazon.com.tr/prime",
    cancelUrl: "https://www.amazon.com.tr/gp/primecentral",
    cancelSteps: "Amazon hesabına gir, Prime üyeliği > Üyeliği sonlandır.",
    brandColor: "#00A8E1",
    plans: [
      {
        name: "Aylık",
        priceMinor: 3990,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Yıllık",
        priceMinor: 39900,
        currency: "TRY",
        billingCycle: "YEARLY",
      },
    ],
  },
  {
    slug: "apple-music",
    name: "Apple Music",
    categorySlug: "muzik",
    website: "https://music.apple.com/tr",
    cancelUrl: "https://apps.apple.com/account/subscriptions",
    cancelSteps:
      "iPhone'da Ayarlar > adına dokun > Abonelikler > Apple Music > Aboneliği iptal et.",
    brandColor: "#FA243C",
    plans: [
      {
        name: "Bireysel",
        priceMinor: 5999,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Öğrenci",
        priceMinor: 3299,
        currency: "TRY",
        billingCycle: "MONTHLY",
        isStudent: true,
      },
      {
        name: "Aile",
        priceMinor: 9999,
        currency: "TRY",
        billingCycle: "MONTHLY",
        maxMembers: 6,
      },
    ],
  },
  {
    slug: "icloud-plus",
    name: "iCloud+",
    categorySlug: "bulut",
    website: "https://www.icloud.com",
    cancelUrl: "https://apps.apple.com/account/subscriptions",
    cancelSteps:
      "Ayarlar > adına dokun > iCloud > Hesap Depolama Alanını Yönet > Planı değiştir > Ücretsiz plana geç.",
    brandColor: "#3693F3",
    plans: [
      {
        name: "50 GB",
        priceMinor: 4999,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "200 GB",
        priceMinor: 12999,
        currency: "TRY",
        billingCycle: "MONTHLY",
        maxMembers: 5,
      },
      {
        name: "2 TB",
        priceMinor: 39999,
        currency: "TRY",
        billingCycle: "MONTHLY",
        maxMembers: 5,
      },
    ],
  },
  {
    slug: "google-one",
    name: "Google One",
    categorySlug: "bulut",
    website: "https://one.google.com",
    cancelUrl: "https://one.google.com/settings",
    cancelSteps: "Google One > Ayarlar > Üyeliği iptal et.",
    brandColor: "#1A73E8",
    plans: [
      {
        name: "100 GB",
        priceMinor: 5799,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "2 TB",
        priceMinor: 28999,
        currency: "TRY",
        billingCycle: "MONTHLY",
        maxMembers: 5,
      },
    ],
  },
  {
    slug: "chatgpt-plus",
    name: "ChatGPT Plus",
    categorySlug: "yapay-zeka",
    website: "https://chatgpt.com",
    cancelUrl: "https://chatgpt.com/#settings/Account",
    cancelSteps: "ChatGPT > Ayarlar > Hesap > Planı yönet > İptal et.",
    brandColor: "#10A37F",
    plans: [
      {
        name: "Plus",
        priceMinor: 2000,
        currency: "USD",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "claude-pro",
    name: "Claude Pro",
    categorySlug: "yapay-zeka",
    website: "https://claude.ai",
    cancelUrl: "https://claude.ai/settings/billing",
    cancelSteps: "Claude > Ayarlar > Faturalama > Planı iptal et.",
    brandColor: "#D97757",
    plans: [
      {
        name: "Pro",
        priceMinor: 2000,
        currency: "USD",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "gemini",
    name: "Gemini",
    categorySlug: "yapay-zeka",
    website: "https://gemini.google.com",
    cancelUrl: "https://one.google.com/settings",
    cancelSteps: "Google One üyeliğinden Gemini Advanced planını iptal et.",
    brandColor: "#8E75B2",
    plans: [
      {
        name: "Google AI Pro",
        priceMinor: 1999,
        currency: "USD",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "xbox-game-pass",
    name: "Xbox Game Pass",
    categorySlug: "oyun",
    website: "https://www.xbox.com/tr-TR/xbox-game-pass",
    cancelUrl: "https://account.microsoft.com/services",
    cancelSteps:
      "Microsoft hesabı > Hizmetler ve abonelikler > Xbox Game Pass > İptal et.",
    brandColor: "#107C10",
    plans: [
      {
        name: "PC",
        priceMinor: 32999,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Ultimate",
        priceMinor: 49999,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "playstation-plus",
    name: "PlayStation Plus",
    categorySlug: "oyun",
    website: "https://www.playstation.com/tr-tr/ps-plus/",
    cancelUrl: "https://www.playstation.com/acct/management/",
    cancelSteps:
      "PlayStation hesabı > Abonelik yönetimi > PlayStation Plus > İptal et.",
    brandColor: "#0070D1",
    plans: [
      {
        name: "Essential",
        priceMinor: 23900,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Extra",
        priceMinor: 33900,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Deluxe",
        priceMinor: 38900,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "exxen",
    name: "Exxen",
    categorySlug: "video",
    website: "https://www.exxen.com",
    cancelUrl: "https://www.exxen.com/tr/account",
    cancelSteps: "Exxen hesabına gir, Üyelik > İptal et.",
    brandColor: "#F5C518",
    plans: [
      {
        name: "Reklamlı",
        priceMinor: 9900,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Reklamsız",
        priceMinor: 18900,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "hbo-max",
    name: "HBO Max",
    categorySlug: "video",
    website: "https://www.max.com/tr/tr",
    cancelUrl: "https://www.max.com/account",
    cancelSteps: "Max hesabına gir, Abonelik > Aboneliği iptal et.",
    brandColor: "#002BE7",
    plans: [
      {
        name: "Standart",
        priceMinor: 13999,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Yıllık",
        priceMinor: 139999,
        currency: "TRY",
        billingCycle: "YEARLY",
      },
    ],
  },
  {
    slug: "tod",
    name: "TOD",
    categorySlug: "video",
    website: "https://www.todtv.com.tr",
    cancelUrl: "https://www.todtv.com.tr/hesabim",
    cancelSteps: "TOD hesabına gir, Paketim > İptal et.",
    brandColor: "#6C2BD9",
    plans: [
      {
        name: "Spor",
        priceMinor: 24900,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Süper",
        priceMinor: 34900,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "duolingo",
    name: "Duolingo",
    categorySlug: "egitim",
    website: "https://www.duolingo.com",
    cancelUrl: "https://www.duolingo.com/settings/super",
    cancelSteps:
      "Duolingo > Ayarlar > Super Duolingo > Aboneliği yönet > İptal et.",
    brandColor: "#58CC02",
    plans: [
      {
        name: "Super",
        priceMinor: 8999,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Yıllık Super",
        priceMinor: 69999,
        currency: "TRY",
        billingCycle: "YEARLY",
      },
    ],
  },
  {
    slug: "canva",
    name: "Canva",
    categorySlug: "yazilim",
    website: "https://www.canva.com/tr_tr/",
    cancelUrl: "https://www.canva.com/settings/billing-and-plans",
    cancelSteps:
      "Canva > Hesap ayarları > Faturalama ve planlar > Planı iptal et.",
    brandColor: "#00C4CC",
    plans: [
      {
        name: "Pro",
        priceMinor: 14999,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Ekipler",
        priceMinor: 19999,
        currency: "TRY",
        billingCycle: "MONTHLY",
        maxMembers: 5,
      },
    ],
  },
  {
    slug: "microsoft-365",
    name: "Microsoft 365",
    categorySlug: "yazilim",
    website: "https://www.microsoft.com/tr-tr/microsoft-365",
    cancelUrl: "https://account.microsoft.com/services",
    cancelSteps:
      "Microsoft hesabı > Hizmetler ve abonelikler > Microsoft 365 > İptal et.",
    brandColor: "#D83B01",
    plans: [
      {
        name: "Kişisel",
        priceMinor: 23999,
        currency: "TRY",
        billingCycle: "YEARLY",
      },
      {
        name: "Aile",
        priceMinor: 29999,
        currency: "TRY",
        billingCycle: "YEARLY",
        maxMembers: 6,
      },
    ],
  },
  {
    slug: "adobe",
    name: "Adobe",
    categorySlug: "yazilim",
    website: "https://www.adobe.com/tr/",
    cancelUrl: "https://account.adobe.com/plans",
    cancelSteps: "Adobe hesabı > Planlar > Planı yönet > Planını iptal et.",
    brandColor: "#EB1000",
    plans: [
      {
        name: "Fotoğrafçılık",
        priceMinor: 19999,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
      {
        name: "Tüm uygulamalar",
        priceMinor: 79999,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "tabii",
    name: "tabii",
    categorySlug: "video",
    website: "https://www.tabii.com",
    cancelUrl: "https://www.tabii.com/account",
    cancelSteps: "tabii hesabına gir, Üyelik > İptal et.",
    brandColor: "#00A651",
    plans: [
      {
        name: "Aylık",
        priceMinor: 7990,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "gain",
    name: "Gain",
    categorySlug: "video",
    website: "https://www.gain.tv",
    cancelUrl: "https://www.gain.tv/hesabim",
    cancelSteps: "Gain hesabına gir, Üyelik bilgileri > İptal et.",
    brandColor: "#111111",
    plans: [
      {
        name: "Aylık",
        priceMinor: 12990,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "storytel",
    name: "Storytel",
    categorySlug: "egitim",
    website: "https://www.storytel.com/tr",
    cancelUrl: "https://www.storytel.com/tr/account",
    cancelSteps: "Storytel hesabına gir, Abonelik > İptal et.",
    brandColor: "#F28C28",
    plans: [
      {
        name: "Sınırsız",
        priceMinor: 9990,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "udemy",
    name: "Udemy",
    categorySlug: "egitim",
    website: "https://www.udemy.com",
    cancelUrl: "https://www.udemy.com/dashboard/personal-plan/",
    cancelSteps: "Udemy > Kişisel Plan > Planı yönet > İptal et.",
    brandColor: "#A435F0",
    plans: [
      {
        name: "Kişisel Plan",
        priceMinor: 39900,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "coursera",
    name: "Coursera",
    categorySlug: "egitim",
    website: "https://www.coursera.org",
    cancelUrl: "https://www.coursera.org/my-purchases",
    cancelSteps: "Coursera > Satın alımlarım > Coursera Plus > İptal et.",
    brandColor: "#0056D2",
    plans: [
      {
        name: "Plus Aylık",
        priceMinor: 5900,
        currency: "USD",
        billingCycle: "MONTHLY",
      },
      {
        name: "Plus Yıllık",
        priceMinor: 39900,
        currency: "USD",
        billingCycle: "YEARLY",
      },
    ],
  },
  {
    slug: "notion",
    name: "Notion",
    categorySlug: "yazilim",
    website: "https://www.notion.com",
    cancelUrl: "https://www.notion.so/profile/billing",
    cancelSteps:
      "Notion > Ayarlar > Plan > Planı değiştir > Ücretsiz plana geç.",
    brandColor: "#111111",
    plans: [
      {
        name: "Plus",
        priceMinor: 1000,
        currency: "USD",
        billingCycle: "MONTHLY",
      },
      {
        name: "Business",
        priceMinor: 1800,
        currency: "USD",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "apple-tv-plus",
    name: "Apple TV+",
    categorySlug: "video",
    website: "https://tv.apple.com/tr",
    cancelUrl: "https://apps.apple.com/account/subscriptions",
    cancelSteps:
      "Ayarlar > adına dokun > Abonelikler > Apple TV+ > Aboneliği iptal et.",
    brandColor: "#555555",
    plans: [
      {
        name: "Aylık",
        priceMinor: 9999,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "bloomberght",
    name: "Bloomberg HT",
    categorySlug: "haber",
    website: "https://www.bloomberght.com",
    cancelUrl: "https://www.bloomberght.com",
    cancelSteps:
      "Üyeliğini açtığın uygulama veya site üzerinden iptal talebi oluştur.",
    brandColor: "#2800D7",
    plans: [
      {
        name: "Dijital",
        priceMinor: 4990,
        currency: "TRY",
        billingCycle: "MONTHLY",
      },
    ],
  },
  {
    slug: "linkedin-premium",
    name: "LinkedIn Premium",
    categorySlug: "diger",
    website: "https://www.linkedin.com/premium",
    cancelUrl: "https://www.linkedin.com/premium/manage/",
    cancelSteps: "LinkedIn > Premium'u yönet > Aboneliği iptal et.",
    brandColor: "#0A66C2",
    plans: [
      {
        name: "Career",
        priceMinor: 2999,
        currency: "USD",
        billingCycle: "MONTHLY",
      },
    ],
  },
];

async function main() {
  if (services.length < 25) {
    throw new Error("Katalogda en az 25 servis olmalı.");
  }

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, icon: category.icon },
      create: category,
    });
  }

  const categoryRows = await prisma.category.findMany({
    select: { id: true, slug: true },
  });
  const categoryIdBySlug = new Map(
    categoryRows.map((category) => [category.slug, category.id]),
  );

  for (const service of services) {
    const categoryId = categoryIdBySlug.get(service.categorySlug);
    if (!categoryId) {
      throw new Error(`Kategori bulunamadı: ${service.categorySlug}`);
    }

    const saved = await prisma.service.upsert({
      where: { slug: service.slug },
      update: {
        name: service.name,
        categoryId,
        website: service.website,
        cancelUrl: service.cancelUrl,
        cancelSteps: service.cancelSteps,
        brandColor: service.brandColor,
      },
      create: {
        slug: service.slug,
        name: service.name,
        categoryId,
        website: service.website,
        cancelUrl: service.cancelUrl,
        cancelSteps: service.cancelSteps,
        brandColor: service.brandColor,
      },
    });

    for (const plan of service.plans) {
      const priceMinor = priceMinorSchema.parse(plan.priceMinor);

      await prisma.servicePlan.upsert({
        where: {
          serviceId_name: {
            serviceId: saved.id,
            name: plan.name,
          },
        },
        update: {
          priceMinor,
          currency: plan.currency,
          billingCycle: plan.billingCycle,
          maxMembers: plan.maxMembers ?? 1,
          isStudent: plan.isStudent ?? false,
          priceUpdatedAt: PRICE_UPDATED_AT,
        },
        create: {
          serviceId: saved.id,
          name: plan.name,
          priceMinor,
          currency: plan.currency,
          billingCycle: plan.billingCycle,
          maxMembers: plan.maxMembers ?? 1,
          isStudent: plan.isStudent ?? false,
          priceUpdatedAt: PRICE_UPDATED_AT,
        },
      });
    }
  }

  const serviceCount = await prisma.service.count();
  const planCount = await prisma.servicePlan.count();
  console.log(
    `Katalog hazır: ${categories.length} kategori, ${serviceCount} servis, ${planCount} plan.`,
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
