import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";
import { storeTcmbRates } from "../src/server/fx-store";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL tanımlı değil.");
}

async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
  const result = await storeTcmbRates(prisma);
  await prisma.$disconnect();

  if (!result.ok) {
    throw new Error("Kurlar TCMB'den alınamadı. İnterneti kontrol et.");
  }
  console.log(`Kurlar güncellendi: ${result.dateIso}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
