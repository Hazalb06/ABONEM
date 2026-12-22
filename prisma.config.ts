import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile(".env");
} catch {
  // CI ve yayın ortamı değişkenleri doğrudan verir.
}

const migrationUrl =
  process.env.DIRECT_URL ??
  process.env.DATABASE_URL ??
  "postgresql://127.0.0.1:5432/abonem";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx --env-file=.env prisma/seed.ts",
  },
  datasource: {
    url: migrationUrl,
  },
});
