import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";
import priceFile from "../data/fiyatlar.json";
import serviceFile from "../data/servisler.json";
import {
  catalogPlanFlags,
  checkedAtDate,
  parsePriceCatalog,
} from "../src/lib/price-catalog";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL tanımlı değil.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

type ServiceSeed = {
  slug: string;
  name: string;
  categorySlug: string;
  website?: string;
  /** Boşsa servisin kendi sitesi kullanılır. */
  cancelUrl?: string;
  /** Boşsa genel adımlar yazılır. */
  cancelSteps?: string;
  brandColor: string;
  amountKind?: "FIXED" | "VARIABLE";
  isMandatory?: boolean;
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
  { slug: "alisveris", name: "Alışveriş", icon: "shopping-bag" },
  { slug: "guzellik", name: "Güzellik ve Bakım", icon: "sparkle" },
  { slug: "spor", name: "Spor ve Sağlık", icon: "dumbbell" },
  { slug: "yemek", name: "Yemek ve Market", icon: "utensils" },
  { slug: "iletisim", name: "İnternet ve Telefon", icon: "wifi" },
  { slug: "sosyal", name: "Sosyal ve İletişim", icon: "messages-square" },
  { slug: "ulasim", name: "Ulaşım ve Seyahat", icon: "car" },
  { slug: "ev", name: "Ev", icon: "house" },
  { slug: "arac", name: "Araç", icon: "car-front" },
  { slug: "sigorta", name: "Sigorta ve Finans", icon: "shield" },
  { slug: "evcil", name: "Evcil Hayvan", icon: "paw-print" },
  { slug: "uyelik", name: "Üyelik ve Bağış", icon: "heart-handshake" },
  { slug: "is", name: "İş ve Site", icon: "briefcase" },
  { slug: "diger", name: "Diğer", icon: "shapes" },
] as const;

const services = serviceFile as ServiceSeed[];

function defaultCancelSteps(name: string): string {
  return `${name} üyeliğinin hesap veya üyelik ayarlarından iptal et. Yerinde açılan üyeliklerde işletmeye başvur. App Store ya da Google Play üzerinden aldıysan mağazanın Abonelikler bölümünden iptal et.`;
}

async function main() {
  const catalogBySlug = new Map(
    parsePriceCatalog(priceFile).map((service) => [service.slug, service]),
  );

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

    const entry = catalogBySlug.get(service.slug);
    if (!entry) {
      throw new Error(`Fiyat listesinde yok: ${service.slug}`);
    }
    const { plans, directAmount } = entry;

    const saved = await prisma.service.upsert({
      where: { slug: service.slug },
      update: {
        name: service.name,
        categoryId,
        website: service.website ?? "",
        cancelUrl: service.cancelUrl ?? service.website ?? null,
        cancelSteps: service.cancelSteps ?? defaultCancelSteps(service.name),
        brandColor: service.brandColor,
        amountKind: service.amountKind ?? "FIXED",
        isMandatory: service.isMandatory ?? false,
        directAmount,
      },
      create: {
        slug: service.slug,
        name: service.name,
        categoryId,
        website: service.website ?? "",
        cancelUrl: service.cancelUrl ?? service.website ?? null,
        cancelSteps: service.cancelSteps ?? defaultCancelSteps(service.name),
        brandColor: service.brandColor,
        amountKind: service.amountKind ?? "FIXED",
        isMandatory: service.isMandatory ?? false,
        directAmount,
      },
    });

    await Promise.all(
      plans.map(async (plan) => {
        const data = {
          priceMinor: plan.priceMinor,
          currency: plan.currency,
          billingCycle: plan.billingCycle,
          maxMembers: plan.maxMembers,
          isStudent: plan.isStudent,
          priceUpdatedAt: checkedAtDate(plan.checkedAt),
          ...catalogPlanFlags(plan),
        };

        await prisma.servicePlan.upsert({
          where: {
            serviceId_name: { serviceId: saved.id, name: plan.name },
          },
          update: data,
          create: { serviceId: saved.id, name: plan.name, ...data },
        });
      }),
    );

    await prisma.servicePlan.deleteMany({
      where: {
        serviceId: saved.id,
        name: { notIn: plans.map((plan) => plan.name) },
      },
    });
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
