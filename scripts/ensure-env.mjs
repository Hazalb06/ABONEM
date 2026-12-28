import { existsSync } from "node:fs";

if (process.env.SKIP_ENV_VALIDATION === "true") {
  process.exit(0);
}

// Vercel ortam değişkenlerini panelden verir; .env dosyası yoktur.
if (process.env.VERCEL) {
  process.exit(0);
}

if (!existsSync(".env")) {
  if (process.env.DATABASE_URL && process.env.BETTER_AUTH_SECRET) {
    process.exit(0);
  }
  console.error(
    "Ortam dosyası bulunamadı. .env.example dosyasını .env olarak kopyala, değerleri doldur ve komutu yeniden çalıştır.",
  );
  process.exit(1);
}
